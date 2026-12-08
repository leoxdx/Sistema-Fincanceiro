import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Lumina · Gestão Financeira',
  description: 'Plataforma de gestão financeira e controle de estoque para consultórios odontológicos',
  applicationName: 'Lumina',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Lumina',
    statusBarStyle: 'default'
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    shortcut: ['/icon.svg'],
    apple: [{ url: '/icon-lumina.svg', type: 'image/svg+xml' }]
  },
  generator: 'Leonardo Souza'
}

export const viewport: Viewport = {
  themeColor: '#0062ff',
  viewportFit: 'cover'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="bg-background">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <Toaster richColors position="top-right" />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
