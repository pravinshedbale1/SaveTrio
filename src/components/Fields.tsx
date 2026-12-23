import type { ReactNode } from 'react'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>
}

export function Message({ children }: { children: ReactNode }) {
  return children ? <p role="alert" className="message">{children}</p> : null
}
