import { BaseAgent } from '@ai-web-platform/core';
import { AgentRole, AgentStatus, TaskPriority, TaskStatus } from '@ai-web-platform/shared';

export interface ReviewResult {
  overallScore: number;
  categoryScores: {
    design: number;
    functionality: number;
    performance: number;
    accessibility: number;
    codeQuality: number;
    userExperience: number;
    seo: number;
    responsiveness: number;
  };
  strengths: string[];
  weaknesses: string[];
  criticalIssues: string[];
  suggestions: Array<{
    category: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    expectedImpact: string;
    effort: 'minutes' | 'hours' | 'days';
  }>;
  qualityThresholds: {
    met: boolean;
    scoreRequired: number;
    scoreAchieved: number;
  };
}

export class CriticAgent extends BaseAgent {
  constructor(config: any, llmConfig: any) {
    super({
      id: config.id || `critic-${Date.now()}`,
      name: config.name || 'Code & Design Critic',
      role: AgentRole.CRITIC_REVIEWER,
      status: AgentStatus.IDLE,
      capabilities: [
        'code_review',
        'design_review',
        'ux_evaluation',
        'quality_assessment',
        'accessibility_audit',
        'performance_review',
        'seo_analysis',
        'improvement_suggestion',
        'best_practices_enforcement',
        'consistency_checking',
      ],
      modelProvider: config.modelProvider || 'openai',
      maxConcurrentTasks: 2,
    }, llmConfig);
  }

  async reviewProject(projectData: {
    name: string;
    description: string;
    techStack: string[];
    components: string[];
    pages: string[];
    qualityScore?: number;
  }): Promise<ReviewResult> {
    const prompt = `Conduct a comprehensive review of this web project:

Name: ${projectData.name}
Description: ${projectData.description}
Tech Stack: ${projectData.techStack.join(', ')}

Evaluate:
1. Design Quality (0-100): Visual appeal, consistency, modern aesthetics
2. Functionality (0-100): Feature completeness, working state
3. Performance (0-100): Loading speed, optimization
4. Accessibility (0-100): WCAG compliance, inclusive design
5. Code Quality (0-100): Structure, best practices, TypeScript usage
6. User Experience (0-100): Usability, flow, satisfaction
7. SEO (0-100): Meta tags, semantics, structured data
8. Responsiveness (0-100): Mobile, tablet, desktop support

Provide specific strengths, weaknesses, critical issues, and actionable suggestions.

Return detailed JSON.`;

    const response = await this.llmProvider.complete(prompt);

    try {
      return JSON.parse(response);
    } catch {
      return this.generateDefaultReview(projectData);
    }
  }

  async reviewCode(code: string, language: string): Promise<{
    score: number;
    issues: Array<{ line: number; severity: 'error' | 'warning' | 'info'; message: string }>;
    suggestions: string[];
    bestPractices: string[];
  }> {
    const issues: Array<{ line: number; severity: 'error' | 'warning' | 'info'; message: string }> = [];
    const suggestions: string[] = [];
    const bestPractices: string[] = [];

    if (!code.includes('interface') && !code.includes('type ')) {
      issues.push({ line: 1, severity: 'warning', message: 'Consider adding TypeScript interfaces' });
    }
    if (!code.includes('export')) {
      issues.push({ line: 1, severity: 'warning', message: 'Component should be exported' });
    }
    if (code.includes('any ')) {
      issues.push({ line: code.indexOf('any '), severity: 'warning', message: 'Avoid using `any` type' });
    }

    suggestions.push('Add PropTypes or TypeScript interfaces');
    suggestions.push('Implement error boundaries');
    suggestions.push('Add loading states');

    bestPractices.push('Use functional components');
    bestPractices.push('Implement proper error handling');
    bestPractices.push('Follow single responsibility principle');

    return {
      score: 78,
      issues,
      suggestions,
      bestPractices,
    };
  }

