import type { Metadata, Viewport } from 'next'
import { Roboto_Mono, Anton, Caveat } from 'next/font/google'
import localFont from 'next/font/local'
import { Toaster } from 'sonner'
import { PWAInstallBanner } from './_components/pwa-install-banner'
import { OfflineBanner } from '@/components/offline-banner'
import './globals.css'

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
  weight: ['300', '400', '500', '600', '700'],
})

const satoshi = localFont({
  src: './fonts/satoshi/Fonts/WEB/fonts/Satoshi-Variable.woff2',
  variable: '--font-satoshi',
  weight: '300 900',
})

const anton = Anton({
  subsets: ['latin'],
  variable: '--font-anton',
  weight: '400',
})

const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-caveat',
  weight: ['400', '700'],
})

export const metadata: Metadata = {
  title: 'cifrando',
  description: 'Escreva e compartilhe suas cifras',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'cifrando',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
  },
}

export const viewport: Viewport = {
  themeColor: '#1F1F1F',
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${robotoMono.variable} ${satoshi.variable} ${anton.variable} ${caveat.variable} h-full`}
    >
      <body className="h-full antialiased" suppressHydrationWarning>
        {children}
        <Toaster theme="dark" richColors position="top-right" />
        <PWAInstallBanner />
        <OfflineBanner />
      </body>
    </html>
  )
}
