import { NavLink, Route, Routes } from 'react-router-dom'

const items = [
  { label: 'Home', to: '/' },
  { label: 'My circle', to: '/circle' },
  { label: 'Requests', to: '/requests' },
  { label: 'My cards', to: '/cards' },
]

function EmptyPage() {
  return <p className="mt-8 text-center text-sm text-slate-500">This screen is ready for a future step.</p>
}

export default function App() {
  return <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-white shadow-sm">
    <header className="border-b border-slate-100 px-5 py-5">
      <p className="text-xl font-bold tracking-tight text-indigo-700">Savetrio<span className="text-emerald-500">.</span></p>
    </header>
    <main className="flex-1 px-5 py-6">
      <Routes>
        {items.map(({ to, label }) => <Route key={to} path={to} element={<><h1 className="text-2xl font-semibold text-slate-900">{label}</h1><EmptyPage /></>} />)}
        <Route path="*" element={<><h1 className="text-2xl font-semibold">Savetrio</h1><EmptyPage /></>} />
      </Routes>
    </main>
    <nav aria-label="Main menu" className="sticky bottom-0 grid grid-cols-4 border-t border-slate-200 bg-white px-2 pb-[env(safe-area-inset-bottom)]">
      {items.map(({ label, to }) => <NavLink key={to} to={to} className={({ isActive }) => `py-3 text-center text-xs font-medium ${isActive ? 'text-indigo-700' : 'text-slate-500'}`}>{label}</NavLink>)}
    </nav>
  </div>
}
