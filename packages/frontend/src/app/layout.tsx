import type { Metadata } from 'next';
import { AppProvider } from '@/context/AppContext';
import { AppLayout } from '@/components/layout/AppLayout';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Aigenix Studio - Autonomous AI Development Platform',
  description: 'Multi-Agent AI Web Development Platform. Automatically design, develop, test, and deploy websites.',
  keywords: ['AI', 'web development', 'autonomous', 'multi-agent', 'Next.js', 'React'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <AppProvider>
          <AppLayout>{children}</AppLayout>
        </AppProvider>
      </body>
    </html>
  );
}
