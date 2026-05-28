import { AgentRole, AgentStatus } from '@ai-web-platform/shared';
import { BaseAgent } from './BaseAgent';

export class AgentFactory {
  private static instance: AgentFactory;
  private agentCounts: Record<string, number> = {};

  private constructor() {}

  static getInstance(): AgentFactory {
    if (!AgentFactory.instance) {
      AgentFactory.instance = new AgentFactory();
    }
    return AgentFactory.instance;
  }

  async createAgent(
    role: AgentRole,
    config?: Partial<{
      name: string;
      capabilities: string[];
      modelProvider: string;
      llmConfig: any;
    }>
  ): Promise<BaseAgent> {
    const count = (this.agentCounts[role] || 0) + 1;
    this.agentCounts[role] = count;

    const roleNames: Record<string, string> = {
      [AgentRole.PROJECT_MANAGER]: 'PM',
      [AgentRole.UI_UX_DESIGNER]: 'Designer',
      [AgentRole.FRONTEND_DEVELOPER]: 'Frontend Dev',
      [AgentRole.BACKEND_DEVELOPER]: 'Backend Dev',
      [AgentRole.FULLSTACK_DEVELOPER]: 'Fullstack Dev',
      [AgentRole.TESTER]: 'Tester',
      [AgentRole.CRITIC_REVIEWER]: 'Critic',
      [AgentRole.DEVOPS_ENGINEER]: 'DevOps',
      [AgentRole.SEO_SPECIALIST]: 'SEO',
    };

    const defaultCapabilities: Record<string, string[]> = {
      [AgentRole.PROJECT_MANAGER]: ['requirement_analysis', 'task_decomposition', 'project_planning', 'resource_allocation', 'progress_tracking', 'risk_management'],
      [AgentRole.UI_UX_DESIGNER]: ['wireframing', 'responsive_design', 'prototyping', 'design_systems', 'accessibility', 'interaction_design', 'visual_design'],
      [AgentRole.FRONTEND_DEVELOPER]: ['react', 'nextjs', 'typescript', 'tailwind_css', 'responsive_implementation', 'component_design', 'api_integration', 'state_management'],
      [AgentRole.BACKEND_DEVELOPER]: ['api_design', 'database_design', 'authentication', 'security', 'performance_optimization', 'microservices'],
      [AgentRole.FULLSTACK_DEVELOPER]: ['frontend_development', 'backend_development', 'database_design', 'devops', 'ci_cd', 'deployment'],
      [AgentRole.TESTER]: ['e2e_testing', 'unit_testing', 'visual_regression', 'performance_testing', 'accessibility_testing', 'cross_browser_testing'],
      [AgentRole.CRITIC_REVIEWER]: ['code_review', 'design_review', 'quality_assessment', 'ux_evaluation', 'accessibility_audit', 'seo_analysis'],
      [AgentRole.DEVOPS_ENGINEER]: ['docker', 'kubernetes', 'ci_cd', 'monitoring', 'cloud_deployment', 'infrastructure'],
      [AgentRole.SEO_SPECIALIST]: ['seo_audit', 'keyword_optimization', 'structured_data', 'performance_optimization', 'analytics'],
    };

    const agent = new BaseAgent(
      {
        id: `${role}-${count}-${Date.now()}`,
        name: config?.name || `${roleNames[role] || role} #${count}`,
        role,
        status: AgentStatus.IDLE,
        capabilities: config?.capabilities || defaultCapabilities[role] || [],
        modelProvider: config?.modelProvider || 'openai',
        maxConcurrentTasks: role === AgentRole.PROJECT_MANAGER ? 3 : 2,
      },
      config?.llmConfig || {
        provider: 'openai',
        apiKey: process.env.OPENAI_API_KEY || '',
        model: 'gpt-4',
        maxTokens: 4096,
        temperature: 0.3,
      }
    );

    return agent;
  }

  async createAgentTeam(roles: AgentRole[], llmConfig?: any): Promise<BaseAgent[]> {
    const agents: BaseAgent[] = [];
    for (const role of roles) {
      const agent = await this.createAgent(role, { llmConfig });
      agents.push(agent);
    }
    return agents;
  }

  getAgentCounts(): Record<string, number> {
    return { ...this.agentCounts };
  }
}
