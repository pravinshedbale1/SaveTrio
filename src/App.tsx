import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { accountService } from './data/account'
import type { Account as UserAccount, AccountService, Profile } from './data/contracts'
import { errorMessage } from './lib/messages'
import { Login } from './pages/Login'
import { Wallet } from './pages/Wallet'
import { Purchase } from "./pages/Purchase"
import { Admin } from './pages/Admin'
import { Account } from './pages/Account'

function SignedIn({ account, service }: { account: UserAccount; service: AccountService }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let current = true
    service.profile(account).then(value => { if (current) setProfile(value) }, failure => { if (current) setError(errorMessage(failure)) })
    return () => { current = false }
  }, [account, service, retry])
  useEffect(() => {
    if (account.verified) return
    const refresh = () => { void service.refresh().catch(() => undefined) }
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [account.verified, service])

  const [admin, setAdmin] = useState<boolean>()
  const eligible = account.verified && profile?.state === 'active'
  useEffect(() => {
    if (eligible) return service.watchAdmin(account.uid, setAdmin)
  }, [eligible, account.uid, service])

  if (!profile) return <div className="empty">{error ? <><p role="alert">{error}</p><button className="secondary" onClick={() => { setError(''); setRetry(n => n + 1) }}>Retry</button><button className="text-link" onClick={() => void service.logout()}>Log out</button></> : <p role="status">Loading your profile…</p>}</div>
  const profilePage = <Account service={service} account={account} profile={profile} onDeletionError={async () => setProfile(await service.profile(account))} />
  if (profile.state === 'deleting') return profilePage
  return <>
    {eligible && admin && <Link className="text-link inline-block mb-4" to="/admin">Admin</Link>}
    <Routes>
    <Route path="/admin" element={eligible && admin === undefined ? <p role="status">Checking access…</p>
      : eligible && admin ? <Admin service={service} /> : <Navigate to="/" replace />} />
    <Route path="/" element={<Wallet service={service} uid={account.uid} name={profile.displayName} />} />
    <Route path="/cards" element={<Wallet key="cards" service={service} uid={account.uid} name={profile.displayName} />} />
    <Route path="/discounts" element={<Wallet key="discounts" service={service} uid={account.uid} name={profile.displayName} initialTab="discounts" />} />
    <Route path="/purchase" element={<Purchase service={service} uid={account.uid} />} />
    <Route path="/results" element={<Purchase service={service} uid={account.uid} />} />
    <Route path="/account" element={profilePage} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></>
}

export default function App({ service = accountService, showEmail = import.meta.env.VITE_SHOW_EMAIL_PASSWORD !== 'false' }: { service?: AccountService; showEmail?: boolean }) {
  const [account, setAccount] = useState<UserAccount | null | undefined>()
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => service.observe(setAccount, failure => setError(errorMessage(failure))), [service, retry])

  return <div className="app-shell">
    <header className="header">
      <Link to={account ? '/' : '/login'} className="wordmark">Savetrio<span>.</span></Link>
      {account && <Link to="/account" className="profile-link" aria-label="My profile"><span className="avatar small" aria-hidden="true">{account.name.slice(0, 1).toUpperCase()}</span> Profile</Link>}
    </header>
    <main>
      {error ? <div className="empty"><p role="alert">{error}</p><button className="secondary" onClick={() => { setError(''); setRetry(n => n + 1) }}>Retry</button></div>
        : account === undefined ? <p role="status" className="empty">Loading Savetrio…</p>
        : account ? <SignedIn key={account.uid} service={service} account={account} />
        : <Routes>
          <Route path="/login" element={<Login key="login" service={service} mode="login" showEmail={showEmail} />} />
          <Route path="/register" element={showEmail ? <Login key="register" service={service} mode="register" showEmail /> : <Navigate to="/login" replace />} />
          <Route path="/reset" element={showEmail ? <Login key="reset" service={service} mode="reset" showEmail /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>}
    </main>
  </div>
}
