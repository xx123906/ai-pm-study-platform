'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { FileX, CheckCircle, Eye, BookOpen } from 'lucide-react';
import Link from 'next/link';

interface WrongQuestion {
  id: string;
  day_number: number;
  week_number: number;
  question_index: number;
  question_data: {
    question: string;
    options: string[];
    correct_answer: number;
    explanation: string;
  };
  user_answer: string;
  correct_answer: string;
  is_reviewed: boolean;
  created_at: string;
}

export default function WrongQuestionsPage() {
  const router = useRouter();
  const { user, session, isLoading } = useAuth();
  const [questions, setQuestions] = useState<WrongQuestion[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unreviewed'>('all');

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) {
      fetch('/api/wrong-questions', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => setQuestions(data.data || []));
    }
  }, [user, isLoading, router]);

  const handleMarkReviewed = async (id: string) => {
    if (!user) return;
    const res = await fetch('/api/wrong-questions', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-session': session?.access_token || '' },
      body: JSON.stringify({ id, is_reviewed: true }),
    });
    if (res.ok) {
      setQuestions(prev => prev.map(q => q.id === id ? { ...q, is_reviewed: true } : q));
    }
  };

  const filtered = filter === 'all' ? questions : questions.filter(q => !q.is_reviewed);
  const unreviewedCount = questions.filter(q => !q.is_reviewed).length;

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">错题本</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">复习做错的题目，巩固知识</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium">
            {unreviewedCount} 题待复习
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors min-h-[40px] ${
            filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
          }`}
        >
          全部 ({questions.length})
        </button>
        <button
          onClick={() => setFilter('unreviewed')}
          className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors min-h-[40px] ${
            filter === 'unreviewed' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
          }`}
        >
          待复习 ({unreviewedCount})
        </button>
      </div>

      {/* Questions List */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <FileX className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">
            {questions.length === 0 ? '还没有错题，继续加油!' : '所有错题都已复习完毕!'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <div key={q.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div
                className="p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium">
                        第{q.week_number}周 Day{q.day_number}
                      </span>
                      {!q.is_reviewed && (
                        <span className="text-xs px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400">
                          待复习
                        </span>
                      )}
                      {q.is_reviewed && (
                        <span className="text-xs px-2 py-0.5 rounded bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                          已复习
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{q.question_data.question}</p>
                  </div>
                  <Eye className={`w-5 h-5 text-slate-400 transition-transform ${expandedId === q.id ? 'rotate-180' : ''}`} />
                </div>
              </div>
              {expandedId === q.id && (
                <div className="px-4 pb-4 border-t border-slate-100 dark:border-slate-700 pt-3 space-y-3">
                  <div className="space-y-2">
                    {q.question_data.options.map((opt, idx) => (
                      <div
                        key={idx}
                        className={`p-2 rounded-lg text-sm ${
                          idx === q.question_data.correct_answer
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800'
                            : q.user_answer === opt
                              ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
                              : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="font-medium mr-2">{String.fromCharCode(65 + idx)}.</span>
                        {opt}
                        {idx === q.question_data.correct_answer && <CheckCircle className="w-4 h-4 inline ml-2" />}
                      </div>
                    ))}
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      <span className="font-medium">解析：</span>{q.question_data.explanation}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/courses/${q.day_number}`}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <BookOpen className="w-4 h-4" /> 查看原课程
                    </Link>
                    {!q.is_reviewed && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleMarkReviewed(q.id); }}
                        className="px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors"
                      >
                        标记已复习
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
