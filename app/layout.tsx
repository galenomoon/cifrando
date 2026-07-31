import type { Metadata } from 'next'
import { Roboto_Mono } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
  weight: ['300', '400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'cifrando',
  description: 'Escreva e compartilhe suas cifras',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${robotoMono.variable} h-full`}>
      <body className="h-full antialiased">
        {children}
        <Toaster theme="dark" richColors position="top-right" />
      </body>
    </html>
  )
}
