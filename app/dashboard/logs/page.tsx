'use client'
import { useState, useEffect, useCallback } from 'react'
import { getSupabaseClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input, Select } from '@/components/ui/input'
import { CheckCircle, AlertTriangle, Filter } from 'lucide-react'
import { formatDate, formatTemp } from '@/lib/utils'

interface Log {
  id: string
  temperature: number
  in_range: boolean
  recorded_by: string
  corrective_action_type: string | null
  corrective_action_notes: string | null
  recorded_at: string
  stations: { name: string; type: string } | null
}

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ station: '', inRange: '', startDate: '', endDate: '' })
  const [stations, setStations] = useState<Array<{ id: string; name: string }>>([])
  const [restaurantId, setRestaurantId] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    const supabase = getSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const { data: restaurant } = await supabase.from('restaurants').select('id').eq('user_id', session.user.id).single()
    if (!restaurant) return
    setRestaurantId(restaurant.id)
    const { data: stData } = await supabase.from('stations').select('id, name').eq('restaurant_id', restaurant.id)
    setStations(stData || [])

    let query = supabase
      .from('temp_logs')
      .select('*, stations(name, type)')
      .eq('restaurant_id', restaurant.id)
      .order('recorded_at', { ascending: false })
      .limit(200)

    if (filters.station) query = query.eq('station_id', filters.station)
    if (filters.inRange !== '') query = query.eq('in_range', filters.inRange === 'true')
    if (filters.startDate) query = query.gte('recorded_at', filters.startDate)
    if (filters.endDate) query = query.lte('recorded_at', filters.endDate + 'T23:59:59')

    const { data } = await query
    setLogs((data || []) as Log[])
    setLoading(false)
  }, [filters])

  useEffect(() => { loadData() }, [loadData])

  const corrective_action_labels: Record<string, string> = {
    discarded: 'Discarded', reheated: 'Reheated', moved: 'Moved',
    equipment_serviced: 'Equipment Serviced', cooled_down: 'Cooled Down', other: 'Other',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Temperature Logs</h1>
        <p className="text-gray-500 text-sm">Complete audit trail of all temperature readings</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-3 items-end">
            <Filter className="h-4 w-4 text-gray-400 mb-2" />
            <Select
              value={filters.station}
              onChange={e => setFilters(f => ({ ...f, station: e.target.value }))}
              className="w-44"
            >
              <option value="">All Stations</option>
              {stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Select
              value={filters.inRange}
              onChange={e => setFilters(f => ({ ...f, inRange: e.target.value }))}
              className="w-36"
            >
              <option value="">All Results</option>
              <option value="true">In Range ✅</option>
              <option value="false">Out of Range ⚠️</option>
            </Select>
            <Input
              type="date"
              value={filters.startDate}
              onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))}
              className="w-36"
            />
            <span className="text-gray-400 mb-2">→</span>
            <Input
              type="date"
              value={filters.endDate}
              onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))}
              className="w-36"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{logs.length} log entries</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Station</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Temp</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Corrective Action</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Recorded By</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map(log => (
                  <tr key={log.id} className={`hover:bg-gray-50 ${!log.in_range ? 'bg-red-50/30' : ''}`}>
                    <td className="px-6 py-3 text-sm font-medium text-gray-900">{log.stations?.name || '—'}</td>
                    <td className="px-6 py-3 text-sm font-bold text-gray-900">{formatTemp(log.temperature)}</td>
                    <td className="px-6 py-3">
                      {log.in_range
                        ? <CheckCircle className="h-4 w-4 text-green-500" />
                        : <AlertTriangle className="h-4 w-4 text-red-500" />
                      }
                    </td>
                    <td className="px-6 py-3 text-sm">
                      {log.corrective_action_type ? (
                        <div>
                          <Badge variant="warning">{corrective_action_labels[log.corrective_action_type] || log.corrective_action_type}</Badge>
                          {log.corrective_action_notes && (
                            <p className="text-xs text-gray-500 mt-0.5">{log.corrective_action_notes}</p>
                          )}
                        </div>
                      ) : !log.in_range ? (
                        <Badge variant="danger">Action Missing</Badge>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-600">{log.recorded_by}</td>
                    <td className="px-6 py-3 text-sm text-gray-500">{formatDate(log.recorded_at)}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">No logs found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
