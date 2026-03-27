'use client'

import { useState, useEffect } from 'react'
import { supabase, Week, Narrative } from '@/lib/supabase'

interface WeekWithResults extends Week {
  narratives: Narrative[]
  winner?: Narrative
  total_pool: number
}

export default function HistoryPage() {
  const [weeks, setWeeks] = useState<WeekWithResults[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHistory = async () => {
      const { data: weeksData } = await supabase
        .from('weeks')
        .select('*')
        .eq('status', 'settled')
        .order('end_date', { ascending: false })

      if (!weeksData) { setLoading(false); return }

      const results: WeekWithResults[] = []

      for (const week of weeksData) {
        const { data: narratives } = await supabase
          .from('narratives')
          .select('*')
          .eq('week_id', week.id)
          .order('total_staked', { ascending: false })

        const narrs = narratives || []
        const winner = narrs.find(n => n.is_winner) || undefined
        const total_pool = narrs.reduce((sum, n) => sum + n.total_staked, 0)

        results.push({ ...week, narratives: narrs, winner, total_pool })
      }

      setWeeks(results)
      setLoading(false)
    }

    fetchHistory()
  }, [])

  return (
    <div className="min-h-[80vh] px-6 py-12">
      <div className="max-w-[900px] mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black mb-2">History</h1>
          <p className="text-white/40 text-sm">Past weeks and their results</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : weeks.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">📜</div>
            <h2 className="text-xl font-bold mb-2">No history yet</h2>
            <p className="text-white/40 text-sm">Results will appear here after the first week settles.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {weeks.map((week) => (
              <div
                key={week.id}
                className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.1] transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold">{week.title}</h3>
                    <p className="text-white/30 text-xs font-mono mt-1">
                      {week.start_date} → {week.end_date}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono text-white/60">{week.total_pool.toLocaleString()} pts</div>
                    <div className="text-[10px] text-white/30">TOTAL POOL</div>
                  </div>
                </div>

                {/* Winner highlight */}
                {week.winner && (
                  <div className="bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 mb-4 flex items-center gap-3">
                    <span className="text-xl">🏆</span>
                    <div>
                      <div className="text-sm font-semibold text-green-400">{week.winner.name}</div>
                      <div className="text-xs text-green-400/60">
                        Winner — {week.winner.total_staked.toLocaleString()} pts staked
                      </div>
                    </div>
                    <div className="ml-auto">
                      <div className="w-3 h-3 rounded-full" style={{ background: week.winner.color }} />
                    </div>
                  </div>
                )}

                {/* All narratives breakdown */}
                <div className="space-y-2">
                  {week.narratives.map(n => {
                    const share = week.total_pool > 0 ? (n.total_staked / week.total_pool) * 100 : 0
                    return (
                      <div key={n.id} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: n.color }} />
                        <span className={`text-sm flex-1 ${n.is_winner ? 'text-white font-medium' : 'text-white/40'}`}>
                          {n.name}
                        </span>
                        <div className="w-32 h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${share}%`, background: n.color, opacity: n.is_winner ? 1 : 0.4 }}
                          />
                        </div>
                        <span className="text-xs font-mono text-white/30 w-16 text-right">
                          {n.total_staked.toLocaleString()}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
