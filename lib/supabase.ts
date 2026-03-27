import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types
export interface Profile {
  id: string
  display_name: string | null
  points: number
  is_admin: boolean
  created_at: string
}

export interface Week {
  id: string
  title: string
  description: string | null
  start_date: string
  end_date: string
  status: 'active' | 'settled' | 'cancelled'
  winning_narrative_id: string | null
  created_at: string
}

export interface Narrative {
  id: string
  week_id: string
  name: string
  tag: string
  description: string | null
  color: string
  total_staked: number
  is_winner: boolean
  created_at: string
}

export interface Stake {
  id: string
  user_id: string
  narrative_id: string
  week_id: string
  amount: number
  payout: number
  created_at: string
}

// Extended types for joins
export interface NarrativeWithStakes extends Narrative {
  stakes: Stake[]
}

export interface WeekWithNarratives extends Week {
  narratives: Narrative[]
}

export interface LeaderboardEntry {
  id: string
  display_name: string | null
  points: number
  total_profit: number
  total_staked: number
  wins: number
}
