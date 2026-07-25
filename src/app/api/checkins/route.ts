import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const adminClient = getSupabaseClient();

  // Get all check-ins for the user
  const { data: checkIns, error } = await adminClient
    .from('check_ins')
    .select('day_number, week_number, study_minutes, completed_at')
    .eq('user_id', user.id)
    .order('day_number', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Get user profile
  const { data: profile } = await adminClient
    .from('user_profiles')
    .select('display_name, total_study_minutes, current_streak, longest_streak, study_start_date')
    .eq('user_id', user.id)
    .maybeSingle();

  return NextResponse.json({ checkIns: checkIns || [], profile });
}

export async function POST(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const body = await request.json();
  const { day_number, study_minutes } = body;

  if (!day_number) return NextResponse.json({ error: '缺少day_number' }, { status: 400 });

  const adminClient = getSupabaseClient();

  // === 解锁校验 ===
  // Day 1 默认解锁，Day N (N>1) 需要 Day N-1 已打卡
  if (day_number > 1) {
    const { data: prevCheckIn } = await adminClient
      .from('check_ins')
      .select('day_number')
      .eq('user_id', user.id)
      .eq('day_number', day_number - 1)
      .maybeSingle();

    if (!prevCheckIn) {
      return NextResponse.json(
        { error: `请先完成第 ${day_number - 1} 天的打卡` },
        { status: 403 }
      );
    }
  }

  const week_number = Math.ceil(day_number / 7);

  // Upsert check-in
  const { data, error } = await adminClient
    .from('check_ins')
    .upsert(
      { user_id: user.id, day_number, week_number, study_minutes: study_minutes || 60 },
      { onConflict: 'user_id,day_number' }
    )
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Update streak in profile
  const { data: allCheckIns } = await adminClient
    .from('check_ins')
    .select('day_number')
    .eq('user_id', user.id)
    .order('day_number', { ascending: true });

  let currentStreak = 0;
  let longestStreak = 0;
  if (allCheckIns) {
    const days = allCheckIns.map(c => c.day_number);
    let streak = 1;
    longestStreak = 1;
    for (let i = 1; i < days.length; i++) {
      if (days[i] === days[i - 1] + 1) {
        streak++;
        longestStreak = Math.max(longestStreak, streak);
      } else {
        streak = 1;
      }
    }
    currentStreak = streak;
  }

  const totalMinutes = (allCheckIns?.length || 0) * 60;

  await adminClient
    .from('user_profiles')
    .upsert(
      {
        user_id: user.id,
        total_study_minutes: totalMinutes,
        current_streak: currentStreak,
        longest_streak: longestStreak,
      },
      { onConflict: 'user_id' }
    );

  return NextResponse.json({ data, currentStreak, longestStreak });
}

export async function DELETE(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const dayNumber = searchParams.get('day_number');

  if (!dayNumber) return NextResponse.json({ error: '缺少day_number' }, { status: 400 });

  const adminClient = getSupabaseClient();
  const { error } = await adminClient
    .from('check_ins')
    .delete()
    .eq('user_id', user.id)
    .eq('day_number', parseInt(dayNumber));

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
