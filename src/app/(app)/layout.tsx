'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { useTheme } from '@/lib/theme-provider';
import {
  BookOpen, Calendar, BarChart3, FileX, StickyNote, Users, User, Home,
  Sun, Moon, LogOut, GraduationCap, CheckSquare
} from 'lucide-react';

// Bottom tab nav items (most used pages)
const bottomTabItems = [
  { href: '/dashboard', label: '学习', icon: Home },
  { href: '/courses', label: '课程', icon: BookOpen },
  { href: '/checkin', label: '打卡', icon: CheckSquare },
  { href: '/calendar', label: '日历', icon: Calendar },
  { href: '/profile', label: '我的', icon: User },
];

// All nav items for desktop sidebar
const allNavItems = [
  { href: '/dashboard', label: '学习中心', icon: Home },
  { href: '/courses', label: '课程', icon: BookOpen },
  { href: '/checkin', label: '打卡', icon: CheckSquare },
  { href: '/calendar', label: '学习日历', icon: Calendar },
  { href: '/stats', label: '学习统计', icon: BarChart3 },
  { href: '/wrong-questions', label: '错题本', icon: FileX },
  { href: '/notes', label: '笔记', icon: StickyNote },
  { href: '/community', label: '社区', icon: Users },
  { href: '/profile', label: '个人', icon: User },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  // Don't show nav on login/register pages
  if (pathname === '/login' || pathname === '/register') {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 xl:w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 fixed h-full z-40">
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-200 dark:border-slate-700">
          <GraduationCap className="w-7 h-7 text-blue-600 dark:text-blue-400 shrink-0" />
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate">AI产品经理</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">8周学习打卡平台</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-3">
          {allNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg mb-0.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="px-3 py-3 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 w-full transition-colors"
          >
            {theme === 'light' ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
            {theme === 'light' ? '深色模式' : '浅色模式'}
          </button>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors mt-0.5"
          >
            <LogOut className="w-[18px] h-[18px]" />
            退出登录
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-60 xl:ml-64 pb-16 lg:pb-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between px-4 h-12">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span className="font-bold text-sm text-slate-900 dark:text-white">AI产品经理学习</span>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 -mr-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 active:bg-slate-200 dark:active:bg-slate-600"
            >
              {theme === 'light' ? <Moon className="w-4 h-4 text-slate-600 dark:text-slate-400" /> : <Sun className="w-4 h-4 text-slate-400" />}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="px-3 py-4 sm:px-4 sm:py-5 lg:px-6 lg:py-6 max-w-5xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border-t border-slate-200 dark:border-slate-700 safe-area-bottom">
        <div className="flex items-center justify-around h-14">
          {bottomTabItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[52px] min-h-[44px] px-2 py-1 rounded-lg transition-colors ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400 active:bg-slate-100 dark:active:bg-slate-700'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span className={`text-[10px] leading-tight ${isActive ? 'font-semibold' : 'font-normal'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
