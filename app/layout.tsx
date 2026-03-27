import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '900'] })

export const metadata: Metadata = {
  title: 'Deadpool — The Prediction Market for Narratives',
  description: 'Stake on which crypto narrative will dominate CT this week. Early callers win more. Built on Solana.',
  openGraph: {
    title: 'Deadpool — Bet on Narratives',
    description: 'The prediction market for crypto narratives.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased bg-[#08080c] text-white`}>
        {children}
      </body>
    </html>
  )
}
