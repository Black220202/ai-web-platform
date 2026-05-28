import { BaseAgent } from '@ai-web-platform/core';
import { AgentRole, AgentStatus, TaskStatus, TaskPriority } from '@ai-web-platform/shared';

export class DeveloperAgent extends BaseAgent {
  constructor(config: any, llmConfig: any) {
    super({
      id: config.id || `dev-${Date.now()}`,
      name: config.name || 'Developer',
      role: config.role || AgentRole.FULLSTACK_DEVELOPER,
      status: AgentStatus.IDLE,
      capabilities: [
        'react_development',
        'nextjs_development',
        'typescript',
        'tailwind_css',
        'node_development',
        'api_design',
        'database_design',
        'authentication',
        'state_management',
        'responsive_implementation',
        'framer_motion',
        'seo_optimization',
        'performance_optimization',
        'component_design',
        'testing',
      ],
      modelProvider: config.modelProvider || 'openai',
      maxConcurrentTasks: 2,
    }, llmConfig);
  }

  async generateComponent(spec: {
    name: string;
    type: string;
    props: string[];
    designSystem: any;
    features: string[];
  }): Promise<{ code: string; path: string; tests: string; story?: string }> {
    const prompt = `Generate a React component with the following specification:

Name: ${spec.name}
Type: ${spec.type}
Props: ${spec.props.join(', ')}
Features: ${spec.features.join(', ')}

Design System:
- Primary: ${spec.designSystem?.primaryColor}
- Background: ${spec.designSystem?.backgroundColor}
- Text: ${spec.designSystem?.textColor}
- Border Radius: ${spec.designSystem?.borderRadius}
- Font: ${spec.designSystem?.fontFamily}

Generate:
1. The React component with TypeScript and Tailwind CSS
2. Props interface
3. Unit tests
4. Usage example

Make it production-ready with:
- Full TypeScript typing
- Tailwind CSS styling
- Accessibility (aria attributes, keyboard nav)
- Loading, empty, error states
- Responsive design
- Framer Motion animations
- Proper error boundary`;

    const response = await this.llmProvider.complete(prompt, { temperature: 0.2, maxTokens: 4000 });

    return {
      code: this.extractCodeBlock(response, 'tsx') || response,
      path: `components/${spec.name}.tsx`,
      tests: this.extractCodeBlock(response, 'test') || '',
    };
  }

  async generatePage(spec: {
    name: string;
    route: string;
    sections: string[];
    dataFetching: 'static' | 'server' | 'client' | 'none';
    auth: boolean;
    seo: boolean;
  }): Promise<{ code: string; path: string; imports: string[] }> {
    const prompt = `Generate a Next.js App Router page:

Name: ${spec.name}
Route: ${spec.route}
Sections: ${spec.sections.join(', ')}
Data Fetching: ${spec.dataFetching}
Authentication: ${spec.auth}
SEO: ${spec.seo}

Generate:
1. The page component with appropriate data fetching
2. Metadata/SEO configuration
3. Loading state
4. Error boundary
5. All necessary imports

Use TypeScript and Tailwind CSS.`;

    const response = await this.llmProvider.complete(prompt);

    return {
      code: response,
      path: `app${spec.route}/page.tsx`,
      imports: ['React', 'Next.js components'],
    };
  }

  async generateApiEndpoint(spec: {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    path: string;
    auth: boolean;
    input: Record<string, string>;
    output: Record<string, string>;
    database: boolean;
  }): Promise<{ code: string; path: string; tests: string }> {
    const prompt = `Generate a Next.js API route:

Method: ${spec.method}
Path: ${spec.path}
Authentication: ${spec.auth}
Input: ${JSON.stringify(spec.input)}
Output: ${JSON.stringify(spec.output)}
Database: ${spec.database}

Generate:
1. The API route handler
2. Input validation (Zod)
3. Error handling
4. Response formatting
5. Unit tests

Use TypeScript.`;

    const response = await this.llmProvider.complete(prompt);

    return {
      code: response,
      path: `app/api${spec.path}/route.ts`,
      tests: '',
    };
  }

  async implementAuthentication(config: {
    provider: 'credentials' | 'oauth' | 'magic-link' | 'multi';
    database: string;
    sessionStrategy: 'jwt' | 'database';
  }): Promise<{ code: string; instructions: string }> {
    return {
      code: `// Authentication implementation for ${config.provider}
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        // Validate credentials
        return null;
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
};`,
      instructions: 'Set up environment variables for JWT_SECRET and database URL',
    };
  }

  async implementDatabaseSchema(models: string[]): Promise<string> {
    return models.map((model) => {
      return `model ${model} {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}`;
    }).join('\n\n');
  }

  private extractCodeBlock(response: string, language: string): string | null {
    const regex = new RegExp(`\`\`\`${language}[\\s\\S]*?\`\`\``, 'i');
    const match = response.match(regex);
    return match ? match[0].replace(/```\w*\n?/, '').replace(/```$/, '').trim() : null;
  }
}
