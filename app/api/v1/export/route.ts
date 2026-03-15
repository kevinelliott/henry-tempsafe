export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = createSupabaseServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: restaurant } = await supabase.from('restaurants').select('id, name').eq('user_id', session.user.id).single()
  if (!restaurant) return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })

  const { searchParams } = new URL(req.url)
  const startDate = searchParams.get('start_date')
  const endDate = searchParams.get('end_date')
  const stationId = searchParams.get('station_id')

  let query = supabase
    .from('temp_logs')
    .select('*, stations(name, type, target_min, target_max)')
    .eq('restaurant_id', restaurant.id)
    .order('recorded_at', { ascending: false })

  if (startDate) query = query.gte('recorded_at', startDate)
  if (endDate) query = query.lte('recorded_at', endDate + 'T23:59:59')
  if (stationId) query = query.eq('station_id', stationId)

  const { data: logs, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const CORRECTIVE_LABELS: Record<string, string> = {
    discarded: 'Food Discarded', reheated: 'Reheated', moved: 'Moved to Safe Storage',
    equipment_serviced: 'Equipment Serviced', cooled_down: 'Cooled Down', other: 'Other',
  }

  const rows = [
    ['Restaurant', 'Station', 'Station Type', 'Date/Time', 'Temperature (°F)', 'In Range', 'Corrective Action', 'Notes', 'Recorded By'],
    ...(logs || []).map(log => [
      restaurant.name,
      (log.stations as any)?.name || '',
      (log.stations as any)?.type || '',
      new Date(log.recorded_at).toLocaleString('en-US'),
      log.temperature.toString(),
      log.in_range ? 'YES' : 'NO',
      log.corrective_action_type ? (CORRECTIVE_LABELS[log.corrective_action_type] || log.corrective_action_type) : '',
      log.corrective_action_notes || '',
      log.recorded_by,
    ]),
  ]

  const csv = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="tempsafe-logs-${startDate || 'all'}-to-${endDate || 'all'}.csv"`,
    },
  })
}
