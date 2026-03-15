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
  const { data: restaurants, error } = await service
    .from('restaurants')
    .select('id, name, created_at, user_id')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ restaurants })
}
