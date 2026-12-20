import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { site } from '../data/site'
import { gsap, ScrollTrigger, lockScroll, reduced, useGSAP } from '../lib/motion'
import { useModal } from '../lib/a11y'
import { openPalette } from './CommandPalette'
import { Scramble } from './Motion'
import { PlayButton } from '../game/Game'
import { LangSwitch, useT } from '../lib/i18n'
import { PixelIcon, type IconName } from './PixelIcon'

export const NAV: { to: string; label: string; hint: string; icon: IconName }[] = [
  { to: '/projets', label: 'Projets', hint: '11 démos interactives, données publiques ou fictives', icon: 'grid' },
  { to: '/recruteurs', label: 'Recruteurs', hint: 'Parcours, CV, compétences', icon: 'case' },
  { to: '/missions', label: 'Missions', hint: 'Offres pour les entreprises', icon: 'target' },
  { to: '/ressources', label: 'Ressources', hint: 'Outils gratuits', icon: 'tools' },
  { to: '/articles', label: 'Articles', hint: 'Énergie et vivant', icon: 'doc' },
  { to: '/a-propos', label: 'À propos', hint: 'Parcours, engagements, passions', icon: 'user' },
  { to: '/bibliotheque', label: 'Bibliothèque', hint: '31 livres commentés', icon: 'books' },
  { to: '/livre-d-or', label: 'Livre d’or', hint: 'Dessinez, écrivez, laissez une trace', icon: 'pen' },
  { to: '/cv', label: 'CV', hint: 'Énergie, transport ou data : à la carte', icon: 'share' },
  { to: '/contact', label: 'Contact', hint: 'Réponse sous 48 h', icon: 'mail' },
]

/** Heure de Paris, mise à jour chaque minute. */
export function useParisTime() {
  const fmt = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: site.timeZone })
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15_000)
    return () => clearInterval(id)
  }, [])
  return time
}

function Menu({ open, close }: { open: boolean; close: () => void }) {
  const { t } = useT()
  const ref = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline>()
  useGSAP(() => {
    tl.current = gsap.timeline({ paused: true })
      .set(ref.current, { visibility: 'visible' })
      .fromTo(ref.current, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.inOut' })
      // fromTo explicite : un .from() rejoué (StrictMode, retour arrière) pouvait figer les liens hors champ.
      .fromTo('.menu__link', { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.04 }, '-=0.25')
      .fromTo('.menu__foot', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.5')
  }, { scope: ref })
  useEffect(() => {
    if (!tl.current) return
    if (open) tl.current.timeScale(1).play()
    else tl.current.timeScale(1.6).reverse()
    lockScroll(open)
  }, [open])
  // Menu plein écran = fenêtre modale : focus dedans, Échap ferme, page derrière inerte,
  // focus rendu au bouton du menu à la fermeture.
  useModal(open, ref, close, { keep: '.header__burger' })
  return (
    <div ref={ref} className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={!open} {...(!open && { inert: '' })} data-lenis-prevent>
      <nav aria-label="Menu" className="menu__nav">
        <NavLink to="/" end className="menu__row pxi-host" onClick={close} tabIndex={open ? 0 : -1}>
          <span className="menu__n mono">00</span>
          <PixelIcon name="home" className="menu__ico" />
          <span className="menu__mask"><span className="menu__link">{t('Accueil')}</span></span>
        </NavLink>
        {NAV.map((n, i) => (
          <NavLink key={n.to} to={n.to} className="menu__row pxi-host" onClick={close} tabIndex={open ? 0 : -1}>
            <span className="menu__n mono">{String(i + 1).padStart(2, '0')}</span>
            <PixelIcon name={n.icon} className="menu__ico" fx={i % 2 ? 'wave' : 'pop'} />
            <span className="menu__mask"><span className="menu__link">{t(n.label)}</span></span>
            <span className="menu__hint mono">{t(n.hint)}</span>
          </NavLink>
        ))}
      </nav>
      <div className="menu__foot mono">
        <a href={`mailto:${site.email}`} tabIndex={open ? 0 : -1}>{site.email}</a>
        {site.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>{l.label} ↗</a>)}
        <LangSwitch className="menu__lang" />
      </div>
    </div>
  )
}

export function Header() {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const time = useParisTime()
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  // Se cache en descendant, revient en remontant.
  useGSAP(() => {
    if (reduced()) return
    const show = gsap.to(ref.current, { yPercent: -110, duration: 0.45, ease: 'power3.inOut', paused: true })
    ScrollTrigger.create({
      start: 120, end: 'max',
      onUpdate: (self) => (self.direction === 1 ? show.play() : show.reverse()),
      onLeaveBack: () => show.reverse(),
    })
  }, [])

  return (
    <>
      <header ref={ref} className={`header${open ? ' is-open' : ''}`}>
        <Link to="/" className="header__brand" aria-label="Accueil">
          <span className="header__mark">XT</span>
          <Scramble text={site.name} className="header__name" />
        </Link>
        <p className="header__status mono"><span className="pulse" aria-hidden="true" />{t(site.status)}</p>
        <nav className="header__nav" aria-label="Navigation principale">
          {NAV.slice(0, 5).map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `header__link${isActive ? ' is-active' : ''}`}>
              <Scramble text={t(n.label)} />
            </NavLink>
          ))}
        </nav>
        <div className="header__tools">
          <span className="header__time mono" title="Heure de Paris">PAR {time}</span>
          <PlayButton className="header__play" />
          <LangSwitch className="header__lang" />
          <button type="button" className="header__k mono" onClick={openPalette} aria-label="Ouvrir la recherche (Cmd K)">⌘K</button>
          <Link to="/contact" className="btn btn--ink btn--sm header__cta">{t('Contact')}</Link>
          <button type="button" className="header__burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
            <span className="sr-only">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
            <span className="header__burger-lines" aria-hidden="true" />
          </button>
        </div>
      </header>
      <Menu open={open} close={() => setOpen(false)} />
    </>
  )
}
