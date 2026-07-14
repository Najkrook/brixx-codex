'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { login, requestPasswordReset, updatePassword, type AuthActionState } from '@/app/actions/auth'

const initialState: AuthActionState = {}

export function AuthForm({ mode }: { mode: 'login' | 'forgot' | 'reset' }) {
  const action = mode === 'login' ? login : mode === 'forgot' ? requestPasswordReset : updatePassword
  const [state, formAction, pending] = useActionState(action, initialState)
  return (
    <form className="team-auth-form" action={formAction}>
      {mode !== 'reset' ? <label>E-postadress<input name="email" type="email" autoComplete="email" required placeholder="namn@brixx.se" /></label> : null}
      {mode !== 'forgot' ? <label>Lösenord<input name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'reset' ? 10 : undefined} required placeholder="••••••••••" /></label> : null}
      {state.error ? <p className="form-message form-message--error" role="alert">{state.error}</p> : null}
      {state.success ? <p className="form-message form-message--success" role="status">{state.success}</p> : null}
      <button className="team-primary-button" type="submit" disabled={pending}>{pending ? 'Vänta…' : mode === 'login' ? 'Logga in' : mode === 'forgot' ? 'Skicka återställningslänk' : 'Spara nytt lösenord'}</button>
      {mode === 'login' ? <Link className="team-auth-link" href="/team/forgot-password">Glömt lösenordet?</Link> : <Link className="team-auth-link" href="/team/login">Tillbaka till inloggningen</Link>}
    </form>
  )
}
