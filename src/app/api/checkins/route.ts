import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 获取 Asia/Shanghai 时区的今天日期 (YYYY-MM-DD)
function getTodayInShanghai(): string {
  const now = new Date();
  // 转换为上海时区 (UTC+8)
  const shanghaiOffset = 8 * 60; // 分钟
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const shanghaiMinutes = utcMinutes + shanghaiOffset;
  
  // 处理跨天情况
  let date = now.getUTCDate();
  let month = now.getUTCMonth();
  let year = now.getUTCFullYear();
  
  if (shanghaiMinutes >= 24 * 60) {
    date += 1;
    if (date > new Date(year, month + 1, 0).getDate()) {
      date = 1;
      month += 1;
      if (month > 11) {
        month = 0;
        year += 1;
      }
    }
  }
  
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
}

// 检查时间戳是否在今天（上海时区）
function isTodayInShanghai(timestamp: string): boolean {
  const today = getTodayInShanghai();
  const date = new Date(timestamp);
  // 转换为上海时区
  const shanghaiTime = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const dateStr = `${shanghaiTime.getUTCFullYear()}-${String(shanghaiTime.getUTCMonth() + 1).padStart(2, '0')}-${String(shanghaiTime.getUTCDate()).padStart(2, '0')}`;
  return dateStr === today;
}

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

  // Check if user has already checked in today (Shanghai timezone)
  const checkedInToday = checkIns?.some(c => c.completed_at && isTodayInShanghai(c.completed_at)) || false;

  return NextResponse.json({ checkIns: checkIns || [], profile, checkedInToday });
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

  // === 每日打卡限制校验 ===
  // 检查用户今天是否已经打过卡（按 Asia/Shanghai 时区自然日计算）
  const { data: todayCheckIns } = await adminClient
    .from('check_ins')
    .select('completed_at')
    .eq('user_id', user.id)
    .gte('completed_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

  const hasCheckedInToday = todayCheckIns?.some(c => c.completed_at && isTodayInShanghai(c.completed_at)) || false;

  if (hasCheckedInToday) {
    return NextResponse.json(
      { error: '今天已经打过卡啦，明天再来继续学习吧～', checkedInToday: true },
      { status: 403 }
    );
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
