import Link from 'next/link'
import { Thermometer, Shield, Clock, Download, Smartphone, BarChart3, Key, Settings, FileText, AlertTriangle, CheckCircle, Zap } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Features' }

const BENTO = [
  {
    icon: Shield,
    title: 'Hard Enforcement Gates',
    desc: 'The industry\'s only solution that BLOCKS staff from continuing without corrective action. Not a suggestion — a gate.',
    size: 'col-span-2 row-span-2',
    color: 'bg-red-50',
    iconColor: 'text-red-600 bg-red-100',
    highlight: true,
  },
  {
    icon: Smartphone,
    title: 'Zero-Install Staff Portal',
    desc: 'Staff log temps via a URL. No app, no login, no training needed.',
    size: 'col-span-1',
    color: 'bg-indigo-50',
    iconColor: 'text-indigo-600 bg-indigo-100',
  },
  {
    icon: BarChart3,
    title: 'Live Compliance Score',
    desc: 'Real-time gauge showing 0–100% compliance. Red alerts for critical issues.',
    size: 'col-span-1',
    color: 'bg-green-50',
    iconColor: 'text-green-600 bg-green-100',
  },
  {
    icon: Thermometer,
    title: 'FDA Auto-Ranges',
    desc: 'Select station type and FDA ranges are applied automatically. Cold ≤41°F, Hot ≥135°F, Frozen ≤0°F.',
    size: 'col-span-1',
    color: 'bg-blue-50',
    iconColor: 'text-blue-600 bg-blue-100',
  },
  {
    icon: Clock,
    title: 'Scheduled Checks',
    desc: 'Set check frequency per station. Dashboard shows overdue checks in real time.',
    size: 'col-span-1',
    color: 'bg-yellow-50',
    iconColor: 'text-yellow-600 bg-yellow-100',
  },
  {
    icon: Download,
    title: 'Instant CSV Export',
    desc: 'Export any date range for health department inspections. One click, complete records.',
    size: 'col-span-1',
    color: 'bg-purple-50',
    iconColor: 'text-purple-600 bg-purple-100',
  },
  {
    icon: Key,
    title: 'Staff Token System',
    desc: 'Generate unique URLs per shift or staff member. Track who logged what, when.',
    size: 'col-span-1',
    color: 'bg-pink-50',
    iconColor: 'text-pink-600 bg-pink-100',
  },
  {
    icon: FileText,
    title: 'Complete Audit Trail',
    desc: 'Every log entry, corrective action, and timestamp is stored and searchable.',
    size: 'col-span-1',
    color: 'bg-orange-50',
    iconColor: 'text-orange-600 bg-orange-100',
  },
  {
    icon: Zap,
    title: 'REST API',
    desc: 'Full API access on Pro plans. Integrate with POS systems, IoT sensors, and more.',
    size: 'col-span-1',
    color: 'bg-teal-50',
    iconColor: 'text-teal-600 bg-teal-100',
  },
  {
    icon: Settings,
    title: 'Multi-Location Ready',
    desc: 'Enterprise plan supports unlimited restaurants from one dashboard.',
    size: 'col-span-1',
    color: 'bg-gray-50',
    iconColor: 'text-gray-600 bg-gray-100',
  },
]

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-white">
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
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Built for Real Kitchen Operations</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Every feature designed to make compliance automatic, not manual.</p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-16">
          {BENTO.map(({ icon: Icon, title, desc, size, color, iconColor, highlight }) => (
            <div key={title} className={`${color} rounded-2xl p-6 ${size} ${highlight ? 'md:col-span-2 md:row-span-2' : ''}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconColor} mb-4`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className={`font-bold text-gray-900 mb-2 ${highlight ? 'text-2xl' : 'text-base'}`}>{title}</h3>
              <p className={`text-gray-700 ${highlight ? 'text-base leading-relaxed' : 'text-sm'}`}>{desc}</p>
              {highlight && (
                <div className="mt-6 space-y-2">
                  {['Out of range → modal appears', 'Modal cannot be dismissed', 'Corrective action required', 'Action documented forever'].map(step => (
                    <div key={step} className="flex items-center gap-2 text-sm text-red-700">
                      <CheckCircle className="h-4 w-4 text-red-500" />
                      {step}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Staff Experience section */}
        <div className="grid md:grid-cols-2 gap-12 items-center py-12 border-t border-gray-100">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">The Staff Experience</h2>
            <p className="text-gray-600 mb-6">We obsessed over the staff UX. Kitchen workers are busy, often in gloves, on hot lines. Every interaction needs to be fast.</p>
            <ul className="space-y-3">
              {[
                'Giant touch targets (minimum 60px)',
                'Works in bright kitchen light (high contrast)',
                'Progress bar shows X of Y checks done',
                'Out-of-range temps show clear, scary warnings',
                'No login — just a URL or QR code',
                'History shows recent logs for verification',
              ].map(item => (
                <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 max-w-xs mx-auto">
            <div className="bg-gray-800 rounded-xl p-4 text-white">
              <div className="text-xs text-gray-400 mb-3">TempSafe Staff Portal</div>
              <div className="text-center mb-4">
                <div className="text-2xl font-bold">Walk-In Cooler</div>
                <div className="text-gray-400 text-sm">Cold Storage • Check now</div>
              </div>
              <div className="bg-red-900 border border-red-600 rounded-xl p-4 text-center mb-3">
                <AlertTriangle className="h-8 w-8 text-red-400 mx-auto mb-2" />
                <div className="text-red-200 font-bold">45°F — OUT OF RANGE</div>
                <div className="text-red-400 text-xs mt-1">FDA max: 41°F</div>
              </div>
              <div className="bg-indigo-600 rounded-xl p-3 text-center text-sm font-medium">
                Select Corrective Action →
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-12 border-t border-gray-100">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Get Compliant?</h2>
          <p className="text-gray-600 mb-8">Start free. No credit card. Up and running in 5 minutes.</p>
          <Link href="/signup" className="bg-indigo-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-indigo-700 transition-colors text-lg">
            Create Free Account
          </Link>
        </div>
      </div>
    </div>
  )
}
