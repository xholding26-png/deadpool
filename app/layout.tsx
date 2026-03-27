import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '900'] })

export const metadata: Metadata = {
  title: 'Deadpool — Narrative Prediction Market',
  description: 'Stake on which crypto narrative will dominate this week. Early callers win more.',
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
      <body className={`${inter.className} antialiased bg-[#0a0a0f] text-white min-h-screen`}>
        {/* Global Nav */}
        <nav className="fixed top-0 w-full z-50 bg-[#0a0a0f]/90 backdrop-blur-md border-b border-white/[0.04]">
          <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span className="text-sm font-semibold tracking-wide">DEADPOOL</span>
            </a>
            <div className="flex items-center gap-5">
              <a href="/" className="text-xs text-white/40 hover:text-white/80 transition tracking-wide">POOLS</a>
              <a href="/leaderboard" className="text-xs text-white/40 hover:text-white/80 transition tracking-wide">LEADERS</a>
              <a href="/history" className="text-xs text-white/40 hover:text-white/80 transition tracking-wide">HISTORY</a>
              <a href="/login" className="text-xs bg-purple-600 hover:bg-purple-500 text-white px-4 py-1.5 rounded-full font-medium transition">
                Sign In
              </a>
            </div>
          </div>
        </nav>
        <main className="pt-14">
          {children}
        </main>
        <footer className="border-t border-white/[0.04] py-6 px-6">
          <div className="max-w-[1200px] mx-auto flex items-center justify-between text-xs text-white/20">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
              <span>Deadpool © 2026</span>
            </div>
            <div className="flex gap-6">
              <a href="/admin" className="hover:text-white/50 transition">Admin</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
