import type { Metadata } from 'next';
import './globals.css';
import { SupabaseConfigProvider } from '@/lib/supabase-config-inject';
import { ThemeProvider } from '@/lib/theme-provider';
import { AuthProvider } from '@/lib/auth-provider';

export const metadata: Metadata = {
  title: 'AI产品经理8周学习打卡平台',
  description: '56天系统学习，从入门到精通AI产品经理',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 min-h-screen antialiased">
        <ThemeProvider>
          <SupabaseConfigProvider>
            <AuthProvider>
              {children}
            </AuthProvider>
          </SupabaseConfigProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
