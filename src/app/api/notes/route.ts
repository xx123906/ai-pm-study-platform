import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const adminClient = getSupabaseClient();
  const { searchParams } = new URL(request.url);
  const dayNumber = searchParams.get('day_number');

  if (dayNumber) {
    const { data, error } = await adminClient
      .from('notes')
      .select('*')
      .eq('user_id', user.id)
      .eq('day_number', parseInt(dayNumber))
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data });
  }

  const { data, error } = await adminClient
    .from('notes')
    .select('id, day_number, content, updated_at')
    .eq('user_id', user.id)
    .order('day_number', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data || [] });
}

export async function POST(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const body = await request.json();
  const { day_number, content } = body;

  const adminClient = getSupabaseClient();
  const { data, error } = await adminClient
    .from('notes')
    .upsert(
      { user_id: user.id, day_number, content, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,day_number' }
    )
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
