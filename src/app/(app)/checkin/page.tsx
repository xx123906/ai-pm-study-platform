'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { fetchAllCourses, weeks, isDayUnlocked, type CourseDaySummary } from '@/lib/course-data';
import { CheckCircle2, Circle, Flame, Calendar, Lock } from 'lucide-react';

export default function CheckInPage() {
  const router = useRouter();
  const { user, session, isLoading } = useAuth();
  const [checkedInDays, setCheckedInDays] = useState<Set<number>>(new Set());
  const [streak, setStreak] = useState(0);
  const [allCourses, setAllCourses] = useState<CourseDaySummary[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [checkedInToday, setCheckedInToday] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) {
      fetchAllCourses().then(data => {
        setAllCourses(data);
        setCoursesLoading(false);
      });
      fetch('/api/checkins', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => {
          const days = new Set<number>(data.checkIns?.map((c: { day_number: number }) => c.day_number) || []);
          setCheckedInDays(days);
          setStreak(data.profile?.current_streak || 0);
          setCheckedInToday(data.checkedInToday || false);
        });
    }
  }, [user, isLoading, router]);

  if (isLoading || coursesLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  const currentDay = Math.min(checkedInDays.size + 1, 56);
  const totalProgress = Math.round((checkedInDays.size / 56) * 100);

  const getCourseForDay = (day: number) => allCourses.find(c => c.day_number === day);

  const handleCheckIn = async (day: number) => {
    if (!user || checkedInDays.has(day)) return;
    // 前端解锁校验
    if (!isDayUnlocked(day, checkedInDays)) return;
    // 前端每日限制校验
    if (checkedInToday) {
      alert('今天已经打过卡啦，明天再来继续学习吧～');
      return;
    }
    const course = getCourseForDay(day);
    const res = await fetch('/api/checkins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session': session?.access_token || '' },
      body: JSON.stringify({ day_number: day, study_minutes: course?.estimated_minutes || 60 }),
    });
    if (res.ok) {
      setCheckedInDays(prev => new Set([...prev, day]));
      setCheckedInToday(true);
    } else if (res.status === 403) {
      const data = await res.json();
      alert(data.error || '请先完成前一天的打卡');
      if (data.checkedInToday) {
        setCheckedInToday(true);
      }
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">打卡</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">记录每天的学习进度</p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700 text-center">
          <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500 mx-auto mb-1" />
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{streak}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">连续打卡</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700 text-center">
          <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 mx-auto mb-1" />
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{checkedInDays.size}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">累计打卡</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700 text-center">
          <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 mx-auto mb-1" />
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{totalProgress}%</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">完成进度</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-600 dark:text-slate-400">总体进度</span>
          <span className="font-medium text-slate-900 dark:text-white">{checkedInDays.size}/56 天</span>
        </div>
        <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500" style={{ width: `${totalProgress}%` }} />
        </div>
      </div>

      {/* Weekly Grid */}
      {weeks.map((week) => (
        <div key={week.week_number} className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white truncate">第{week.week_number}周：{week.title}</h3>
            <span className="text-sm text-slate-500 dark:text-slate-400 flex-shrink-0 ml-2">
              {Array.from({ length: 7 }, (_, i) => (week.week_number - 1) * 7 + i + 1)
                .filter(d => checkedInDays.has(d)).length}/7
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {Array.from({ length: 7 }, (_, i) => {
              const day = (week.week_number - 1) * 7 + i + 1;
              const isChecked = checkedInDays.has(day);
              const isCurrent = day === currentDay;
              const isUnlocked = isDayUnlocked(day, checkedInDays);
              // 今天已打卡时，下一天显示为"明天解锁"
              const isTomorrowLocked = checkedInToday && day === currentDay + 1 && !isChecked;
              const isLocked = (!isChecked && !isUnlocked) || isTomorrowLocked;
              return (
                <div key={day} className="relative group">
                  <button
                    onClick={() => !isChecked && !isLocked && handleCheckIn(day)}
                    disabled={isLocked || (checkedInToday && !isChecked && isCurrent)}
                    className={`aspect-square w-full rounded-lg flex flex-col items-center justify-center text-xs transition-all ${
                      isChecked
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-2 border-green-300 dark:border-green-700'
                        : isLocked
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                          : isCurrent
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-2 border-blue-300 dark:border-blue-600 border-dashed'
                            : 'bg-slate-50 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="w-3 h-3 sm:w-4 sm:h-4 mb-0.5" />
                    ) : isChecked ? (
                      <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 mb-0.5" />
                    ) : (
                      <Circle className="w-3 h-3 sm:w-4 sm:h-4 mb-0.5" />
                    )}
                    <span className="font-medium text-xs sm:text-sm">D{day}</span>
                  </button>
                  {/* Tooltip for locked days */}
                  {isLocked && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 dark:bg-slate-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      {isTomorrowLocked ? '明天解锁' : `请先完成第 ${day - 1} 天打卡`}
                    </div>
                  )}
                  {/* Tooltip for current day when already checked in today */}
                  {checkedInToday && !isChecked && isCurrent && !isLocked && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 dark:bg-slate-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      今天已打卡，明天继续
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
