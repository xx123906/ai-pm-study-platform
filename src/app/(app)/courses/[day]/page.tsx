'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { getCourseDay, weeks } from '@/lib/course-data';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, BookOpen, FileText, PenTool, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';

export default function CourseDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user, session, isLoading } = useAuth();
  const dayNumber = parseInt(params.day as string);
  const course = getCourseDay(dayNumber);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<'lecture' | 'practice' | 'quiz' | 'notes'>('lecture');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ review: true, lecture: true, practice: false });

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) {
      fetch('/api/checkins', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => {
          const checked = data.checkIns?.some((c: { day_number: number }) => c.day_number === dayNumber);
          setIsCheckedIn(!!checked);
        });
      // Load note
      fetch(`/api/notes?day_number=${dayNumber}`, { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => { if (data.data?.content) setNoteContent(data.data.content); });
    }
  }, [user, isLoading, dayNumber, router]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  if (!course) {
    return <div className="text-center py-20"><p className="text-slate-500">课程不存在</p></div>;
  }

  const weekInfo = weeks[course.week_number - 1];

  const handleCheckIn = async () => {
    if (!user) return;
    const res = await fetch('/api/checkins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session': session?.access_token || '' },
      body: JSON.stringify({ day_number: dayNumber, study_minutes: course.estimated_minutes }),
    });
    if (res.ok) setIsCheckedIn(true);
  };

  const handleQuizSubmit = async () => {
    setQuizSubmitted(true);
    if (!user) return;
    // Save wrong answers
    for (const [idx, answer] of Object.entries(quizAnswers)) {
      const q = course.quiz[parseInt(idx)];
      if (q && answer !== q.correct_answer) {
        await fetch('/api/wrong-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-session': session?.access_token || '' },
          body: JSON.stringify({
            day_number: dayNumber,
            week_number: course.week_number,
            question_index: parseInt(idx),
            question_data: q,
            user_answer: q.options[answer],
            correct_answer: q.options[q.correct_answer],
          }),
        });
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

  const correctCount = Object.entries(quizAnswers).filter(([idx, ans]) => course.quiz[parseInt(idx)]?.correct_answer === ans).length;

  return (
    <div className="space-y-6">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {dayNumber > 1 && (
            <Link href={`/courses/${dayNumber - 1}`} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          )}
          <div>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">第{course.week_number}周 · Day {course.day_number}</p>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{course.title}</h1>
          </div>
        </div>
        {dayNumber < 56 && (
          <Link href={`/courses/${dayNumber + 1}`} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <ArrowRight className="w-5 h-5" />
          </Link>
        )}
      </div>

      {/* Course Meta */}
      <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {course.estimated_minutes}分钟</span>
        <span className="flex items-center gap-1"><HelpCircle className="w-4 h-4" /> {course.quiz.length}道测验</span>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${isCheckedIn ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
          {isCheckedIn ? '已完成' : '未完成'}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
        {[
          { key: 'lecture', label: '讲义', icon: BookOpen },
          { key: 'practice', label: '实操', icon: PenTool },
          { key: 'quiz', label: '测验', icon: HelpCircle },
          { key: 'notes', label: '笔记', icon: FileText },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
        {activeTab === 'lecture' && (
          <div className="prose dark:prose-invert max-w-none">
            {/* Review Section */}
            <div className="mb-6">
              <button
                onClick={() => setExpandedSections(s => ({ ...s, review: !s.review }))}
                className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white w-full"
              >
                {expandedSections.review ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                昨日复习
              </button>
              {expandedSections.review && (
                <div className="mt-3 text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {course.review_content}
                </div>
              )}
            </div>
            {/* Lecture Content */}
            <div className="mb-6">
              <button
                onClick={() => setExpandedSections(s => ({ ...s, lecture: !s.lecture }))}
                className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white w-full"
              >
                {expandedSections.lecture ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                新课讲义
              </button>
              {expandedSections.lecture && (
                <div className="mt-3 text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {course.lecture_content}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
            {course.practice_guide}
          </div>
        )}

        {activeTab === 'quiz' && (
          <div className="space-y-6">
            {course.quiz.map((q, idx) => (
              <div key={q.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <p className="font-medium text-slate-900 dark:text-white mb-3">
                  {idx + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = quizAnswers[idx] === optIdx;
                    const isCorrect = q.correct_answer === optIdx;
                    let optClass = 'border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700';
                    if (quizSubmitted) {
                      if (isCorrect) optClass = 'border-green-500 bg-green-50 dark:bg-green-900/20';
                      else if (isSelected && !isCorrect) optClass = 'border-red-500 bg-red-50 dark:bg-red-900/20';
                    } else if (isSelected) {
                      optClass = 'border-blue-500 bg-blue-50 dark:bg-blue-900/20';
                    }
                    return (
                      <button
                        key={optIdx}
                        onClick={() => !quizSubmitted && setQuizAnswers(a => ({ ...a, [idx]: optIdx }))}
                        className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${optClass}`}
                      >
                        <span className="font-medium mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <div className={`mt-3 p-3 rounded-lg text-sm ${
                    quizAnswers[idx] === q.correct_answer
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                      : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                  }`}>
                    <p className="font-medium">{quizAnswers[idx] === q.correct_answer ? '回答正确!' : '回答错误'}</p>
                    <p className="mt-1">{q.explanation}</p>
                  </div>
                )}
              </div>
            ))}
            {!quizSubmitted ? (
              <button
                onClick={handleQuizSubmit}
                disabled={Object.keys(quizAnswers).length < course.quiz.length}
                className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                提交答案 ({Object.keys(quizAnswers).length}/{course.quiz.length})
              </button>
            ) : (
              <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  得分：{correctCount}/{course.quiz.length}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {correctCount === course.quiz.length ? '全部正确，太棒了!' : '错题已自动收录到错题本'}
                </p>
              </div>
            )}
          </div>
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
        <button
          onClick={handleCheckIn}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold text-lg transition-all shadow-lg shadow-green-500/25"
        >
          完成今日学习，打卡签到
        </button>
      )}
      {isCheckedIn && (
        <div className="w-full py-3 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold text-lg text-center flex items-center justify-center gap-2">
          <CheckCircle2 className="w-6 h-6" /> 今日已打卡
        </div>
      )}
    </div>
  );
}
