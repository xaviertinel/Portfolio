import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projects } from '../data/projects'
import { setNight } from '../lib/night'
import { useModal } from '../lib/a11y'
import { openArcade, prefersArcade } from './arcade/Arcade'
import { Flat, type FlatName } from '../components/Fluent'

// ────────────────────────────────────────────────────────────────
//  BLACK-OUT. La fréquence du réseau chute : à 49,00 Hz, c'est le
//  délestage. La nuit tombe sur le site, votre souris devient une lampe
//  torche. Des postes électriques sont cachés dans les meilleurs coins
//  du site : chacun remis en service remonte la fréquence, puis vous
//  emmène vers un autre endroit à voir. Une jauge froid / chaud guide.
// ────────────────────────────────────────────────────────────────

/** Où sont cachés les postes, et l'indice pour les trouver. */
export const POSTES: { id: string; to: string; where: string }[] = [
  { id: 'home-hero', to: '/', where: 'Accueil, près du titre' },
  { id: 'home-methode', to: '/', where: 'Accueil, dans la méthode' },
  { id: 'home-articles', to: '/', where: 'Accueil, vers les articles' },
  { id: 'projets', to: '/projets', where: 'Liste des projets' },
  { id: 'recruteurs', to: '/a-propos', where: 'À propos, près du titre' },
  { id: 'missions', to: '/missions', where: 'Page missions' },
  { id: 'a-propos', to: '/a-propos', where: 'À propos' },
  { id: 'starter-pack', to: '/a-propos', where: 'À propos, dans le starter pack' },
  { id: 'articles', to: '/articles', where: 'Articles' },
  { id: 'ressources', to: '/ressources', where: 'Ressources' },
  { id: 'contact', to: '/contact', where: 'Contact' },
  { id: 'cv', to: '/cv', where: 'le CV' },
  { id: 'bibliotheque', to: '/bibliotheque', where: 'Bibliothèque' },
  { id: 'livre-d-or', to: '/livre-d-or', where: 'Livre d’or' },
  ...projects.map((p) => ({ id: `projet-${p.slug}`, to: `/projets/${p.slug}`, where: `Projet « ${p.short} »` })),
]
export const KWH_IDS = POSTES.map((p) => p.id)
export const GOAL = 12

const START = 49.7, FLOOR = 49.0, TOP = 50.0
const DROP_PER_S = 0.0024 // ≈ 4 min 50 avant le délestage sans rien trouver
const GAIN = 0.11
const HINT_COST = 0.04

const FACTS = [
  'En Europe continentale, 50 Hz est la fréquence de 400 millions de clients : tout le monde tourne au même rythme.',
  'Quand la consommation dépasse la production, les alternateurs ralentissent : la fréquence baisse.',
  'Sous 49 Hz, les gestionnaires de réseau délestent automatiquement des clients pour éviter l’effondrement.',
  'Le 28 avril 2025, la péninsule Ibérique a connu un black-out quasi total en quelques secondes.',
  'Le 4 novembre 2006, une ligne coupée en Allemagne a privé de courant 15 millions d’Européens.',
  'La réserve primaire européenne, 3 000 MW, réagit en moins de 30 secondes à un écart de fréquence.',
  'L’inertie des grosses machines tournantes amortit les chocs : c’est un enjeu clé avec plus de solaire et d’éolien.',
  'Les batteries stationnaires peuvent répondre en quelques millisecondes, bien plus vite qu’une turbine.',
  'Les pics de consommation français tombent l’hiver vers 19 h : chauffage, cuisson, éclairage en même temps.',
  'Record français : 102 GW appelés le 8 février 2012, par grand froid.',
  'Un poste source transforme la haute tension du transport en moyenne tension pour la distribution : il y en a environ 2 200 en France.',
  'Un réacteur de 1 300 MW qui décroche, c’est l’équivalent de plus d’un million de foyers qui perdent leur source d’un coup.',
  'Le dispatching national de RTE surveille l’équilibre offre-demande à la seconde près, 24 h sur 24.',
  'La fréquence électrique sert aussi d’horloge : certaines pendules la comptent pour donner l’heure.',
]
const EVENTS = [
  { t: 'Pic de 19 h : chauffage et cuisson en même temps', d: 0.06 },
  { t: 'Une ligne 400 kV déclenche après un orage', d: 0.08 },
  { t: 'Le vent tombe sur la mer du Nord', d: 0.05 },
  { t: 'Coucher de soleil : le solaire s’efface', d: 0.05 },
  { t: 'Vague de froid annoncée', d: 0.07 },
]
const RANKS = [
  { min: 0, t: 'Stagiaire au dispatching' }, { min: 25, t: 'Opérateur de conduite' },
  { min: 50, t: 'Chef de quart' }, { min: 75, t: 'Ingénieur équilibre offre-demande' }, { min: 92, t: 'Légende du réseau' },
]

