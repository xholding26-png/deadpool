'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase, Narrative, Week } from '@/lib/supabase'
import { useUser } from '@/lib/hooks'
import Link from 'next/link'

export default function StakePage() {
  const params = useParams()
  const router = useRouter()
  const narrativeId = params.narrativeId as string
  const { user, profile, loading: userLoading, refreshProfile } = useUser()

  const [narrative, setNarrative] = useState<Narrative | null>(null)
  const [week, setWeek] = useState<Week | null>(null)
  const [allNarratives, setAllNarratives] = useState<Narrative[]>([])
  const [amount, setAmount] = useState('')
  const [staking, setStaking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [existingStake, setExistingStake] = useState(0)

  const fetchData = useCallback(async () => {
    const { data: narr } = await supabase
      .from('narratives')
      .select('*')
      .eq('id', narrativeId)
      .single()

    if (!narr) return

    setNarrative(narr)

    const { data: weekData } = await supabase
      .from('weeks')
      .select('*')
      .eq('id', narr.week_id)
      .single()

    setWeek(weekData)

    const { data: allNarr } = await supabase
      .from('narratives')
      .select('*')
      .eq('week_id', narr.week_id)
      .order('total_staked', { ascending: false })

    setAllNarratives(allNarr || [])
  }, [narrativeId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (!user || !narrativeId) return
    const fetchStake = async () => {
      const { data } = await supabase
        .from('stakes')
        .select('amount')
        .eq('user_id', user.id)
        .eq('narrative_id', narrativeId)
        .single()
      if (data) setExistingStake(data.amount)
    }
    fetchStake()
  }, [user, narrativeId])

  const totalPool = allNarratives.reduce((sum, n) => sum + n.total_staked, 0)
  const poolShare = totalPool > 0 && narrative ? (narrative.total_staked / totalPool * 100) : 0
  const odds = poolShare > 0 ? (100 / poolShare) : 0

  const handleStake = async () => {
    if (!user || !profile) {
      router.push('/login')
      return
    }

    const stakeAmount = parseInt(amount)
    if (!stakeAmount || stakeAmount <= 0) {
      setError('Enter a valid amount')
      return
    }
    if (stakeAmount > profile.points) {
      setError(`Not enough points. You have ${profile.points}`)
      return
    }

    setStaking(true)
    setError('')

    const { data, error: rpcError } = await supabase.rpc('place_stake', {
      p_user_id: user.id,
      p_narrative_id: narrativeId,
      p_amount: stakeAmount,
    })

    if (rpcError) {
      setError(rpcError.message)
    } else if (data?.error) {
      setError(data.error)
    } else {
      setSuccess(`Staked ${stakeAmount} points on ${narrative?.name}!`)
      setAmount('')
      await refreshProfile()
      await fetchData()
      setExistingStake(prev => prev + stakeAmount)
    }

    setStaking(false)
  }

  const presetAmounts = [50, 100, 250, 500]

  if (!narrative) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="inline-block w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const isActive = week?.status === 'active'

  return (
    <div className="min-h-[80vh] px-6 py-12">
      <div className="max-w-[700px] mx-auto">
        <Link href="/" className="text-white/30 text-sm hover:text-white/60 transition mb-6 inline-block">
          ← Back to pools
        </Link>

        {/* Narrative Header */}
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-4 h-4 rounded-full" style={{ background: narrative.color }} />
            <h1 className="text-2xl font-black">{narrative.name}</h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/[0.06] text-white/40">
              {narrative.tag}
            </span>
            {narrative.is_winner && (
              <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full font-medium">
                🏆 WINNER
              </span>
            )}
          </div>
          {narrative.description && (
            <p className="text-white/40 text-sm mb-4">{narrative.description}</p>
          )}

          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Total Staked', value: narrative.total_staked.toLocaleString() },
              { label: 'Pool Share', value: `${poolShare.toFixed(1)}%` },
              { label: 'Odds', value: odds > 0 ? `${odds.toFixed(2)}x` : '—' },
              { label: 'Your Stake', value: existingStake.toLocaleString() },
            ].map(s => (
              <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center">
                <div className="text-lg font-bold font-mono">{s.value}</div>
                <div className="text-[10px] text-white/30 mt-0.5 tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pool Comparison */}
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 mb-6">
          <h3 className="text-sm font-semibold text-white/60 mb-4">All Pools This Week</h3>
          <div className="space-y-3">
            {allNarratives.map(n => {
              const share = totalPool > 0 ? (n.total_staked / totalPool) * 100 : 0
              return (
                <div key={n.id} className={`${n.id === narrativeId ? 'opacity-100' : 'opacity-50'}`}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className={n.id === narrativeId ? 'text-white font-medium' : 'text-white/60'}>
                      {n.name}
                    </span>
                    <span className="text-white/40 font-mono">{n.total_staked.toLocaleString()} pts</span>
                  </div>
                  <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${share}%`, background: n.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Stake Form */}
        {isActive ? (
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-4">Place Your Stake</h3>

            {!user && !userLoading ? (
              <div className="text-center py-6">
                <p className="text-white/40 text-sm mb-4">Sign in to stake on this narrative</p>
                <Link
                  href="/login"
                  className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-semibold text-sm transition inline-block"
                >
                  Sign In →
                </Link>
              </div>
            ) : (
              <>
                {profile && (
                  <p className="text-white/30 text-sm mb-4">
                    Available: <span className="text-purple-400 font-mono font-medium">{profile.points.toLocaleString()}</span> points
                  </p>
                )}

                <div className="flex gap-2 mb-4">
                  {presetAmounts.map(preset => (
                    <button
                      key={preset}
                      onClick={() => setAmount(preset.toString())}
                      className="flex-1 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-xl py-2 text-sm font-mono transition"
                    >
                      {preset}
                    </button>
                  ))}
                  {profile && (
                    <button
                      onClick={() => setAmount(profile.points.toString())}
                      className="flex-1 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 rounded-xl py-2 text-sm font-mono text-purple-400 transition"
                    >
                      MAX
                    </button>
                  )}
                </div>

                <div className="flex gap-3">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount..."
                    className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-purple-500/50 transition placeholder:text-white/20"
                  />
                  <button
                    onClick={handleStake}
                    disabled={staking || !amount}
                    className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-semibold text-sm transition"
                  >
                    {staking ? 'Staking...' : 'Stake'}
                  </button>
                </div>

                {error && (
                  <div className="mt-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="mt-3 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 text-sm text-green-400">
                    {success}
                  </div>
                )}

                {parseInt(amount) > 0 && odds > 0 && (
                  <div className="mt-4 bg-white/[0.03] rounded-xl p-4">
                    <div className="text-xs text-white/40 mb-1">If this narrative wins, you&apos;d receive:</div>
                    <div className="text-xl font-bold font-mono text-green-400">
                      ~{Math.floor(parseInt(amount) * odds).toLocaleString()} points
                    </div>
                    <div className="text-xs text-white/30 mt-1">
                      ({odds.toFixed(2)}x multiplier · actual payout depends on final pool sizes)
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 text-center">
            <p className="text-white/40">This week has been {week?.status}. Staking is closed.</p>
          </div>
        )}
      </div>
    </div>
  )
}
