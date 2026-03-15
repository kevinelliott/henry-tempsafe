import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: { default: 'TempSafe — Food Safety Temperature Logging', template: '%s | TempSafe' },
  description: 'HACCP-compliant temperature logging for restaurants. Never fail a health inspection again. $19/mo vs $200/mo competitors.',
  keywords: ['food safety', 'temperature logging', 'HACCP compliance', 'health inspection', 'restaurant compliance'],
  openGraph: {
    title: 'TempSafe — Food Safety Temperature Logging',
    description: 'HACCP-compliant temperature logging. Never fail a health inspection again.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-white text-gray-900 antialiased`}>
        {children}
      </body>
    </html>
  )
}
