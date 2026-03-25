'use client'

import { motion } from 'framer-motion'
import { Skull, ArrowRight, Zap } from 'lucide-react'

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background effects */}
      <div className="absolute inset-0">
        {/* Large purple gradient orb */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-deadpool-purple/8 rounded-full blur-[120px]" />
        {/* Red accent orb */}
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-deadpool-red/5 rounded-full blur-[100px]" />
        {/* Smaller accent */}
        <div className="absolute top-1/3 left-1/4 w-[200px] h-[200px] bg-deadpool-accent/5 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          <span className="text-sm text-deadpool-muted font-medium">
            Live on Solana Devnet
          </span>
        </motion.div>

        {/* Main heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[0.9] mb-6">
            <span className="block text-deadpool-text">BET ON</span>
            <span className="block gradient-text mt-2">NARRATIVES</span>
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="text-lg sm:text-xl text-deadpool-muted max-w-2xl mx-auto mb-4 leading-relaxed"
        >
          The prediction market for the <span className="text-deadpool-purple font-semibold">crypto meta</span>.
          Stake on which narrative will dominate CT this week.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="text-base text-deadpool-muted/70 max-w-xl mx-auto mb-10"
        >
          Not prices. Not tokens. <span className="text-deadpool-accent">The conversation itself.</span>
          <br />Early callers earn more. Call it before the crowd.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button className="group relative px-8 py-4 bg-deadpool-purple hover:bg-deadpool-purple-light text-white font-bold rounded-xl transition-all hover:shadow-[0_0_40px_rgba(139,92,246,0.4)] active:scale-[0.98] text-lg">
            <span className="flex items-center gap-2">
              <Skull className="w-5 h-5" />
              Connect Wallet
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
          <a href="#how-it-works" className="group px-8 py-4 text-deadpool-muted hover:text-deadpool-text font-semibold transition-colors flex items-center gap-2 text-lg">
            How it works
            <Zap className="w-4 h-4 text-deadpool-purple" />
          </a>
        </motion.div>

        {/* Stats strip */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-20 grid grid-cols-3 gap-6 max-w-lg mx-auto"
        >
          {[
            { value: '12.4K', label: 'SOL Staked' },
            { value: '3,847', label: 'Bettors' },
            { value: '24', label: 'Narratives' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-deadpool-text font-mono">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-deadpool-muted mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-deadpool-black to-transparent" />
    </section>
  )
}
