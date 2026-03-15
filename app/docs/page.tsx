import Link from 'next/link'
import { Thermometer } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'API Docs' }

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Thermometer className="h-6 w-6 text-indigo-600" />
            <span className="font-bold text-xl">TempSafe</span>
          </Link>
          <div className="flex gap-3">
            <Link href="/dashboard" className="text-sm text-indigo-600 font-medium hover:text-indigo-700">Dashboard</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">API Documentation</h1>
          <p className="text-gray-600 text-lg">REST API for temperature logging, station management, and data export. Available on Pro and Enterprise plans.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-8">
          {/* Sidebar */}
          <nav className="md:col-span-1 space-y-1 text-sm">
            {['Authentication', 'Stations', 'Logs', 'Export', 'MCP Tools', 'Admin'].map(section => (
              <a key={section} href={`#${section.toLowerCase().replace(' ', '-')}`} className="block py-1.5 px-3 rounded-lg text-gray-600 hover:text-indigo-600 hover:bg-indigo-50">
                {section}
              </a>
            ))}
          </nav>

          {/* Content */}
          <div className="md:col-span-3 space-y-12">
            {/* Auth */}
            <section id="authentication">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication</h2>
              <p className="text-gray-600 mb-4">All API requests require a Bearer token from your Supabase session. Staff logging uses token-based auth via the URL.</p>
              <div className="bg-gray-900 rounded-xl p-4 text-sm font-mono text-green-400">
                <div className="text-gray-400"># Authenticated request</div>
                <div>curl -H "Authorization: Bearer YOUR_TOKEN" \</div>
                <div>  https://your-app.vercel.app/api/v1/stations</div>
              </div>
            </section>

            {/* Stations */}
            <section id="stations">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Stations</h2>
              {[
                { method: 'GET', path: '/api/v1/stations', desc: 'List all stations for your restaurant', response: '[{ id, name, type, target_min, target_max, ... }]' },
                { method: 'POST', path: '/api/v1/stations', desc: 'Create a new station', body: '{ name, type, target_min, target_max, check_frequency_hours }' },
                { method: 'GET', path: '/api/v1/stations/:id', desc: 'Get a single station with recent logs', response: '{ station, recent_logs }' },
                { method: 'PUT', path: '/api/v1/stations/:id', desc: 'Update a station', body: '{ name?, target_min?, target_max?, active? }' },
                { method: 'DELETE', path: '/api/v1/stations/:id', desc: 'Deactivate a station', response: '{ success: true }' },
              ].map(({ method, path, desc, body, response }) => (
                <div key={path + method} className="border border-gray-200 rounded-xl mb-4 overflow-hidden">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <span className={`text-xs font-bold px-2 py-1 rounded font-mono ${
                      method === 'GET' ? 'bg-green-100 text-green-700' :
                      method === 'POST' ? 'bg-blue-100 text-blue-700' :
                      method === 'PUT' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>{method}</span>
                    <code className="text-sm text-gray-800">{path}</code>
                  </div>
                  <div className="p-4 text-sm">
                    <p className="text-gray-700 mb-3">{desc}</p>
                    {body && <div className="bg-gray-900 rounded-lg p-3 text-green-400 font-mono text-xs mb-2"><span className="text-gray-400">Body: </span>{body}</div>}
                    {response && <div className="bg-gray-900 rounded-lg p-3 text-green-400 font-mono text-xs"><span className="text-gray-400">Response: </span>{response}</div>}
                  </div>
                </div>
              ))}
            </section>

            {/* Logs */}
            <section id="logs">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Temperature Logs</h2>
              {[
                {
                  method: 'POST', path: '/api/v1/logs',
                  desc: 'Submit a temperature reading. Validates token, checks FDA range. If out of range, corrective_action_type is REQUIRED.',
                  body: '{ token, station_id, temperature, recorded_by, corrective_action_type?, corrective_action_notes? }',
                  response: '{ log, in_range, requires_corrective_action }'
                },
                {
                  method: 'GET', path: '/api/v1/logs',
                  desc: 'List logs with filters.',
                  body: '?station_id=&start_date=&end_date=&in_range=',
                  response: '[{ id, temperature, in_range, recorded_by, recorded_at, ... }]'
                },
              ].map(({ method, path, desc, body, response }) => (
                <div key={path + method} className="border border-gray-200 rounded-xl mb-4 overflow-hidden">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <span className={`text-xs font-bold px-2 py-1 rounded font-mono ${method === 'GET' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{method}</span>
                    <code className="text-sm text-gray-800">{path}</code>
                  </div>
                  <div className="p-4 text-sm">
                    <p className="text-gray-700 mb-3">{desc}</p>
                    <div className="bg-gray-900 rounded-lg p-3 text-green-400 font-mono text-xs mb-2"><span className="text-gray-400">{method === 'POST' ? 'Body' : 'Query'}: </span>{body}</div>
                    <div className="bg-gray-900 rounded-lg p-3 text-green-400 font-mono text-xs"><span className="text-gray-400">Response: </span>{response}</div>
                  </div>
                </div>
              ))}
            </section>

            {/* Export */}
            <section id="export">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Export</h2>
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <span className="text-xs font-bold px-2 py-1 rounded font-mono bg-green-100 text-green-700">GET</span>
                  <code className="text-sm text-gray-800">/api/v1/export</code>
                </div>
                <div className="p-4 text-sm">
                  <p className="text-gray-700 mb-3">Export temperature logs as CSV. Returns file download.</p>
                  <div className="bg-gray-900 rounded-lg p-3 text-green-400 font-mono text-xs">
                    ?start_date=2024-01-01&end_date=2024-01-31&station_id= (optional)
                  </div>
                </div>
              </div>
            </section>

            {/* MCP */}
            <section id="mcp-tools">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">MCP Tools</h2>
              <p className="text-gray-600 mb-4">TempSafe exposes an MCP (Model Context Protocol) endpoint for AI agent integration.</p>
              <div className="bg-gray-900 rounded-xl p-4 text-sm font-mono text-green-400 mb-4">
                POST /api/mcp
              </div>
              <div className="space-y-3">
                {[
                  { tool: 'get_compliance_status', desc: 'Returns current compliance score, overdue checks, and recent violations for a restaurant.' },
                  { tool: 'log_temperature', desc: 'Log a temperature reading via token. Validates range and returns corrective action requirement.' },
                  { tool: 'list_stations', desc: 'List all active stations with their current compliance status.' },
                  { tool: 'get_logs', desc: 'Retrieve temperature logs with optional filters.' },
                ].map(({ tool, desc }) => (
                  <div key={tool} className="p-4 bg-gray-50 rounded-xl">
                    <code className="text-sm font-mono text-indigo-700 font-bold">{tool}</code>
                    <p className="text-sm text-gray-600 mt-1">{desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Admin */}
            <section id="admin">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Admin</h2>
              <p className="text-gray-600 mb-4">Admin endpoints require service role authentication.</p>
              {[
                { method: 'GET', path: '/api/admin', desc: 'List all restaurants with basic stats.' },
                { method: 'GET', path: '/api/admin/stats', desc: 'Platform-wide statistics: total logs, restaurants, compliance rate.' },
              ].map(({ method, path, desc }) => (
                <div key={path} className="border border-gray-200 rounded-xl mb-3 overflow-hidden">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <span className="text-xs font-bold px-2 py-1 rounded font-mono bg-green-100 text-green-700">{method}</span>
                    <code className="text-sm text-gray-800">{path}</code>
                  </div>
                  <div className="p-4 text-sm text-gray-700">{desc}</div>
                </div>
              ))}
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
