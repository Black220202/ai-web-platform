export class CodeGenerator {
  static generateComponent(name: string, type: string, props: string[]): string {
    const propInterface = props.map((p) => `  ${p}: string;`).join('\n');
    return `import React from 'react';

interface ${name}Props {
${propInterface}
}

const ${name}: React.FC<${name}Props> = ({ ...props }) => {
  return (
    <div className="flex items-center justify-center p-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white">${name}</h2>
        <p className="mt-2 text-gray-400">Component description</p>
      </div>
    </div>
  );
};

export default ${name};
`;
  }

  static generatePageTemplate(route: string, sections: string[]): string {
    return `import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: '${route.replace('/', '').replace(/-/g, ' ') || 'Home'}',
  description: 'Page description',
};

export default function ${route.replace('/', '').replace(/-/g, '_') || 'Home'}Page() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 to-black">
      ${sections.map((s) => `<${s} />`).join('\n      ')}
    </main>
  );
}
`;
  }

  static generateAPIRoute(method: string, path: string): string {
    return `import { NextRequest, NextResponse } from 'next/server';

export async function ${method.toLowerCase()}(
  request: NextRequest
) {
  try {
    const body = await request.json();
    
    return NextResponse.json({
      success: true,
      data: body,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
`;
  }

  static generateTestFile(componentName: string): string {
    return `import { render, screen } from '@testing-library/react';
import ${componentName} from './${componentName}';

describe('${componentName}', () => {
  it('renders without crashing', () => {
    render(<${componentName} />);
  });

  it('displays expected content', () => {
    render(<${componentName} />);
    expect(screen.getByText(/${componentName}/i)).toBeInTheDocument();
  });
});
`;
  }
}
