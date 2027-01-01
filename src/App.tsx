import { localCircle, maintain } from './data/ready'
import type { search as searchCircle } from './lib/ready'
import { CatalogAdmin } from './pages/CatalogAdmin'
import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useSearchParams } from 'react-router-dom'
import { accountService } from './data/account'
import type { Account as UserAccount, AccountService, Profile } from './data/contracts'
import { errorMessage } from './lib/messages'
import { Login } from './pages/Login'
import { Wallet } from './pages/Wallet'
import { Purchase } from "./pages/Purchase"
import { Account } from './pages/Account'
import { Circle, Invitation } from './pages/Circle'

function SignedIn({ account, service }: { account: UserAccount; service: AccountService }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [search] = useSearchParams()
  const [hits, setHits] = useState<ReturnType<typeof searchCircle> | null>(null)
  useEffect(() => {
    if (localCircle && service === accountService && profile?.state === 'active')
      return maintain(account.uid, setHits)
  }, [account, service, profile])
  const invitation = search.get('invite')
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

  if (!profile) return <div className="empty">{error ? <><p role="alert">{error}</p><button className="secondary" onClick={() => { setError(''); setRetry(n => n + 1) }}>Retry</button><button className="text-link" onClick={() => void service.logout()}>Log out</button></> : <p role="status">Loading your profile…</p>}</div>
  const profilePage = <Account service={service} account={account} profile={profile} onDeletionError={async () => setProfile(await service.profile(account))} />
  if (profile.state === 'deleting') return profilePage
  return <Routes>
    <Route path="/" element={<Wallet service={service} uid={account.uid} name={profile.displayName} />} />
    <Route path="/cards" element={<Wallet key="cards" service={service} uid={account.uid} name={profile.displayName} />} />
    <Route path="/discounts" element={<Wallet key="discounts" service={service} uid={account.uid} name={profile.displayName} initialTab="discounts" />} />
    <Route path="/purchase" element={<Purchase hits={localCircle && service === accountService ? hits : undefined} service={service} uid={account.uid} />} />
    <Route path="/results" element={<Purchase hits={localCircle && service === accountService ? hits : undefined} service={service} uid={account.uid} />} />
    <Route path="/account" element={profilePage} />
    <Route path="/circle" element={<Circle uid={account.uid} />} />
    <Route path="/invite/:token" element={<Invitation uid={account.uid} />} />
    <Route path="*" element={<Navigate to={invitation ? '/invite/' + encodeURIComponent(invitation) : '/'} replace />} />
  </Routes>
}

export default function App(props: { service?: AccountService; showEmail?: boolean }) {
  return <Routes>
    <Route path="/admin" element={<CatalogAdmin />} />
    <Route path="*" element={<MemberApp {...props} />} />
  </Routes>
}

function MemberApp({ service = accountService, showEmail = import.meta.env.VITE_SHOW_EMAIL_PASSWORD !== 'false' }: { service?: AccountService; showEmail?: boolean }) {
  const [account, setAccount] = useState<UserAccount | null | undefined>()
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => service.observe(setAccount, failure => setError(errorMessage(failure))), [service, retry])

  return <div className="app-shell">
    <header className="header">
      <Link to={account ? '/' : '/login'} className="wordmark">Savetrio<span>.</span></Link>
      {account && <nav className="account-nav">
        <Link to="/circle" className="profile-link">My circle</Link>
        <Link to="/account" className="profile-link" aria-label="My profile"><span className="avatar small" aria-hidden="true">{account.name.slice(0, 1).toUpperCase()}</span> Profile</Link>
      </nav>}
    </header>
    <main>
      {error ? <div className="empty"><p role="alert">{error}</p><button className="secondary" onClick={() => { setError(''); setRetry(n => n + 1) }}>Retry</button></div>
        : account === undefined ? <p role="status" className="empty">Loading Savetrio…</p>
        : account ? <SignedIn key={account.uid} service={service} account={account} />
        : <Routes>
          <Route path="/invite/:token" element={<Login key="invite" service={service} mode="login" showEmail={showEmail} />} />
          <Route path="/login" element={<Login key="login" service={service} mode="login" showEmail={showEmail} />} />
          <Route path="/register" element={showEmail ? <Login key="register" service={service} mode="register" showEmail /> : <Navigate to="/login" replace />} />
          <Route path="/reset" element={showEmail ? <Login key="reset" service={service} mode="reset" showEmail /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>}
    </main>
  </div>
}
