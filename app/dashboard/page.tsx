import { createSupabaseServerClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, CheckCircle, Clock, Thermometer, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { formatDate, formatTemp, timeAgo } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Dashboard' }

async function getComplianceScore(restaurantId: string, supabase: ReturnType<typeof createSupabaseServerClient>) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { data: logs } = await supabase
    .from('temp_logs')
    .select('in_range, corrective_action_type')
    .eq('restaurant_id', restaurantId)
    .gte('recorded_at', since)

  if (!logs || logs.length === 0) return 100
  const violations = logs.filter(l => !l.in_range).length
  const resolvedViolations = logs.filter(l => !l.in_range && l.corrective_action_type).length
  const unresolved = violations - resolvedViolations
  const score = Math.max(0, 100 - (unresolved * 10) - (violations * 2))
  return Math.min(100, score)
}

export default async function DashboardPage() {
  const supabase = createSupabaseServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return null

  const { data: restaurant } = await supabase
    .from('restaurants')
    .select('*')
    .eq('user_id', session.user.id)
    .single()

  if (!restaurant) {
    return (
      <div className="text-center py-20">
        <Thermometer className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to TempSafe!</h2>
        <p className="text-gray-600 mb-6">Let's set up your restaurant to get started.</p>
        <Link href="/dashboard/settings" className="bg-indigo-600 text-white font-medium px-6 py-3 rounded-xl hover:bg-indigo-700">
          Set Up Restaurant
        </Link>
      </div>
    )
  }

  const complianceScore = await getComplianceScore(restaurant.id, supabase)
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

  const [stationsResult, logsResult, overdueResult] = await Promise.all([
    supabase.from('stations').select('*').eq('restaurant_id', restaurant.id).eq('active', true),
    supabase.from('temp_logs').select('*, stations(name, type, target_min, target_max)').eq('restaurant_id', restaurant.id).order('recorded_at', { ascending: false }).limit(10),
    supabase.from('temp_logs').select('station_id, recorded_at').eq('restaurant_id', restaurant.id).gte('recorded_at', since24h),
  ])

  const stations = stationsResult.data || []
  const logs = logsResult.data || []
  const recentLogs = overdueResult.data || []

  // Find overdue stations
  const now = Date.now()
  const overdueStations = stations.filter(station => {
    const lastLog = recentLogs.filter(l => l.station_id === station.id).sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime())[0]
    if (!lastLog) return true
    const hoursAgo = (now - new Date(lastLog.recorded_at).getTime()) / (1000 * 60 * 60)
    return hoursAgo > station.check_frequency_hours
  })

  const violations24h = logs.filter(l => !l.in_range).length
  const logsToday = logs.length

  const scoreColor = complianceScore >= 80 ? 'text-green-600' : complianceScore >= 60 ? 'text-yellow-500' : 'text-red-600'
  const scoreRing = complianceScore >= 80 ? 'stroke-green-500' : complianceScore >= 60 ? 'stroke-yellow-500' : 'stroke-red-500'

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{restaurant.name}</h1>
          <p className="text-gray-500 text-sm mt-0.5">Compliance Dashboard</p>
        </div>
        <Link href="/dashboard/staff" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          Staff Log Links →
        </Link>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Compliance Score Gauge */}
        <Card className="col-span-2 md:col-span-1">
          <CardContent className="pt-6 text-center">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="40" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle
                  cx="48" cy="48" r="40"
                  fill="none"
                  className={scoreRing}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - complianceScore / 100)}`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={`text-2xl font-extrabold ${scoreColor}`}>{complianceScore}</span>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700">Compliance Score</p>
            <p className="text-xs text-gray-500">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Stations Active</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stations.length}</p>
              </div>
              <div className="bg-indigo-50 p-2 rounded-lg">
                <Thermometer className="h-5 w-5 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Logs Today</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{logsToday}</p>
              </div>
              <div className="bg-green-50 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Violations</p>
                <p className={`text-3xl font-bold mt-1 ${violations24h > 0 ? 'text-red-600' : 'text-gray-900'}`}>{violations24h}</p>
              </div>
              <div className={`${violations24h > 0 ? 'bg-red-50' : 'bg-gray-50'} p-2 rounded-lg`}>
                <AlertTriangle className={`h-5 w-5 ${violations24h > 0 ? 'text-red-600' : 'text-gray-400'}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Alerts */}
      {overdueStations.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <h3 className="font-semibold text-red-800">{overdueStations.length} Station{overdueStations.length > 1 ? 's' : ''} Overdue for Checks</h3>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
            {overdueStations.map(station => (
              <div key={station.id} className="flex items-center gap-2 bg-red-100 rounded-lg px-3 py-2 text-sm text-red-800">
                <Clock className="h-4 w-4 flex-shrink-0" />
                <span className="font-medium">{station.name}</span>
                <span className="text-red-600 text-xs">every {station.check_frequency_hours}h</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Station Status */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Station Status</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {stations.length === 0 ? (
              <div className="px-6 py-8 text-center text-gray-500">
                <p className="mb-2">No stations yet.</p>
                <Link href="/dashboard/stations" className="text-indigo-600 text-sm font-medium hover:text-indigo-700">Add your first station →</Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {stations.map(station => {
                  const isOverdue = overdueStations.some(s => s.id === station.id)
                  return (
                    <div key={station.id} className="flex items-center justify-between px-6 py-3">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{station.name}</p>
                        <p className="text-xs text-gray-500">{station.target_min}–{station.target_max}°F</p>
                      </div>
                      {isOverdue
                        ? <Badge variant="danger">Overdue</Badge>
                        : <Badge variant="success">Current</Badge>
                      }
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row flex items-center justify-between">
            <CardTitle>Recent Logs</CardTitle>
            <Link href="/dashboard/logs" className="text-xs text-indigo-600 hover:text-indigo-700">View all →</Link>
          </CardHeader>
          <CardContent className="p-0">
            {logs.length === 0 ? (
              <div className="px-6 py-8 text-center text-gray-500 text-sm">No logs yet.</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {logs.slice(0, 6).map(log => (
                  <div key={log.id} className="flex items-center justify-between px-6 py-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {(log as any).stations?.name || 'Station'}
                        <span className="ml-2 font-bold">{formatTemp(log.temperature)}</span>
                      </p>
                      <p className="text-xs text-gray-500">{log.recorded_by} · {timeAgo(log.recorded_at)}</p>
                    </div>
                    {log.in_range
                      ? <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                      : <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
                    }
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