type Status = 'off' | 'play' | 'won' | 'lost'
type Toast = { id: number; kind: 'find' | 'event'; text: string; sub?: string }
type Game = {
  on: boolean; status: Status; freq: number; found: string[]; elapsed: number; toasts: Toast[]
  start: () => void; stop: () => void; toggle: () => void; collect: (id: string) => void; hint: () => string | null; reset: () => void
}
const Ctx = createContext<Game>({
  on: false, status: 'off', freq: START, found: [], elapsed: 0, toasts: [],
  start: () => {}, stop: () => {}, toggle: () => {}, collect: () => {}, hint: () => null, reset: () => {},
})
export const useGame = () => useContext(Ctx)

const BEST = 'xt:blackout:best'

const here = () => window.location.pathname.replace(/^\/Portfolio/, '').replace(/\/$/, '') || '/'
/** Les pages qui valent le détour pèsent plus lourd : démos de projets d'abord, puis outils et récits. */
const weight = (to: string) => (to.startsWith('/projets/') ? 4 : ['/ressources', '/articles', '/bibliotheque', '/cv', '/livre-d-or'].includes(to) ? 2 : 1)
function nextStop(found: string[]) {
  const left = POSTES.filter((p) => !found.includes(p.id) && p.to !== here())
  if (!left.length) return null
  let r = Math.random() * left.reduce((a, p) => a + weight(p.to), 0)
  for (const p of left) { r -= weight(p.to); if (r <= 0) return p }
  return left[0]
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('off')
  const [freq, setFreq] = useState(START)
  const [found, setFound] = useState<string[]>([])
  const [elapsed, setElapsed] = useState(0)
  const [toasts, setToasts] = useState<Toast[]>([])
  const navigate = useNavigate()
  const jump = useRef(0)
  const factIdx = useRef(0)
  const nextEvent = useRef(40)

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random()
    setToasts((x) => [...x.slice(-2), { ...t, id }])
    window.setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 5200)
  }, [])

  const start = useCallback(() => {
    setNight(true)
    setFreq(START); setFound([]); foundRef.current = []; setElapsed(0); setToasts([])
    factIdx.current = Math.floor(Math.random() * FACTS.length)
    nextEvent.current = 40
    setStatus('play')
    document.documentElement.classList.add('is-game')
  }, [])
  const stop = useCallback(() => {
    setStatus('off')
    document.documentElement.classList.remove('is-game')
    window.clearTimeout(jump.current)
    setNight(false)
  }, [])
  const toggle = useCallback(() => (status === 'off' ? start() : stop()), [status, start, stop])

  // Horloge du jeu : une seule boucle, en pause si l'onglet est caché.
  useEffect(() => {
    if (status !== 'play') return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = Math.min(1, (now - last) / 1000)
      last = now
      if (document.hidden) return
      setElapsed((e) => {
        const ne = e + dt
        if (ne >= nextEvent.current) {
          const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)]
          nextEvent.current = ne + 35 + Math.random() * 25
          setFreq((f) => f - ev.d)
          pushToast({ kind: 'event', text: ev.t, sub: `−${ev.d.toFixed(2).replace('.', ',')} Hz` })
        }
        return ne
      })
      setFreq((f) => f - DROP_PER_S * dt)
    }, 250)
    return () => window.clearInterval(id)
  }, [status, pushToast])

  useEffect(() => {
    if (status === 'play' && freq <= FLOOR) { setStatus('lost'); setFreq(FLOOR) }
  }, [freq, status])

  const foundRef = useRef<string[]>([])
  useEffect(() => { foundRef.current = found }, [found])
  const collect = useCallback((id: string) => {
    if (status !== 'play' || foundRef.current.includes(id)) return
    // Effets hors du « setState » : React peut rejouer une fonction de mise à jour.
    const nf = [...foundRef.current, id]
    foundRef.current = nf
    setFound(nf)
    setFreq((x) => Math.min(TOP, x + GAIN))
    const fact = FACTS[factIdx.current++ % FACTS.length]
    const stop = nf.length < GOAL ? nextStop(nf) : null
    pushToast({ kind: 'find', text: `Poste ${nf.length} / ${GOAL} remis en service`, sub: stop ? `Cap sur : ${stop.where}. ${fact}` : fact })
    if (stop) {
      window.clearTimeout(jump.current)
      jump.current = window.setTimeout(() => navigate(stop.to), 1700)
    }
    if (nf.length >= GOAL) {
      setStatus('won')
      try {
        const best = Number(localStorage.getItem(BEST) || 0)
        const score = Math.round(1000 + Math.max(0, 600 - elapsed) * 2)
        if (score > best) localStorage.setItem(BEST, String(score))
      } catch { /* stockage indisponible */ }
    }
  }, [status, pushToast, elapsed, navigate])

  const hint = useCallback(() => {
    const left = POSTES.filter((p) => !found.includes(p.id))
    if (!left.length) return null
    const path = here()
    const onPage = left.find((p) => p.to === path)
    const pick = onPage ?? left[Math.floor(Math.random() * left.length)]
    setFreq((f) => f - HINT_COST)
    return pick.to
  }, [found])

  const reset = useCallback(() => start(), [start])

  const value = useMemo(() => ({
    on: status !== 'off', status, freq, found, elapsed, toasts, start, stop, toggle, collect, hint, reset,
  }), [status, freq, found, elapsed, toasts, start, stop, toggle, collect, hint, reset])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Poste électrique caché. Visible seulement en partie, et sous la lampe torche. */
