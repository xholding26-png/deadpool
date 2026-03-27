'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase, Profile, Week, Narrative, Stake } from './supabase'
import { User } from '@supabase/supabase-js'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        setProfile(data)
      }
      setLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        setProfile(data)
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!user) return
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    setProfile(data)
  }, [user])

  return { user, profile, loading, refreshProfile }
}

export function useActiveWeek() {
  const [week, setWeek] = useState<Week | null>(null)
  const [narratives, setNarratives] = useState<Narrative[]>([])
  const [loading, setLoading] = useState(true)

  const fetchWeek = useCallback(async () => {
    const { data: weekData } = await supabase
      .from('weeks')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    setWeek(weekData)

    if (weekData) {
      const { data: narrativeData } = await supabase
        .from('narratives')
        .select('*')
        .eq('week_id', weekData.id)
        .order('total_staked', { ascending: false })

      setNarratives(narrativeData || [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchWeek()

    // Real-time subscription for narrative updates
    const channel = supabase
      .channel('narratives-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'narratives' }, () => {
        fetchWeek()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchWeek])

  return { week, narratives, loading, refresh: fetchWeek }
}

export function useUserStakes(userId: string | undefined, weekId: string | undefined) {
  const [stakes, setStakes] = useState<Stake[]>([])

  useEffect(() => {
    if (!userId || !weekId) return

    const fetchStakes = async () => {
      const { data } = await supabase
        .from('stakes')
        .select('*')
        .eq('user_id', userId)
        .eq('week_id', weekId)

      setStakes(data || [])
    }

    fetchStakes()

    const channel = supabase
      .channel('stakes-changes')
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'stakes',
        filter: `user_id=eq.${userId}`
      }, () => { fetchStakes() })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId, weekId])

  return stakes
}
