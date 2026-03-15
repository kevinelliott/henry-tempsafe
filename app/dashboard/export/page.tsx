'use client'
import { useState, useEffect, useCallback } from 'react'
import { getSupabaseClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Download, FileText } from 'lucide-react'

export default function ExportPage() {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30)
    return d.toISOString().split('T')[0]
  })
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0])
  const [stationId, setStationId] = useState('')
  const [stations, setStations] = useState<Array<{ id: string; name: string }>>([])
  const [downloading, setDownloading] = useState(false)

  const loadStations = useCallback(async () => {
    const supabase = getSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const { data: restaurant } = await supabase.from('restaurants').select('id').eq('user_id', session.user.id).single()
    if (!restaurant) return
    const { data } = await supabase.from('stations').select('id, name').eq('restaurant_id', restaurant.id)
    setStations(data || [])
  }, [])

  useEffect(() => { loadStations() }, [loadStations])

  async function handleExport() {
    setDownloading(true)
    const params = new URLSearchParams({ start_date: startDate, end_date: endDate })
    if (stationId) params.set('station_id', stationId)
    const res = await fetch(`/api/v1/export?${params}`)
    if (res.ok) {
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `tempsafe-logs-${startDate}-to-${endDate}.csv`
      a.click()
      URL.revokeObjectURL(url)
    }
    setDownloading(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Export Logs</h1>
        <p className="text-gray-500 text-sm">Download temperature logs as CSV for health inspections</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Export Options</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
              />
            </div>
            <Select
              label="Station (optional)"
              value={stationId}
              onChange={e => setStationId(e.target.value)}
            >
              <option value="">All Stations</option>
              {stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Button onClick={handleExport} loading={downloading} className="w-full" size="lg">
              <Download className="h-5 w-5" />
              Download CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>What's Included</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              {[
                ['Date & Time', 'Exact timestamp of each reading'],
                ['Station Name', 'Which station was checked'],
                ['Temperature', 'Recorded temperature in °F'],
                ['In Range', 'Yes/No per FDA standards'],
                ['Recorded By', 'Staff member who logged it'],
                ['Corrective Action', 'Action taken for violations'],
                ['Notes', 'Any corrective action notes'],
              ].map(([field, desc]) => (
                <div key={field} className="flex gap-3">
                  <FileText className="h-4 w-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-gray-900">{field}</span>
                    <span className="text-gray-500"> — {desc}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
              <strong>Health Inspector Ready:</strong> This CSV format is accepted by all major health departments and HACCP auditors.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
