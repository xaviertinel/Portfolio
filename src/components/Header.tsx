import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { site } from '../data/site'
import { lockScroll, smoothTop } from '../lib/motion'
import { useModal } from '../lib/a11y'
import { LangSwitch, useT } from '../lib/i18n'
import type { IconName } from './Icon'
import { Solar, type SolarName } from './Solar'

export const NAV: { to: string; label: string; hint: string; icon: IconName & SolarName }[] = [
  { to: '/a-propos', label: 'À propos', hint: 'Parcours, CV', icon: 'user' },
  { to: '/projets', label: 'Projets', hint: 'Démos interactives', icon: 'grid' },
  { to: '/articles', label: 'Articles', hint: 'Quiz, atlas, récits', icon: 'doc' },
  { to: '/ressources', label: 'Ressources', hint: 'Outils gratuits', icon: 'tools' },
  { to: '/fun', label: 'Fun', hint: 'Mini-jeux', icon: 'game' },
  { to: '/contact', label: 'Contact', hint: 'Réponse sous 48 h', icon: 'mail' },
]
const MAIN = NAV.slice(0, 5)

/** L'en-tête se cache en descendant et revient en remontant. */
function useHide(ref: RefObject<HTMLElement>, pathname: string) {
  const [hide, setHide] = useState(false)
  useEffect(() => {
    let y = window.scrollY, h = document.documentElement.scrollHeight
    setHide(false)
    const on = () => {
      const now = window.scrollY, H = document.documentElement.scrollHeight
      if (H !== h) { h = H; y = now; return }
      if (Math.abs(now - y) < 6 && now > 80) return
      setHide(now > 80 && now > y && !ref.current?.querySelector(':focus-visible')); y = now
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [pathname, ref])
  return [hide, setHide] as const
}

function Menu({ open, close }: { open: boolean; close: () => void }) {
  const { t } = useT()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    return () => lockScroll(false)
  }, [open])
  useModal(open, ref, close, { keep: '.header__home, .header__contact, .header__lang, .header__burger' })
  const tab = open ? 0 : -1
  return (
    <div ref={ref} id="menu" className={`menu${open ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label="Menu" {...(!open && { inert: '' })} data-lenis-prevent>
      <nav aria-label="Menu">
        {MAIN.map((n, i) => (
          <NavLink key={n.to} to={n.to} className="menu__row" onClick={close} style={{ ['--i' as string]: i }}>
            <Solar name={n.icon} size={28} /><b>{t(n.label)}</b><small>{t(n.hint)}</small>
          </NavLink>
        ))}
      </nav>
      <div className="menu__foot">
        {site.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" tabIndex={tab}>{l.label} ↗</a>)}
        <a href={`mailto:${site.email}`} tabIndex={tab}>{site.email}</a>
      </div>
    </div>
  )
}

export function Header() {
  const { t, lang } = useT()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const tint = useRef<HTMLSpanElement>(null)
  const { pathname } = useLocation()
  const [hide, setHide] = useHide(ref, pathname)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1000px)')
    const on = () => { if (mq.matches) setOpen(false) }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // La pastille bleue glisse sous la page en cours.
  useLayoutEffect(() => {
    const el = tint.current, h = ref.current
    if (!el || !h) return
    const place = () => {
      const cur = h.querySelector<HTMLElement>('.header__home[aria-current], .header__nav [aria-current]')
      const on = !!cur && cur.offsetWidth > 0
      el.style.opacity = on ? '1' : '0'
      if (!on) return
      const a = cur.getBoundingClientRect(), b = h.getBoundingClientRect()
      el.style.width = `${a.width}px`
      el.style.transform = `translateX(${a.left - b.left}px)`
    }
    place()
    const id = requestAnimationFrame(place)
    document.fonts?.ready.then(place)
    window.addEventListener('resize', place)
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', place) }
  }, [pathname, lang])

  const home = (e: MouseEvent) => {
    setOpen(false)
    if (pathname !== '/' || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault(); smoothTop()
  }
  return (
    <>
      <header ref={ref} className={`header${hide && !open ? ' is-hidden' : ''}`} onFocus={(e) => { if ((e.target as Element).matches(':focus-visible')) setHide(false) }}>
        <span ref={tint} className="header__tint" aria-hidden="true" />
        <NavLink to="/" end className="header__home" aria-label={t('Accueil')} onClick={home}><Solar name="home" size={24} /></NavLink>
        <nav className="header__nav" aria-label={t('Navigation principale')}>
          {MAIN.map((n) => <NavLink key={n.to} to={n.to}><Solar name={n.icon} /><span>{t(n.label)}</span></NavLink>)}
        </nav>
        <div className="header__end">
          <Link to="/contact" className="header__contact" aria-label="Contact" aria-current={pathname === '/contact' ? 'page' : undefined} onClick={() => setOpen(false)}>
            <Solar name="mail" size={24} /><span>Contact</span>
          </Link>
          <LangSwitch className="header__lang" />
          <button type="button" className="header__burger" aria-expanded={open} aria-controls="menu" aria-label={t(open ? 'Fermer le menu' : 'Ouvrir le menu')} onClick={() => setOpen((o) => !o)}><i /><i /><i /></button>
        </div>
      </header>
      <Menu open={open} close={() => setOpen(false)} />
    </>
  )
}
