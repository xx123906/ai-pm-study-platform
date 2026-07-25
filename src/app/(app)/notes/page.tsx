'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { getCourseDay } from '@/lib/course-data';
import { StickyNote, Plus, Edit3, Trash2, BookOpen } from 'lucide-react';
import Link from 'next/link';

interface Note {
  id: string;
  day_number: number;
  content: string;
  updated_at: string;
}

export default function NotesPage() {
  const router = useRouter();
  const { user, session, isLoading } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [newDayNumber, setNewDayNumber] = useState(1);
  const [showNewForm, setShowNewForm] = useState(false);
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) {
      fetch('/api/notes', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => setNotes(data.data || []));
    }
  }, [user, isLoading, router]);

  const handleSave = async () => {
    if (!user || !content.trim()) return;
    const dayNumber = editingNote?.day_number || newDayNumber;
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session': session?.access_token || '' },
      body: JSON.stringify({ day_number: dayNumber, content }),
    });
    if (res.ok) {
      const data = await res.json();
      if (editingNote) {
        setNotes(prev => prev.map(n => n.id === editingNote.id ? { ...n, content, updated_at: new Date().toISOString() } : n));
      } else {
        setNotes(prev => [{ id: data.data?.[0]?.id || Date.now().toString(), day_number: dayNumber, content, updated_at: new Date().toISOString() }, ...prev]);
      }
      setEditingNote(null);
      setContent('');
      setShowNewForm(false);
    }
  };

  const startEdit = (note: Note) => {
    setEditingNote(note);
    setContent(note.content);
    setShowNewForm(true);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">学习笔记</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">记录每天的学习心得</p>
        </div>
        <button
          onClick={() => { setShowNewForm(true); setEditingNote(null); setContent(''); }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" /> 新建笔记
        </button>
      </div>

      {/* New/Edit Form */}
      {showNewForm && (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 space-y-4">
          <h3 className="font-semibold text-slate-900 dark:text-white">
            {editingNote ? `编辑 Day ${editingNote.day_number} 笔记` : '新建笔记'}
          </h3>
          {!editingNote && (
            <div className="flex items-center gap-3">
              <label className="text-sm text-slate-600 dark:text-slate-400">关联课程：</label>
              <select
                value={newDayNumber}
                onChange={(e) => setNewDayNumber(parseInt(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white"
              >
                {Array.from({ length: 56 }, (_, i) => {
                  const course = getCourseDay(i + 1);
                  return (
                    <option key={i + 1} value={i + 1}>
                      Day {i + 1} - {course?.title}
                    </option>
                  );
                })}
              </select>
            </div>
          )}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-40 p-4 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="写下你的学习笔记..."
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
            >
              保存
            </button>
            <button
              onClick={() => { setShowNewForm(false); setEditingNote(null); setContent(''); }}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-sm font-medium transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* Notes List */}
      {notes.length === 0 && !showNewForm ? (
        <div className="text-center py-20">
          <StickyNote className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">还没有笔记，开始记录你的学习心得吧!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => {
            const course = getCourseDay(note.day_number);
            return (
              <div key={note.id} className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium">
                        Day {note.day_number}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {course?.title}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => startEdit(note)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <Link
                      href={`/courses/${note.day_number}`}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      <BookOpen className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap line-clamp-3">
                  {note.content}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                  更新于 {new Date(note.updated_at).toLocaleDateString('zh-CN')}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
