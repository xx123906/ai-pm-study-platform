'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { weeks, fetchCourseDay, type CourseDay } from '@/lib/course-data';
import { BookOpen, CheckCircle2, Flame, Target, TrendingUp, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Stats {
  totalDays: number;
  totalMinutes: number;
  currentStreak: number;
  longestStreak: number;
  weeklyProgress: Record<number, number>;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, session, isLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [checkedInDays, setCheckedInDays] = useState<Set<number>>(new Set());
  const [todayCourse, setTodayCourse] = useState<CourseDay | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetch('/api/profile', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => {
          setStats(data.stats);
          const days = new Set<number>(data.checkIns?.map((c: { day_number: number }) => c.day_number) || []);
          setCheckedInDays(days);
          const currentDay = Math.min(days.size + 1, 56);
          fetchCourseDay(currentDay).then(setTodayCourse);
        });
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  const currentDay = Math.min(checkedInDays.size + 1, 56);
  const currentWeek = Math.ceil(currentDay / 7);
  const totalProgress = Math.round((checkedInDays.size / 56) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">学习中心</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">继续你的AI产品经理学习之旅</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">{stats?.totalDays || 0}</p>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">累计打卡(天)</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">{stats?.currentStreak || 0}</p>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">连续打卡(天)</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">{Math.round((stats?.totalMinutes || 0) / 60)}</p>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">学习时长(小时)</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">{totalProgress}%</p>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">总体进度</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">学习进度</h3>
          <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Day {currentDay}/56</span>
        </div>
        <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
            style={{ width: `${totalProgress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2">
          {weeks.map((w) => (
            <div key={w.week_number} className="text-center">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium mx-auto ${
                w.week_number <= currentWeek
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-600 text-slate-500 dark:text-slate-400'
              }`}>
                {w.week_number}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 hidden sm:block">{w.title.slice(0, 4)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Today's Course */}
      {todayCourse && (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">今日课程</h3>
            <Link href={`/courses/${currentDay}`} className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline">
              开始学习 <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </Link>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-sm sm:text-base text-slate-900 dark:text-white truncate">{todayCourse.title}</p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">第{todayCourse.week_number}周 · Day {todayCourse.day_number} · {todayCourse.estimated_minutes}分钟</p>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Progress */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">每周进度</h3>
          <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
        </div>
        <div className="space-y-3">
          {weeks.map((w) => {
            const weekStart = (w.week_number - 1) * 7 + 1;
            const completedDays = Array.from({ length: 7 }, (_, i) => weekStart + i)
              .filter(d => checkedInDays.has(d)).length;
            const progress = Math.round((completedDays / 7) * 100);
            return (
              <div key={w.week_number}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 truncate mr-2">第{w.week_number}周：{w.title}</span>
                  <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 shrink-0">{completedDays}/7</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
        {[
          { href: '/calendar', label: '学习日历', icon: '📅' },
          { href: '/stats', label: '数据统计', icon: '📊' },
          { href: '/wrong-questions', label: '错题本', icon: '📝' },
          { href: '/community', label: '学习社区', icon: '👥' },
        ].map(link => (
          <Link
            key={link.href}
            href={link.href}
            className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all text-center"
          >
            <span className="text-2xl">{link.icon}</span>
            <p className="text-sm font-medium text-slate-900 dark:text-white mt-2">{link.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
