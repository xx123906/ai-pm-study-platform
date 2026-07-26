'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-provider';
import { Users, Trophy, Medal, Award, TrendingUp, Flame, Star } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  display_name: string;
  total_study_minutes: number;
  current_streak: number;
  longest_streak: number;
  days_studied: number;
}

export default function CommunityPage() {
  const router = useRouter();
  const { user, session, isLoading } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(data => {
        setLeaderboard(data.leaderboard || []);
        if (user) {
          const myEntry = (data.leaderboard || []).find((e: LeaderboardEntry) => e.user_id === user.id);
          if (myEntry) setMyRank(myEntry.rank);
        }
      });
  }, [user, isLoading, router]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-slate-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-sm font-bold text-slate-500 w-5 text-center">{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
    if (rank === 2) return 'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600';
    if (rank === 3) return 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800';
    return 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">学习社区</h1>
        <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">和同学们一起进步</p>
      </div>

      {/* My Stats */}
      {user && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 rounded-xl p-4 sm:p-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-xs sm:text-sm">我的排名</p>
              <p className="text-2xl sm:text-3xl font-bold">{myRank || '--'}</p>
            </div>
            <div className="text-right">
              <p className="text-blue-200 text-xs sm:text-sm">继续加油!</p>
              <Star className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-300 mt-1" />
            </div>
          </div>
        </div>
      )}

      {/* Top 3 Podium */}
      {leaderboard.length >= 3 && (
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[leaderboard[1], leaderboard[0], leaderboard[2]].map((entry, idx) => {
            if (!entry) return null;
            const displayRank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
            const isFirst = idx === 1;
            return (
              <div
                key={entry.user_id}
                className={`rounded-xl p-2 sm:p-4 border text-center ${isFirst ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 pt-2 pb-3 sm:pb-4' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 mt-3 sm:mt-4'}`}
              >
                <div className="flex justify-center mb-1 sm:mb-2">
                  {displayRank === 1 && <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-500" />}
                  {displayRank === 2 && <Medal className="w-5 h-5 sm:w-7 sm:h-7 text-slate-400" />}
                  {displayRank === 3 && <Medal className="w-5 h-5 sm:w-7 sm:h-7 text-amber-600" />}
                </div>
                <p className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm truncate">{entry.display_name}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1">{entry.days_studied}天 · {entry.total_study_minutes}分</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Leaderboard */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="px-3 sm:px-5 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-base">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
            学习排行榜
          </h3>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {leaderboard.length === 0 ? (
            <div className="p-6 sm:p-8 text-center">
              <Users className="w-8 h-8 sm:w-10 sm:h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">还没有排行榜数据</p>
              <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-500 mt-1">开始学习后就会出现在排行榜上</p>
            </div>
          ) : (
            leaderboard.map((entry) => (
              <div
                key={entry.user_id}
                className={`flex items-center gap-2 sm:gap-4 px-3 sm:px-5 py-2 sm:py-3 ${getRankBg(entry.rank)} ${
                  user?.id === entry.user_id ? 'ring-2 ring-blue-500 ring-inset' : ''
                }`}
              >
                <div className="w-6 sm:w-8 flex justify-center">
                  {getRankIcon(entry.rank)}
                </div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400">
                  {entry.display_name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white text-xs sm:text-sm truncate">
                    {entry.display_name}
                    {user?.id === entry.user_id && <span className="text-blue-600 dark:text-blue-400 ml-1">(我)</span>}
                  </p>
                  <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
                    <span>{entry.days_studied}天</span>
                    <span className="flex items-center gap-0.5"><Flame className="w-3 h-3" />{entry.current_streak}连续</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{entry.total_study_minutes}</p>
                  <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">分钟</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
