export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/lib/supabase/server'
import { isInRange, type StationType } from '@/lib/fda'

const MCP_TOOLS = [
  {
    name: 'get_compliance_status',
    description: 'Returns current compliance score, overdue checks, and recent violations for a restaurant.',
    inputSchema: {
      type: 'object',
      properties: { restaurant_id: { type: 'string', description: 'Restaurant ID' } },
      required: ['restaurant_id'],
    },
  },
  {
    name: 'log_temperature',
    description: 'Log a temperature reading via token. Validates range and returns corrective action requirement.',
    inputSchema: {
      type: 'object',
      properties: {
        token: { type: 'string' },
        station_id: { type: 'string' },
        temperature: { type: 'number' },
        recorded_by: { type: 'string' },
        corrective_action_type: { type: 'string', enum: ['discarded', 'reheated', 'moved', 'equipment_serviced', 'cooled_down', 'other'] },
        corrective_action_notes: { type: 'string' },
      },
      required: ['token', 'station_id', 'temperature', 'recorded_by'],
    },
  },
  {
    name: 'list_stations',
    description: 'List all active stations with their current compliance status.',
    inputSchema: {
      type: 'object',
      properties: { restaurant_id: { type: 'string' } },
      required: ['restaurant_id'],
    },
  },
  {
    name: 'get_logs',
    description: 'Retrieve temperature logs with optional filters.',
    inputSchema: {
      type: 'object',
      properties: {
        restaurant_id: { type: 'string' },
        station_id: { type: 'string' },
        start_date: { type: 'string' },
        end_date: { type: 'string' },
        in_range: { type: 'boolean' },
        limit: { type: 'number', default: 50 },
      },
      required: ['restaurant_id'],
    },
  },
]

export async function GET() {
  return NextResponse.json({ tools: MCP_TOOLS, version: '1.0', name: 'TempSafe MCP' })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { tool, parameters } = body

  const service = createSupabaseServiceClient()

  try {
    if (tool === 'get_compliance_status') {
      const { restaurant_id } = parameters
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

      const [{ data: stations }, { data: logs }] = await Promise.all([
        service.from('stations').select('*').eq('restaurant_id', restaurant_id).eq('active', true),
        service.from('temp_logs').select('*').eq('restaurant_id', restaurant_id).gte('recorded_at', since),
      ])

      const now = Date.now()
      const overdueStations = (stations || []).filter((station: any) => {
        const lastLog = (logs || []).filter((l: any) => l.station_id === station.id).sort((a: any, b: any) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime())[0]
        if (!lastLog) return true
        const hoursAgo = (now - new Date(lastLog.recorded_at).getTime()) / (1000 * 60 * 60)
        return hoursAgo > station.check_frequency_hours
      })

      const violations = (logs || []).filter((l: any) => !l.in_range)
      const unresolvedViolations = violations.filter((l: any) => !l.corrective_action_type)
      const score = Math.max(0, 100 - (unresolvedViolations.length * 10) - (violations.length * 2))

      return NextResponse.json({
        compliance_score: Math.min(100, score),
        overdue_stations: overdueStations.map((s: any) => ({ id: s.id, name: s.name })),
        violations_24h: violations.length,
        unresolved_violations: unresolvedViolations.length,
        total_logs_24h: (logs || []).length,
      })
    }

    if (tool === 'log_temperature') {
      const { token, station_id, temperature, recorded_by, corrective_action_type, corrective_action_notes } = parameters

      const { data: tokenRecord } = await service.from('staff_tokens').select('id, restaurant_id, active').eq('token', token).single()
      if (!tokenRecord?.active) return NextResponse.json({ error: 'Invalid token' }, { status: 401 })

      const { data: station } = await service.from('stations').select('*').eq('id', station_id).single()
      if (!station) return NextResponse.json({ error: 'Station not found' }, { status: 404 })

      const inRange = isInRange(temperature, station.target_min, station.target_max, station.type as StationType)
      if (!inRange && !corrective_action_type) {
        return NextResponse.json({ requires_corrective_action: true, in_range: false }, { status: 422 })
      }

      const { data: log } = await service.from('temp_logs').insert({
        station_id, restaurant_id: tokenRecord.restaurant_id,
        temperature, in_range: inRange, recorded_by,
        staff_token_id: tokenRecord.id,
        corrective_action_type: inRange ? null : corrective_action_type,
        corrective_action_notes: inRange ? null : corrective_action_notes,
      }).select().single()

      return NextResponse.json({ log, in_range: inRange })
    }

    if (tool === 'list_stations') {
      const { restaurant_id } = parameters
      const { data } = await service.from('stations').select('*').eq('restaurant_id', restaurant_id).eq('active', true)
      return NextResponse.json({ stations: data || [] })
    }

    if (tool === 'get_logs') {
      const { restaurant_id, station_id, start_date, end_date, in_range, limit = 50 } = parameters
      let query = service.from('temp_logs').select('*, stations(name)').eq('restaurant_id', restaurant_id).order('recorded_at', { ascending: false }).limit(limit)
      if (station_id) query = query.eq('station_id', station_id)
      if (in_range !== undefined) query = query.eq('in_range', in_range)
      if (start_date) query = query.gte('recorded_at', start_date)
      if (end_date) query = query.lte('recorded_at', end_date)
      const { data } = await query
      return NextResponse.json({ logs: data || [] })
    }

    return NextResponse.json({ error: `Unknown tool: ${tool}` }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
