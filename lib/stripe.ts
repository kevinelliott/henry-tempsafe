import type Stripe from 'stripe'

let stripeInstance: Stripe | null = null

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const StripeLib = require('stripe')
    stripeInstance = new StripeLib(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2023-10-16',
    })
  }
  return stripeInstance!
}

export const PLANS = {
  free: { name: 'Free', price: 0, priceId: null, restaurants: 1, stations: 3 },
  pro: { name: 'Pro', price: 19, priceId: process.env.STRIPE_PRO_PRICE_ID, restaurants: -1, stations: -1 },
  enterprise: { name: 'Enterprise', price: 49, priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID, restaurants: -1, stations: -1 },
} as const