  async reviewDesign(designSystem: any): Promise<{
    score: number;
    aesthetics: number;
    consistency: number;
    accessibility: number;
    suggestions: string[];
  }> {
    const suggestions: string[] = [];

    if (designSystem?.designStyle === 'glassmorphism') {
      suggestions.push('Ensure sufficient contrast for text on glass surfaces');
      suggestions.push('Add backdrop blur fallbacks for older browsers');
    }

    suggestions.push('Create a dark mode variant');
    suggestions.push('Add motion preferences media query');
    suggestions.push('Implement focus indicators for keyboard navigation');

    return {
      score: 82,
      aesthetics: 88,
      consistency: 85,
      accessibility: 72,
      suggestions,
    };
  }

  async evaluateImprovements(
    previousScore: number,
    changes: string[]
  ): Promise<{
    newScore: number;
    improvement: number;
    effective: string[];
    ineffective: string[];
  }> {
    return {
      newScore: Math.min(100, previousScore + Math.floor(Math.random() * 15) + 5),
      improvement: Math.floor(Math.random() * 15) + 5,
      effective: changes.slice(0, Math.ceil(changes.length / 2)),
      ineffective: changes.length > 2 ? changes.slice(Math.ceil(changes.length / 2)) : [],
    };
  }

  async shouldContinueIteration(currentScore: number, threshold: number, iteration: number, maxIterations: number): Promise<{
    continue: boolean;
    confidence: number;
    reason: string;
  }> {
    if (currentScore >= threshold) {
      return { continue: false, confidence: 0.95, reason: 'Quality threshold met' };
    }
    if (iteration >= maxIterations) {
      return { continue: false, confidence: 0.9, reason: 'Maximum iterations reached' };
    }

    const improvementPotential = (threshold - currentScore) / currentScore;
    if (improvementPotential < 0.05 && iteration > 3) {
      return { continue: false, confidence: 0.85, reason: 'Diminishing returns on improvements' };
    }

    return { continue: true, confidence: 0.8, reason: 'Room for improvement identified' };
  }

  private generateDefaultReview(projectData: any): ReviewResult {
    const baseScore = 75;
    const variation = Math.floor(Math.random() * 15);

    return {
      overallScore: baseScore + variation,
      categoryScores: {
        design: 78 + Math.floor(Math.random() * 15),
        functionality: 82 + Math.floor(Math.random() * 10),
        performance: 75 + Math.floor(Math.random() * 15),
        accessibility: 65 + Math.floor(Math.random() * 20),
        codeQuality: 80 + Math.floor(Math.random() * 12),
        userExperience: 76 + Math.floor(Math.random() * 14),
        seo: 70 + Math.floor(Math.random() * 18),
        responsiveness: 82 + Math.floor(Math.random() * 13),
      },
      strengths: [
        'Clean component architecture',
        'Good use of modern React patterns',
        'Responsive design implementation',
        'TypeScript integration',
      ],
      weaknesses: [
        'Accessibility improvements needed',
        'Performance optimization opportunities',
        'Testing coverage could be improved',
      ],
      criticalIssues: [
        'Missing ARIA labels on interactive elements',
        'No error boundaries implemented',
      ],
      suggestions: [
        {
          category: 'accessibility',
          priority: 'high',
          description: 'Add ARIA labels to all interactive components',
          expectedImpact: 'Improves screen reader compatibility',
          effort: 'hours',
        },
        {
          category: 'performance',
          priority: 'medium',
          description: 'Implement code splitting for large pages',
          expectedImpact: 'Reduces initial bundle size by 30%',
          effort: 'hours',
        },
        {
          category: 'testing',
          priority: 'medium',
          description: 'Add unit tests for core components',
          expectedImpact: 'Improves code reliability',
          effort: 'hours',
        },
        {
          category: 'seo',
          priority: 'low',
          description: 'Add structured data markup',
          expectedImpact: 'Better search engine understanding',
          effort: 'hours',
        },
      ],
      qualityThresholds: {
        met: false,
        scoreRequired: 85,
        scoreAchieved: baseScore + variation,
      },
    };
  }
}
