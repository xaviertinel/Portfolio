import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { useNavigate } from 'react-router-dom'
import { createAvatar, type AvatarController } from '@bible-strong/avatar-web'
import strobi from '../../data/strobi.avatar.json'
import { Icon, type IconName } from '../../components/Icon'
import { OrgLogo } from '../../components/Logos'
import type { OrgKey } from '../../data/tools'
import { useModal } from '../../lib/a11y'
import { getLenis } from '../../lib/motion'
import type { DuelProps, Gesture, Mood } from './types'
import Four from './Four'
import Match from './Match'
import Merge from './Merge'
import Tiles from './Tiles'
import Blocks from './Blocks'

// ────────────────────────────────────────────────────────────────
//  L'arcade, version mobile du mode jeu. Cinq duels contre Strobi.
//  Chaque victoire débloque une pièce du portfolio, liée au thème du
//  jeu, de la plus marquante à la plus pointue.
// ────────────────────────────────────────────────────────────────

type Level = {
  id: string; name: string; icon: IconName; rule: string; Game: ComponentType<DuelProps>
  reward: { org: OrgKey; title: string; stat: string; statL: string; text: string; to: string; cta: string }
}

const LEVELS: Level[] = [
  {
    id: 'blocks', name: 'Blocs', icon: 'grid', rule: 'Posez les pièces, remplissez lignes et colonnes. Battez le record de Strobi.', Game: Blocks,
    reward: {
      org: 'edf', title: 'Dix-huit centrales sur les mêmes lignes', stat: '50+', statL: 'indicateurs définis avec le terrain',
      text: 'Remplir les lignes d’un tableau commun : c’est ce projet. Les 18 centrales nucléaires d’EDF comparées sur une même échelle. La démo montre, site par site, le graphique avant et après.',
      to: '/projets/edf-maintenance-cnpe', cta: 'Voir l’avant / après',
    },
  },
  {
    id: 'match', name: 'Rapprochement', icon: 'sparkles', rule: 'Associez trois pièces identiques. Battez le score de Strobi.', Game: Match,
    reward: {
      org: 'onee', title: 'Rapprocher le terrain et la comptabilité', stat: '100 M€+', statL: 'd’encours anciens résorbés',
      text: 'Retrouver les paires, c’est exactement ce projet : faire correspondre chaque équipement du terrain à sa ligne dans SAP. Dans la démo, une photo de plaque suffit.',
      to: '/projets/onee-rapprochement-inventaire', cta: 'Essayer avec une photo',
    },
  },
  {
    id: 'merge', name: 'Fusion', icon: 'layers', rule: 'Faites glisser pour fusionner les blocs jusqu’à 128.', Game: Merge,
    reward: {
      org: 'sncf', title: 'Cinq outils fusionnés en une seule note', stat: '3,2 Md€', statL: 'de budget annuel alloué automatiquement',
      text: 'Les données de 1 600 projets de rénovation des voies venaient de cinq outils. Fusionnées puis notées, elles ont permis la première allocation automatique du budget.',
      to: '/projets/sncf-reseau-qualite-donnees', cta: 'Voir la mise en qualité',
    },
  },
  {
    id: 'tiles', name: 'Tri par trois', icon: 'wind', rule: 'Touchez les tuiles météo, trois identiques s’effacent. Videz le plateau.', Game: Tiles,
    reward: {
      org: 'edfps', title: 'Trier la météo pour prévoir le vent', stat: '9 cas', statL: 'une vingtaine de modèles comparés',
      text: 'Ranger le vent, la pluie et le soleil : c’est le point de départ de ce projet de prévision éolienne. La démo entraîne et compare les modèles dans votre navigateur.',
      to: '/projets/edf-ps-prediction-eolien', cta: 'Comparer les modèles',
    },
  },
  {
    id: 'four', name: 'Quatre en ligne', icon: 'grid', rule: 'Alignez quatre jetons. Strobi calcule plusieurs coups à l’avance.', Game: Four,
    reward: {
      org: 'cre', title: 'Calculer tous les coups possibles', stat: '4 000', statL: 'simulations par chiffrage',
      text: 'Strobi explore les coups à venir. Une simulation de Monte Carlo fait pareil avec les coûts : 4 000 tirages pour chiffrer une borne de recharge, avec sa fourchette basse et haute.',
      to: '/projets/cre-dgec-monte-carlo-irve', cta: 'Lancer la simulation',
    },
  },
]

