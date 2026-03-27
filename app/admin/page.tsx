'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase, Week, Narrative } from '@/lib/supabase'
import { useUser } from '@/lib/hooks'
import { useRouter } from 'next/navigation'

const DEFAULT_NARRATIVES = [
  { name: 'AI Agents', tag: 'AI', description: 'Autonomous AI trading, governing, building', color: '#8b5cf6' },
  { name: 'Memecoins', tag: 'MEME', description: 'Culture tokens, community plays', color: '#22c55e' },
  { name: 'RWA', tag: 'RWA', description: 'Real world assets on-chain', color: '#3b82f6' },
  { name: 'DePIN', tag: 'DEPIN', description: 'Decentralized physical infrastructure', color: '#f97316' },
  { name: 'L2 Wars', tag: 'L2', description: 'Scaling wars, rollup meta', color: '#ec4899' },
  { name: 'GameFi Revival', tag: 'GAME', description: 'Gaming tokens making a comeback', color: '#eab308' },
]

export default function AdminPage() {
  const { user, profile, loading: userLoading } = useUser()
  const router = useRouter()

  const [weeks, setWeeks] = useState<(Week & { narratives: Narrative[] })[]>([])
  const [loading, setLoading] = useState(true)

  // New week form
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newStartDate, setNewStartDate] = useState('')
  const [newEndDate, setNewEndDate] = useState('')

  // New narrative form
  const [addingToWeek, setAddingToWeek] = useState<string | null>(null)
  const [narrName, setNarrName] = useState('')
  const [narrTag, setNarrTag] = useState('')
  const [narrDesc, setNarrDesc] = useState('')
  const [narrColor, setNarrColor] = useState('#8b5cf6')

  const [actionMessage, setActionMessage] = useState('')

  const fetchWeeks = useCallback(async () => {
    const { data: weeksData } = await supabase
      .from('weeks')
      .select('*')
      .order('created_at', { ascending: false })

    if (!weeksData) { setLoading(false); return }

    const results = []
    for (const week of weeksData) {
      const { data: narratives } = await supabase
        .from('narratives')
        .select('*')
        .eq('week_id', week.id)
        .order('total_staked', { ascending: false })

      results.push({ ...week, narratives: narratives || [] })
    }

    setWeeks(results)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchWeeks()
  }, [fetchWeeks])

  if (userLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="inline-block w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Sign in required</h2>
          <p className="text-white/40 text-sm mb-4">Admin access requires authentication.</p>
          <a href="/login" className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-semibold text-sm transition inline-block">Sign In →</a>
        </div>
      </div>
    )
  }

  if (!profile?.is_admin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔒</div>
          <h2 className="text-xl font-bold mb-2">Access Denied</h2>
          <p className="text-white/40 text-sm">You need admin privileges to access this page.</p>
          <p className="text-white/20 text-xs mt-4 font-mono">
            Run in Supabase SQL editor:<br />
            UPDATE profiles SET is_admin = true WHERE id = &apos;{user.id}&apos;;
          </p>
        </div>
      </div>
    )
  }

  const createWeek = async () => {
    if (!newTitle) return

    const { error } = await supabase.from('weeks').insert({
      title: newTitle,
      description: newDesc || null,
      start_date: newStartDate || new Date().toISOString().split('T')[0],
      end_date: newEndDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    })

    if (error) {
      setActionMessage(`Error: ${error.message}`)
    } else {
      setActionMessage('Week created!')
      setNewTitle('')
      setNewDesc('')
      setNewStartDate('')
      setNewEndDate('')
      fetchWeeks()
    }
  }

  const createWeekWithDefaults = async () => {
    const now = new Date()
    const weekNum = Math.ceil((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / (7 * 86400000))
    const title = `Week ${weekNum} — ${now.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`

    const { data: weekData, error: weekErr } = await supabase
      .from('weeks')
      .insert({
        title,
        description: 'Which narrative dominates CT this week?',
        start_date: now.toISOString().split('T')[0],
        end_date: new Date(now.getTime() + 7 * 86400000).toISOString().split('T')[0],
      })
      .select()
      .single()

    if (weekErr || !weekData) {
      setActionMessage(`Error: ${weekErr?.message}`)
      return
    }

    const narratives = DEFAULT_NARRATIVES.map(n => ({
      ...n,
      week_id: weekData.id,
    }))

    const { error: narrErr } = await supabase.from('narratives').insert(narratives)

    if (narrErr) {
      setActionMessage(`Week created but narratives failed: ${narrErr.message}`)
    } else {
      setActionMessage(`Created "${title}" with ${DEFAULT_NARRATIVES.length} narratives!`)
    }

    fetchWeeks()
  }

  const addNarrative = async (weekId: string) => {
    if (!narrName || !narrTag) return

    const { error } = await supabase.from('narratives').insert({
      week_id: weekId,
      name: narrName,
      tag: narrTag,
      description: narrDesc || null,
      color: narrColor,
    })

    if (error) {
      setActionMessage(`Error: ${error.message}`)
    } else {
      setActionMessage(`Added "${narrName}"`)
      setNarrName('')
      setNarrTag('')
      setNarrDesc('')
      setNarrColor('#8b5cf6')
      setAddingToWeek(null)
      fetchWeeks()
    }
  }

  const settleWeek = async (weekId: string, winningNarrativeId: string) => {
    if (!confirm('Settle this week? This distributes points to winners and cannot be undone.')) return

    const { data, error } = await supabase.rpc('settle_week', {
      p_week_id: weekId,
      p_winning_narrative_id: winningNarrativeId,
    })

    if (error) {
      setActionMessage(`Error: ${error.message}`)
    } else {
      setActionMessage(`Week settled! Pool: ${data.total_pool} pts, Winners split: ${data.losing_pool} pts from losers`)
      fetchWeeks()
    }
  }

  const cancelWeek = async (weekId: string) => {
    if (!confirm('Cancel this week? Stakes will NOT be refunded automatically.')) return

    const { error } = await supabase
      .from('weeks')
      .update({ status: 'cancelled' })
      .eq('id', weekId)

    if (error) {
      setActionMessage(`Error: ${error.message}`)
    } else {
      setActionMessage('Week cancelled')
      fetchWeeks()
    }
  }

  return (
    <div className="min-h-[80vh] px-6 py-12">
      <div className="max-w-[900px] mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black mb-2">Admin Panel</h1>
            <p className="text-white/40 text-sm">Create weeks, add narratives, settle winners</p>
          </div>
          <div className="bg-purple-500/20 text-purple-400 text-xs px-3 py-1.5 rounded-full font-medium">
            ADMIN
          </div>
        </div>

        {actionMessage && (
          <div className={`mb-6 px-4 py-3 rounded-xl text-sm ${
            actionMessage.startsWith('Error')
              ? 'bg-red-500/10 border border-red-500/20 text-red-400'
              : 'bg-green-500/10 border border-green-500/20 text-green-400'
          }`}>
            {actionMessage}
          </div>
        )}

        {/* Quick Create */}
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 mb-6">
          <h3 className="text-lg font-bold mb-4">Quick Create Week</h3>
          <p className="text-white/40 text-sm mb-4">
            Creates a new week with 6 default narratives (AI, Meme, RWA, DePIN, L2, GameFi)
          </p>
          <button
            onClick={createWeekWithDefaults}
            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-semibold text-sm transition"
          >
            Create This Week + Default Narratives →
          </button>
        </div>

        {/* Custom Create */}
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 mb-8">
          <h3 className="text-lg font-bold mb-4">Custom Week</h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Week title..."
              className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 placeholder:text-white/20"
            />
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Description (optional)..."
              className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 placeholder:text-white/20"
            />
            <input
              type="date"
              value={newStartDate}
              onChange={(e) => setNewStartDate(e.target.value)}
              className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 text-white/60"
            />
            <input
              type="date"
              value={newEndDate}
              onChange={(e) => setNewEndDate(e.target.value)}
              className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 text-white/60"
            />
          </div>
          <button
            onClick={createWeek}
            disabled={!newTitle}
            className="bg-white/[0.08] hover:bg-white/[0.12] disabled:opacity-30 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition"
          >
            Create Empty Week
          </button>
        </div>

        {/* Existing Weeks */}
        <h3 className="text-lg font-bold mb-4">All Weeks</h3>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : weeks.length === 0 ? (
          <div className="text-center py-12 text-white/30">
            No weeks created yet. Use the form above.
          </div>
        ) : (
          <div className="space-y-4">
            {weeks.map((week) => {
              const totalPool = week.narratives.reduce((s, n) => s + n.total_staked, 0)
              return (
                <div key={week.id} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold">{week.title}</h4>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          week.status === 'active' ? 'bg-green-500/20 text-green-400' :
                          week.status === 'settled' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {week.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-white/30 text-xs font-mono mt-1">
                        {week.start_date} → {week.end_date} · {totalPool.toLocaleString()} pts total
                      </p>
                    </div>

                    {week.status === 'active' && (
                      <button
                        onClick={() => cancelWeek(week.id)}
                        className="text-xs text-red-400/60 hover:text-red-400 transition"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  {/* Narratives list */}
                  <div className="space-y-2 mb-4">
                    {week.narratives.map(n => (
                      <div key={n.id} className="flex items-center gap-3 bg-white/[0.02] rounded-xl px-4 py-3">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: n.color }} />
                        <span className="text-sm font-medium flex-1">{n.name}</span>
                        <span className="text-xs text-white/30 font-mono">{n.total_staked.toLocaleString()} pts</span>
                        {week.status === 'active' && (
                          <button
                            onClick={() => settleWeek(week.id, n.id)}
                            className="text-xs bg-green-500/10 hover:bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg transition"
                          >
                            Declare Winner
                          </button>
                        )}
                        {n.is_winner && (
                          <span className="text-xs text-green-400">🏆 Winner</span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Add narrative */}
                  {week.status === 'active' && (
                    <>
                      {addingToWeek === week.id ? (
                        <div className="bg-white/[0.03] rounded-xl p-4 space-y-3">
                          <div className="grid grid-cols-4 gap-2">
                            <input
                              value={narrName}
                              onChange={(e) => setNarrName(e.target.value)}
                              placeholder="Name"
                              className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500/50 placeholder:text-white/20"
                            />
                            <input
                              value={narrTag}
                              onChange={(e) => setNarrTag(e.target.value)}
                              placeholder="TAG"
                              className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500/50 placeholder:text-white/20"
                            />
                            <input
                              value={narrDesc}
                              onChange={(e) => setNarrDesc(e.target.value)}
                              placeholder="Description"
                              className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500/50 placeholder:text-white/20"
                            />
                            <input
                              type="color"
                              value={narrColor}
                              onChange={(e) => setNarrColor(e.target.value)}
                              className="bg-white/[0.04] border border-white/[0.08] rounded-lg h-[38px] cursor-pointer"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => addNarrative(week.id)}
                              disabled={!narrName || !narrTag}
                              className="bg-purple-600 hover:bg-purple-500 disabled:opacity-30 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                            >
                              Add Narrative
                            </button>
                            <button
                              onClick={() => setAddingToWeek(null)}
                              className="bg-white/[0.06] text-white/40 px-4 py-2 rounded-lg text-sm transition hover:bg-white/[0.1]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setAddingToWeek(week.id)}
                          className="text-xs text-purple-400/60 hover:text-purple-400 transition"
                        >
                          + Add narrative
                        </button>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
