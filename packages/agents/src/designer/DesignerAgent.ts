import { BaseAgent } from '@ai-web-platform/core';
import { AgentRole, AgentStatus, TaskStatus, TaskPriority, DesignStyle, DesignSystem } from '@ai-web-platform/shared';

export class DesignerAgent extends BaseAgent {
  constructor(config: any, llmConfig: any) {
    super({
      id: config.id || `designer-${Date.now()}`,
      name: config.name || 'UI/UX Designer',
      role: AgentRole.UI_UX_DESIGNER,
      status: AgentStatus.IDLE,
      capabilities: [
        'wireframing',
        'responsive_design',
        'design_system_creation',
        'typography',
        'color_theory',
        'accessibility_design',
        'interaction_design',
        'visual_hierarchy',
        'branding',
        'prototyping',
        'motion_design',
      ],
      modelProvider: config.modelProvider || 'openai',
      maxConcurrentTasks: 2,
    }, llmConfig);
  }

  async createDesignSystem(preferences: {
    style?: DesignStyle;
    primaryColor?: string;
    darkMode?: boolean;
    glassEffect?: boolean;
    brandName?: string;
  }): Promise<DesignSystem> {
    const prompt = `Create a comprehensive design system with these preferences:
Style: ${preferences.style || DesignStyle.FUTURISTIC}
Primary Color: ${preferences.primaryColor || '#6366f1'}
Dark Mode: ${preferences.darkMode !== false}
Glass Effect: ${preferences.glassEffect !== false}
Brand: ${preferences.brandName || 'Web App'}

Generate a complete design system with:
1. Color palette (primary, secondary, accent, background, text, surfaces)
2. Typography scale (headings, body, small, code)
3. Spacing system
4. Border radii
5. Shadow system
6. Animation tokens
7. Component style guidelines

Return as JSON.`;

    const response = await this.llmProvider.complete(prompt);

    try {
      const parsed = JSON.parse(response);
      return {
        primaryColor: parsed.colors?.primary || preferences.primaryColor || '#6366f1',
        secondaryColor: parsed.colors?.secondary || '#8b5cf6',
        accentColor: parsed.colors?.accent || '#06b6d4',
        backgroundColor: parsed.colors?.background || '#0a0a1a',
        textColor: parsed.colors?.text || '#f8fafc',
        fontFamily: parsed.typography?.fontFamily || 'Inter',
        headingFont: parsed.typography?.headingFont || 'Inter',
        borderRadius: parsed.borderRadius || '12px',
        spacingScale: parsed.spacing?.scale || '4px',
        designStyle: preferences.style || DesignStyle.FUTURISTIC,
        glassEffect: preferences.glassEffect !== false,
        animations: true,
        darkMode: preferences.darkMode !== false,
      };
    } catch {
      return this.getDefaultDesignSystem(preferences);
    }
  }

  private getDefaultDesignSystem(preferences: {
    style?: DesignStyle;
    primaryColor?: string;
    darkMode?: boolean;
    glassEffect?: boolean;
  }): DesignSystem {
    return {
      primaryColor: preferences.primaryColor || '#6366f1',
      secondaryColor: '#8b5cf6',
      accentColor: '#06b6d4',
      backgroundColor: '#0a0a1a',
      textColor: '#f8fafc',
      fontFamily: 'Inter',
      headingFont: 'Inter',
      borderRadius: '12px',
      spacingScale: '4px',
      designStyle: preferences.style || DesignStyle.FUTURISTIC,
      glassEffect: preferences.glassEffect !== false,
      animations: true,
      darkMode: preferences.darkMode !== false,
    };
  }

  async generateLayoutStructure(pageType: string): Promise<{
    sections: Array<{
      name: string;
      type: string;
      order: number;
      columns: number;
      content: string[];
    }>;
    grid: string;
    breakpoints: Record<string, number>;
  }> {
    const layouts: Record<string, any> = {
      landing: {
        sections: [
          { name: 'Hero', type: 'full-width', order: 1, columns: 2, content: ['headline', 'subtitle', 'cta', 'hero-image'] },
          { name: 'Features', type: 'grid', order: 2, columns: 3, content: ['feature-cards'] },
          { name: 'Stats', type: 'full-width', order: 3, columns: 4, content: ['statistics'] },
          { name: 'Testimonials', type: 'carousel', order: 4, columns: 1, content: ['testimonial-cards'] },
          { name: 'CTA', type: 'full-width', order: 5, columns: 1, content: ['headline', 'subtitle', 'cta'] },
          { name: 'Footer', type: 'grid', order: 6, columns: 4, content: ['links', 'social', 'newsletter'] },
        ],
        grid: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
        breakpoints: { mobile: 320, tablet: 768, desktop: 1024, wide: 1440 },
      },
      dashboard: {
        sections: [
          { name: 'Sidebar', type: 'fixed', order: 1, columns: 1, content: ['logo', 'nav', 'user'] },
          { name: 'Header', type: 'sticky', order: 2, columns: 3, content: ['search', 'notifications', 'profile'] },
          { name: 'Stats', type: 'grid', order: 3, columns: 4, content: ['metric-cards'] },
          { name: 'Charts', type: 'grid', order: 4, columns: 2, content: ['chart', 'analytics'] },
          { name: 'Activity', type: 'list', order: 5, columns: 1, content: ['activity-feed'] },
        ],
        grid: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
        breakpoints: { mobile: 320, tablet: 768, desktop: 1024, wide: 1440 },
      },
      saas: {
        sections: [
          { name: 'Nav', type: 'sticky', order: 1, columns: 3, content: ['logo', 'nav-links', 'cta-button'] },
          { name: 'Hero', type: 'split', order: 2, columns: 2, content: ['headline', 'demo-video'] },
          { name: 'Features', type: 'grid', order: 3, columns: 3, content: ['feature-cards'] },
          { name: 'Pricing', type: 'grid', order: 4, columns: 3, content: ['pricing-cards'] },
          { name: 'FAQ', type: 'accordion', order: 5, columns: 1, content: ['faq-items'] },
          { name: 'Footer', type: 'grid', order: 6, columns: 4, content: ['links', 'social'] },
        ],
        grid: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
        breakpoints: { mobile: 320, tablet: 768, desktop: 1024, wide: 1440 },
      },
    };

    return layouts[pageType] || layouts.landing;
  }

  async generateComponentDesign(componentType: string, designSystem: DesignSystem): Promise<any> {
    return {
      componentType,
      designTokens: {
        colors: {
          primary: designSystem.primaryColor,
          secondary: designSystem.secondaryColor,
          accent: designSystem.accentColor,
          background: designSystem.backgroundColor,
          text: designSystem.textColor,
        },
        typography: {
          fontFamily: designSystem.fontFamily,
          headingFont: designSystem.headingFont,
        },
        spacing: designSystem.spacingScale,
        borderRadius: designSystem.borderRadius,
      },
      states: ['default', 'hover', 'active', 'disabled', 'focus', 'loading', 'error'],
      responsive: {
        mobile: 'stack vertically, full width',
        tablet: 'side by side, padded',
        desktop: 'horizontal layout, max-width container',
      },
    };
  }
}
