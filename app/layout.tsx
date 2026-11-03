import type { Metadata, Viewport } from 'next'
import { Figtree, Noto_Sans_Devanagari } from 'next/font/google'
import './globals.css'

const sans = Figtree({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })
const deva = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-deva', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'ShopMate', template: '%s · ShopMate' },
  description: 'Private product and price catalogue',
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: 'ShopMate', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0d7366',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${deva.variable}`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">{children}</body>
    </html>
  )
}
