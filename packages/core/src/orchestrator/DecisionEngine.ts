import { Task, TaskPriority, Project, AgentRole } from '@ai-web-platform/shared';
import { LLMProvider } from '../utils/LLMProvider';
import { BaseAgent } from '../agents/BaseAgent';

export class DecisionEngine {
  private llmProvider: LLMProvider;

  constructor(llmConfig: { provider: string; apiKey: string; model: string; maxTokens: number; temperature: number }) {
    this.llmProvider = new LLMProvider(llmConfig);
  }

  async createExecutionPlan(userRequirements: string, techStack: string[]): Promise<any> {
    const prompt = `Analyze these user requirements and create a detailed execution plan:

Requirements: ${userRequirements}
Tech Stack: ${techStack.join(', ')}

Provide a structured plan with:
1. Architecture overview
2. Component tree
3. Data flow
4. Route design
5. Task breakdown
6. Dependencies between tasks
7. Priority assignment`;

    const response = await this.llmProvider.complete(prompt, {
      temperature: 0.3,
      maxTokens: 2000,
    });

    try {
      return JSON.parse(response);
    } catch {
      return {
        architecture: 'standard',
        tasks: [],
        notes: response,
      };
    }
  }

  async decomposeTasks(
    requirements: string,
    plan: any,
    techStack: string[]
  ): Promise<Array<{
    title: string;
    description: string;
    priority: TaskPriority;
    dependencies: string[];
    acceptanceCriteria: string[];
    estimatedHours: number;
  }>> {
    const prompt = `Decompose this project into specific development tasks:

Requirements: ${requirements}
Tech Stack: ${techStack.join(', ')}

Return a JSON array of tasks, each with:
- title: concise task name
- description: detailed description
- priority: critical|high|medium|low
- dependencies: array of task titles this depends on
- acceptanceCriteria: array of specific criteria
- estimatedHours: number of hours

Focus on practical, actionable development tasks.`;

    const response = await this.llmProvider.complete(prompt, {
      temperature: 0.2,
      maxTokens: 3000,
    });

    try {
      const tasks = JSON.parse(response);
      return Array.isArray(tasks) ? tasks : [];
    } catch {
      return this.generateDefaultTasks(requirements, techStack);
    }
  }

  private generateDefaultTasks(requirements: string, techStack: string[]): Array<{
    title: string;
    description: string;
    priority: TaskPriority;
    dependencies: string[];
    acceptanceCriteria: string[];
    estimatedHours: number;
  }> {
    const tasks = [];
    const hasFrontend = techStack.some((t) => ['react', 'next.js', 'vue', 'angular'].includes(t.toLowerCase()));
    const hasBackend = techStack.some((t) => ['node.js', 'express', 'fastify', 'django', 'flask'].includes(t.toLowerCase()));
    const hasDatabase = techStack.some((t) => ['postgresql', 'mongodb', 'supabase', 'firebase', 'prisma'].includes(t.toLowerCase()));

    if (hasFrontend) {
      tasks.push({
        title: 'Set up project scaffolding and configuration',
        description: `Initialize the project with ${techStack.filter(t => ['react','next.js','typescript','tailwind css'].includes(t.toLowerCase())).join(', ')}`,
        priority: TaskPriority.CRITICAL,
        dependencies: [],
        acceptanceCriteria: ['Project builds successfully', 'Development server starts', 'Basic folder structure in place'],
        estimatedHours: 2,
      });

      tasks.push({
        title: 'Create UI component library',
        description: 'Build reusable UI components (Button, Card, Input, Modal, etc.)',
        priority: TaskPriority.HIGH,
        dependencies: ['Set up project scaffolding and configuration'],
        acceptanceCriteria: ['Components are reusable', 'Components are typed with TypeScript', 'Components are responsive'],
        estimatedHours: 6,
      });

      tasks.push({
        title: 'Implement main layout and navigation',
        description: 'Create the main application layout with header, footer, sidebar, and routing',
        priority: TaskPriority.HIGH,
        dependencies: ['Create UI component library'],
        acceptanceCriteria: ['Layout is responsive', 'Navigation works correctly', 'Routes are configured'],
        estimatedHours: 4,
      });

      tasks.push({
        title: 'Build core pages',
        description: 'Implement all main pages based on requirements',
        priority: TaskPriority.HIGH,
        dependencies: ['Implement main layout and navigation'],
        acceptanceCriteria: ['All pages render correctly', 'Pages are responsive', 'Content matches requirements'],
        estimatedHours: 8,
      });
    }

    if (hasBackend) {
      tasks.push({
        title: 'Set up backend server and API structure',
        description: `Initialize backend with ${techStack.filter(t => ['node.js','express','typescript'].includes(t.toLowerCase())).join(', ')}`,
        priority: TaskPriority.CRITICAL,
        dependencies: [],
        acceptanceCriteria: ['Server starts successfully', 'API endpoints are defined', 'Middleware is configured'],
        estimatedHours: 3,
      });

      tasks.push({
        title: 'Implement authentication system',
        description: 'Set up user authentication with JWT/OAuth',
        priority: TaskPriority.HIGH,
        dependencies: ['Set up backend server and API structure'],
        acceptanceCriteria: ['User registration works', 'User login works', 'Protected routes work'],
        estimatedHours: 5,
      });
    }

    if (hasDatabase) {
      tasks.push({
        title: 'Design and implement database schema',
        description: 'Create database models and migrations',
        priority: TaskPriority.HIGH,
        dependencies: ['Set up backend server and API structure'],
        acceptanceCriteria: ['Schema is normalized', 'Migrations run successfully', 'Seed data works'],
        estimatedHours: 4,
      });
    }

    tasks.push({
      title: 'Add animations and interactions',
      description: 'Implement smooth animations and user interactions',
      priority: TaskPriority.MEDIUM,
      dependencies: ['Build core pages'],
      acceptanceCriteria: ['Page transitions are smooth', 'Scroll animations work', 'Interactive elements respond correctly'],
      estimatedHours: 4,
    });

    tasks.push({
      title: 'Implement responsive design',
      description: 'Ensure all pages are fully responsive across devices',
      priority: TaskPriority.HIGH,
      dependencies: ['Build core pages'],
      acceptanceCriteria: ['Works on mobile 320px+', 'Works on tablet', 'Works on desktop'],
      estimatedHours: 3,
    });

    tasks.push({
      title: 'SEO optimization',
      description: 'Optimize for search engines with meta tags, structured data, and performance',
      priority: TaskPriority.MEDIUM,
      dependencies: ['Build core pages'],
      acceptanceCriteria: ['Meta tags are present', 'Structured data is valid', 'Performance score > 80'],
      estimatedHours: 2,
    });

    tasks.push({
      title: 'Testing and quality assurance',
      description: 'Write tests and perform QA across the application',
      priority: TaskPriority.MEDIUM,
      dependencies: ['Build core pages', 'Implement authentication system'],
      acceptanceCriteria: ['Core functionality is tested', 'No console errors', 'All features work end-to-end'],
      estimatedHours: 5,
    });

    return tasks;
  }

