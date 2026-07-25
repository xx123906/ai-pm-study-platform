'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { User, Mail, Edit3, Save, Award, BookOpen, Clock, Flame } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, session, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<{
    display_name: string;
    bio: string;
    target_role: string;
    total_study_minutes: number;
    current_streak: number;
    longest_streak: number;
  } | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ display_name: '', bio: '', target_role: '' });
  const [stats, setStats] = useState<{ totalDays: number; totalMinutes: number; currentStreak: number; longestStreak: number } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (user) {
      fetch('/api/profile', { headers: { 'x-session': session?.access_token || '' } })
        .then(r => r.json())
        .then(data => {
          setProfile(data.profile);
          setStats(data.stats);
          if (data.profile) {
            setForm({
              display_name: data.profile.display_name || '',
              bio: data.profile.bio || '',
              target_role: data.profile.target_role || '',
            });
          }
        });
    }
  }, [user, authLoading, router]);

  const handleSave = async () => {
    if (!user) return;
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-session': session?.access_token || '' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setEditing(false);
      const data = await res.json();
      if (data.data?.[0]) setProfile(prev => prev ? { ...prev, ...form } : null);
    }
  };

  if (authLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">个人资料</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">管理你的账户信息</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 px-6 py-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="text-white">
              <h2 className="text-xl font-bold">{profile?.display_name || user?.email?.split('@')[0] || '用户'}</h2>
              <p className="text-blue-200 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 divide-x divide-slate-200 dark:divide-slate-700 border-b border-slate-200 dark:border-slate-700">
          <div className="p-4 text-center">
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-slate-900 dark:text-white">{stats?.totalDays || 0}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">学习天数</p>
          </div>
          <div className="p-4 text-center">
            <Clock className="w-5 h-5 text-green-600 dark:text-green-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-slate-900 dark:text-white">{Math.round((stats?.totalMinutes || 0) / 60)}h</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">学习时长</p>
          </div>
          <div className="p-4 text-center">
            <Flame className="w-5 h-5 text-orange-600 dark:text-orange-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-slate-900 dark:text-white">{stats?.currentStreak || 0}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">连续打卡</p>
          </div>
          <div className="p-4 text-center">
            <Award className="w-5 h-5 text-purple-600 dark:text-purple-400 mx-auto mb-1" />
            <p className="text-lg font-bold text-slate-900 dark:text-white">{stats?.longestStreak || 0}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">最长连续</p>
          </div>
        </div>

        {/* Info */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-white">个人信息</h3>
            <button
              onClick={() => editing ? handleSave() : setEditing(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
            >
              {editing ? <><Save className="w-4 h-4" /> 保存</> : <><Edit3 className="w-4 h-4" /> 编辑</>}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm text-slate-500 dark:text-slate-400">昵称</label>
              {editing ? (
                <input
                  value={form.display_name}
                  onChange={(e) => setForm(f => ({ ...f, display_name: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="输入昵称"
                />
              ) : (
                <p className="text-slate-900 dark:text-white text-sm mt-1">{profile?.display_name || '未设置'}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1"><Mail className="w-3 h-3" /> 邮箱</label>
              <p className="text-slate-900 dark:text-white text-sm mt-1">{user?.email}</p>
            </div>
            <div>
              <label className="text-sm text-slate-500 dark:text-slate-400">个人简介</label>
              {editing ? (
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm(f => ({ ...f, bio: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm resize-none h-20 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="介绍一下自己..."
                />
              ) : (
                <p className="text-slate-900 dark:text-white text-sm mt-1">{profile?.bio || '未设置'}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-slate-500 dark:text-slate-400">目标岗位</label>
              {editing ? (
                <input
                  value={form.target_role}
                  onChange={(e) => setForm(f => ({ ...f, target_role: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="如：AI产品经理"
                />
              ) : (
                <p className="text-slate-900 dark:text-white text-sm mt-1">{profile?.target_role || '未设置'}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
