import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const adminClient = getSupabaseClient();

  // Get user profile
  const { data: profile } = await adminClient
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  // Get check-in stats
  const { data: checkIns } = await adminClient
    .from('check_ins')
    .select('day_number, week_number, study_minutes, completed_at')
    .eq('user_id', user.id)
    .order('day_number', { ascending: true });

  // Get wrong questions count
  const { count: wrongCount } = await adminClient
    .from('wrong_questions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // Get notes count
  const { count: notesCount } = await adminClient
    .from('notes')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const totalDays = checkIns?.length || 0;
  const totalMinutes = checkIns?.reduce((sum: number, c: { study_minutes: number }) => sum + c.study_minutes, 0) || 0;

  // Calculate weekly progress
  const weeklyProgress: Record<number, number> = {};
  checkIns?.forEach((c: { week_number: number }) => {
    weeklyProgress[c.week_number] = (weeklyProgress[c.week_number] || 0) + 1;
  });

  return NextResponse.json({
    profile,
    stats: {
      totalDays,
      totalMinutes,
      wrongCount: wrongCount || 0,
      notesCount: notesCount || 0,
      weeklyProgress,
      currentStreak: profile?.current_streak || 0,
      longestStreak: profile?.longest_streak || 0,
    },
    checkIns,
  });
}

export async function PUT(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const body = await request.json();
  const { display_name, bio, target_role } = body;

  const adminClient = getSupabaseClient();
  const { data, error } = await adminClient
    .from('user_profiles')
    .upsert(
      { user_id: user.id, display_name, bio, target_role, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' }
    )
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
