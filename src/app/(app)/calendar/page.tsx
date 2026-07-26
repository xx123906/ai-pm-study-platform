'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { Calendar } from 'lucide-react';

export default function CalendarPage() {
  const router = useRouter();
  const { user, session, isLoading } = useAuth();
  const [checkedInDays, setCheckedInDays] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) {
      fetch('/api/checkins', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => {
          const days = new Set<number>(data.checkIns?.map((c: { day_number: number }) => c.day_number) || []);
          setCheckedInDays(days);
        });
    }
  }, [user, isLoading, router]);

  // Generate heatmap data - 56 days mapped to a calendar-like view
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 55);

  const heatmapData = useMemo(() => {
    const data: { date: string; dayNumber: number; checked: boolean }[] = [];
    for (let i = 0; i < 56; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      data.push({
        date: date.toISOString().split('T')[0],
        dayNumber: i + 1,
        checked: checkedInDays.has(i + 1),
      });
    }
    return data;
  }, [checkedInDays]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  const getHeatColor = (checked: boolean) => {
    if (!checked) return 'bg-slate-100 dark:bg-slate-700';
    return 'bg-green-400 dark:bg-green-500';
  };

  const getHeatColorIntensity = (dayNumber: number, checked: boolean) => {
    if (!checked) return 'bg-slate-100 dark:bg-slate-700/50';
    const week = Math.ceil(dayNumber / 7);
    if (week <= 2) return 'bg-green-300 dark:bg-green-700';
    if (week <= 4) return 'bg-green-400 dark:bg-green-600';
    if (week <= 6) return 'bg-green-500 dark:bg-green-500';
    return 'bg-green-600 dark:bg-green-400';
  };

  // Group by weeks for display
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const start = i * 7;
    return heatmapData.slice(start, start + 7);
  });

  const totalChecked = checkedInDays.size;
  const currentStreak = (() => {
    let streak = 0;
    for (let i = 56; i >= 1; i--) {
      if (checkedInDays.has(i)) streak++;
      else break;
    }
    // Check from most recent backwards
    let maxStreak = 0;
    let current = 0;
    for (let i = 1; i <= 56; i++) {
      if (checkedInDays.has(i)) { current++; maxStreak = Math.max(maxStreak, current); }
      else current = 0;
    }
    return maxStreak;
  })();

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">学习日历</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">可视化你的学习轨迹</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700 text-center">
          <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">{totalChecked}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">学习天数</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700 text-center">
          <p className="text-xl sm:text-2xl font-bold text-orange-600 dark:text-orange-400">{currentStreak}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">最长连续</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700 text-center">
          <p className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">{Math.round((totalChecked / 56) * 100)}%</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">出勤率</p>
        </div>
      </div>

      {/* Heatmap Calendar */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 sm:p-6 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">学习热力图</h3>
        </div>

        {/* Week labels */}
        <div className="space-y-1 sm:space-y-2">
          {weeks.map((weekDays, weekIdx) => (
            <div key={weekIdx} className="flex items-center gap-1 sm:gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 w-10 sm:w-12 shrink-0">第{weekIdx + 1}周</span>
              <div className="flex gap-1 sm:gap-2 flex-1">
                {weekDays.map((day) => (
                  <div
                    key={day.dayNumber}
                    className={`flex-1 aspect-square rounded-md ${getHeatColorIntensity(day.dayNumber, day.checked)} heatmap-cell cursor-default`}
                    title={`Day ${day.dayNumber} - ${day.date} ${day.checked ? '(已学习)' : '(未学习)'}`}
                  >
                    <div className="w-full h-full flex items-center justify-center text-[9px] sm:text-[10px] font-medium text-white/80">
                      {day.checked ? day.dayNumber : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-end gap-1 sm:gap-2 mt-4 text-xs text-slate-500 dark:text-slate-400">
          <span>少</span>
          <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-slate-100 dark:bg-slate-700/50" />
          <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-green-300 dark:bg-green-700" />
          <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-green-400 dark:bg-green-600" />
          <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-green-500 dark:bg-green-500" />
          <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-green-600 dark:bg-green-400" />
          <span>多</span>
        </div>
      </div>

      {/* Monthly View */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 sm:p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white mb-3 sm:mb-4">月度概览</h3>
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
          {['一', '二', '三', '四', '五', '六', '日'].map(d => (
            <div key={d} className="text-center text-xs text-slate-500 dark:text-slate-400 py-1 sm:py-2 font-medium">{d}</div>
          ))}
          {heatmapData.map((day) => (
            <div
              key={day.dayNumber}
              className={`aspect-square rounded-md flex items-center justify-center text-[10px] sm:text-xs ${getHeatColorIntensity(day.dayNumber, day.checked)} ${day.checked ? 'text-white font-medium' : 'text-slate-400 dark:text-slate-500'}`}
              title={`Day ${day.dayNumber}: ${day.date}`}
            >
              {day.dayNumber}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
