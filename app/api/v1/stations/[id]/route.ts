export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createSupabaseServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: station, error } = await supabase.from('stations').select('*').eq('id', params.id).single()
  if (error || !station) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { data: recentLogs } = await supabase.from('temp_logs').select('*').eq('station_id', params.id).order('recorded_at', { ascending: false }).limit(20)
  return NextResponse.json({ station, recent_logs: recentLogs || [] })
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createSupabaseServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { name, target_min, target_max, check_frequency_hours, active } = body

  const updates: Record<string, unknown> = {}
  if (name !== undefined) updates.name = name
  if (target_min !== undefined) updates.target_min = target_min
  if (target_max !== undefined) updates.target_max = target_max
  if (check_frequency_hours !== undefined) updates.check_frequency_hours = check_frequency_hours
  if (active !== undefined) updates.active = active

  const { data, error } = await supabase.from('stations').update(updates).eq('id', params.id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createSupabaseServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { error } = await supabase.from('stations').update({ active: false }).eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
