'use client';

import { useState, useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { parseQuizContent, type ChoiceQuestion, type ShortQuestion, type ParsedQuiz } from '@/lib/quiz-parser';
import { useAuth } from '@/lib/auth-provider';
import { CheckCircle, XCircle, RotateCcw, BookOpen, AlertCircle, ChevronDown, ChevronUp, PenLine } from 'lucide-react';

interface QuizPlayerProps {
  content: string;
  dayNumber: number;
  weekNumber: number;
}

interface UserAnswers {
  [questionKey: string]: string;
}

export default function QuizPlayer({ content, dayNumber, weekNumber }: QuizPlayerProps) {
  const { session } = useAuth();
  const [parsedQuiz] = useState<ParsedQuiz>(() => parseQuizContent(content));
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [submitted, setSubmitted] = useState(false);
  const [showResults, setShowResults] = useState<Record<string, boolean>>({});
  const [savingWrong, setSavingWrong] = useState<Record<string, boolean>>({});

  const choiceQuestions = parsedQuiz.questions.filter((q): q is ChoiceQuestion => q.type === 'choice');
  const shortQuestions = parsedQuiz.questions.filter((q): q is ShortQuestion => q.type === 'short');

  const sessionRef = useRef(session);
  sessionRef.current = session;

  const saveWrongQuestion = useCallback(async (
    question: ChoiceQuestion,
    userAnswer: string,
    correctAnswer: string
  ) => {
    const key = `choice_${question.id}`;
    setSavingWrong(prev => ({ ...prev, [key]: true }));

    try {
      await fetch('/api/wrong-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-session': sessionRef.current?.access_token || '',
        },
        body: JSON.stringify({
          day_number: dayNumber,
          week_number: weekNumber,
          question_index: question.id,
          question_data: {
            type: 'choice',
            question: question.question,
            options: question.options,
          },
          user_answer: userAnswer,
          correct_answer: correctAnswer,
        }),
      });
    } catch {
      // Silently fail
    } finally {
      setSavingWrong(prev => ({ ...prev, [key]: false }));
    }
  }, [dayNumber, weekNumber]);

  const handleSubmit = useCallback(async () => {
    setSubmitted(true);

    const results: Record<string, boolean> = {};

    for (const q of choiceQuestions) {
      const key = `choice_${q.id}`;
      const ua = userAnswers[key] || '';
      const ca = parsedQuiz.answers.find(
        a => a.questionId === q.id && a.type === 'choice'
      );
      const isCorrect = ca ? ua === ca.correctAnswer : false;
      results[key] = isCorrect;

      if (!isCorrect && sessionRef.current?.access_token) {
        await saveWrongQuestion(q, ua, ca?.correctAnswer || '');
      }
    }

    for (const q of shortQuestions) {
      const key = `short_${q.id}`;
      results[key] = true;
    }

    setShowResults(results);
  }, [userAnswers, choiceQuestions, shortQuestions, parsedQuiz.answers, saveWrongQuestion]);

  const handleChoiceSelect = (questionId: number, optionLabel: string) => {
    if (submitted) return;
    setUserAnswers(prev => ({ ...prev, [`choice_${questionId}`]: optionLabel }));
  };

  const handleShortAnswer = (questionId: number, text: string) => {
    if (submitted) return;
    setUserAnswers(prev => ({ ...prev, [`short_${questionId}`]: text }));
  };

  const handleReset = () => {
    setUserAnswers({});
    setSubmitted(false);
    setShowResults({});
  };

  // Fallback for unparseable quizzes
  if (!parsedQuiz.hasStructuredData) {
    return <MarkdownFallback content={content} dayNumber={dayNumber} weekNumber={weekNumber} />;
  }

  const totalQuestions = choiceQuestions.length + shortQuestions.length;
  const answeredCount = Object.keys(userAnswers).filter(k => userAnswers[k].trim()).length;
  const correctCount = Object.values(showResults).filter(v => v).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>已答 {answeredCount}/{totalQuestions} 题</span>
        {submitted && (
          <span className="text-blue-600 dark:text-blue-400 font-medium">
            选择题正确: {correctCount}/{choiceQuestions.length}
          </span>
        )}
      </div>

      {choiceQuestions.map((q) => {
        const key = `choice_${q.id}`;
        const selected = userAnswers[key] || '';
        const isCorrect = showResults[key];
        const correctAnswer = parsedQuiz.answers.find(
          a => a.questionId === q.id && a.type === 'choice'
        );

        return (
          <div
            key={key}
            className={`rounded-xl border p-4 transition-colors ${
              submitted
                ? isCorrect
                  ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-900/20'
                  : 'border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/20'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-start gap-2 mb-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center justify-center">
                {q.id}
              </span>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {q.question}
              </p>
            </div>

            <div className="space-y-2 ml-8">
              {q.options.map((opt) => {
                const isSelected = selected === opt.label;
                const isCorrectOption = submitted && correctAnswer?.correctAnswer === opt.label;
                const isWrongSelected = submitted && isSelected && !isCorrect;

                return (
                  <button
                    key={opt.label}
                    onClick={() => handleChoiceSelect(q.id, opt.label)}
                    disabled={submitted}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all border ${
                      isCorrectOption
                        ? 'border-emerald-400 bg-emerald-100 dark:bg-emerald-900/40 dark:border-emerald-600 text-emerald-800 dark:text-emerald-200'
                        : isWrongSelected
                        ? 'border-red-400 bg-red-100 dark:bg-red-900/40 dark:border-red-600 text-red-800 dark:text-red-200'
                        : isSelected
                        ? 'border-blue-400 bg-blue-100 dark:bg-blue-900/40 dark:border-blue-600 text-blue-800 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-600 hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-300'
                    } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <span className="font-medium mr-2">{opt.label}.</span>
                    {opt.text}
                    {isCorrectOption && <CheckCircle className="inline-block w-4 h-4 ml-2 text-emerald-600" />}
                    {isWrongSelected && <XCircle className="inline-block w-4 h-4 ml-2 text-red-600" />}
                  </button>
                );
              })}
            </div>

            {submitted && correctAnswer?.explanation && (
              <div className={`mt-3 ml-8 p-3 rounded-lg text-sm ${
                isCorrect
                  ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200'
              }`}>
                <div className="flex items-center gap-1 mb-1 font-medium">
                  {isCorrect ? (
                    <><CheckCircle className="w-4 h-4" /> 回答正确</>
                  ) : (
                    <><XCircle className="w-4 h-4" /> 回答错误 {savingWrong[key] ? '...' : '(已加入错题本)'}</>
                  )}
                </div>
                <p className="text-xs opacity-80">{correctAnswer.explanation}</p>
              </div>
            )}
          </div>
        );
      })}

      {shortQuestions.map((q, idx) => {
        const key = `short_${q.id}`;
        const answer = userAnswers[key] || '';
        const referenceAnswer = parsedQuiz.answers.find(
          a => a.questionId === q.id && a.type === 'short'
        );

        return (
          <div
            key={key}
            className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"
          >
            <div className="flex items-start gap-2 mb-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center justify-center">
                {choiceQuestions.length + idx + 1}
              </span>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {q.question}
              </p>
            </div>

            <div className="ml-8">
              <textarea
                value={answer}
                onChange={(e) => handleShortAnswer(q.id, e.target.value)}
                disabled={submitted}
                placeholder="写下你的答案..."
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />

              {submitted && referenceAnswer?.explanation && (
                <div className="mt-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-1 mb-1 text-sm font-medium text-blue-700 dark:text-blue-300">
                    <BookOpen className="w-4 h-4" /> 参考思路
                  </div>
                  <p className="text-xs text-blue-800 dark:text-blue-200 leading-relaxed">
                    {referenceAnswer.explanation}
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}

      <div className="flex items-center gap-3 pt-2">
        {!submitted ? (
          <button
            onClick={handleSubmit}
            disabled={answeredCount === 0}
            className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            提交答案
          </button>
        ) : (
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> 重新作答
          </button>
        )}
      </div>
    </div>
  );
}

function MarkdownFallback({ content, dayNumber, weekNumber }: { content: string; dayNumber: number; weekNumber: number }) {
  const { session } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [selfChecked, setSelfChecked] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800 dark:text-amber-200">
          <p className="font-medium">本周考为开放式问答题</p>
          <p className="text-xs mt-1 opacity-80">
            请先独立思考作答，然后点击下方按钮查看答案解析。建议用手机录音记录自己的回答，方便复盘。
          </p>
        </div>
      </div>

      <div className="prose prose-sm dark:prose-invert max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {content.split(/---/)[0] || content}
        </ReactMarkdown>
      </div>

      {!selfChecked ? (
        <button
          onClick={() => setSelfChecked(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <PenLine className="w-4 h-4" /> 我已完成作答，查看答案解析
        </button>
      ) : (
        <>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {expanded ? '收起答案' : '展开答案与解析'}
          </button>

          {expanded && (
            <div className="prose prose-sm dark:prose-invert max-w-none p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content.includes('---')
                  ? content.substring(content.indexOf('---'))
                  : content}
              </ReactMarkdown>
            </div>
          )}

          {session?.access_token && (
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={async () => {
                  try {
                    await fetch('/api/wrong-questions', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'x-session': session.access_token || '',
                      },
                      body: JSON.stringify({
                        day_number: dayNumber,
                        week_number: weekNumber,
                        question_index: 0,
                        question_data: { type: 'open_ended', content },
                        user_answer: '(需要复习)',
                        correct_answer: '',
                      }),
                    });
                    alert('已加入错题本');
                  } catch {
                    alert('保存失败，请重试');
                  }
                }}
                className="text-xs px-3 py-1.5 rounded-md border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
              >
                本题需要重点复习，加入错题本
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
