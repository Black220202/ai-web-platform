import { BaseAgent } from '@ai-web-platform/core';
import { AgentRole, AgentStatus, TaskStatus, TaskPriority } from '@ai-web-platform/shared';

export class PMAgent extends BaseAgent {
  constructor(config: any, llmConfig: any) {
    super({
      id: config.id || `pm-${Date.now()}`,
      name: config.name || 'Project Manager',
      role: AgentRole.PROJECT_MANAGER,
      status: AgentStatus.IDLE,
      capabilities: [
        'requirement_analysis',
        'task_decomposition',
        'project_planning',
        'resource_allocation',
        'progress_tracking',
        'dependency_management',
        'risk_assessment',
        'quality_control',
        'stakeholder_communication',
        'iteration_planning',
      ],
      modelProvider: config.modelProvider || 'openai',
      maxConcurrentTasks: 3,
    }, llmConfig);
  }

  async analyzeRequirements(requirements: string): Promise<{
    clarity: number;
    missingInfo: string[];
    suggestedQuestions: string[];
    estimatedComplexity: 'low' | 'medium' | 'high' | 'critical';
  }> {
    const prompt = `Analyze these project requirements:

${requirements}

Provide analysis including:
1. Clarity score (0-100)
2. Missing information
3. Suggested questions to clarify
4. Estimated complexity

Return as JSON.`;

    const response = await this.llmProvider.complete(prompt);

    try {
      return JSON.parse(response);
    } catch {
      return {
        clarity: 70,
        missingInfo: ['Specific design preferences', 'Target audience'],
        suggestedQuestions: ['What is the primary goal?', 'Who is the target audience?'],
        estimatedComplexity: 'medium',
      };
    }
  }

  async createExecutionPlan(requirements: string, techStack: string[]): Promise<any> {
    return super.execute({ title: 'Create Plan', description: requirements, priority: TaskPriority.CRITICAL, acceptanceCriteria: [], id: '', projectId: '', status: TaskStatus.PENDING, dependencies: [], artifacts: [], createdAt: '', updatedAt: '', estimatedHours: 0, actualHours: 0, iteration: 0 }, { timeout: 300000, maxRetries: 3 });
  }

  async getProgressSummary(tasks: any[]): Promise<{
    total: number;
    completed: number;
    inProgress: number;
    blocked: number;
    completionPercentage: number;
    estimatedRemaining: number;
    onTrack: boolean;
  }> {
    const total = tasks.length;
    const completed = tasks.filter((t: any) => t.status === TaskStatus.COMPLETED).length;
    const inProgress = tasks.filter((t: any) => t.status === TaskStatus.IN_PROGRESS).length;
    const blocked = tasks.filter((t: any) => t.status === TaskStatus.BLOCKED).length;

    return {
      total,
      completed,
      inProgress,
      blocked,
      completionPercentage: total > 0 ? (completed / total) * 100 : 0,
      estimatedRemaining: tasks.filter((t: any) => t.status !== TaskStatus.COMPLETED).length * 2,
      onTrack: completed / Math.max(1, total) > 0.3,
    };
  }

  async identifyRisks(tasks: any[]): Promise<Array<{ risk: string; severity: 'low' | 'medium' | 'high'; mitigation: string }>> {
    const risks: Array<{ risk: string; severity: 'low' | 'medium' | 'high'; mitigation: string }> = [];

    const blockedTasks = tasks.filter((t: any) => t.status === TaskStatus.BLOCKED);
    if (blockedTasks.length > 0) {
      risks.push({
        risk: `${blockedTasks.length} tasks are blocked`,
        severity: blockedTasks.length > 3 ? 'high' : 'medium',
        mitigation: 'Review blocking issues and reallocate resources',
      });
    }

    const highPriority = tasks.filter((t: any) => t.priority === TaskPriority.CRITICAL && t.status !== TaskStatus.COMPLETED);
    if (highPriority.length > 2) {
      risks.push({
        risk: `${highPriority.length} critical tasks not completed`,
        severity: 'high',
        mitigation: 'Focus all resources on critical path items',
      });
    }

    return risks;
  }
}
