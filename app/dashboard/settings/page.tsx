'use client'
import { useState, useEffect, useCallback } from 'react'
import { getSupabaseClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle } from 'lucide-react'

const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Phoenix', 'America/Anchorage', 'Pacific/Honolulu',
]

const PLAN_FEATURES = {
  free: ['1 restaurant', '3 stations', 'Staff logging', 'CSV export'],
  pro: ['1 restaurant', 'Unlimited stations', 'API access', 'Email support'],
  enterprise: ['Unlimited restaurants', 'Unlimited stations', 'API access', 'Priority support'],
}

export default function SettingsPage() {
  const [form, setForm] = useState({ name: '', address: '', timezone: 'America/New_York' })
  const [profile, setProfile] = useState({ plan: 'free', email: '', full_name: '' })
  const [restaurantId, setRestaurantId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState(false)

  const loadData = useCallback(async () => {
    const supabase = getSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const [{ data: restaurant }, { data: profileData }] = await Promise.all([
      supabase.from('restaurants').select('*').eq('user_id', session.user.id).single(),
      supabase.from('profiles').select('*').eq('id', session.user.id).single(),
    ])
    if (restaurant) {
      setRestaurantId(restaurant.id)
      setForm({ name: restaurant.name, address: restaurant.address || '', timezone: restaurant.timezone || 'America/New_York' })
    }
    if (profileData) {
      setProfile({ plan: profileData.plan || 'free', email: profileData.email || session.user.email || '', full_name: profileData.full_name || '' })
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  async function handleSave() {
    if (!restaurantId) return
    setSaving(true)
    const supabase = getSupabaseClient()
    await supabase.from('restaurants').update(form).eq('id', restaurantId)
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  async function handleUpgrade(plan: 'pro' | 'enterprise') {
    setUpgrading(true)
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan }),
    })
    const { url } = await res.json()
    if (url) window.location.href = url
    setUpgrading(false)
  }

  async function handleManageBilling() {
    const res = await fetch('/api/stripe/portal', { method: 'POST' })
    const { url } = await res.json()
    if (url) window.location.href = url
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm">Restaurant info and account settings</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Restaurant Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Restaurant Name"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Joe's Diner"
          />
          <Input
            label="Address"
            value={form.address}
            onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
            placeholder="123 Main St, City, State"
          />
          <Select
            label="Timezone"
            value={form.timezone}
            onChange={e => setForm(f => ({ ...f, timezone: e.target.value }))}
          >
            {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz.replace('America/', '').replace('_', ' ')}</option>)}
          </Select>
          <Button onClick={handleSave} loading={saving}>
            {saved ? <><CheckCircle className="h-4 w-4 text-green-300" /> Saved!</> : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Subscription</CardTitle>
            <Badge variant={profile.plan === 'free' ? 'default' : 'info'} className="capitalize">{profile.plan}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-3">Current plan features:</p>
            <ul className="space-y-1.5">
              {(PLAN_FEATURES[profile.plan as keyof typeof PLAN_FEATURES] || PLAN_FEATURES.free).map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          {profile.plan === 'free' && (
            <div className="space-y-2">
              <Button onClick={() => handleUpgrade('pro')} loading={upgrading} className="w-full">
                Upgrade to Pro — $19/mo
              </Button>
              <Button variant="outline" onClick={() => handleUpgrade('enterprise')} loading={upgrading} className="w-full">
                Upgrade to Enterprise — $49/mo
              </Button>
            </div>
          )}
          {profile.plan !== 'free' && (
            <Button variant="outline" onClick={handleManageBilling} className="w-full">
              Manage Billing
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
