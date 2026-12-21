import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { useGame } from '../game/Game'
import { smoothTop } from '../lib/motion'
import { NAV } from './Header'
import { Magnetic, SplitTitle } from './Motion'
import { Waves } from './Waves'
import { AnimatedIcon, useAnimHost } from './AnimatedIcon'
import { openArcade, prefersArcade } from '../game/arcade/Arcade'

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
  const arcade = typeof window !== 'undefined' && prefersArcade()
  const game = useGame()
  return (
    <footer className="footer" data-theme="dark">
      <div className="shell">
        <div className="footer__cta">
          <p className="mono footer__kicker">Un poste, une mission, une question ?</p>
          <SplitTitle as="h2" className="footer__title" onScroll>Parlons-en.</SplitTitle>
          <div className="footer__actions">
            <Magnetic>
              <Link to="/contact" className="footer__ball" data-cursor="Écrire">
                <span>Écrire</span>
              </Link>
            </Magnetic>
            <CopyEmail />
          </div>
        </div>

        <div className="footer__cols">
          <div>
            <p className="mono footer__h">Navigation</p>
            <ul>{NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}</ul>
          </div>
          <div>
            <p className="mono footer__h">Ailleurs</p>
            <ul>
              {site.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a></li>)}
              <li><a href={`mailto:${site.email}`}>E-mail ↗</a></li>
            </ul>
          </div>
          <div>
            <p className="mono footer__h">Le saviez-vous ?</p>
            <p className="footer__note">{arcade ? 'Cinq mini-jeux. Chacun réussi ouvre une page, que Bola vous présente.' : 'Douze postes électriques sont cachés dans le site. Lancez Black-out et rétablissez le réseau avant 49 Hz.'}</p>
            <button type="button" className={`switch${game.on ? ' is-on' : ''}`} aria-pressed={game.on} onClick={() => (arcade && !game.on ? openArcade() : game.toggle())}>
              <span className="switch__knob" aria-hidden="true" />
              <span className="mono">{game.on ? 'Partie en cours' : arcade ? 'Lancer le tour' : 'Jouer à Black-out'}</span>
            </button>
          </div>
          <div>
            <p className="mono footer__h">Colophon</p>
            <p className="footer__note">Helvetica, React, GSAP et Lenis. Figures <a href="https://hairline.lucasmarkes.com" target="_blank" rel="noreferrer">Hairline</a> de Lucas Marques (<a href={`${import.meta.env.BASE_URL}hairline/LICENSE`} target="_blank" rel="noreferrer">MIT</a>). Icônes <a href="https://phosphoricons.com" target="_blank" rel="noreferrer">Phosphor</a>, <a href="https://lucide-animated.com" target="_blank" rel="noreferrer">lucide-animated</a> et <a href="https://github.com/microsoft/fluentui-emoji" target="_blank" rel="noreferrer">Fluent Emoji</a> (MIT). Les démos tournent dans votre navigateur, sur des données publiques (citées) ou fictives (signalées).</p>
          </div>
        </div>

        <div className="footer__bar mono">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <button type="button" onClick={smoothTop} data-cursor="Haut">Retour en haut ↑</button>
        </div>
      </div>
      <div className="footer__sea">
        <Waves />
        <p className="footer__giant" aria-hidden="true">{site.first}<br />{site.last}</p>
      </div>
    </footer>
  )
}
