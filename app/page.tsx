'use client'

import { useState, useEffect } from 'react'
import { useUser, useActiveWeek, useUserStakes } from '@/lib/hooks'
import Link from 'next/link'

function NarrativeCard({
  narrative,
  totalPool,
  userStake,
  rank,
}: {
  narrative: { id: string; name: string; tag: string; description: string | null; color: string; total_staked: number; is_winner: boolean }
  totalPool: number
  userStake?: { amount: number }
  rank: number
}) {
  const pct = totalPool > 0 ? (narrative.total_staked / totalPool) * 100 : 0
  const odds = pct > 0 ? (100 / pct).toFixed(2) : '—'
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setWidth(pct), 100 + rank * 100)
    return () => clearTimeout(timer)
  }, [pct, rank])

  return (
    <Link href={`/stake/${narrative.id}`} className="block group">
      <div className="bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.06] hover:border-white/[0.1] rounded-2xl p-5 transition-all">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full" style={{ background: narrative.color }} />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-white/90 group-hover:text-white transition">{narrative.name}</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.06] text-white/40">
                  {narrative.tag}
                </span>
              </div>
              {narrative.description && (
                <p className="text-white/30 text-sm mt-0.5">{narrative.description}</p>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold font-mono">{narrative.total_staked.toLocaleString()}</div>
            <div className="text-[10px] text-white/30 tracking-wider">POINTS</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden mb-3">
          <div
            className="h-full rounded-full transition-all duration-[1500ms] ease-out"
            style={{ width: `${width}%`, background: narrative.color }}
          />
        </div>

        <div className="flex items-center justify-between text-xs">
          <div className="flex gap-4">
            <span className="text-white/30">
              Pool share: <span className="text-white/60 font-mono">{pct.toFixed(1)}%</span>
            </span>
            <span className="text-white/30">
              Odds: <span className="text-white/60 font-mono">{odds}x</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            {userStake && (
              <span className="text-purple-400 font-mono">
                Your stake: {userStake.amount.toLocaleString()}
              </span>
            )}
            <span className="text-purple-400 opacity-0 group-hover:opacity-100 transition font-medium">
              Stake →
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function Home() {
  const { user, profile, loading: userLoading } = useUser()
  const { week, narratives, loading: weekLoading } = useActiveWeek()
  const userStakes = useUserStakes(user?.id, week?.id)

  const totalPool = narratives.reduce((sum, n) => sum + n.total_staked, 0)
  const loading = userLoading || weekLoading

  return (
    <div className="min-h-[80vh]">
      {/* Hero Section */}
      <section className="pt-12 pb-8 px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <p className="text-white/30 text-sm font-mono mb-3 tracking-wider">
                THE PREDICTION MARKET FOR NARRATIVES
              </p>
              <h1 className="text-4xl md:text-5xl font-black leading-tight">
                Call the
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600"> meta.</span>
              </h1>
            </div>

            {profile && (
              <div className="flex items-center gap-4 bg-white/[0.03] border border-white/[0.06] rounded-xl px-5 py-3">
                <div>
                  <div className="text-xs text-white/30">Your Points</div>
                  <div className="text-xl font-bold font-mono text-purple-400">{profile.points.toLocaleString()}</div>
                </div>
                <div className="w-px h-8 bg-white/[0.06]" />
                <div>
                  <div className="text-xs text-white/30">Active Stakes</div>
                  <div className="text-xl font-bold font-mono">{userStakes.length}</div>
                </div>
              </div>
            )}

            {!user && !userLoading && (
              <Link
                href="/login"
                className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-semibold text-sm transition"
              >
                Sign in to start staking →
              </Link>
            )}
          </div>

          {/* Stats */}
          {week && (
            <div className="grid grid-cols-3 gap-px mt-8 bg-white/[0.06] rounded-xl overflow-hidden max-w-lg">
              {[
                { label: 'Total Pool', value: totalPool.toLocaleString(), suffix: ' pts' },
                { label: 'Narratives', value: narratives.length.toString(), suffix: '' },
                { label: 'Status', value: week.status.toUpperCase(), suffix: '' },
              ].map((s) => (
                <div key={s.label} className="bg-[#0a0a0f] p-4 text-center">
                  <div className="text-lg font-bold font-mono">{s.value}{s.suffix}</div>
                  <div className="text-[10px] text-white/30 mt-0.5 tracking-wider uppercase">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Narratives */}
      <section className="py-8 px-6">
        <div className="max-w-[1200px] mx-auto">
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-white/30 text-sm mt-3">Loading pools...</p>
            </div>
          ) : !week ? (
            <div className="text-center py-20">
              <div className="text-4xl mb-4">🎱</div>
              <h2 className="text-xl font-bold mb-2">No active week</h2>
              <p className="text-white/40 text-sm">Check back soon or view past results in History.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">{week.title}</h2>
                  {week.description && <p className="text-white/40 text-sm mt-1">{week.description}</p>}
                  <p className="text-white/30 text-xs mt-1 font-mono">
                    {week.start_date} → {week.end_date}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {narratives.map((n, i) => (
                  <NarrativeCard
                    key={n.id}
                    narrative={n}
                    totalPool={totalPool}
                    userStake={userStakes.find(s => s.narrative_id === n.id)}
                    rank={i}
                  />
                ))}
              </div>

              {narratives.length === 0 && (
                <div className="text-center py-12 text-white/30">
                  No narratives yet. Admin needs to add some.
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
