import { AgentRole, TaskStatus, AutonomousWorkflow, WorkflowStep } from '@ai-web-platform/shared';
import { EventEmitter } from 'events';

export class WorkflowEngine extends EventEmitter {
  private workflows: Map<string, AutonomousWorkflow> = new Map();
  private activeWorkflows: Map<string, { workflow: AutonomousWorkflow; state: any }> = new Map();

  constructor() {
    super();
    this.registerDefaultWorkflows();
  }

  private registerDefaultWorkflows(): void {
    this.registerWorkflow({
      id: 'full-website-generation',
      name: 'Full Website Generation',
      description: 'End-to-end autonomous website generation from requirements to deployment',
      steps: [
        {
          id: 'analyze-requirements',
          name: 'Analyze User Requirements',
          agentRole: AgentRole.PROJECT_MANAGER,
          input: ['user_requirements'],
          output: ['execution_plan', 'task_list'],
          validationRules: ['plan_has_tasks', 'plan_has_timeline'],
          retryCount: 0,
          maxRetries: 3,
          timeout: 120000,
        },
        {
          id: 'design-system',
          name: 'Create Design System',
          agentRole: AgentRole.UI_UX_DESIGNER,
          input: ['execution_plan'],
          output: ['design_system', 'wireframes'],
          validationRules: ['design_system_complete'],
          retryCount: 0,
          maxRetries: 3,
          timeout: 180000,
        },
        {
          id: 'setup-project',
          name: 'Setup Project Scaffolding',
          agentRole: AgentRole.FULLSTACK_DEVELOPER,
          input: ['execution_plan', 'design_system'],
          output: ['project_structure', 'configuration'],
          validationRules: ['project_builds'],
          retryCount: 0,
          maxRetries: 2,
          timeout: 300000,
        },
        {
          id: 'develop-components',
          name: 'Develop UI Components',
          agentRole: AgentRole.FRONTEND_DEVELOPER,
          input: ['design_system', 'project_structure'],
          output: ['ui_components'],
          validationRules: ['components_render'],
          retryCount: 0,
          maxRetries: 3,
          timeout: 600000,
        },
        {
          id: 'develop-pages',
          name: 'Develop Pages',
          agentRole: AgentRole.FRONTEND_DEVELOPER,
          input: ['ui_components', 'execution_plan'],
          output: ['pages'],
          validationRules: ['pages_render', 'pages_responsive'],
          retryCount: 0,
          maxRetries: 3,
          timeout: 600000,
        },
        {
          id: 'develop-backend',
          name: 'Develop Backend APIs',
          agentRole: AgentRole.BACKEND_DEVELOPER,
          input: ['execution_plan', 'project_structure'],
          output: ['api_endpoints', 'database_schema'],
          validationRules: ['apis_respond'],
          retryCount: 0,
          maxRetries: 3,
          timeout: 600000,
        },
        {
          id: 'integration',
          name: 'Integrate Frontend with Backend',
          agentRole: AgentRole.FULLSTACK_DEVELOPER,
          input: ['pages', 'api_endpoints'],
          output: ['integrated_app'],
          validationRules: ['frontend_connects_to_backend'],
          retryCount: 0,
          maxRetries: 3,
          timeout: 300000,
        },
        {
          id: 'testing',
          name: 'Run Tests & Audits',
          agentRole: AgentRole.TESTER,
          input: ['integrated_app'],
          output: ['test_results', 'audit_report'],
          validationRules: ['tests_pass', 'quality_acceptable'],
          retryCount: 0,
          maxRetries: 2,
          timeout: 300000,
        },
        {
          id: 'review',
          name: 'Review & Critique',
          agentRole: AgentRole.CRITIC_REVIEWER,
          input: ['integrated_app', 'test_results'],
          output: ['review_feedback', 'improvement_suggestions'],
          validationRules: ['feedback_complete'],
          retryCount: 0,
          maxRetries: 2,
          timeout: 240000,
        },
        {
          id: 'optimize',
          name: 'Apply Optimizations',
          agentRole: AgentRole.FULLSTACK_DEVELOPER,
          input: ['review_feedback', 'integrated_app'],
          output: ['optimized_app'],
          validationRules: ['optimizations_applied'],
          retryCount: 0,
          maxRetries: 3,
          timeout: 300000,
        },
        {
          id: 'deploy',
          name: 'Deploy Application',
          agentRole: AgentRole.DEVOPS_ENGINEER,
          input: ['optimized_app'],
          output: ['deployment_url', 'deployment_logs'],
          validationRules: ['deployment_successful'],
          retryCount: 0,
          maxRetries: 3,
          timeout: 600000,
        },
      ],
      triggers: ['project:created', 'human:request'],
      conditions: {},
      fallbackStrategy: 'retry',
    });
  }

  registerWorkflow(workflow: AutonomousWorkflow): void {
    this.workflows.set(workflow.id, workflow);
  }

  getWorkflow(id: string): AutonomousWorkflow | undefined {
    return this.workflows.get(id);
  }

  getAllWorkflows(): AutonomousWorkflow[] {
    return Array.from(this.workflows.values());
  }

  async executeWorkflow(workflowId: string, context: any): Promise<any> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) throw new Error(`Workflow ${workflowId} not found`);

    const execution: { workflow: AutonomousWorkflow; state: any } = {
      workflow,
      state: { context, stepResults: {}, currentStep: 0, status: 'running' },
    };

    this.activeWorkflows.set(`${workflowId}-${Date.now()}`, execution);
    this.emit('workflow:started', { workflowId, context });

    for (let i = 0; i < workflow.steps.length; i++) {
      const step = workflow.steps[i];
      execution.state.currentStep = i;

      this.emit('step:started', { workflowId, step: step.id, index: i });

      try {
        const result = await this.executeStep(step, execution.state);
        execution.state.stepResults[step.id] = result;
        this.emit('step:completed', { workflowId, step: step.id, result });
      } catch (error: any) {
        this.emit('step:failed', { workflowId, step: step.id, error });

        if (step.retryCount < step.maxRetries) {
          step.retryCount++;
          i--;
          continue;
        }

        if (workflow.fallbackStrategy === 'halt') {
          execution.state.status = 'failed';
          throw error;
        } else if (workflow.fallbackStrategy === 'skip') {
          continue;
        } else if (workflow.fallbackStrategy === 'human') {
          this.emit('human:intervention_required', { workflowId, step: step.id, error });
          return execution.state;
        }
      }
    }

    execution.state.status = 'completed';
    this.emit('workflow:completed', { workflowId, state: execution.state });
    return execution.state;
  }

  private async executeStep(step: WorkflowStep, state: any): Promise<any> {
    const input = step.input.reduce((acc: any, key: string) => {
      acc[key] = state.context[key] || state.stepResults[key] || null;
      return acc;
    }, {});

    return { input, output: { status: 'completed', data: {} }, stepId: step.id };
  }

  getActiveWorkflows(): Array<{ id: string; workflow: AutonomousWorkflow; state: any }> {
    return Array.from(this.activeWorkflows.values());
  }

  private generateId(): string {
    return `wf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
