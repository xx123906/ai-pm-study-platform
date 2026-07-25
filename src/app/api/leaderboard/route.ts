import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET() {
  const adminClient = getSupabaseClient();

  // Get leaderboard - top users by study progress
  const { data: profiles, error } = await adminClient
    .from('user_profiles')
    .select('user_id, display_name, total_study_minutes, current_streak, longest_streak')
    .order('total_study_minutes', { ascending: false })
    .limit(20);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Get check-in counts for each user
  const leaderboard = (profiles || []).map((p: Record<string, unknown>, index: number) => ({
    rank: index + 1,
    user_id: p.user_id,
    display_name: (p.display_name as string) || '匿名用户',
    total_study_minutes: p.total_study_minutes as number,
    current_streak: p.current_streak as number,
    longest_streak: p.longest_streak as number,
    days_studied: Math.floor((p.total_study_minutes as number) / 60),
  }));

  return NextResponse.json({ leaderboard });
}
