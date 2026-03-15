export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServiceClient } from '@/lib/supabase/server'

function isAdminAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return false
  const token = authHeader.replace('Bearer ', '')
  return token === process.env.SUPABASE_SERVICE_ROLE_KEY
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const service = createSupabaseServiceClient()

  const [
    { count: totalRestaurants },
    { count: totalLogs },
    { count: totalStations },
    { count: violationLogs },
    { count: resolvedViolations },
  ] = await Promise.all([
    service.from('restaurants').select('*', { count: 'exact', head: true }),
    service.from('temp_logs').select('*', { count: 'exact', head: true }),
    service.from('stations').select('*', { count: 'exact', head: true }),
    service.from('temp_logs').select('*', { count: 'exact', head: true }).eq('in_range', false),
    service.from('temp_logs').select('*', { count: 'exact', head: true }).eq('in_range', false).not('corrective_action_type', 'is', null),
  ])

  const complianceRate = totalLogs ? Math.round(((totalLogs - (violationLogs || 0)) / totalLogs) * 100) : 100

  return NextResponse.json({
    total_restaurants: totalRestaurants || 0,
    total_logs: totalLogs || 0,
    total_stations: totalStations || 0,
    violation_logs: violationLogs || 0,
    resolved_violations: resolvedViolations || 0,
    compliance_rate: complianceRate,
  })
}
