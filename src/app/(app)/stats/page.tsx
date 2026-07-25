'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { weeks } from '@/lib/course-data';
import { BarChart3, TrendingUp, Clock, Flame, Target, Award } from 'lucide-react';

export default function StatsPage() {
  const router = useRouter();
  const { user, session, isLoading } = useAuth();
  const [stats, setStats] = useState<{
    totalDays: number;
    totalMinutes: number;
    currentStreak: number;
    longestStreak: number;
    weeklyProgress: Record<number, number>;
    wrongCount: number;
    notesCount: number;
  } | null>(null);

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) {
      fetch('/api/profile', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => setStats(data.stats));
    }
  }, [user, isLoading, router]);

  if (isLoading || !stats) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  const totalHours = Math.round(stats.totalMinutes / 60);
  const avgDaily = stats.totalDays > 0 ? Math.round(stats.totalMinutes / stats.totalDays) : 0;
  const overallProgress = Math.round((stats.totalDays / 56) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">学习统计</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">全面了解你的学习数据</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalHours}h</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">总学习时长</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Target className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{avgDaily}min</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">日均学习</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.longestStreak}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">最长连续</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalDays}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">累计打卡</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.wrongCount}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">错题数量</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{overallProgress}%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">完成进度</p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Progress Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">每周学习进度</h3>
        <div className="space-y-3">
          {weeks.map((week) => {
            const daysCompleted = stats.weeklyProgress[week.week_number] || 0;
            const progress = Math.round((daysCompleted / 7) * 100);
            return (
              <div key={week.week_number} className="flex items-center gap-3">
                <span className="text-sm text-slate-500 dark:text-slate-400 w-20 shrink-0">第{week.week_number}周</span>
                <div className="flex-1 h-6 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2 ${
                      progress >= 100 ? 'bg-green-500' : progress > 0 ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                    style={{ width: `${Math.max(progress, 2)}%` }}
                  >
                    {progress > 15 && (
                      <span className="text-[10px] text-white font-medium">{daysCompleted}/7</span>
                    )}
                  </div>
                </div>
                <span className="text-sm font-medium text-slate-900 dark:text-white w-12 text-right">{progress}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overall Progress */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">总体进度</h3>
        <div className="relative w-full h-8 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 rounded-full transition-all duration-700"
            style={{ width: `${overallProgress}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold text-slate-900 dark:text-white">{overallProgress}%</span>
          </div>
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-500 dark:text-slate-400">
          <span>开始</span>
          <span>Day {stats.totalDays}/56</span>
          <span>完成</span>
        </div>
      </div>
    </div>
  );
}
