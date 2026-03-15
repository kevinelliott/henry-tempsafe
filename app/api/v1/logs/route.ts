export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/lib/supabase/server'
import { isInRange, type StationType } from '@/lib/fda'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const token = searchParams.get('token')
  const isInfo = searchParams.get('info') === 'true'
  const isHistory = searchParams.get('history') === 'true'

  // Token-based access (staff portal)
  if (token) {
    const service = createSupabaseServiceClient()

    const { data: tokenRecord } = await service
      .from('staff_tokens')
      .select('id, restaurant_id, label, active, restaurants(name)')
      .eq('token', token)
      .single()

    if (!tokenRecord || !tokenRecord.active) {
      return NextResponse.json({ error: 'Invalid or inactive token' }, { status: 401 })
    }

    if (isInfo) {
      const { data: stations } = await service
        .from('stations')
        .select('id, name, type, target_min, target_max, check_frequency_hours')
        .eq('restaurant_id', tokenRecord.restaurant_id)
        .eq('active', true)
        .order('created_at')

      return NextResponse.json({
        restaurantName: (tokenRecord.restaurants as any)?.name || 'Restaurant',
        stations: stations || [],
        tokenLabel: tokenRecord.label,
        tokenId: tokenRecord.id,
      })
    }

    if (isHistory) {
      const { data: logs } = await service
        .from('temp_logs')
        .select('*, stations(name)')
        .eq('restaurant_id', tokenRecord.restaurant_id)
        .order('recorded_at', { ascending: false })
        .limit(50)

      return NextResponse.json({
        logs: logs || [],
        restaurantName: (tokenRecord.restaurants as any)?.name || 'Restaurant',
      })
    }

    return NextResponse.json({ error: 'Specify info=true or history=true' }, { status: 400 })
  }

  // Authenticated access
  const supabase = createSupabaseServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: restaurant } = await supabase.from('restaurants').select('id').eq('user_id', session.user.id).single()
  if (!restaurant) return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })

  let query = supabase
    .from('temp_logs')
    .select('*, stations(name, type)')
    .eq('restaurant_id', restaurant.id)
    .order('recorded_at', { ascending: false })
    .limit(200)

  const stationId = searchParams.get('station_id')
  const inRange = searchParams.get('in_range')
  const startDate = searchParams.get('start_date')
  const endDate = searchParams.get('end_date')

  if (stationId) query = query.eq('station_id', stationId)
  if (inRange !== null && inRange !== '') query = query.eq('in_range', inRange === 'true')
  if (startDate) query = query.gte('recorded_at', startDate)
  if (endDate) query = query.lte('recorded_at', endDate + 'T23:59:59')

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { token, station_id, temperature, recorded_by, corrective_action_type, corrective_action_notes } = body

  if (!token || !station_id || temperature === undefined || !recorded_by) {
    return NextResponse.json({ error: 'token, station_id, temperature, and recorded_by are required' }, { status: 400 })
  }

  const service = createSupabaseServiceClient()

  // Validate token
  const { data: tokenRecord } = await service
    .from('staff_tokens')
    .select('id, restaurant_id, active')
    .eq('token', token)
    .single()

  if (!tokenRecord || !tokenRecord.active) {
    return NextResponse.json({ error: 'Invalid or inactive token' }, { status: 401 })
  }

  // Get station
  const { data: station } = await service.from('stations').select('*').eq('id', station_id).single()
  if (!station) return NextResponse.json({ error: 'Station not found' }, { status: 404 })

  // Verify station belongs to this restaurant
  if (station.restaurant_id !== tokenRecord.restaurant_id) {
    return NextResponse.json({ error: 'Station does not belong to this restaurant' }, { status: 403 })
  }

  const inRange = isInRange(Number(temperature), station.target_min, station.target_max, station.type as StationType)

  // HARD ENFORCEMENT: out-of-range requires corrective action
  if (!inRange && !corrective_action_type) {
    return NextResponse.json({
      error: 'Temperature is out of range. corrective_action_type is required.',
      requires_corrective_action: true,
      in_range: false,
      temperature: Number(temperature),
      target_min: station.target_min,
      target_max: station.target_max,
    }, { status: 422 })
  }

  const { data: log, error } = await service.from('temp_logs').insert({
    station_id,
    restaurant_id: tokenRecord.restaurant_id,
    temperature: Number(temperature),
    in_range: inRange,
    recorded_by,
    staff_token_id: tokenRecord.id,
    corrective_action_type: inRange ? null : corrective_action_type,
    corrective_action_notes: inRange ? null : (corrective_action_notes || null),
  }).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ log, in_range: inRange, requires_corrective_action: false }, { status: 201 })
}
