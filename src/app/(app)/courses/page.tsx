'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { weeks, fetchAllCourses, getWeekCoursesFromList, getMaxUnlockedDay, type CourseDaySummary } from '@/lib/course-data';
import { BookOpen, CheckCircle2, Clock, ChevronRight, Lock } from 'lucide-react';
import Link from 'next/link';

export default function CoursesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, session, isLoading } = useAuth();
  const [checkedInDays, setCheckedInDays] = useState<Set<number>>(new Set());
  const [maxUnlockedDay, setMaxUnlockedDay] = useState(1);
  const [allCourses, setAllCourses] = useState<CourseDaySummary[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const selectedWeek = parseInt(searchParams.get('week') || '1');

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
          setMaxUnlockedDay(getMaxUnlockedDay(days));
        });
    }
  }, [user, isLoading, router]);

  if (isLoading || coursesLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  const weekCourses = getWeekCoursesFromList(allCourses, selectedWeek);
  const weekInfo = weeks[selectedWeek - 1];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">课程</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">56天系统学习AI产品经理</p>
      </div>

      {/* Week Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {weeks.map((w) => (
          <Link
            key={w.week_number}
            href={`/courses?week=${w.week_number}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedWeek === w.week_number
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            第{w.week_number}周
          </Link>
        ))}
      </div>

      {/* Week Info */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">第{selectedWeek}周：{weekInfo.title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{weekInfo.description}</p>
          </div>
        </div>
      </div>

      {/* Day Cards */}
      <div className="space-y-3">
        {weekCourses.map((course) => {
          const isCompleted = checkedInDays.has(course.day_number);
          const isUnlocked = course.day_number <= maxUnlockedDay;
          const isLocked = !isUnlocked;
          return (
            <div key={course.day_number}>
              {isLocked ? (
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700 opacity-60">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-slate-700">
                      <Lock className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-400 dark:text-slate-500">
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {course.estimated_minutes}分钟
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">🔒 未解锁</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  href={`/courses/${course.day_number}`}
                  className="block bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all duration-200 group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold ${
                      isCompleted
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : `D${course.day_number}`}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {course.estimated_minutes}分钟
                        </span>
                        {isCompleted && (
                          <span className="text-xs text-green-600 dark:text-green-400">✓ 已完成</span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
