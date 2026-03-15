'use client'
import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { AlertTriangle, CheckCircle, ArrowLeft, Thermometer } from 'lucide-react'
import { formatDate, formatTemp } from '@/lib/utils'

interface Log {
  id: string
  temperature: number
  in_range: boolean
  recorded_by: string
  corrective_action_type: string | null
  corrective_action_notes: string | null
  recorded_at: string
  stations: { name: string } | null
}

export default function LogHistoryPage() {
  const params = useParams()
  const token = params.token as string
  const [logs, setLogs] = useState<Log[]>([])
  const [loading, setLoading] = useState(true)
  const [restaurantName, setRestaurantName] = useState('')

  const loadHistory = useCallback(async () => {
    const res = await fetch(`/api/v1/logs?token=${token}&history=true`)
    if (res.ok) {
      const data = await res.json()
      setLogs(data.logs || [])
      setRestaurantName(data.restaurantName || '')
    }
    setLoading(false)
  }, [token])

  useEffect(() => { loadHistory() }, [loadHistory])

  const corrective_labels: Record<string, string> = {
    discarded: 'Discarded', reheated: 'Reheated', moved: 'Moved',
    equipment_serviced: 'Equipment Serviced', cooled_down: 'Cooled Down', other: 'Other',
  }

  return (
    <div className="min-h-screen bg-gray-900 pb-8">
      <div className="bg-gray-800 px-4 py-4 sticky top-0">
        <div className="flex items-center gap-3">
          <Link href={`/log/${token}`} className="p-2 rounded-lg hover:bg-gray-700 transition-colors">
            <ArrowLeft className="h-5 w-5 text-gray-300" />
          </Link>
          <div>
            <div className="text-white font-bold">Log History</div>
            <div className="text-gray-400 text-xs">{restaurantName}</div>
          </div>
        </div>
      </div>

      <div className="px-4 pt-6">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin h-8 w-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-16">
            <Thermometer className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No logs recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map(log => (
              <div
                key={log.id}
                className={`rounded-2xl p-4 border ${log.in_range ? 'bg-gray-800 border-gray-700' : 'bg-red-950 border-red-800'}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-white font-bold text-lg">{log.stations?.name || 'Station'}</div>
                    <div className="text-gray-400 text-xs">{log.recorded_by} · {formatDate(log.recorded_at)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xl font-bold ${log.in_range ? 'text-white' : 'text-red-400'}`}>
                      {formatTemp(log.temperature)}
                    </span>
                    {log.in_range
                      ? <CheckCircle className="h-6 w-6 text-green-400" />
                      : <AlertTriangle className="h-6 w-6 text-red-400" />
                    }
                  </div>
                </div>
                {!log.in_range && (
                  <div className="mt-2 pt-2 border-t border-red-800">
                    {log.corrective_action_type ? (
                      <div>
                        <span className="text-xs font-bold text-red-300 uppercase">Corrective Action: </span>
                        <span className="text-xs text-red-200">{corrective_labels[log.corrective_action_type] || log.corrective_action_type}</span>
                        {log.corrective_action_notes && (
                          <p className="text-xs text-red-400 mt-0.5">{log.corrective_action_notes}</p>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-red-400 font-medium">⚠️ No corrective action on record</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
