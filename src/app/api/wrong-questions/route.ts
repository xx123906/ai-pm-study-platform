import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const adminClient = getSupabaseClient();
  const { data, error } = await adminClient
    .from('wrong_questions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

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
  const { day_number, week_number, question_index, question_data, user_answer, correct_answer } = body;

  const adminClient = getSupabaseClient();
  const { data, error } = await adminClient
    .from('wrong_questions')
    .insert({
      user_id: user.id,
      day_number,
      week_number,
      question_index,
      question_data,
      user_answer,
      correct_answer,
    })
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function PUT(request: NextRequest) {
  const token = request.headers.get('x-session');
  if (!token) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const client = getSupabaseClient(token);
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '未登录' }, { status: 401 });

  const body = await request.json();
  const { id, is_reviewed } = body;

  const adminClient = getSupabaseClient();
  const { data, error } = await adminClient
    .from('wrong_questions')
    .update({ is_reviewed })
    .eq('id', id)
    .eq('user_id', user.id)
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
