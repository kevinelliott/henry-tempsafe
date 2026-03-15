import Link from 'next/link'
import { CheckCircle, XCircle, AlertTriangle, Thermometer, Shield, Clock, Download, Smartphone, BarChart3, ChevronRight } from 'lucide-react'

const COMPETITOR_DATA = [
  { name: 'ComplianceMate', price: 200, features: ['✅ Digital logs', '✅ HACCP', '❌ No mobile', '❌ Complex setup'] },
  { name: 'FoodDocs', price: 100, features: ['✅ Digital logs', '✅ HACCP', '✅ Mobile', '❌ No enforcement'] },
  { name: 'TempSafe', price: 19, features: ['✅ Digital logs', '✅ HACCP', '✅ Mobile-first', '✅ Hard enforcement'], highlight: true },
]

const FEATURES = [
  { icon: Thermometer, title: 'Real-Time Temperature Logging', desc: 'Staff log temps on their phones — no app download required. Just a link.' },
  { icon: Shield, title: 'FDA Enforcement Gates', desc: 'Out-of-range temps trigger mandatory corrective action. No skipping allowed.' },
  { icon: Clock, title: 'Scheduled Check Reminders', desc: 'Never miss a required check. Visual alerts show what\'s overdue.' },
  { icon: BarChart3, title: 'Compliance Score Dashboard', desc: 'Real-time score shows your compliance health. Red alerts for critical issues.' },
  { icon: Download, title: 'One-Click CSV Export', desc: 'Export any date range for health department inspections instantly.' },
  { icon: Smartphone, title: 'Mobile-First Staff Portal', desc: 'Giant touch targets for kitchen staff. Works on any device, no login needed.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Thermometer className="h-6 w-6 text-indigo-600" />
            <span className="font-bold text-xl text-gray-900">TempSafe</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <Link href="/features" className="hover:text-indigo-600 transition-colors">Features</Link>
            <Link href="/pricing" className="hover:text-indigo-600 transition-colors">Pricing</Link>
            <Link href="/docs" className="hover:text-indigo-600 transition-colors">Docs</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">Sign In</Link>
            <Link href="/signup" className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-red-50 text-red-700 text-sm font-medium px-4 py-2 rounded-full mb-8">
          <AlertTriangle className="h-4 w-4" />
          Health inspection violations cost $500–$10,000 per incident
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
          Never Fail a<br />
          <span className="text-indigo-600">Health Inspection</span><br />
          Again.
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          HACCP-compliant temperature logging for restaurants. Staff log temps on their phones.
          Out-of-range readings require corrective action — no exceptions.
          <strong className="text-gray-900"> $19/mo vs $200/mo competitors.</strong>
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup" className="bg-indigo-600 text-white font-semibold px-8 py-4 rounded-xl hover:bg-indigo-700 transition-colors text-lg inline-flex items-center justify-center gap-2">
            Start Free — No Card Required
            <ChevronRight className="h-5 w-5" />
          </Link>
          <Link href="/pricing" className="border border-gray-300 text-gray-700 font-medium px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors text-lg">
            View Pricing
          </Link>
        </div>
        <p className="mt-4 text-sm text-gray-500">Free plan: 1 restaurant, 3 stations. No credit card.</p>
      </section>

      {/* Stats */}
      <section className="bg-gray-50 py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { stat: '$10K', label: 'Max fine per violation', color: 'text-red-600' },
              { stat: '90%', label: 'Restaurants still use paper', color: 'text-orange-500' },
              { stat: '100%', label: 'Of violations are avoidable', color: 'text-indigo-600' },
              { stat: '$19', label: 'Per month — all-inclusive', color: 'text-green-600' },
            ].map(({ stat, label, color }) => (
              <div key={label} className="text-center">
                <div className={`text-4xl font-extrabold ${color}`}>{stat}</div>
                <div className="text-sm text-gray-600 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">How TempSafe Works</h2>
        <p className="text-center text-gray-600 mb-12">Set up in 5 minutes. Your staff just needs a link.</p>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: '1', title: 'Manager Sets Up Stations', desc: 'Create your cold storage, hot holding, and receiving stations. TempSafe auto-applies FDA temperature ranges.' },
            { step: '2', title: 'Share Link With Staff', desc: 'Generate a simple /log/[token] link. Print it as a QR code. No app download, no login required.' },
            { step: '3', title: 'Staff Logs, System Enforces', desc: 'Kitchen staff tap to log temps. Out-of-range readings CANNOT be dismissed — corrective action is required.' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="text-center">
              <div className="w-12 h-12 bg-indigo-600 text-white text-xl font-bold rounded-full flex items-center justify-center mx-auto mb-4">{step}</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-600 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Enforcement Gate Callout */}
      <section className="bg-red-50 border-y border-red-100 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-red-600 text-white p-3 rounded-xl">
              <AlertTriangle className="h-8 w-8" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Hard Enforcement — Not Just Alerts</h2>
          <p className="text-gray-700 max-w-2xl mx-auto">
            Other software shows warnings. TempSafe <strong>blocks</strong>. When a temperature is out of FDA range, 
            a modal appears that <strong>cannot be dismissed</strong> until corrective action is selected and documented.
            Health inspectors love this because it proves you actually responded to violations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            {['Discarded food', 'Reheated to safe temp', 'Moved to safe storage', 'Equipment serviced'].map(action => (
              <div key={action} className="flex items-center gap-2 text-sm text-red-800 bg-red-100 px-4 py-2 rounded-full">
                <CheckCircle className="h-4 w-4 text-red-600" />
                {action}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Everything You Need</h2>
        <p className="text-center text-gray-600 mb-12">Built for real restaurant operations. Not enterprise IT departments.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="p-6 border border-gray-200 rounded-xl hover:border-indigo-200 hover:shadow-sm transition-all">
              <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center mb-4">
                <Icon className="h-5 w-5 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Competitor Comparison */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">The Honest Comparison</h2>
          <p className="text-center text-gray-600 mb-12">We're not the fanciest. We're the most affordable <em>and</em> most strict.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {COMPETITOR_DATA.map(({ name, price, features, highlight }) => (
              <div key={name} className={`p-6 rounded-xl border-2 ${highlight ? 'border-indigo-600 shadow-lg shadow-indigo-100' : 'border-gray-200 bg-white'}`}>
                {highlight && <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">Best Value</div>}
                <h3 className="text-xl font-bold text-gray-900">{name}</h3>
                <div className="text-3xl font-extrabold text-gray-900 my-2">
                  ${price}<span className="text-base font-normal text-gray-500">/mo</span>
                </div>
                <ul className="space-y-2 mt-4">
                  {features.map(f => (
                    <li key={f} className="text-sm text-gray-700">{f}</li>
                  ))}
                </ul>
                {highlight && (
                  <Link href="/signup" className="mt-6 block bg-indigo-600 text-white text-center font-medium py-2.5 rounded-lg hover:bg-indigo-700 transition-colors">
                    Get Started Free
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FDA Compliance section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">FDA Temperature Rules — Built In</h2>
            <p className="text-gray-600 mb-6">TempSafe automatically applies FDA Food Code temperature requirements. No manual setup needed.</p>
            <div className="space-y-3">
              {[
                { type: 'Cold Storage', rule: '≤41°F', color: 'bg-blue-50 border-blue-200 text-blue-800' },
                { type: 'Hot Holding', rule: '≥135°F', color: 'bg-orange-50 border-orange-200 text-orange-800' },
                { type: 'Frozen Storage', rule: '≤0°F', color: 'bg-indigo-50 border-indigo-200 text-indigo-800' },
                { type: 'Receiving', rule: '≤41°F', color: 'bg-green-50 border-green-200 text-green-800' },
              ].map(({ type, rule, color }) => (
                <div key={type} className={`flex items-center justify-between p-3 rounded-lg border ${color}`}>
                  <span className="font-medium">{type}</span>
                  <span className="font-bold">{rule}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 text-sm font-mono text-green-400">
            <div className="text-gray-400 mb-3">// TempSafe enforcement logic</div>
            <div className="space-y-1">
              <div><span className="text-purple-400">if</span> (temp {'>'} maxTemp) {'{'}</div>
              <div className="pl-4"><span className="text-yellow-400">showCorrectiveActionModal</span>()</div>
              <div className="pl-4"><span className="text-purple-400">// Cannot dismiss without action</span></div>
              <div className="pl-4"><span className="text-gray-400">blockContinue</span> = <span className="text-blue-400">true</span></div>
              <div>{'}'}</div>
              <div className="mt-3"><span className="text-purple-400">if</span> (pendingChecks.length {'>'} 0) {'{'}</div>
              <div className="pl-4"><span className="text-yellow-400">showOverdueAlert</span>()</div>
              <div className="pl-4">complianceScore -= penalty</div>
              <div>{'}'}</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-indigo-600 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">Start Protecting Your Restaurant Today</h2>
          <p className="text-indigo-200 text-lg mb-8">Free plan includes 1 restaurant and 3 stations. No credit card required.</p>
          <Link href="/signup" className="bg-white text-indigo-600 font-bold px-10 py-4 rounded-xl hover:bg-indigo-50 transition-colors text-lg inline-flex items-center gap-2">
            Create Free Account
            <ChevronRight className="h-5 w-5" />
          </Link>
          <p className="text-indigo-300 text-sm mt-4">Upgrade to Pro for $19/mo — cancel anytime</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-indigo-600" />
              <span className="font-bold text-gray-900">TempSafe</span>
            </div>
            <div className="flex gap-6 text-sm text-gray-500">
              <Link href="/features" className="hover:text-indigo-600">Features</Link>
              <Link href="/pricing" className="hover:text-indigo-600">Pricing</Link>
              <Link href="/docs" className="hover:text-indigo-600">Docs</Link>
              <Link href="/login" className="hover:text-indigo-600">Login</Link>
            </div>
            <p className="text-xs text-gray-400">© {new Date().getFullYear()} TempSafe. FDA Food Code 3-501.16</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
