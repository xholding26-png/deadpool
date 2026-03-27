'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

interface LeaderEntry {
  id: string
  display_name: string | null
  points: number
  total_staked: number
  total_payout: number
  total_profit: number
  wins: number
  total_bets: number
}

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<LeaderEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      // Get all profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, display_name, points')

      if (!profiles) { setLoading(false); return }

      // Get all stakes with payouts
      const { data: allStakes } = await supabase
        .from('stakes')
        .select('user_id, amount, payout')

      const stakeMap = new Map<string, { totalStaked: number; totalPayout: number; wins: number; totalBets: number }>()

      for (const stake of allStakes || []) {
        const existing = stakeMap.get(stake.user_id) || { totalStaked: 0, totalPayout: 0, wins: 0, totalBets: 0 }
        existing.totalStaked += stake.amount
        existing.totalPayout += stake.payout
        existing.totalBets += 1
        if (stake.payout > 0) existing.wins += 1
        stakeMap.set(stake.user_id, existing)
      }

      const leaderboard: LeaderEntry[] = profiles.map(p => {
        const stats = stakeMap.get(p.id) || { totalStaked: 0, totalPayout: 0, wins: 0, totalBets: 0 }
        return {
          id: p.id,
          display_name: p.display_name,
          points: p.points,
          total_staked: stats.totalStaked,
          total_payout: stats.totalPayout,
          total_profit: stats.totalPayout - stats.totalStaked,
          wins: stats.wins,
          total_bets: stats.totalBets,
        }
      })

      // Sort by total profit descending
      leaderboard.sort((a, b) => b.total_profit - a.total_profit)

      setLeaders(leaderboard.filter(l => l.total_bets > 0))
      setLoading(false)
    }

    fetchLeaderboard()
  }, [])

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="min-h-[80vh] px-6 py-12">
      <div className="max-w-[900px] mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black mb-2">Leaderboard</h1>
          <p className="text-white/40 text-sm">The sharpest narrative callers ranked by total profit</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : leaders.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">📊</div>
            <h2 className="text-xl font-bold mb-2">No data yet</h2>
            <p className="text-white/40 text-sm">Leaderboard populates after the first week settles.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-2 text-[10px] text-white/30 tracking-wider uppercase">
              <div className="col-span-1">RANK</div>
              <div className="col-span-3">PLAYER</div>
              <div className="col-span-2 text-right">POINTS</div>
              <div className="col-span-2 text-right">PROFIT</div>
              <div className="col-span-2 text-right">WIN RATE</div>
              <div className="col-span-2 text-right">TOTAL STAKED</div>
            </div>

            {leaders.map((leader, i) => (
              <div
                key={leader.id}
                className={`grid grid-cols-12 gap-4 items-center px-5 py-4 rounded-xl transition ${
                  i < 3 ? 'bg-white/[0.04] border border-white/[0.08]' : 'bg-white/[0.02] border border-white/[0.04]'
                }`}
              >
                <div className="col-span-1 text-lg">
                  {i < 3 ? medals[i] : <span className="text-white/30 font-mono text-sm">#{i + 1}</span>}
                </div>
                <div className="col-span-3">
                  <div className="font-semibold text-sm">{leader.display_name || 'Anonymous'}</div>
                </div>
                <div className="col-span-2 text-right">
                  <span className="font-mono text-sm text-purple-400">{leader.points.toLocaleString()}</span>
                </div>
                <div className="col-span-2 text-right">
                  <span className={`font-mono text-sm font-medium ${
                    leader.total_profit >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {leader.total_profit >= 0 ? '+' : ''}{leader.total_profit.toLocaleString()}
                  </span>
                </div>
                <div className="col-span-2 text-right">
                  <span className="font-mono text-sm text-white/60">
                    {leader.total_bets > 0
                      ? `${((leader.wins / leader.total_bets) * 100).toFixed(0)}%`
                      : '—'
                    }
                  </span>
                  <span className="text-white/20 text-xs ml-1">
                    ({leader.wins}/{leader.total_bets})
                  </span>
                </div>
                <div className="col-span-2 text-right">
                  <span className="font-mono text-sm text-white/40">{leader.total_staked.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
