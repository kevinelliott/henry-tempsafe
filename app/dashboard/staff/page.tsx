'use client'
import { useState, useEffect, useCallback } from 'react'
import { getSupabaseClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Copy, QrCode, Trash2, Check, Users } from 'lucide-react'
import { getAppUrl } from '@/lib/utils'

interface StaffToken {
  id: string
  token: string
  label: string
  active: boolean
  created_at: string
}

export default function StaffPage() {
  const [tokens, setTokens] = useState<StaffToken[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [label, setLabel] = useState('')
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [restaurantId, setRestaurantId] = useState<string | null>(null)

  const loadTokens = useCallback(async () => {
    const supabase = getSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const { data: restaurant } = await supabase.from('restaurants').select('id').eq('user_id', session.user.id).single()
    if (!restaurant) return
    setRestaurantId(restaurant.id)
    const { data } = await supabase.from('staff_tokens').select('*').eq('restaurant_id', restaurant.id).order('created_at', { ascending: false })
    setTokens(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { loadTokens() }, [loadTokens])

  async function handleCreate() {
    if (!label.trim() || !restaurantId) return
    setSaving(true)
    const supabase = getSupabaseClient()
    await supabase.from('staff_tokens').insert({ restaurant_id: restaurantId, label: label.trim() })
    setModalOpen(false)
    setLabel('')
    await loadTokens()
    setSaving(false)
  }

  async function handleToggle(token: StaffToken) {
    const supabase = getSupabaseClient()
    await supabase.from('staff_tokens').update({ active: !token.active }).eq('id', token.id)
    await loadTokens()
  }

  function getLogUrl(token: string) {
    return `${getAppUrl()}/log/${token}`
  }

  async function handleCopy(token: string) {
    await navigator.clipboard.writeText(getLogUrl(token))
    setCopied(token)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff Access</h1>
          <p className="text-gray-500 text-sm">Manage staff logging links — no login required for staff</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New Token
        </Button>
      </div>

      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm text-indigo-800">
        <strong>How it works:</strong> Each staff token generates a unique URL like <code className="font-mono bg-indigo-100 px-1.5 py-0.5 rounded">/log/[token]</code>. 
        Staff can bookmark it or scan a QR code. No login required — just tap and log temperatures.
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>
      ) : tokens.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No staff tokens yet</h3>
            <p className="text-gray-500 mb-6">Create a token to give staff access to the logging portal.</p>
            <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Create Token</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tokens.map(token => (
            <Card key={token.id} className={!token.active ? 'opacity-60' : ''}>
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{token.label}</h3>
                      <Badge variant={token.active ? 'success' : 'default'}>{token.active ? 'Active' : 'Disabled'}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded font-mono truncate">
                        {getLogUrl(token.token)}
                      </code>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(token.token)}
                    >
                      {copied === token.token ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                      {copied === token.token ? 'Copied!' : 'Copy Link'}
                    </Button>
                    <a
                      href={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(getLogUrl(token.token))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <QrCode className="h-4 w-4" />
                      QR Code
                    </a>
                    <button
                      onClick={() => handleToggle(token)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title={token.active ? 'Disable token' : 'Enable token'}
                    >
                      <Trash2 className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Staff Token">
        <div className="space-y-4">
          <Input
            label="Token Label"
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="e.g. Morning Shift, Kitchen Staff, Jane"
          />
          <p className="text-sm text-gray-500">
            A unique URL will be generated. Share it with your staff or print it as a QR code.
          </p>
          <div className="flex gap-3 pt-2">
            <Button onClick={handleCreate} loading={saving} className="flex-1">Create Token</Button>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
