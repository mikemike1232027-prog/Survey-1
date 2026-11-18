import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, isDemoMode } from '../lib/supabase'
import { Loading, ErrorNote } from '../components/Status'
import Dashboard from './Dashboard'

/**
 * Admin entry point.
 *  • With Supabase: email + password sign-in, then an `is_admin()` check.
 *    The database enforces the same rule via Row Level Security, so hiding
 *    this page is not what protects the data — the policies are.
 *  • Demo mode: an unprotected preview that only reads this browser's data.
 */
export default function Admin() {
  if (isDemoMode) {
    return (
      <AdminShell>
        <div className="mb-6 rounded-2xl border border-dashed border-muted/40 bg-white px-4 py-3 text-sm text-muted">
          <strong className="text-ink">Demo admin.</strong> Not password-protected and shows only surveys and responses
          stored in <em>this browser</em>. Connect Supabase (see README) to get real sign-in and central storage.
        </div>
        <Dashboard />
      </AdminShell>
    )
  }
  return <ProtectedAdmin />
}

function ProtectedAdmin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [isAdmin, setIsAdmin] = useState<boolean | undefined>(undefined)

  useEffect(() => {
    supabase!.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase!.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return setIsAdmin(undefined)
    supabase!.rpc('is_admin').then(({ data, error }) => setIsAdmin(!error && data === true))
  }, [session])

  if (session === undefined) return <Loading />
  if (!session) return <Login />
  if (isAdmin === undefined) return <Loading label="Checking access…" />
  if (!isAdmin) {
    return (
      <AdminShell>
        <div className="card mx-auto max-w-md p-8 text-center">
          <h2 className="text-lg font-semibold">No admin access</h2>
          <p className="mt-2 text-sm text-muted">
            Signed in as {session.user.email}, but this account isn’t an administrator.
          </p>
          <button className="btn-ghost mt-6" onClick={() => supabase!.auth.signOut()}>
            Sign out
          </button>
        </div>
      </AdminShell>
    )
  }
  return (
    <AdminShell
      right={
        <button className="text-sm text-muted hover:text-wine-700" onClick={() => supabase!.auth.signOut()}>
          Sign out
        </button>
      }
    >
      <Dashboard />
    </AdminShell>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  return (
    <div className="mx-auto max-w-sm px-5 pt-10">
      <h1 className="font-display text-2xl font-semibold">Admin sign-in</h1>
      <p className="mt-1 text-sm text-muted">For the shop team only. Survey visitors never need an account.</p>
      <form
        className="card mt-6 space-y-4 p-6"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setError(null)
          const { error } = await supabase!.auth.signInWithPassword({ email, password })
          if (error) setError('Sign-in failed. Check your email and password.')
          setBusy(false)
        }}
      >
        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input id="email" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <ErrorNote message={error} />}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

function AdminShell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-5 pt-2 sm:px-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Admin</h1>
        {right}
      </div>
      {children}
    </div>
  )
}
