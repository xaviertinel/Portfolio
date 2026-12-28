import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { site } from '../data/site'
import { smoothTop } from '../lib/motion'
import { Waves } from './Waves'
import { AnimatedIcon, useAnimHost } from './AnimatedIcon'

export function CopyEmail({ className = '' }: { className?: string }) {
  const [done, setDone] = useState(false)
  const { ref, host } = useAnimHost()
  return (
    <button type="button" className={`copy ${className}`} data-cursor="Copier" {...host}
      onClick={() => { navigator.clipboard?.writeText(site.email).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 1800) }}>
      <span className="copy__mail">{site.email}</span>
      <span className="copy__state mono">
        {done ? <AnimatedIcon key="ok" kind="check" size={18} play /> : <AnimatedIcon key="cp" kind="copy" size={18} ctl={ref} />}
        {done ? 'Copié' : 'Copier'}
      </span>
    </button>
  )
}

export function Footer() {
  const { pathname } = useLocation()
  return (
    <footer className="footer">
      <div className="shell">
        {pathname !== '/contact' && (
          <div className="footer__cta">
            <h2 className="footer__title">Parlons-en.</h2>
            <div className="footer__actions">
              <Link to="/contact" className="btn btn--ink">M’écrire</Link>
              <CopyEmail />
            </div>
          </div>
        )}
        <ul className="footer__links">
          {site.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a></li>)}
          <li><Link to="/cv">Mon CV</Link></li>
          <li><Link to="/mentions-legales">Mentions légales et crédits</Link></li>
          <li><button type="button" onClick={smoothTop}>Retour en haut ↑</button></li>
        </ul>
      </div>
      <div className="footer__sea"><Waves /></div>
    </footer>
  )
}
