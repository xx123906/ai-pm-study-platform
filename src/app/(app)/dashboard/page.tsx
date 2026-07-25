'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { weeks, getCourseDay } from '@/lib/course-data';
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
        });
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  const currentDay = Math.min(checkedInDays.size + 1, 56);
  const currentWeek = Math.ceil(currentDay / 7);
  const todayCourse = getCourseDay(currentDay);
  const totalProgress = Math.round((checkedInDays.size / 56) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">学习中心</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">继续你的AI产品经理学习之旅</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats?.totalDays || 0}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">累计打卡(天)</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats?.currentStreak || 0}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">连续打卡(天)</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{Math.round((stats?.totalMinutes || 0) / 60)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">学习时长(小时)</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalProgress}%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">总体进度</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-900 dark:text-white">学习进度</h3>
          <span className="text-sm text-slate-500 dark:text-slate-400">Day {currentDay}/56</span>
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
                (stats?.weeklyProgress?.[w.week_number] || 0) >= 7
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                  : (stats?.weeklyProgress?.[w.week_number] || 0) > 0
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
              }`}>
                {w.week_number}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 hidden md:block">{w.title.slice(0, 4)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Today's Task */}
      {todayCourse && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm mb-1">今日任务 - 第{currentWeek}周 Day {currentDay}</p>
              <h3 className="text-xl font-bold">{todayCourse.title}</h3>
              <p className="text-blue-200 text-sm mt-2">预计学习时长：{todayCourse.estimated_minutes} 分钟</p>
            </div>
            <Link
              href={`/courses/${currentDay}`}
              className="flex items-center gap-1 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm font-medium"
            >
              开始学习 <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Week Overview */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">课程概览</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {weeks.map((week) => {
            const weekCompleted = stats?.weeklyProgress?.[week.week_number] || 0;
            const weekProgress = Math.round((weekCompleted / 7) * 100);
            return (
              <Link
                key={week.week_number}
                href={`/courses?week=${week.week_number}`}
                className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all duration-200 group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">第{week.week_number}周</p>
                    <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {week.title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{week.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{weekProgress}%</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{weekCompleted}/7天</p>
                  </div>
                </div>
                <div className="mt-3 w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${weekProgress}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
