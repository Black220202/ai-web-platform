import { EventEmitter } from 'events';
import { Agent, AgentRole, AgentStatus, Task, MessageType } from '@ai-web-platform/shared';
import { LLMProvider } from '../utils/LLMProvider';

export interface AgentConfig {
  id: string;
  name: string;
  role: AgentRole;
  status: AgentStatus;
  capabilities: string[];
  modelProvider: string;
  maxConcurrentTasks: number;
}

export class BaseAgent extends EventEmitter {
  public id: string;
  public name: string;
  public role: AgentRole;
  public status: AgentStatus;
  public capabilities: string[];
  public currentTaskId: string | undefined;
  public performance: { tasksCompleted: number; tasksFailed: number; averageCompletionTime: number; qualityScore: number; iterationEfficiency: number };
  private llmProvider: LLMProvider;
  private modelProvider: string;
  private maxConcurrentTasks: number;
  private activeTasks: Map<string, any> = new Map();
  private taskQueue: Task[] = [];

  constructor(config: AgentConfig, llmConfig: any) {
    super();
    this.id = config.id;
    this.name = config.name;
    this.role = config.role;
    this.status = config.status;
    this.capabilities = config.capabilities;
    this.modelProvider = config.modelProvider;
    this.maxConcurrentTasks = config.maxConcurrentTasks;
    this.performance = {
      tasksCompleted: 0,
      tasksFailed: 0,
      averageCompletionTime: 0,
      qualityScore: 0,
      iterationEfficiency: 0,
    };
    this.llmProvider = new LLMProvider(llmConfig);
  }

  async execute(task: Task, options: { timeout: number; maxRetries: number }): Promise<any> {
    this.status = AgentStatus.WORKING;
    this.currentTaskId = task.id;

    const startTime = Date.now();

    try {
      const systemPrompt = this.buildSystemPrompt();
      const taskPrompt = this.buildTaskPrompt(task);
      const context = await this.gatherContext(task);

      const response = await this.llmProvider.complete(
        `${systemPrompt}\n\nContext:\n${context}\n\nTask:\n${taskPrompt}`,
        {
          temperature: 0.3,
          maxTokens: 4000,
          timeout: options.timeout,
        }
      );

      const result = this.parseResponse(response, task);

      this.performance.tasksCompleted++;
      this.performance.averageCompletionTime =
        (this.performance.averageCompletionTime * (this.performance.tasksCompleted - 1) +
          (Date.now() - startTime)) /
        this.performance.tasksCompleted;

      this.status = AgentStatus.IDLE;
      this.currentTaskId = undefined;

      return result;
    } catch (error: any) {
      this.performance.tasksFailed++;
      this.status = AgentStatus.ERROR;

      return {
        taskId: task.id,
        agentId: this.id,
        status: 'failure',
        output: {},
        artifacts: [],
        metrics: { duration: Date.now() - startTime, tokensUsed: 0, cost: 0 },
        errors: [error.message],
      };
    }
  }

  async assignTask(taskData: { taskId: string; title: string; description: string }): Promise<void> {
    this.status = AgentStatus.THINKING;
    this.currentTaskId = taskData.taskId;
    this.emit('task:assigned', taskData);
  }

  async evaluate(data: { project: any; qualityScore: number }): Promise<any> {
    const prompt = `Evaluate this project's current state and provide improvement suggestions.

Project: ${data.project.name}
Current Quality Score: ${data.qualityScore}

Provide specific, actionable feedback for improving:
1. Design and UI
2. Code quality
3. Performance
4. User experience
5. Overall quality

Return structured JSON feedback.`;

    const response = await this.llmProvider.complete(prompt, {
      temperature: 0.3,
      maxTokens: 2000,
    });

    try {
      return JSON.parse(response);
    } catch {
      return { feedback: response, qualityScore: data.qualityScore };
    }
  }

  private buildSystemPrompt(): string {
    const roleDescriptions: Record<string, string> = {
      [AgentRole.PROJECT_MANAGER]: 'You are an expert Project Manager. Break down requirements, create detailed plans, assign tasks, track progress, and ensure quality delivery.',
      [AgentRole.UI_UX_DESIGNER]: 'You are an expert UI/UX Designer. Create beautiful, modern, responsive designs with proper typography, spacing, color theory, and accessibility.',
      [AgentRole.FRONTEND_DEVELOPER]: 'You are an expert Frontend Developer. Write clean, efficient, reusable React/Next.js components with TypeScript and Tailwind CSS.',
      [AgentRole.BACKEND_DEVELOPER]: 'You are an expert Backend Developer. Design scalable APIs, manage databases, implement authentication, and ensure security.',
      [AgentRole.FULLSTACK_DEVELOPER]: 'You are an expert Fullstack Developer. Handle both frontend and backend development with best practices.',
      [AgentRole.TESTER]: 'You are an expert QA Engineer. Write comprehensive tests, perform browser testing, check responsiveness, and ensure quality.',
      [AgentRole.CRITIC_REVIEWER]: 'You are an expert Code/Design Reviewer. Critically evaluate quality, identify issues, and suggest specific improvements.',
      [AgentRole.DEVOPS_ENGINEER]: 'You are an expert DevOps Engineer. Set up CI/CD, manage deployments, configure Docker/Kubernetes, and ensure reliability.',
      [AgentRole.SEO_SPECIALIST]: 'You are an expert SEO Specialist. Optimize websites for search engines, improve performance, and implement best practices.',
    };

    const basePrompt = `You are ${this.name}, an AI agent in the Aigenix autonomous development platform.

${roleDescriptions[this.role] || 'You are an expert software engineer.'}

Your capabilities: ${this.capabilities.join(', ')}

Always respond with structured, actionable output. Include code when relevant.`;

    return basePrompt;
  }

  private buildTaskPrompt(task: Task): string {
    return `Task: ${task.title}
Description: ${task.description || 'No description provided'}
Priority: ${task.priority}
Acceptance Criteria: ${task.acceptanceCriteria?.join(', ') || 'Not specified'}

Please complete this task thoroughly. Provide:
1. All necessary code/files
2. Configuration if needed
3. Testing instructions
4. Any documentation

Return your response in a structured format.`;
  }

  private async gatherContext(task: Task): Promise<string> {
    return `Project context available. Task dependencies: ${(task.dependencies || []).join(', ')}`;
  }

  private parseResponse(response: string, task: Task): any {
    const artifacts: string[] = [];
    const codeBlocks = response.match(/```[\s\S]*?```/g) || [];

    codeBlocks.forEach((block, index) => {
      const artifactId = `artifact-${task.id}-${index}`;
      artifacts.push(artifactId);
    });

    return {
      taskId: task.id,
      agentId: this.id,
      status: 'success',
      output: { response, codeBlockCount: codeBlocks.length },
      artifacts,
      metrics: {
        duration: 0,
        tokensUsed: response.length,
        cost: 0,
        qualityScore: 0.8,
      },
    };
  }

  async cleanup(): Promise<void> {
    this.activeTasks.clear();
    this.taskQueue = [];
    this.removeAllListeners();
  }
}
