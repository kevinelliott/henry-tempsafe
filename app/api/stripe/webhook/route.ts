export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { createSupabaseServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: any
  try {
    const stripe = getStripe()
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 })
  }

  const service = createSupabaseServiceClient()

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const { user_id, plan } = session.metadata || {}
    if (user_id && plan) {
      await service.from('profiles').update({
        plan,
        stripe_customer_id: session.customer,
        stripe_subscription_id: session.subscription,
        updated_at: new Date().toISOString(),
      }).eq('id', user_id)
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object
    await service.from('profiles').update({
      plan: 'free',
      stripe_subscription_id: null,
      updated_at: new Date().toISOString(),
    }).eq('stripe_subscription_id', subscription.id)
  }

  if (event.type === 'customer.subscription.updated') {
    const subscription = event.data.object
    const status = subscription.status
    if (status === 'active') {
      // Subscription renewed
    } else if (status === 'past_due' || status === 'canceled') {
      await service.from('profiles').update({
        plan: 'free',
        updated_at: new Date().toISOString(),
      }).eq('stripe_subscription_id', subscription.id)
    }
  }

  return NextResponse.json({ received: true })
}
