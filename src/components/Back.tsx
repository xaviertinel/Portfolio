import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Petite flèche dessinée : posée au milieu des lettres, dans toutes les polices. */
export const Arrow = () => (
  <svg className="arr" viewBox="0 0 16 12" width="16" height="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6H1.5M6.5 1 1.5 6l5 5" /></svg>
)

/** Renvoi vers la page d'où l'on vient : une flèche et un mot. */
export function Back({ to, onClick, children }: { to?: string; onClick?: () => void; children: ReactNode }) {
  return to
    ? <Link to={to} className="back"><Arrow /><span>{children}</span></Link>
    : <button type="button" className="back" onClick={onClick}><Arrow /><span>{children}</span></button>
}

/** Sources et précisions, repliées en bas de page. Le même bloc partout. */
export function Sources({ children }: { children: ReactNode }) {
  return (
    <details className="srcs">
      <summary><span>Sources</span><svg viewBox="0 0 14 8" width="14" height="8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m1 1 6 6 6-6" /></svg></summary>
      <div className="srcs__in">{children}</div>
    </details>
  )
}