export function Kwh({ id, style }: { id: string; style?: CSSProperties }) {
  const { status, found, collect } = useGame()
  if (status !== 'play' || found.includes(id)) return null
  return (
    <button type="button" className="poste" style={style} onClick={() => collect(id)} aria-label="Remettre ce poste électrique en service" data-cursor="Rétablir">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 3 L7 29 M16 3 L25 29 M10 20 H22 M11.5 15 H20.5 M13 10 H19 M8 26 H24" />
        <path className="poste__bolt" d="M17 12 l-3 6 h3 l-2 6 l6 -8 h-3 l2 -4 z" />
      </svg>
    </button>
  )
}

/** Bouton d'appel, très visible, dans l'en-tête. */
export function PlayButton({ className = '' }: { className?: string }) {
  const { status, toggle } = useGame()
  const on = status !== 'off'
  // Sur mobile, le jeu à la lampe torche n'a pas de sens : place à l'arcade de mini-jeux.
  const click = () => (!on && prefersArcade() ? openArcade() : toggle())
  return (
    <button type="button" className={`play-btn ${className}${on ? ' is-on' : ''}`} onClick={click} aria-pressed={on}>
      <span className="play-btn__dot" aria-hidden="true" />
      <span>{on ? 'Quitter le jeu' : 'Jouer'}</span>
    </button>
  )
}

const fmtHz = (f: number) => f.toFixed(2).replace('.', ',')
const fmtT = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

const HEAT = [
  { min: 0.9, t: 'Brûlant !' }, { min: 0.72, t: 'Chaud' }, { min: 0.5, t: 'Tiède' },
  { min: 0.25, t: 'Frais' }, { min: 0, t: 'Froid' },
]
/** Couleur de la lampe : bleu glacier quand c'est froid, or puis rouge quand on brûle. */
const heatColor = (h: number) => {
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
  const c = h < 0.6 ? mix([91, 140, 255], [243, 200, 70], h / 0.6) : mix([243, 200, 70], [255, 84, 48], (h - 0.6) / 0.4)
  return `${c[0]}, ${c[1]}, ${c[2]}`
}

