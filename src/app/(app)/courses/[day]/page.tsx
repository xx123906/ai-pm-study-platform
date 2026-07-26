'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { fetchCourseDay, weeks, isDayUnlocked, getMaxUnlockedDay, type CourseDay } from '@/lib/course-data';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, BookOpen, FileText, PenTool, HelpCircle, ChevronDown, ChevronUp, Lock } from 'lucide-react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import QuizPlayer from '@/components/quiz-player';
import LearningContent from '@/components/learning-content';

export default function CourseDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user, session, isLoading } = useAuth();
  const dayNumber = parseInt(params.day as string);
  const [course, setCourse] = useState<CourseDay | null>(null);
  const [courseLoading, setCourseLoading] = useState(true);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [maxUnlockedDay, setMaxUnlockedDay] = useState(1);
  const [activeTab, setActiveTab] = useState<'lecture' | 'practice' | 'quiz' | 'notes'>('lecture');
  const [noteContent, setNoteContent] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ review: true, lecture: true, practice: false });
  const [checkedInToday, setCheckedInToday] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) {
      fetchCourseDay(dayNumber).then(data => {
        setCourse(data);
        setCourseLoading(false);
      });
      fetch('/api/checkins', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => {
          const days = new Set<number>(data.checkIns?.map((c: { day_number: number }) => c.day_number) || []);
          const checked = days.has(dayNumber);
          setIsCheckedIn(checked);
          const maxDay = getMaxUnlockedDay(days);
          setMaxUnlockedDay(maxDay);
          setIsUnlocked(isDayUnlocked(dayNumber, days));
          setCheckedInToday(data.checkedInToday || false);
        });
      fetch(`/api/notes?day_number=${dayNumber}`, { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => { if (data.data?.content) setNoteContent(data.data.content); });
    }
  }, [user, isLoading, dayNumber, router]);

  if (isLoading || courseLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  if (!course) {
    return <div className="text-center py-20"><p className="text-slate-500">课程不存在</p></div>;
  }

  // Show locked state
  if (!isUnlocked) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6">
          <Lock className="w-10 h-10 text-slate-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">🔒 课程未解锁</h2>
        <p className="text-slate-500 dark:text-slate-400 text-center max-w-md mb-6">
          请先完成第 {dayNumber - 1} 天的学习并打卡，解锁后即可学习本节内容
        </p>
        <div className="flex gap-3">
          <Link
            href="/courses"
            className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            返回课程列表
          </Link>
          {dayNumber > 1 && (
            <Link
              href={`/courses/${dayNumber - 1}`}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              去学习第 {dayNumber - 1} 天
            </Link>
          )}
        </div>
        <div className="mt-8 text-sm text-slate-400">
          当前进度：已解锁到第 {maxUnlockedDay} 天
        </div>
      </div>
    );
  }

  const weekInfo = weeks[course.week_number - 1];

  const handleCheckIn = async () => {
    if (!user) return;
    if (checkedInToday) {
      alert('今天已经打过卡啦，明天再来继续学习吧～');
      return;
    }
    const res = await fetch('/api/checkins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session': session?.access_token || '' },
      body: JSON.stringify({ day_number: dayNumber, study_minutes: course.estimated_minutes }),
    });
    if (res.ok) {
      setIsCheckedIn(true);
      setCheckedInToday(true);
    } else if (res.status === 403) {
      const data = await res.json();
      alert(data.error || '打卡失败');
      if (data.checkedInToday) {
        setCheckedInToday(true);
      }
    }
  };

  const handleSaveNote = async () => {
    if (!user) return;
    await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session': session?.access_token || '' },
      body: JSON.stringify({ day_number: dayNumber, content: noteContent }),
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {dayNumber > 1 && (
            <Link href={`/courses/${dayNumber - 1}`} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex-shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          )}
          <div className="min-w-0">
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">第{course.week_number}周 · Day {course.day_number}</p>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">{course.title}</h1>
          </div>
        </div>
        {dayNumber < 56 && (
          <Link href={`/courses/${dayNumber + 1}`} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex-shrink-0">
            <ArrowRight className="w-5 h-5" />
          </Link>
        )}
      </div>

      {/* Course Meta */}
      <div className="flex items-center gap-3 sm:gap-4 text-sm text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {course.estimated_minutes}分钟</span>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${isCheckedIn ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
          {isCheckedIn ? '已完成' : '未完成'}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
        {[
          { key: 'lecture', label: '讲义', icon: BookOpen },
          { key: 'practice', label: '实操', icon: PenTool },
          { key: 'quiz', label: '小测', icon: HelpCircle },
          { key: 'notes', label: '笔记', icon: FileText },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex-1 flex items-center justify-center gap-1 sm:gap-2 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.slice(0, 2)}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 sm:p-6">
        {activeTab === 'lecture' && (
          <div className="space-y-6">
            {/* Review Section */}
            <div>
              <button
                onClick={() => setExpandedSections(s => ({ ...s, review: !s.review }))}
                className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white w-full"
              >
                {expandedSections.review ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                昨日复习
              </button>
              {expandedSections.review && (
                <div className="mt-3">
                  <LearningContent content={course.review_content} variant="lecture" />
                </div>
              )}
            </div>
            {/* Lecture Content */}
            <div>
              <button
                onClick={() => setExpandedSections(s => ({ ...s, lecture: !s.lecture }))}
                className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white w-full"
              >
                {expandedSections.lecture ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                新课讲义
              </button>
              {expandedSections.lecture && (
                <div className="mt-3">
                  <LearningContent content={course.lecture_content} variant="lecture" />
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'practice' && (
          <LearningContent content={course.practice_guide} variant="practice" />
        )}

        {activeTab === 'quiz' && (
          <QuizPlayer
            content={course.quiz || ''}
            dayNumber={course.day_number}
            weekNumber={course.week_number}
          />
        )}

        {activeTab === 'notes' && (
          <div className="space-y-4">
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              className="w-full h-64 p-4 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="在这里记录你的学习笔记..."
            />
            <button
              onClick={handleSaveNote}
              className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
            >
              保存笔记
            </button>
          </div>
        )}
      </div>

      {/* Check-in Button */}
      {!isCheckedIn && (
        checkedInToday ? (
          <div className="w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium text-lg text-center">
            🌙 今天已打卡，明天继续学习吧
          </div>
        ) : (
          <button
            onClick={handleCheckIn}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold text-lg transition-all shadow-lg shadow-green-500/25"
          >
            完成今日学习，打卡签到
          </button>
        )
      )}

      {/* Week Info */}
      {weekInfo && (
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            第{course.week_number}周：{weekInfo.title} — {weekInfo.description}
          </p>
        </div>
      )}
    </div>
  );
}
