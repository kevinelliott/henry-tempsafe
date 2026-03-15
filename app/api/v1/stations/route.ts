export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getDefaultRange } from '@/lib/fda'

export async function GET(req: NextRequest) {
  const supabase = createSupabaseServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: restaurant } = await supabase.from('restaurants').select('id').eq('user_id', session.user.id).single()
  if (!restaurant) return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })

  const { data, error } = await supabase.from('stations').select('*').eq('restaurant_id', restaurant.id).order('created_at')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const supabase = createSupabaseServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: restaurant } = await supabase.from('restaurants').select('id').eq('user_id', session.user.id).single()
  if (!restaurant) return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })

  const body = await req.json()
  const { name, type, target_min, target_max, check_frequency_hours = 2 } = body

  if (!name || !type) return NextResponse.json({ error: 'name and type required' }, { status: 400 })

  const ranges = (target_min !== undefined && target_max !== undefined) ? { target_min, target_max } : getDefaultRange(type)

  const { data, error } = await supabase.from('stations').insert({
    restaurant_id: restaurant.id, name, type, ...ranges, check_frequency_hours,
  }).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
