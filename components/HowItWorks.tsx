'use client'

import { motion } from 'framer-motion'
import { Eye, Target, Trophy } from 'lucide-react'

const steps = [
  {
    icon: Eye,
    step: '01',
    title: 'Scout the Meta',
    description: 'Browse this week\'s trending crypto narratives — AI, RWA, DePIN, memecoins, L2s, and more. Each narrative has real-time engagement metrics scraped from Crypto Twitter.',
    color: 'text-deadpool-purple',
    glow: 'bg-deadpool-purple/10',
    border: 'border-deadpool-purple/20',
  },
  {
    icon: Target,
    step: '02',
    title: 'Place Your Bet',
    description: 'Stake SOL on the narrative you think will dominate the conversation. Earlier bets get better odds — the pool rewards conviction, not followers.',
    color: 'text-deadpool-red',
    glow: 'bg-deadpool-red/10',
    border: 'border-deadpool-red/20',
  },
  {
    icon: Trophy,
    step: '03',
    title: 'Collect the Bag',
    description: 'At week\'s end, our algorithm tallies mentions, engagement, and mindshare. The winning narrative\'s backers split the pool. Early callers earn disproportionately more.',
    color: 'text-deadpool-accent',
    glow: 'bg-deadpool-accent/10',
    border: 'border-deadpool-accent/20',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-32 overflow-hidden">
      {/* Background accent */}
      <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-deadpool-purple/3 rounded-full blur-[150px] -translate-y-1/2" />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <span className="text-deadpool-purple text-sm font-mono font-semibold tracking-widest uppercase mb-4 block">
            // How It Works
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-deadpool-text tracking-tight">
            Three steps to<br />
            <span className="gradient-text">calling the meta</span>
          </h2>
        </motion.div>

        {/* Steps grid */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {steps.map((step, i) => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                className={`relative group p-8 rounded-2xl bg-deadpool-dark/50 border ${step.border} hover:border-deadpool-purple/40 transition-all duration-300 hover:shadow-[0_0_40px_rgba(139,92,246,0.1)]`}
              >
                {/* Step number */}
                <span className="absolute top-6 right-6 text-5xl font-black text-deadpool-border/30 font-mono select-none">
                  {step.step}
                </span>

                {/* Icon */}
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl ${step.glow} mb-6`}>
                  <Icon className={`w-7 h-7 ${step.color}`} />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-deadpool-text mb-3">
                  {step.title}
                </h3>
                <p className="text-deadpool-muted leading-relaxed text-[15px]">
                  {step.description}
                </p>

                {/* Bottom accent line */}
                <div className={`absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-deadpool-purple/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
              </motion.div>
            )
          })}
        </div>

        {/* Connector line (desktop) */}
        <div className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-deadpool-border/30 to-transparent" />
      </div>
    </section>
  )
}
