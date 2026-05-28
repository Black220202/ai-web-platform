import { EventEmitter } from 'events';
import {
  Agent, AgentRole, AgentStatus, Task, TaskStatus,
  Project, ProjectStatus, MessageType,
} from '@ai-web-platform/shared';
import { TaskQueue } from '../queue/TaskQueue';
import { MemorySystem } from '../memory/MemorySystem';
import { CommunicationBus } from './CommunicationBus';
import { DecisionEngine } from './DecisionEngine';
import { WorkflowEngine } from './WorkflowEngine';
import { ConflictResolver } from './ConflictResolver';
import { ContextSynchronizer } from './ContextSynchronizer';
import { BaseAgent } from '../agents/BaseAgent';
import { LLMProvider } from '../utils/LLMProvider';
import { OrchestratorConfig, OrchestratorMetrics, AgentRegistration } from '../types';

export class AgentOrchestrator extends EventEmitter {
  private agents: Map<string, BaseAgent> = new Map();
  private projects: Map<string, Project> = new Map();
  private taskQueue: TaskQueue;
  private memorySystem: MemorySystem;
  private communicationBus: CommunicationBus;
  private decisionEngine: DecisionEngine;
  private workflowEngine: WorkflowEngine;
  private conflictResolver: ConflictResolver;
  private contextSynchronizer: ContextSynchronizer;
  private config: OrchestratorConfig;
  private metrics: OrchestratorMetrics;
  private isRunning: boolean = false;

  constructor(config: OrchestratorConfig) {
    super();
    this.config = config;
    this.metrics = this.initializeMetrics();
    this.taskQueue = new TaskQueue();
    this.memorySystem = new MemorySystem(config.vectorStoreConfig);
    this.communicationBus = new CommunicationBus();
    this.decisionEngine = new DecisionEngine(config.llmConfig);
    this.workflowEngine = new WorkflowEngine();
    this.conflictResolver = new ConflictResolver();
    this.contextSynchronizer = new ContextSynchronizer(this.memorySystem);
    this.setupEventListeners();
  }

  private initializeMetrics(): OrchestratorMetrics {
    return {
      totalTasksProcessed: 0,
      activeTasks: 0,
      completedTasks: 0,
      failedTasks: 0,
      averageProcessingTime: 0,
      agentUtilization: {},
      errorRate: 0,
      memoryUsage: 0,
      tokensUsed: 0,
      totalCost: 0,
      iterationEfficiency: 0,
    };
  }

  private setupEventListeners(): void {
    this.on('task:assigned', this.handleTaskAssigned.bind(this));
    this.on('task:completed', this.handleTaskCompleted.bind(this));
    this.on('task:failed', this.handleTaskFailed.bind(this));
    this.on('agent:error', this.handleAgentError.bind(this));
    this.on('conflict:detected', this.handleConflict.bind(this));
    this.on('quality:check', this.handleQualityCheck.bind(this));
    this.on('iteration:start', this.handleIterationStart.bind(this));
    this.on('iteration:complete', this.handleIterationComplete.bind(this));
  }

  async registerAgent(registration: AgentRegistration): Promise<BaseAgent> {
    const agent = new BaseAgent({
      id: registration.agentId,
      name: registration.name,
      role: registration.role as AgentRole,
      status: AgentStatus.IDLE,
      capabilities: registration.capabilities,
      modelProvider: registration.modelProvider,
      maxConcurrentTasks: registration.maxConcurrentTasks,
    }, this.config.llmConfig);

    this.agents.set(agent.id, agent);
    this.metrics.agentUtilization[agent.id] = 0;

    await this.memorySystem.initializeAgentMemory(agent.id);
    this.communicationBus.broadcast({
      type: MessageType.AGENT_STATUS_CHANGE,
      content: `Agent ${agent.name} (${agent.role}) registered`,
      metadata: { agentId: agent.id, role: agent.role, status: AgentStatus.IDLE },
      projectId: '',
      from: 'orchestrator',
      to: [],
    });

    this.emit('agent:registered', agent);
    return agent;
  }

