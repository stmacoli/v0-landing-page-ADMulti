import type { Metadata } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { siteOrigin } from '@/lib/site/seo'
import { AnalyticsClient } from '@/components/analytics/analytics-client'
import { analyticsEnabled } from '@/lib/analytics/storage'

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter'
});

const spaceGrotesk = Space_Grotesk({ 
  subsets: ["latin"],
  variable: '--font-space-grotesk'
});

export const metadata: Metadata = {
  title: 'ADMulti | Software, Sistemas e Automação',
  description: 'Sites, sistemas, organização digital e automação para pequenas e médias empresas. Clareza, controle e crescimento.',
  metadataBase: new URL(siteOrigin),
  applicationName: 'ADMulti',
  icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' } },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased`}>
        {children}
        <AnalyticsClient enabled={analyticsEnabled()} />
        <Analytics />
      </body>
    </html>
  )
}

