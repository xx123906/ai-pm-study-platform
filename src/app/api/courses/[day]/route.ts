import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ day: string }> }
) {
  try {
    const { day } = await params;
    const dayNumber = parseInt(day);

    if (isNaN(dayNumber) || dayNumber < 1 || dayNumber > 56) {
      return NextResponse.json({ error: 'Invalid day number' }, { status: 400 });
    }

    const supabase = await getSupabaseClient();
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('day_number', dayNumber)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Course not found' }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ course: data });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
