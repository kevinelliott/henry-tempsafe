'use client'
import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { AlertTriangle, CheckCircle, Thermometer, Clock, ArrowRight, History } from 'lucide-react'
import Link from 'next/link'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input, Select, Textarea } from '@/components/ui/input'
import { CORRECTIVE_ACTIONS, getTempStatus, type StationType } from '@/lib/fda'
import { formatTemp, timeAgo } from '@/lib/utils'

interface Station {
  id: string
  name: string
  type: StationType
  target_min: number
  target_max: number
  check_frequency_hours: number
}

interface StaffInfo {
  restaurantName: string
  stations: Station[]
  tokenLabel: string
  tokenId: string
}

interface LogEntry {
  stationId: string
  temperature: number
  inRange: boolean
  status: ReturnType<typeof getTempStatus>
}

type AppState = 'loading' | 'invalid' | 'name_entry' | 'logging' | 'out_of_range' | 'done'

export default function StaffLogPage() {
  const params = useParams()
  const token = params.token as string

  const [state, setState] = useState<AppState>('loading')
  const [staffInfo, setStaffInfo] = useState<StaffInfo | null>(null)
  const [staffName, setStaffName] = useState(() => typeof window !== 'undefined' ? localStorage.getItem('staffName') || '' : '')
  const [completedStations, setCompletedStations] = useState<Set<string>>(new Set())
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [tempInput, setTempInput] = useState('')
  const [tempError, setTempError] = useState('')
  const [pendingLog, setPendingLog] = useState<LogEntry | null>(null)
  const [correctiveAction, setCorrectiveAction] = useState('')
  const [correctiveNotes, setCorrectiveNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const loadInfo = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/logs?token=${token}&info=true`)
      if (!res.ok) { setState('invalid'); return }
      const data = await res.json()
      setStaffInfo(data)
      setState(staffName ? 'logging' : 'name_entry')
    } catch {
      setState('invalid')
    }
  }, [token, staffName])

  useEffect(() => { loadInfo() }, [loadInfo])

  function handleNameSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!staffName.trim()) return
    localStorage.setItem('staffName', staffName)
    setState('logging')
  }

  function handleStationTap(station: Station) {
    setSelectedStation(station)
    setTempInput('')
    setTempError('')
  }

  function handleTempSubmit() {
    const temp = parseFloat(tempInput)
    if (isNaN(temp)) { setTempError('Please enter a valid temperature'); return }
    if (temp < -60 || temp > 300) { setTempError('Temperature seems unrealistic. Check your reading.'); return }

    const station = selectedStation!
    const status = getTempStatus(temp, station.target_min, station.target_max, station.type)

    const logEntry: LogEntry = { stationId: station.id, temperature: temp, inRange: status.inRange, status }

    if (!status.inRange) {
      setPendingLog(logEntry)
      setCorrectiveAction('')
      setCorrectiveNotes('')
      setState('out_of_range')
    } else {
      submitLog(logEntry, null, null)
    }
  }

  async function submitLog(log: LogEntry, actionType: string | null, notes: string | null) {
    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await fetch('/api/v1/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          station_id: log.stationId,
          temperature: log.temperature,
          recorded_by: staffName,
          corrective_action_type: actionType,
          corrective_action_notes: notes,
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        setSubmitError(err.error || 'Failed to submit. Try again.')
        setSubmitting(false)
        return
      }
      setCompletedStations(prev => new Set([...prev, log.stationId]))
      setSelectedStation(null)
      setPendingLog(null)
      setState('logging')

      // Check if all stations done
      const newCompleted = new Set([...completedStations, log.stationId])
      if (staffInfo && newCompleted.size >= staffInfo.stations.length) {
        setTimeout(() => setState('done'), 300)
      }
    } catch {
      setSubmitError('Network error. Please try again.')
    }
    setSubmitting(false)
  }

  async function handleCorrectiveSubmit() {
    if (!correctiveAction) { setSubmitError('Please select a corrective action.'); return }
    if (!pendingLog) return
    await submitLog(pendingLog, correctiveAction, correctiveNotes)
  }

  // Loading
  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-3 border-indigo-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  // Invalid token
  if (state === 'invalid') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6 text-center">
        <div>
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Invalid Link</h1>
          <p className="text-gray-400">This staff logging link is invalid or has been disabled.</p>
          <p className="text-gray-500 text-sm mt-2">Contact your manager for a new link.</p>
        </div>
      </div>
    )
  }

  // Name entry
  if (state === 'name_entry') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
        <div className="w-full max-w-sm text-center">
          <Thermometer className="h-16 w-16 text-indigo-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">TempSafe</h1>
          <p className="text-gray-400 mb-8">{staffInfo?.restaurantName}</p>
          <form onSubmit={handleNameSubmit} className="space-y-4">
            <div className="text-left">
              <label className="block text-sm font-medium text-gray-300 mb-2">Your Name</label>
              <input
                type="text"
                value={staffName}
                onChange={e => setStaffName(e.target.value)}
                className="w-full bg-gray-800 text-white border border-gray-600 rounded-xl px-4 py-4 text-lg focus:outline-none focus:border-indigo-500"
                placeholder="Enter your name"
                required
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl text-lg hover:bg-indigo-700 transition-colors"
            >
              Start Logging →
            </button>
          </form>
        </div>
      </div>
    )
  }

  const stations = staffInfo?.stations || []
  const remaining = stations.filter(s => !completedStations.has(s.id))
  const progress = stations.length > 0 ? Math.round((completedStations.size / stations.length) * 100) : 0

  // Done
  if (state === 'done') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6 text-center">
        <div>
          <CheckCircle className="h-20 w-20 text-green-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">All Done! ✓</h1>
          <p className="text-gray-400 mb-2">All {stations.length} stations checked.</p>
          <p className="text-green-400 font-medium mb-8">Shift complete — great work!</p>
          <div className="space-y-3">
            <button
              onClick={() => { setCompletedStations(new Set()); setState('logging') }}
              className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Start New Check Round
            </button>
            <Link
              href={`/log/${token}/history`}
              className="block w-full bg-gray-800 text-gray-300 font-medium py-3 rounded-xl hover:bg-gray-700 transition-colors"
            >
              View Log History
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Main logging view
  return (
    <div className="min-h-screen bg-gray-900 pb-8">
      {/* Header */}
      <div className="bg-gray-800 px-4 py-4 sticky top-0 z-30">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-white font-bold">{staffInfo?.restaurantName}</div>
            <div className="text-gray-400 text-sm">Logged in as {staffName}</div>
          </div>
          <Link href={`/log/${token}/history`} className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-300">
            <History className="h-4 w-4" />
            History
          </Link>
        </div>
        {/* Progress bar */}
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-gray-700 rounded-full h-3 overflow-hidden">
            <div
              className="bg-indigo-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm text-gray-300 font-medium whitespace-nowrap">
            {completedStations.size}/{stations.length} done
          </span>
        </div>
      </div>

      <div className="px-4 pt-6">
        {remaining.length > 0 && (
          <p className="text-gray-400 text-sm mb-4 text-center">Tap a station to log its temperature</p>
        )}

        {/* Stations */}
        <div className="space-y-3">
          {stations.map(station => {
            const done = completedStations.has(station.id)
            return (
              <button
                key={station.id}
                onClick={() => !done && handleStationTap(station)}
                disabled={done}
                className={`w-full rounded-2xl p-5 text-left transition-all ${
                  done
                    ? 'bg-gray-800/50 border border-gray-700 opacity-50 cursor-not-allowed'
                    : 'bg-gray-800 border border-gray-700 hover:border-indigo-500 hover:bg-gray-750 active:scale-98'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white text-lg font-bold">{station.name}</h3>
                    <p className="text-gray-400 text-sm mt-0.5">
                      Target: {station.target_min}–{station.target_max}°F
                    </p>
                    <p className="text-gray-500 text-xs mt-1">Check every {station.check_frequency_hours}h</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {done
                      ? <CheckCircle className="h-8 w-8 text-green-400" />
                      : <ArrowRight className="h-6 w-6 text-indigo-400" />
                    }
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Temperature Entry Modal */}
      {selectedStation && state === 'logging' && (
        <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col">
          {/* Station header */}
          <div className="bg-indigo-600 px-4 py-6 text-center">
            <h2 className="text-2xl font-bold text-white">{selectedStation.name}</h2>
            <p className="text-indigo-200 mt-1">Safe range: {selectedStation.target_min}–{selectedStation.target_max}°F</p>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8">
            <div className="w-full max-w-xs text-center">
              <label className="block text-gray-300 text-lg font-medium mb-4">Enter Temperature (°F)</label>
              <input
                type="number"
                value={tempInput}
                onChange={e => { setTempInput(e.target.value); setTempError('') }}
                className="w-full bg-gray-800 text-white text-5xl font-bold text-center border-2 border-gray-600 rounded-2xl px-4 py-6 focus:outline-none focus:border-indigo-500"
                placeholder="00.0"
                step="0.1"
                autoFocus
                inputMode="decimal"
              />
              {tempError && <p className="text-red-400 text-sm mt-2">{tempError}</p>}
            </div>

            <div className="w-full max-w-xs space-y-3">
              <button
                onClick={handleTempSubmit}
                disabled={!tempInput}
                className="w-full bg-indigo-600 text-white font-bold py-5 rounded-2xl text-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
              >
                Log Temperature
              </button>
              <button
                onClick={() => { setSelectedStation(null); setState('logging') }}
                className="w-full bg-gray-800 text-gray-400 font-medium py-4 rounded-2xl hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OUT OF RANGE — Corrective Action Modal (REQUIRED, cannot dismiss) */}
      {state === 'out_of_range' && pendingLog && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col">
          <div className="bg-red-700 px-4 py-6">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="h-8 w-8 text-white flex-shrink-0" />
              <h2 className="text-2xl font-bold text-white">TEMPERATURE OUT OF RANGE</h2>
            </div>
            <p className="text-red-200 text-lg">
              {selectedStation?.name}: <strong className="text-white">{formatTemp(pendingLog.temperature)}</strong>
            </p>
            <p className="text-red-300 mt-1">{pendingLog.status.message}</p>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
            <div className="bg-red-950 border border-red-800 rounded-2xl p-4 text-center">
              <p className="text-red-200 font-bold text-lg">⚠️ Action Required</p>
              <p className="text-red-400 text-sm mt-1">You must select a corrective action before continuing. This violation is being recorded.</p>
            </div>

            <div className="space-y-2">
              <label className="block text-white font-semibold text-lg mb-3">What action did you take?</label>
              {CORRECTIVE_ACTIONS.map(action => (
                <button
                  key={action.value}
                  onClick={() => setCorrectiveAction(action.value)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    correctiveAction === action.value
                      ? 'border-indigo-500 bg-indigo-900/50 text-white'
                      : 'border-gray-700 bg-gray-800/50 text-gray-300 hover:border-gray-600'
                  }`}
                >
                  <div className="font-bold">{action.label}</div>
                  <div className="text-sm text-gray-400 mt-0.5">{action.description}</div>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-white font-medium mb-2">Additional Notes (optional)</label>
              <textarea
                value={correctiveNotes}
                onChange={e => setCorrectiveNotes(e.target.value)}
                className="w-full bg-gray-800 text-white border border-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 min-h-[80px]"
                placeholder="Describe what happened and what you did..."
              />
            </div>

            {submitError && <p className="text-red-400 text-sm">{submitError}</p>}

            <button
              onClick={handleCorrectiveSubmit}
              disabled={!correctiveAction || submitting}
              className="w-full bg-red-600 text-white font-bold py-5 rounded-2xl text-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-700 transition-colors"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-3">
                  <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  Submitting...
                </span>
              ) : 'Submit Corrective Action'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
