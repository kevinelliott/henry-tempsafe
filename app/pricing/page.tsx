import Link from 'next/link'
import { CheckCircle, XCircle, Thermometer } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Pricing' }

const PLANS = [
  {
    name: 'Free',
    price: 0,
    period: 'forever',
    description: 'Get started with digital temperature logging.',
    cta: 'Start Free',
    href: '/signup',
    features: [
      { text: '1 restaurant', included: true },
      { text: '3 stations', included: true },
      { text: 'Staff logging portal', included: true },
      { text: 'FDA enforcement gates', included: true },
      { text: 'Compliance dashboard', included: true },
      { text: 'CSV export', included: true },
      { text: 'Unlimited staff tokens', included: true },
      { text: 'Unlimited stations', included: false },
      { text: 'Multiple locations', included: false },
      { text: 'API access', included: false },
      { text: 'Priority support', included: false },
    ],
  },
  {
    name: 'Pro',
    price: 19,
    period: 'month',
    description: 'For growing restaurants that need full compliance.',
    cta: 'Start Pro',
    href: '/signup?plan=pro',
    highlight: true,
    features: [
      { text: '1 restaurant', included: true },
      { text: 'Unlimited stations', included: true },
      { text: 'Staff logging portal', included: true },
      { text: 'FDA enforcement gates', included: true },
      { text: 'Compliance dashboard', included: true },
      { text: 'CSV export', included: true },
      { text: 'Unlimited staff tokens', included: true },
      { text: 'Unlimited stations', included: true },
      { text: 'Multiple locations', included: false },
      { text: 'API access', included: true },
      { text: 'Email support', included: true },
    ],
  },
  {
    name: 'Enterprise',
    price: 49,
    period: 'month',
    description: 'Multi-location chains and franchise operations.',
    cta: 'Contact Sales',
    href: '/signup?plan=enterprise',
    features: [
      { text: 'Unlimited restaurants', included: true },
      { text: 'Unlimited stations', included: true },
      { text: 'Staff logging portal', included: true },
      { text: 'FDA enforcement gates', included: true },
      { text: 'Compliance dashboard', included: true },
      { text: 'CSV export', included: true },
      { text: 'Unlimited staff tokens', included: true },
      { text: 'Unlimited stations', included: true },
      { text: 'Multiple locations', included: true },
      { text: 'API access', included: true },
      { text: 'Priority support', included: true },
    ],
  },
]

const FAQ = [
  { q: 'Do kitchen staff need to download an app?', a: 'No. Staff access a simple web link — works on any smartphone. No app, no login, no friction.' },
  { q: 'What happens when a temperature is out of range?', a: 'A modal appears that cannot be dismissed. Staff must select a corrective action (discarded, reheated, etc.) and add notes before continuing.' },
  { q: 'Can I export logs for a health inspection?', a: 'Yes. One click exports all logs for any date range as CSV. Perfect for health department requests.' },
  { q: 'Does TempSafe follow FDA Food Code?', a: 'Yes. Cold ≤41°F, Hot ≥135°F, Frozen ≤0°F — all built in automatically. You can also customize ranges per station.' },
  { q: 'Can I cancel anytime?', a: 'Yes. Cancel anytime with no penalty. You keep access through the end of your billing period.' },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Thermometer className="h-6 w-6 text-indigo-600" />
            <span className="font-bold text-xl">TempSafe</span>
          </Link>
          <div className="flex gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-indigo-600">Sign In</Link>
            <Link href="/signup" className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700">Start Free</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Simple, Honest Pricing</h1>
          <p className="text-xl text-gray-600">90% cheaper than enterprise competitors. 100% of the compliance.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {PLANS.map(({ name, price, period, description, cta, href, highlight, features }) => (
            <div key={name} className={`rounded-2xl border-2 p-8 ${highlight ? 'border-indigo-600 shadow-xl shadow-indigo-100 relative' : 'border-gray-200'}`}>
              {highlight && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                  Most Popular
                </div>
              )}
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900">{name}</h2>
                <div className="mt-2 flex items-end gap-1">
                  <span className="text-4xl font-extrabold text-gray-900">${price}</span>
                  <span className="text-gray-500 pb-1">/{period}</span>
                </div>
                <p className="text-sm text-gray-600 mt-2">{description}</p>
              </div>
              <Link
                href={href}
                className={`block w-full text-center font-semibold py-3 rounded-xl transition-colors mb-6 ${highlight ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`}
              >
                {cta}
              </Link>
              <ul className="space-y-3">
                {features.map(({ text, included }) => (
                  <li key={text} className="flex items-center gap-3 text-sm">
                    {included
                      ? <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                      : <XCircle className="h-4 w-4 text-gray-300 flex-shrink-0" />}
                    <span className={included ? 'text-gray-700' : 'text-gray-400'}>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {FAQ.map(({ q, a }) => (
              <div key={q} className="border border-gray-200 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-2">{q}</h3>
                <p className="text-gray-600 text-sm">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
