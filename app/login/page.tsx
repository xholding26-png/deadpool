'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useUser } from '@/lib/hooks'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { user, profile } = useUser()
  const router = useRouter()

  if (user && profile) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">👤</span>
            </div>
            <h2 className="text-xl font-bold mb-1">{profile.display_name}</h2>
            <p className="text-white/40 text-sm mb-6">{user.email}</p>

            <div className="bg-white/[0.04] rounded-xl p-4 mb-6">
              <div className="text-3xl font-bold font-mono text-purple-400">{profile.points.toLocaleString()}</div>
              <div className="text-xs text-white/40 mt-1">POINTS AVAILABLE</div>
            </div>

            {profile.is_admin && (
              <a
                href="/admin"
                className="block w-full bg-purple-600/20 text-purple-400 border border-purple-500/30 rounded-xl py-3 mb-3 text-sm font-medium hover:bg-purple-600/30 transition"
              >
                Admin Panel →
              </a>
            )}

            <button
              onClick={async () => {
                await supabase.auth.signOut()
                router.push('/')
              }}
              className="w-full bg-white/[0.06] text-white/60 rounded-xl py-3 text-sm font-medium hover:bg-white/[0.1] transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/` }
      })
      if (error) setError(error.message)
      else setMessage('Check your email for confirmation link! You start with 500 points.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else router.push('/')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black mb-2">{isSignUp ? 'Join the Pool' : 'Welcome Back'}</h1>
          <p className="text-white/40 text-sm">
            {isSignUp ? 'Create an account and get 500 free points' : 'Sign in to start calling narratives'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8 space-y-4">
          <div>
            <label className="text-xs text-white/40 mb-1.5 block tracking-wider">EMAIL</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 transition placeholder:text-white/20"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="text-xs text-white/40 mb-1.5 block tracking-wider">PASSWORD</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 transition placeholder:text-white/20"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {message && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 text-sm text-green-400">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-xl py-3 text-sm font-semibold transition"
          >
            {loading ? 'Loading...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => { setIsSignUp(!isSignUp); setError(''); setMessage('') }}
            className="w-full text-center text-sm text-white/40 hover:text-white/60 transition"
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </form>
      </div>
    </div>
  )
}
