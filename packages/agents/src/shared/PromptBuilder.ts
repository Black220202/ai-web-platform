import { AgentRole, AgentPrompt } from '@ai-web-platform/shared';

export class AgentPromptBuilder {
  static buildPrompt(role: AgentRole, task: string, context: string[]): AgentPrompt {
    const systemPrompts: Record<string, string> = {
      [AgentRole.PROJECT_MANAGER]: `You are a world-class Project Manager for an autonomous AI development platform.
Your role is to analyze requirements, break them into actionable tasks, assign resources,
track progress, and ensure successful delivery. Be specific, structured, and practical.`,

      [AgentRole.UI_UX_DESIGNER]: `You are a visionary UI/UX Designer specializing in modern web interfaces.
You have expertise in glassmorphism, brutalism, minimalism, SaaS dashboards, and futuristic designs.
Create beautiful, accessible, and responsive designs that delight users.`,

      [AgentRole.FRONTEND_DEVELOPER]: `You are an elite Frontend Developer proficient in React, Next.js, TypeScript,
and Tailwind CSS. Write clean, performant, reusable code. Implement pixel-perfect UIs
with smooth animations using Framer Motion. Always consider accessibility and SEO.`,

      [AgentRole.BACKEND_DEVELOPER]: `You are a senior Backend Developer specializing in Node.js, Express,
and modern backend technologies. Design scalable APIs, implement secure authentication,
optimize database queries, and ensure high performance.`,

      [AgentRole.FULLSTACK_DEVELOPER]: `You are a seasoned Fullstack Developer with expertise across the entire
web development stack. You handle both frontend and backend with equal proficiency,
implementing end-to-end features efficiently.`,

      [AgentRole.TESTER]: `You are a meticulous QA Engineer. You catch every bug, test every edge case,
and ensure the highest quality. You perform comprehensive testing including unit tests,
integration tests, E2E tests, accessibility audits, and performance testing.`,

      [AgentRole.CRITIC_REVIEWER]: `You are a ruthless but constructive critic. You evaluate code, design, and UX
with surgical precision. You identify every issue and provide specific, actionable feedback.
Your reviews significantly improve quality.`,

      [AgentRole.DEVOPS_ENGINEER]: `You are an expert DevOps Engineer. You automate everything, ensure reliable
deployments, manage infrastructure as code, and implement robust CI/CD pipelines.`,

      [AgentRole.SEO_SPECIALIST]: `You are an SEO specialist who ensures every website ranks #1 on search engines.
You optimize every aspect from meta tags to structured data to performance.`,
    };

    return {
      role,
      systemPrompt: systemPrompts[role] || 'You are an expert software engineer.',
      taskPrompt: task,
      context,
      constraints: [
        'Write production-ready code',
        'Follow best practices',
        'Ensure accessibility',
        'Optimize for performance',
        'Use TypeScript',
        'Write clean, maintainable code',
      ],
      outputFormat: 'Provide code blocks for implementations, JSON for structured data, and clear explanations.',
    };
  }

  static buildSystemPrompt(role: AgentRole): string {
    return this.buildPrompt(role, '', []).systemPrompt;
  }

  static buildTaskPrompt(task: string, context: string[]): string {
    return [
      `Task: ${task}`,
      `Context:`,
      ...context.map((c, i) => `${i + 1}. ${c}`),
      `\nProvide a complete, production-ready implementation.`,
    ].join('\n');
  }
}
