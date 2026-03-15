'use client'
import { useState, useEffect, useCallback } from 'react'
import { getSupabaseClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Pencil, Trash2, Thermometer } from 'lucide-react'
import { FDA_RANGES, getDefaultRange, type StationType } from '@/lib/fda'

const STATION_TYPES: StationType[] = ['cold', 'hot', 'frozen', 'receiving']

interface Station {
  id: string
  name: string
  type: StationType
  target_min: number
  target_max: number
  check_frequency_hours: number
  active: boolean
}

const EMPTY_FORM = { name: '', type: 'cold' as StationType, target_min: 0, target_max: 41, check_frequency_hours: 2 }

export default function StationsPage() {
  const [stations, setStations] = useState<Station[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingStation, setEditingStation] = useState<Station | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [restaurantId, setRestaurantId] = useState<string | null>(null)

  const loadStations = useCallback(async () => {
    const supabase = getSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const { data: restaurant } = await supabase.from('restaurants').select('id').eq('user_id', session.user.id).single()
    if (!restaurant) return
    setRestaurantId(restaurant.id)
    const { data } = await supabase.from('stations').select('*').eq('restaurant_id', restaurant.id).order('created_at')
    setStations(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { loadStations() }, [loadStations])

  function openAdd() {
    setEditingStation(null)
    setForm(EMPTY_FORM)
    setError('')
    setModalOpen(true)
  }

  function openEdit(station: Station) {
    setEditingStation(station)
    setForm({ name: station.name, type: station.type, target_min: station.target_min, target_max: station.target_max, check_frequency_hours: station.check_frequency_hours })
    setError('')
    setModalOpen(true)
  }

  function handleTypeChange(type: StationType) {
    const ranges = getDefaultRange(type)
    setForm(f => ({ ...f, type, target_min: ranges.target_min, target_max: ranges.target_max }))
  }

  async function handleSave() {
    if (!form.name.trim() || !restaurantId) return
    setSaving(true)
    setError('')
    const supabase = getSupabaseClient()
    const payload = { ...form, restaurant_id: restaurantId }
    const { error: err } = editingStation
      ? await supabase.from('stations').update(form).eq('id', editingStation.id)
      : await supabase.from('stations').insert(payload)
    if (err) { setError(err.message); setSaving(false); return }
    setModalOpen(false)
    await loadStations()
    setSaving(false)
  }

  async function handleToggle(station: Station) {
    const supabase = getSupabaseClient()
    await supabase.from('stations').update({ active: !station.active }).eq('id', station.id)
    await loadStations()
  }

  const typeColors: Record<StationType, string> = {
    cold: 'info',
    hot: 'warning',
    frozen: 'default',
    receiving: 'success',
  } as const

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stations</h1>
          <p className="text-gray-500 text-sm">Manage your temperature monitoring stations</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Station
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>
      ) : stations.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Thermometer className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No stations yet</h3>
            <p className="text-gray-500 mb-6">Add your first temperature monitoring station to get started.</p>
            <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Station</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stations.map(station => (
            <Card key={station.id} className={!station.active ? 'opacity-60' : ''}>
              <CardContent className="pt-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{station.name}</h3>
                    <Badge variant={typeColors[station.type] as any} className="mt-1">
                      {FDA_RANGES[station.type].label}
                    </Badge>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(station)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                      <Pencil className="h-4 w-4 text-gray-500" />
                    </button>
                    <button onClick={() => handleToggle(station)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                      <Trash2 className="h-4 w-4 text-gray-500" />
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Target Range</span>
                    <span className="font-medium text-gray-900">{station.target_min}–{station.target_max}°F</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Check Every</span>
                    <span className="font-medium text-gray-900">{station.check_frequency_hours}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status</span>
                    <Badge variant={station.active ? 'success' : 'default'}>{station.active ? 'Active' : 'Inactive'}</Badge>
                  </div>
                </div>
                <div className="mt-3 text-xs text-gray-400 bg-gray-50 rounded-lg p-2">
                  {FDA_RANGES[station.type].rule}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStation ? 'Edit Station' : 'Add Station'}
      >
        <div className="space-y-4">
          <Input
            label="Station Name"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Walk-In Cooler, Prep Line"
          />
          <Select
            label="Station Type"
            value={form.type}
            onChange={e => handleTypeChange(e.target.value as StationType)}
          >
            {STATION_TYPES.map(t => (
              <option key={t} value={t}>{FDA_RANGES[t].label} — {FDA_RANGES[t].rule}</option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Min Temp (°F)"
              type="number"
              value={form.target_min}
              onChange={e => setForm(f => ({ ...f, target_min: Number(e.target.value) }))}
            />
            <Input
              label="Max Temp (°F)"
              type="number"
              value={form.target_max}
              onChange={e => setForm(f => ({ ...f, target_max: Number(e.target.value) }))}
            />
          </div>
          <Input
            label="Check Frequency (hours)"
            type="number"
            value={form.check_frequency_hours}
            onChange={e => setForm(f => ({ ...f, check_frequency_hours: Number(e.target.value) }))}
            min={0.5}
            step={0.5}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} loading={saving} className="flex-1">
              {editingStation ? 'Save Changes' : 'Add Station'}
            </Button>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="flex-1">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