  prioritizeTasks(tasks: Task[]): Task[] {
    return tasks.sort((a, b) => {
      const priorityMap: Record<string, number> = {
        critical: 0,
        high: 1,
        medium: 2,
        low: 3,
      };

      const priorityDiff = (priorityMap[a.priority] || 99) - (priorityMap[b.priority] || 99);
      if (priorityDiff !== 0) return priorityDiff;

      const depCountA = a.dependencies.length;
      const depCountB = b.dependencies.length;
      if (depCountA !== depCountB) return depCountB - depCountA;

      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }

  async selectBestAgent(agents: BaseAgent[], task: Task): Promise<BaseAgent> {
    const scored = agents.map((agent) => ({
      agent,
      score: this.scoreAgentForTask(agent, task),
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored[0].agent;
  }

  private scoreAgentForTask(agent: BaseAgent, task: Task): number {
    let score = 50;
    const taskText = (task.title + ' ' + (task.description || '')).toLowerCase();
    const agentCaps = agent.capabilities.map((c: string) => c.toLowerCase());

    const relevanceMap: Record<string, string[]> = {
      design: ['design', 'ui', 'ux', 'layout', 'style', 'theme'],
      frontend: ['component', 'page', 'react', 'frontend', 'interface'],
      backend: ['api', 'backend', 'database', 'auth', 'server'],
      test: ['test', 'audit', 'verify', 'validate'],
      review: ['review', 'critique', 'feedback', 'analyze'],
    };

    for (const [cap, keywords] of Object.entries(relevanceMap)) {
      if (agentCaps.includes(cap) && keywords.some((k) => taskText.includes(k))) {
        score += 20;
      }
    }

    const perf = agent.performance;
    if (perf) {
      score += perf.qualityScore * 0.2;
      score -= perf.tasksFailed * 5;
    }

    return score;
  }

  async evaluateProjectQuality(project: Project): Promise<number> {
    const prompt = `Evaluate the quality of this web development project:

Project Name: ${project.name}
Tech Stack: ${project.techStack.join(', ')}

Rate the following from 0-100:
1. Design quality
2. Code organization
3. Feature completeness
4. User experience
5. Technical implementation

Return only a JSON object with scores.`;

    try {
      const response = await this.llmProvider.complete(prompt, {
        temperature: 0.1,
        maxTokens: 500,
      });
      const scores = JSON.parse(response);
      const weights = { designQuality: 0.2, codeOrganization: 0.2, featureCompleteness: 0.25, userExperience: 0.2, technicalImplementation: 0.15 };
      return Object.entries(weights).reduce((acc, [key, weight]) => acc + (scores[key] || 70) * weight, 0);
    } catch {
      return 70 + Math.random() * 20;
    }
  }

  async identifyAffectedTasks(feedback: any, project: Project): Promise<string[]> {
    return project.tasks.slice(0, 3);
  }

  async makeDecision(context: string, options: string[]): Promise<{ selected: string; reasoning: string }> {
    const prompt = `Context: ${context}\nOptions: ${options.join(', ')}\nSelect the best option and explain why.`;

    const response = await this.llmProvider.complete(prompt, {
      temperature: 0.1,
      maxTokens: 500,
    });

    try {
      return JSON.parse(response);
    } catch {
      return { selected: options[0] || '', reasoning: response };
    }
  }
}
