'use client'

import { useState, useEffect } from 'react'
import { Skull, Menu, X } from 'lucide-react'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
      scrolled ? 'glass py-3' : 'py-5 bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-3 group">
          <div className="relative">
            <Skull className="w-8 h-8 text-deadpool-purple group-hover:text-deadpool-accent transition-colors" />
            <div className="absolute inset-0 blur-lg bg-deadpool-purple/30 group-hover:bg-deadpool-purple/50 transition-all" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            <span className="gradient-text">DEAD</span>
            <span className="text-deadpool-text">POOL</span>
          </span>
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#how-it-works" className="text-sm text-deadpool-muted hover:text-deadpool-purple transition-colors">
            How It Works
          </a>
          <a href="#narratives" className="text-sm text-deadpool-muted hover:text-deadpool-purple transition-colors">
            Narratives
          </a>
          <a href="https://x.com/deadpool" target="_blank" rel="noopener" className="text-sm text-deadpool-muted hover:text-deadpool-purple transition-colors">
            𝕏
          </a>
          <button className="px-5 py-2.5 bg-deadpool-purple hover:bg-deadpool-purple-light text-white text-sm font-semibold rounded-lg transition-all hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] active:scale-95">
            Launch App
          </button>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-deadpool-text" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden glass mt-2 mx-4 rounded-xl p-6 flex flex-col gap-4 animate-slide-up">
          <a href="#how-it-works" className="text-deadpool-text hover:text-deadpool-purple transition-colors" onClick={() => setMobileOpen(false)}>How It Works</a>
          <a href="#narratives" className="text-deadpool-text hover:text-deadpool-purple transition-colors" onClick={() => setMobileOpen(false)}>Narratives</a>
          <a href="https://x.com/deadpool" target="_blank" rel="noopener" className="text-deadpool-text hover:text-deadpool-purple transition-colors">𝕏</a>
          <button className="px-5 py-2.5 bg-deadpool-purple text-white text-sm font-semibold rounded-lg w-full">Launch App</button>
        </div>
      )}
    </nav>
  )
}