/**
 * Froid / chaud : distance entre le pointeur et le poste le plus proche de la page,
 * défilement compris (un poste hors écran compte avec sa vraie distance).
 */
function useHeat(active: boolean, foundCount: number) {
  const [heat, setHeat] = useState<number | null>(null)
  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    let x = window.innerWidth / 2, y = window.innerHeight / 2, raf = 0
    const measure = () => {
      raf = 0
      const postes = [...document.querySelectorAll<HTMLElement>('.poste')]
      if (!postes.length) { setHeat(null); root.style.setProperty('--heat', heatColor(0)); return }
      let d = Infinity
      for (const el of postes) {
        const r = el.getBoundingClientRect()
        d = Math.min(d, Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y))
      }
      const h = Math.max(0, Math.min(1, 1 - (d - 40) / 1300))
      setHeat(Math.round(h * 50) / 50)
      root.style.setProperty('--heat', heatColor(h))
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(measure) }
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; ask() }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', ask, { passive: true })
    // Les postes apparaissent après le changement de page : on remesure un peu plus tard aussi.
    const late = window.setInterval(ask, 700)
    ask()
    return () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('scroll', ask)
      window.clearInterval(late); cancelAnimationFrame(raf); root.style.removeProperty('--heat')
    }
  }, [active, foundCount])
  return heat
}