  async unregisterAgent(agentId: string): Promise<void> {
    const agent = this.agents.get(agentId);
    if (!agent) throw new Error(`Agent ${agentId} not found`);

    await agent.cleanup();
    this.agents.delete(agentId);
    delete this.metrics.agentUtilization[agentId];

    this.communicationBus.broadcast({
      type: MessageType.SYSTEM_NOTIFICATION,
      content: `Agent ${agent.name} unregistered`,
      metadata: { agentId },
      projectId: '',
      from: 'orchestrator',
      to: [],
    });
  }

  async createProject(projectData: {
    name: string;
    description: string;
    userRequirements: string;
    techStack: string[];
    userId: string;
  }): Promise<Project> {
    const project: Project = {
      id: this.generateProjectId(),
      name: projectData.name,
      description: projectData.description,
      userRequirements: projectData.userRequirements,
      status: ProjectStatus.PLANNING,
      techStack: projectData.techStack,
      currentIteration: 0,
      maxIterations: this.config.maxIterations,
      qualityThreshold: this.config.qualityThreshold,
      currentQualityScore: 0,
      tasks: [],
      agents: [],
      vectorMemoryId: this.generateProjectId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.projects.set(project.id, project);
    await this.memorySystem.createProjectMemorySpace(project.id);

    this.emit('project:created', project);
    return project;
  }

  async startProject(projectId: string): Promise<void> {
    const project = this.projects.get(projectId);
    if (!project) throw new Error(`Project ${projectId} not found`);

    project.status = ProjectStatus.PLANNING;
    this.isRunning = true;

    const pmAgent = await this.assignProjectManager(project);
    const executionPlan = await this.decisionEngine.createExecutionPlan(
      project.userRequirements,
      project.techStack
    );

    await this.breakDownTasks(project, executionPlan);
    await this.assignTeamToProject(project);

    project.status = ProjectStatus.DEVELOPING;
    this.emit('project:started', project);
    this.startIteration(projectId);
  }

  private async assignProjectManager(project: Project): Promise<BaseAgent> {
    const pmAgent = Array.from(this.agents.values()).find(
      (a) => a.role === AgentRole.PROJECT_MANAGER && a.status === AgentStatus.IDLE
    ) || await this.createDefaultPMAgent();

    await pmAgent.assignTask({
      taskId: `pm-${project.id}`,
      title: `Manage project: ${project.name}`,
      description: project.userRequirements,
    });

    project.agents.push(pmAgent.id);
    return pmAgent;
  }

  private async createDefaultPMAgent(): Promise<BaseAgent> {
    return this.registerAgent({
      agentId: `pm-${Date.now()}`,
      name: 'Project Manager',
      role: AgentRole.PROJECT_MANAGER,
      capabilities: ['requirement_analysis', 'task_decomposition', 'project_planning'],
      status: AgentStatus.IDLE,
      modelProvider: 'openai',
      maxConcurrentTasks: 3,
    });
  }

  private async breakDownTasks(project: Project, plan: any): Promise<void> {
    const tasks = await this.decisionEngine.decomposeTasks(
      project.userRequirements,
      plan,
      project.techStack
    );

    for (const taskData of tasks) {
      const task: Task = {
        id: this.generateTaskId(),
        projectId: project.id,
        title: taskData.title,
        description: taskData.description,
        status: TaskStatus.PENDING,
        priority: taskData.priority,
        dependencies: taskData.dependencies || [],
        acceptanceCriteria: taskData.acceptanceCriteria || [],
        estimatedHours: taskData.estimatedHours || 1,
        actualHours: 0,
        iteration: 0,
        artifacts: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await this.taskQueue.enqueue(task);
      project.tasks.push(task.id);
    }
  }

  private async assignTeamToProject(project: Project): Promise<void> {
    const roles = [AgentRole.UI_UX_DESIGNER, AgentRole.FRONTEND_DEVELOPER,
      AgentRole.BACKEND_DEVELOPER, AgentRole.TESTER, AgentRole.CRITIC_REVIEWER];

    for (const role of roles) {
      const existingAgent = Array.from(this.agents.values()).find(
        (a) => a.role === role && a.status === AgentStatus.IDLE
      );

      if (existingAgent) {
        project.agents.push(existingAgent.id);
      } else {
        const newAgent = await this.registerAgent({
          agentId: `${role}-${Date.now()}`,
          name: `${role.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`,
          role,
          capabilities: [],
          status: AgentStatus.IDLE,
          modelProvider: 'openai',
          maxConcurrentTasks: 2,
        });
        project.agents.push(newAgent.id);
      }
    }

    await this.memorySystem.storeContext(
      project.id,
      'project_team',
      { agents: project.agents },
      'global'
    );
  }

  async startIteration(projectId: string): Promise<void> {
    const project = this.projects.get(projectId);
    if (!project) return;

    project.currentIteration++;
    this.emit('iteration:start', { projectId, iteration: project.currentIteration });

    const pendingTasks = await this.taskQueue.getPendingByProject(projectId);
    const sortedTasks = this.decisionEngine.prioritizeTasks(pendingTasks);

    for (const task of sortedTasks) {
      const agent = await this.selectOptimalAgent(task, project);
      if (agent) {
        await this.assignTaskToAgent(task, agent, project);
      }
    }
  }

  private async selectOptimalAgent(task: Task, project: Project): Promise<BaseAgent | null> {
    const taskType = this.inferTaskType(task);
    const availableAgents = Array.from(this.agents.values()).filter(
      (a) => a.status === AgentStatus.IDLE && 
      project.agents.includes(a.id) &&
      a.capabilities.some((c: string) => taskType.includes(c))
    );

    if (availableAgents.length === 0) return null;

    return this.decisionEngine.selectBestAgent(availableAgents, task);
  }

  private inferTaskType(task: Task): string[] {
    const title = task.title.toLowerCase();
    const description = task.description?.toLowerCase() || '';
    const combined = title + ' ' + description;

    const patterns: Record<string, string[]> = {
      design: ['design', 'ui', 'ux', 'layout', 'wireframe', 'mockup', 'style'],
      frontend: ['component', 'page', 'frontend', 'react', 'ui', 'interface', 'responsive'],
      backend: ['api', 'backend', 'database', 'auth', 'server', 'endpoint', 'schema'],
      testing: ['test', 'audit', 'check', 'validate', 'verify', 'debug'],
      review: ['review', 'critique', 'analyze', 'feedback'],
    };

    const matches: string[] = [];
    for (const [category, keywords] of Object.entries(patterns)) {
      if (keywords.some((k) => combined.includes(k))) {
        matches.push(category);
      }
    }
    return matches.length > 0 ? matches : ['frontend'];
  }

  private async assignTaskToAgent(task: Task, agent: BaseAgent, project: Project): Promise<void> {
    task.status = TaskStatus.IN_PROGRESS;
    task.assignedAgentId = agent.id;
    task.startedAt = new Date().toISOString();

    agent.status = AgentStatus.WORKING;
    agent.currentTaskId = task.id;

    const context = await this.contextSynchronizer.gatherContext(
      project.id, task.id, agent.id
    );

    this.communicationBus.send({
      from: 'orchestrator',
      to: [agent.id],
      type: MessageType.TASK_ASSIGNMENT,
      content: `Task assigned: ${task.title}`,
      metadata: { task, context },
      projectId: project.id,
      taskId: task.id,
      id: '',
      timestamp: new Date().toISOString(),
      read: false,
    });

    this.metrics.activeTasks++;
    this.metrics.agentUtilization[agent.id] = 
      (this.metrics.agentUtilization[agent.id] || 0) + 1;

    this.emit('task:assigned', { task, agent, project });
    this.executeTask(task, agent, project);
  }

  private async executeTask(task: Task, agent: BaseAgent, project: Project): Promise<void> {
    const startTime = Date.now();

    try {
      const result = await agent.execute(task, {
        timeout: this.config.taskTimeout,
        maxRetries: this.config.maxRetries,
      });

      const duration = Date.now() - startTime;

      if (result.status === 'success') {
        await this.handleTaskSuccess(task, agent, project, result, duration);
      } else if (result.status === 'partial') {
        await this.handlePartialSuccess(task, agent, project, result, duration);
      } else {
        await this.handleTaskExecutionFailure(task, agent, project, result, duration);
      }
    } catch (error: any) {
      await this.handleTaskExecutionFailure(task, agent, project, {
        taskId: task.id,
        agentId: agent.id,
        status: 'failure',
        output: {},
        artifacts: [],
        metrics: { duration: Date.now() - startTime, tokensUsed: 0, cost: 0 },
        errors: [error.message],
      }, Date.now() - startTime);
    }
  }

  private async handleTaskSuccess(
    task: Task, agent: BaseAgent, project: Project,
    result: any, duration: number
  ): Promise<void> {
    task.status = TaskStatus.COMPLETED;
    task.actualHours = duration / 3600000;
    task.completedAt = new Date().toISOString();

    agent.status = AgentStatus.IDLE;
    agent.currentTaskId = undefined;

    await this.memorySystem.storeArtifact(task, result.artifacts);
    await this.contextSynchronizer.syncProjectState(project.id);

    this.metrics.completedTasks++;
    this.metrics.totalTasksProcessed++;
    this.metrics.activeTasks--;
    this.metrics.averageProcessingTime = 
      (this.metrics.averageProcessingTime * (this.metrics.completedTasks - 1) + duration) 
      / this.metrics.completedTasks;
    this.metrics.agentUtilization[agent.id] = 
      Math.max(0, (this.metrics.agentUtilization[agent.id] || 0) - 1);

    this.communicationBus.broadcast({
      type: MessageType.TASK_COMPLETION,
      content: `Task "${task.title}" completed by ${agent.name}`,
      metadata: { taskId: task.id, agentId: agent.id, duration, artifacts: result.artifacts },
      projectId: project.id,
      from: agent.id,
      to: [],
    });

    this.emit('task:completed', { task, agent, project, result, duration });
    await this.checkIterationCompletion(project);
  }

  private async handlePartialSuccess(
    task: Task, agent: BaseAgent, project: Project,
    result: any, duration: number
  ): Promise<void> {
    task.status = TaskStatus.IN_REVIEW;
    await this.memorySystem.storeArtifact(task, result.artifacts);

    if (result.suggestions?.length) {
      const criticAgent = Array.from(this.agents.values()).find(
        (a) => a.role === AgentRole.CRITIC_REVIEWER && a.status === AgentStatus.IDLE
      );
      if (criticAgent) {
        await this.requestReview(task, criticAgent, project);
      }
    }
  }

  private async handleTaskExecutionFailure(
    task: Task, agent: BaseAgent, project: Project,
    result: any, duration: number
  ): Promise<void> {
    task.status = TaskStatus.FAILED;
    agent.status = AgentStatus.ERROR;

    await this.memorySystem.storeError(task.id, result.errors || ['Unknown error']);

    this.metrics.failedTasks++;
    this.metrics.activeTasks--;
    this.metrics.errorRate = this.metrics.failedTasks / Math.max(1, this.metrics.totalTasksProcessed);
    this.metrics.agentUtilization[agent.id] = 
      Math.max(0, (this.metrics.agentUtilization[agent.id] || 0) - 1);

    this.communicationBus.broadcast({
      type: MessageType.ERROR_REPORT,
      content: `Task "${task.title}" failed: ${(result.errors || ['Unknown']).join(', ')}`,
      metadata: { taskId: task.id, agentId: agent.id, errors: result.errors },
      projectId: project.id,
      from: agent.id,
      to: [],
    });

    this.emit('task:failed', { task, agent, project, errors: result.errors });

    if (this.config.enableAutoRecovery) {
      await this.attemptRecovery(task, project);
    }
  }

  private async attemptRecovery(task: Task, project: Project): Promise<void> {
    const alternativeAgent = await this.selectOptimalAgent(task, project);
    if (alternativeAgent) {
      task.status = TaskStatus.PENDING;
      task.retryCount = (task as any).retryCount || 0;
      (task as any).retryCount++;
      await this.assignTaskToAgent(task, alternativeAgent, project);
    }
  }

  private async requestReview(task: Task, criticAgent: BaseAgent, project: Project): Promise<void> {
    const reviewTask: Task = {
      id: this.generateTaskId(),
      projectId: project.id,
      title: `Review: ${task.title}`,
      description: `Review the completed task "${task.title}" and provide feedback`,
      status: TaskStatus.IN_PROGRESS,
      priority: task.priority,
      dependencies: [task.id],
      acceptanceCriteria: [],
      estimatedHours: 0.5,
      actualHours: 0,
      iteration: project.currentIteration,
      artifacts: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.assignTaskToAgent(reviewTask, criticAgent, project);
  }

  private async checkIterationCompletion(project: Project): Promise<void> {
    const pendingTasks = project.tasks.filter((tId) => {
      const task = this.taskQueue.getTask(tId);
      return task && task.status !== TaskStatus.COMPLETED && task.status !== TaskStatus.CANCELLED;
    });

    if (pendingTasks.length === 0) {
      this.emit('iteration:complete', { projectId: project.id, iteration: project.currentIteration });
    }
  }

  private async handleIterationComplete(data: { projectId: string; iteration: number }): Promise<void> {
    const project = this.projects.get(data.projectId);
    if (!project) return;

    const qualityScore = await this.decisionEngine.evaluateProjectQuality(project);

    const criticAgent = Array.from(this.agents.values()).find(
      (a) => a.role === AgentRole.CRITIC_REVIEWER
    );

    if (criticAgent) {
      const feedback = await criticAgent.evaluate({ project, qualityScore });
      await this.memorySystem.storeFeedback(data.projectId, feedback);
    }

    project.currentQualityScore = qualityScore;

    if (qualityScore >= project.qualityThreshold) {
      project.status = ProjectStatus.COMPLETED;
      this.isRunning = false;
      this.emit('project:completed', project);
    } else if (project.currentIteration < project.maxIterations) {
      await this.incorporateFeedback(project);
      this.startIteration(data.projectId);
    } else {
      project.status = ProjectStatus.REVIEWING;
      this.emit('project:needs_human_review', project);
    }
  }

  private async incorporateFeedback(project: Project): Promise<void> {
    const feedback = await this.memorySystem.getRecentFeedback(project.id);
    for (const fb of feedback) {
      const affectedTaskIds = await this.decisionEngine.identifyAffectedTasks(fb, project);
      for (const taskId of affectedTaskIds) {
        const task = this.taskQueue.getTask(taskId);
        if (task && task.status === TaskStatus.COMPLETED) {
          task.status = TaskStatus.PENDING;
          task.feedback = task.feedback || [];
          task.feedback.push(fb.content);
          await this.taskQueue.enqueue(task);
        }
      }
    }
  }

  async getMetrics(): Promise<OrchestratorMetrics> {
    return { ...this.metrics };
  }

  async getAgent(agentId: string): Promise<BaseAgent | undefined> {
    return this.agents.get(agentId);
  }

  async getProject(projectId: string): Promise<Project | undefined> {
    return this.projects.get(projectId);
  }

  async getTasksByProject(projectId: string): Promise<Task[]> {
    const project = this.projects.get(projectId);
    if (!project) return [];
    return project.tasks
      .map((tId) => this.taskQueue.getTask(tId))
      .filter((t): t is Task => t !== undefined);
  }

  async pauseProject(projectId: string): Promise<void> {
    const project = this.projects.get(projectId);
    if (project) {
      project.status = ProjectStatus.REVIEWING;
      this.isRunning = false;
      this.emit('project:paused', project);
    }
  }

  async resumeProject(projectId: string): Promise<void> {
    const project = this.projects.get(projectId);
    if (project) {
      project.status = ProjectStatus.DEVELOPING;
      this.isRunning = true;
      this.startIteration(projectId);
    }
  }

  handleHumanIntervention(projectId: string, instructions: string): void {
    this.emit('human:intervention', { projectId, instructions });
  }

  private handleTaskAssigned(data: any): void { /* handled inline */ }
  private handleTaskCompleted(data: any): void { /* handled inline */ }
  private handleTaskFailed(data: any): void { /* handled inline */ }
  private handleAgentError(data: any): void { /* log and recover */ }
  private async handleConflict(data: any): Promise<void> {
    await this.conflictResolver.resolve(data);
  }
  private async handleQualityCheck(data: any): Promise<void> {
    const project = this.projects.get(data.projectId);
    if (project) {
      project.currentQualityScore = await this.decisionEngine.evaluateProjectQuality(project);
    }
  }
  private handleIterationStart(data: any): void { /* log */ }

  private generateProjectId(): string {
    return `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateTaskId(): string {
    return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async shutdown(): Promise<void> {
    this.isRunning = false;
    for (const agent of this.agents.values()) {
      await agent.cleanup();
    }
    await this.memorySystem.cleanup();
    this.taskQueue.clear();
    this.removeAllListeners();
  }
}