const KEY = 'xt:arcade'
const TOUR = 'xt:arcade:next'
type Screen = 'home' | 'play' | 'win' | 'lose' | 'final'

export function openArcade(next?: number) { window.dispatchEvent(new CustomEvent('xt:arcade', { detail: next })) }
/** Écran tactile ou étroit : le mode jeu devient l'arcade. */
export const prefersArcade = () => window.matchMedia('(pointer: coarse), (max-width: 760px)').matches

export function Arcade() {
  const [open, setOpen] = useState(false)
  const [screen, setScreen] = useState<Screen>('home')
  const [lvl, setLvl] = useState(0)
  const [won, setWon] = useState<number>(() => Math.min(LEVELS.length, +(localStorage.getItem(KEY) ?? 0) || 0))
  const [round, setRound] = useState(0)
  const [line, setLine] = useState('')
  // Après une victoire, on visite la démo puis on revient au duel suivant.
  const [tour, setTour] = useState<number | null>(() => { const v = sessionStorage.getItem(TOUR); return v === null ? null : +v })
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const bot = useRef<AvatarController | null>(null)
  const calm = useRef(0)
  const navigate = useNavigate()

  useEffect(() => {
    const on = (e: Event) => {
      setWon(Math.min(LEVELS.length, +(localStorage.getItem(KEY) ?? 0) || 0)); setOpen(true); setTour(null)
      const next = (e as CustomEvent<number | undefined>).detail
      if (typeof next === 'number') {
        if (next >= LEVELS.length) setScreen('final')
        else { setLvl(next); setRound((r) => r + 1); setScreen('play') }
      } else setScreen('home')
    }
    window.addEventListener('xt:arcade', on)
    return () => window.removeEventListener('xt:arcade', on)
  }, [])

  const close = useCallback(() => setOpen(false), [])
  useModal(open, box as React.RefObject<HTMLElement>, close)

  useEffect(() => {
    const l = getLenis()
    if (open) { l?.stop(); document.documentElement.classList.add('is-arcade') }
    else { l?.start(); document.documentElement.classList.remove('is-arcade') }
  }, [open])

  // Strobi, en tête de l'arcade.
  useEffect(() => {
    if (!open || !stage.current) return
    try { bot.current = createAvatar(stage.current, { character: strobi, state: 'happy', size: '100%', followPointer: false, ariaLabel: 'Strobi' }) } catch { bot.current = null }
    return () => { bot.current?.destroy(); bot.current = null; window.clearTimeout(calm.current) }
  }, [open])

  const say = useCallback((text: string, mood: Mood = 'happy', gesture?: Gesture) => {
    setLine(text)
    const b = bot.current
    if (!b) return
    window.clearTimeout(calm.current)
    try { b.setState(mood); if (gesture) b.poke(gesture) } catch { /* état inconnu : on garde le précédent */ }
    calm.current = window.setTimeout(() => { try { bot.current?.setState('idle') } catch { /* rien */ } }, 2600)
  }, [])

  useEffect(() => {
    if (!open) return
    if (screen === 'home') say(won >= LEVELS.length ? 'Cinq sur cinq ! Rejouez quand vous voulez.' : won ? `Duel ${won + 1} sur 5. Prêt ?` : 'Cinq duels contre moi. Chaque victoire vous ouvre un morceau du portfolio.', 'happy', 'bounce')
  }, [open, screen, won, say])

  const start = (i: number) => { setLvl(i); setRound((r) => r + 1); setScreen('play') }
  const end = useCallback((ok: boolean) => {
    if (ok) {
      setWon((w) => { const n = Math.max(w, lvl + 1); localStorage.setItem(KEY, String(n)); return n })
      setScreen('win')
      say('Bravo ! Voici ce que vous avez débloqué.', 'excited', 'spin')
    } else {
      setScreen('lose')
      say('Gagné ! Une revanche ?', 'laughing', 'bounce')
    }
  }, [lvl, say])

  const visit = (to: string, next: number | null = null) => {
    setOpen(false); setTour(next)
    if (next === null) sessionStorage.removeItem(TOUR); else sessionStorage.setItem(TOUR, String(next))
    navigate(next === null ? to : `${to}#demo`)
  }
  // Victoire : la démo s'ouvre d'elle-même après quelques secondes.
  useEffect(() => {
    if (!open || screen !== 'win') return
    const t = window.setTimeout(() => visit(LEVELS[lvl].reward.to, lvl + 1), 4200)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, screen, lvl])

  if (!open) return tour === null ? null : <Back next={tour} stop={() => { setTour(null); sessionStorage.removeItem(TOUR) }} />
  const L = LEVELS[lvl]
  return (
    <div ref={box} className="arcade" role="dialog" aria-modal="true" aria-label="Arcade : cinq duels contre Strobi">
      <header className="arcade__top">
        <button type="button" className="arcade__back" onClick={() => (screen === 'home' ? close() : setScreen('home'))} aria-label={screen === 'home' ? 'Fermer l’arcade' : 'Retour aux duels'}>
          <Icon name={screen === 'home' ? 'close' : 'undo'} size={20} />
        </button>
        <div className="arcade__steps" aria-label={`${won} duel${won > 1 ? 's' : ''} gagné${won > 1 ? 's' : ''} sur 5`}>
          {LEVELS.map((l, i) => <span key={l.id} className={i < won ? 'is-won' : i === lvl && screen !== 'home' ? 'is-cur' : ''} />)}
        </div>
      </header>

      <div className="arcade__strobi">
        <div ref={stage} className="arcade__bot" />
        <p className="arcade__bubble" aria-live="polite">{line}</p>
      </div>

      <div className="arcade__body">
        {screen === 'home' && (
          <ol className="arcade__levels">
            {LEVELS.map((l, i) => {
              const locked = i > won
              return (
                <li key={l.id}>
                  <button type="button" className={`arcade__lvl${i < won ? ' is-won' : ''}`} disabled={locked} onClick={() => start(i)}>
                    <span className="arcade__lvlicon"><Icon name={locked ? 'lock' : i < won ? 'check' : l.icon} size={22} weight="duotone" /></span>
                    <span className="arcade__lvltext"><b>{l.name}</b><span>{locked ? 'Gagnez le duel précédent' : l.rule}</span></span>
                    <span className="mono arcade__lvln">{String(i + 1).padStart(2, '0')}</span>
                  </button>
                </li>
              )
            })}
            {won >= LEVELS.length && (
              <li><button type="button" className="arcade__lvl is-final" onClick={() => setScreen('final')}>
                <span className="arcade__lvlicon"><Icon name="star" size={22} weight="fill" /></span>
                <span className="arcade__lvltext"><b>Le dernier mot</b><span>Ce que Strobi voulait vraiment vous montrer</span></span>
              </button></li>
            )}
          </ol>
        )}

        {screen === 'play' && (
          <div className="duel">
            <p className="duel__title"><span className="mono">Duel {lvl + 1} / 5</span> {L.name}</p>
            <L.Game key={round} say={say} end={end} />
          </div>
        )}

        {screen === 'win' && (
          <div className="reward">
            <p className="mono reward__k"><Icon name="unlock" size={16} /> Débloqué · {lvl + 1} / 5</p>
            <div className="reward__logo"><OrgLogo id={L.reward.org} size={34} className="is-color" link={false} /></div>
            <h3 className="reward__title">{L.reward.title}</h3>
            <p className="reward__stat"><b>{L.reward.stat}</b> {L.reward.statL}</p>
            <p className="reward__text">{L.reward.text}</p>
            <div className="reward__btns">
              <button type="button" className="btn btn--ink reward__go" onClick={() => visit(L.reward.to, lvl + 1)}><span className="reward__fill" aria-hidden="true" />{L.reward.cta} →</button>
              {lvl < LEVELS.length - 1
                ? <button type="button" className="btn btn--line" onClick={() => start(lvl + 1)}>Passer, duel suivant</button>
                : <button type="button" className="btn btn--line" onClick={() => setScreen('final')}>Le dernier mot</button>}
            </div>
          </div>
        )}

        {screen === 'lose' && (
          <div className="reward reward--lose">
            <h3 className="reward__title">Strobi gagne cette manche.</h3>
            <p className="reward__text">Le prix de ce duel vous attend toujours : {L.reward.title.toLowerCase()}.</p>
            <div className="reward__btns">
              <button type="button" className="btn btn--ink" onClick={() => start(lvl)}>Revanche</button>
              <button type="button" className="btn btn--line" onClick={() => setScreen('home')}>Autre duel</button>
            </div>
          </div>
        )}

        {screen === 'final' && (
          <div className="reward reward--final">
            <p className="mono reward__k"><Icon name="star" size={16} weight="fill" /> Cinq sur cinq</p>
            <h3 className="reward__title">Derrière ces cinq jeux, une même personne.</h3>
            <p className="reward__text">Ingénieur Centrale, data scientist et consultant en stratégie, Xavier a mené ces projets pour EDF, l’ONEE, SNCF Réseau et la CRE. Le reste tient en deux pages.</p>
            <div className="reward__btns">
              <button type="button" className="btn btn--ink" onClick={() => visit('/a-propos')}>Voir le parcours →</button>
              <button type="button" className="btn btn--line" onClick={() => visit('/contact')}>Écrire à Xavier</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/** Pendant la visite de la démo : une barre pour revenir au jeu, et un retour
 *  automatique une fois la démo dépassée au défilement. */
function Back({ next, stop }: { next: number; stop: () => void }) {
  const [count, setCount] = useState<number | null>(null)
  const label = next >= LEVELS.length ? 'Le dernier mot' : `Duel ${next + 1} : ${LEVELS[next].name}`
  const go = useCallback(() => { stop(); openArcade(next) }, [next, stop])

  useEffect(() => {
    let done = false
    const check = () => {
      const d = document.getElementById('demo')
      if (!d || done) return
      // La démo est finie quand son bas remonte au-dessus du milieu de l'écran.
      if (d.getBoundingClientRect().bottom < window.innerHeight * 0.35) { done = true; setCount(3) }
    }
    const id = window.setInterval(check, 400)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (count === null) return
    if (count <= 0) { go(); return }
    const t = window.setTimeout(() => setCount((c) => (c === null ? null : c - 1)), 1000)
    return () => window.clearTimeout(t)
  }, [count, go])

  return (
    <div className={`arcade-back${count !== null ? ' is-counting' : ''}`} role="region" aria-label="Retour au jeu">
      <button type="button" className="arcade-back__go" onClick={go}>
        <Icon name="play" size={16} weight="fill" />
        <span>{count !== null ? `Retour au jeu dans ${count}…` : 'Retour au jeu'}<small>{label}</small></span>
      </button>
      <button type="button" className="arcade-back__x" onClick={() => (count !== null ? setCount(null) : stop())} aria-label={count !== null ? 'Rester sur la démo' : 'Quitter le jeu'}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