/** Tableau de bord : fréquence, postes, froid / chaud, indices, écrans de fin. */
export function GameHud() {
  const g = useGame()
  const [hintTo, setHintTo] = useState<string | null>(null)
  const heat = useHeat(g.status === 'play', g.found.length)
  // Fin de partie = fenêtre modale : focus sur « Rejouer », Échap rallume le site.
  const end = useRef<HTMLDivElement>(null)
  useModal(g.status === 'won' || g.status === 'lost', end, g.stop)
  if (g.status === 'off') return null
  const heatLabel = heat === null ? 'Glacial : aucun poste sur cette page' : HEAT.find((h) => heat >= h.min)!.t
  const pct = Math.max(0, Math.min(1, (g.freq - FLOOR) / (TOP - FLOOR)))
  const danger = g.freq < 49.3
  const score = Math.round((g.found.length / GOAL) * 100)
  const rank = [...RANKS].reverse().find((r) => score >= r.min)!.t
  const hintPage = hintTo ? POSTES.find((p) => p.to === hintTo && !g.found.includes(p.id)) : null

  return (
    <>
      <aside className={`hud${danger ? ' is-danger' : ''}`} aria-label="Jeu Black-out" data-lenis-prevent>
        <div className="hud__head">
          <strong className="mono">BLACK-OUT</strong>
          <button type="button" className="hud__close" onClick={g.stop} aria-label="Quitter le jeu">×</button>
        </div>
        <p className="hud__freq mono" aria-live="off"><b>{fmtHz(g.freq)}</b> Hz</p>
        <div className="hud__gauge" role="meter" aria-valuemin={49} aria-valuemax={50} aria-valuenow={+g.freq.toFixed(2)} aria-label="Fréquence du réseau">
          <span style={{ width: `${pct * 100}%` }} />
          <i style={{ left: '0%' }}>49</i><i style={{ left: '50%' }}>49,5</i><i style={{ left: '100%' }}>50</i>
        </div>
        <div className="hud__postes" aria-label={`${g.found.length} postes sur ${GOAL}`}>
          {Array.from({ length: GOAL }, (_, i) => <span key={i} className={i < g.found.length ? 'is-on' : ''} />)}
        </div>
        <p className="hud__line mono">{g.found.length} / {GOAL} postes · {fmtT(g.elapsed)}</p>
        <div className={`hud__heat${heat !== null && heat >= 0.9 ? ' is-hot' : ''}`} role="status" aria-label={`Détecteur : ${heatLabel}`}>
          <div className="hud__heat-bar"><span style={{ width: `${(heat ?? 0) * 100}%` }} /></div>
          <p><span className="mono">Détecteur</span> <b>{heatLabel}</b></p>
        </div>
        <div className="hud__actions">
          <button type="button" className="hud__hint" onClick={() => setHintTo(g.hint())}>Indice (−0,04 Hz)</button>
        </div>
        {hintPage && <p className="hud__tip">Un poste vous attend : <Link to={hintPage.to}>{hintPage.where}</Link>. Balayez la page avec la lampe.</p>}
      </aside>

      <div className="toasts" aria-live="polite">
        {g.toasts.map((t) => (
          <div key={t.id} className={`toast is-${t.kind}`}>
            <b>{t.text}</b>
            {t.sub && <span>{t.sub}</span>}
          </div>
        ))}
      </div>

      {(g.status === 'won' || g.status === 'lost') && (
        <div ref={end} className="endgame" role="dialog" aria-modal="true" aria-labelledby="end-title">
          <div className="endgame__card">
            <p className="mono">{g.status === 'won' ? 'Réseau rétabli' : 'Délestage à 49,00 Hz'}</p>
            <h2 id="end-title" className="display-m">{g.status === 'won' ? 'La lumière revient.' : 'Black-out.'}</h2>
            <p>{g.status === 'won'
              ? `Douze postes remis en service en ${fmtT(g.elapsed)}. Votre grade : ${rank}.`
              : `${g.found.length} postes rétablis sur ${GOAL}. Votre grade : ${rank}. Le réseau a besoin de vous, réessayez.`}</p>
            <p className="endgame__fact"><span className="mono">Le saviez-vous ?</span> {FACTS[(g.found.length + 3) % FACTS.length]}</p>
            <div className="btn-row">
              <button type="button" className="btn btn--ink" data-autofocus onClick={g.reset}>Rejouer</button>
              <button type="button" className="btn btn--line" onClick={g.stop}>Rallumer le site</button>
              {g.status === 'won' && <Link to="/contact?sujet=jeu" className="btn btn--line" onClick={g.stop}>Me le dire</Link>}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

/** Bandeau d'invitation (accueil). */
/** Icônes qui flottent dans le bandeau : on comprend avant de lire que c'est un jeu. */
const TOYS: { n: FlatName; r: number; d: number }[] = [
  { n: 'joystick', r: -14, d: 0 },
  { n: 'die', r: 18, d: 0.6 },
  { n: 'trophy', r: -8, d: 1.1 },
  { n: 'puzzle', r: 12, d: 1.6 },
]

export function GameBanner() {
  const { status, start } = useGame()
  const [arcade, setArcade] = useState(false)
  useEffect(() => setArcade(prefersArcade()), [])
  if (status !== 'off') return null
  const copy = arcade
    ? { kick: 'Mini-jeux · 5 duels', title: 'Une pause ? Battez Strobi.', text: 'Quatre en ligne, fusion, coup de vent, dé… Cinq duels rapides contre l’avatar du site. Chaque victoire débloque un projet.', cta: 'Défier Strobi', go: () => openArcade() }
    : { kick: 'Mini-jeu · 5 minutes', title: 'Le réseau décroche. Rétablissez-le avant le black-out.', text: 'La nuit tombe sur le site et votre souris devient une lampe torche. Douze postes électriques sont cachés dans le portfolio : retrouvez-les avant que la fréquence tombe à 49 Hz.', cta: 'Lancer la partie', go: start }
  return (
    <section className="shell">
      <div className="game-banner">
        {TOYS.map((t) => (
          <span key={t.n} className="game-banner__toy" aria-hidden="true" style={{ ['--r' as string]: `${t.r}deg`, animationDelay: `${t.d}s` }}>
            <Flat name={t.n} size={44} />
          </span>
        ))}
        <div className="game-banner__body">
          <p className="game-banner__kick"><Flat name="game" size={20} /> {copy.kick}</p>
          <h3>{copy.title}</h3>
          <p>{copy.text}</p>
        </div>
        <button type="button" className="game-banner__go" onClick={copy.go}><span aria-hidden="true">▶</span> {copy.cta}</button>
      </div>
    </section>
  )
}
