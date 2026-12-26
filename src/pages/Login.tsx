import { useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Field, Message } from '../components/Fields'
import type { AccountService } from '../data/contracts'
import { errorMessage } from '../lib/messages'
import { validateLabel } from '../lib/wallet'

export function Login({ service, mode, showEmail }: {
  service: AccountService; mode: 'login' | 'register' | 'reset'; showEmail: boolean
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const register = mode === 'register'
  const reset = mode === 'reset'
  const { token } = useParams()
  const [search] = useSearchParams()
  const invite = token || search.get('invite')
  const suffix = invite ? '?invite=' + encodeURIComponent(invite) : ''

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try { await action() }
    catch (error) { setMessage(errorMessage(error)) }
    finally { setBusy(false) }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void run(async () => {
      if (reset) {
        await service.reset(email.trim())
        setMessage('If an account exists for this email, look for a password reset email.')
      } else if (register) {
        if (password !== repeat) throw new Error('Passwords do not match.')
        if (password.length < 6) throw new Error('Choose a stronger password with at least 6 characters.')
        await service.register(validateLabel(name), email.trim(), password)
      } else {
        await service.login(email.trim(), password)
      }
    })
  }

  return <section className="auth-panel">
    <div className="auth-intro">
      <div className="brand-icon" aria-hidden="true">S</div>
      <h1>{register ? 'Create account' : reset ? 'Reset password' : 'Welcome to Savetrio'}</h1>
      <p>{reset ? 'Enter your email to get a reset link.' : invite ? 'Sign in or create an account to see your invitation.' : register ? 'Start keeping track of your savings.' : 'Keep your cards and discounts together.'}</p>
    </div>
    <div className="auth-controls">
      {mode === 'login' && <button className="secondary google" disabled={busy} onClick={() => void run(service.google)}>
        <span className="google-mark" aria-hidden="true">G</span> Continue with Google
      </button>}
      {showEmail && <>
        {mode === 'login' && <div className="divider"><span>or</span></div>}
        <form onSubmit={submit} className="form-stack">
          {register && <Field label="Name"><input required autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></Field>}
          <Field label="Email"><input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></Field>
          {!reset && <Field label="Password"><input required type="password" autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></Field>}
          {register && <Field label="Password again"><input required type="password" autoComplete="new-password" value={repeat} onChange={e => setRepeat(e.target.value)} /></Field>}
          {mode === 'login' && <Link className="text-link self-end" to={'/reset' + suffix}>Forgot password?</Link>}
          <button className="primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : reset ? 'Send reset link' : 'Log in'}</button>
        </form>
        {!reset && <p className="hint hackathon">This is a hackathon project. Use a new password, not your real one.</p>}
        {mode === 'login' && <p className="auth-footer">New here? <Link className="text-link" to={'/register' + suffix}>Create account</Link></p>}
      </>}
      {mode !== 'login' && <p className="auth-footer"><Link className="text-link" to={'/login' + suffix}>Back to log in</Link></p>}
      <Message>{message}</Message>
    </div>
  </section>
}
