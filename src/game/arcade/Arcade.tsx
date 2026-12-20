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
import Gust from './Gust'
import Dice from './Dice'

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
    id: 'four', name: 'Quatre en ligne', icon: 'grid', rule: 'Alignez quatre jetons avant Strobi.', Game: Four,
    reward: {
      org: 'edf', title: 'Dix-huit centrales sur la même ligne', stat: '50+', statL: 'indicateurs définis avec le terrain',
      text: 'Aligner, c’est le cœur de ce projet : les 18 centrales nucléaires d’EDF comparées sur une même échelle. La démo cache une leçon de datavisualisation par centrale, avec l’avant et l’après.',
      to: '/projets/edf-maintenance-cnpe', cta: 'Voir la carte des centrales',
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
      text: 'Les données de 1 600 projets de rénovation des voies venaient de cinq outils. Fusionnées puis notées, elles ont permis la première allocation automatique du budget. La démo déroule les 9 étapes de mise en qualité.',
      to: '/projets/sncf-reseau-qualite-donnees', cta: 'Dérouler les 9 étapes',
    },
  },
  {
    id: 'gust', name: 'Coup de vent', icon: 'wind', rule: 'Demain, plus ou moins de vent ? Faites mieux que le modèle de Strobi.', Game: Gust,
    reward: {
      org: 'edfps', title: 'Prévoir le vent, avec de vrais modèles', stat: '9 cas', statL: 'une vingtaine de modèles comparés',
      text: 'Votre intuition a battu Strobi. Dans la démo, chaque cas de prévision met face à face régressions, forêts aléatoires, XGBoost, réseaux de neurones et le modèle Timestral de Mistral AI, entraînés dans votre navigateur.',
      to: '/projets/edf-ps-prediction-eolien', cta: 'Comparer les modèles',
    },
  },
  {
    id: 'dice', name: 'Stop ou encore', icon: 'dice', rule: 'Lancez le dé, gardez vos points avant le 1. Premier à 40.', Game: Dice,
    reward: {
      org: 'cre', title: 'Le hasard, mis en chiffres', stat: '4 000', statL: 'simulations par chiffrage',
      text: 'Ce que vous venez de jouer de tête, une simulation de Monte Carlo le fait des milliers de fois : chiffrer une borne de recharge avec sa fourchette basse et haute.',
      to: '/projets/cre-dgec-monte-carlo-irve', cta: 'Lancer la simulation',
    },
  },
]

const KEY = 'xt:arcade'
type Screen = 'home' | 'play' | 'win' | 'lose' | 'final'

export function openArcade() { window.dispatchEvent(new Event('xt:arcade')) }
/** Écran tactile ou étroit : le mode jeu devient l'arcade. */
export const prefersArcade = () => window.matchMedia('(pointer: coarse), (max-width: 760px)').matches

export function Arcade() {
  const [open, setOpen] = useState(false)
  const [screen, setScreen] = useState<Screen>('home')
  const [lvl, setLvl] = useState(0)
  const [won, setWon] = useState<number>(() => Math.min(LEVELS.length, +(localStorage.getItem(KEY) ?? 0) || 0))
  const [round, setRound] = useState(0)
  const [line, setLine] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const bot = useRef<AvatarController | null>(null)
  const calm = useRef(0)
  const navigate = useNavigate()

  useEffect(() => {
    const on = () => { setWon(Math.min(LEVELS.length, +(localStorage.getItem(KEY) ?? 0) || 0)); setOpen(true); setScreen('home') }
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

  const visit = (to: string) => { setOpen(false); navigate(to) }

  if (!open) return null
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
              <button type="button" className="btn btn--ink" onClick={() => visit(L.reward.to)}>{L.reward.cta} →</button>
              {lvl < LEVELS.length - 1
                ? <button type="button" className="btn btn--line" onClick={() => start(lvl + 1)}>Duel suivant</button>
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
