import type { Metadata } from 'next'
import { Roboto_Mono, Anton, Caveat } from 'next/font/google'
import localFont from 'next/font/local'
import { Toaster } from 'sonner'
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
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${robotoMono.variable} ${satoshi.variable} ${anton.variable} ${caveat.variable} h-full`}
    >
      <body className="h-full antialiased">
        {children}
        <Toaster theme="dark" richColors position="top-right" />
      </body>
    </html>
  )
}
