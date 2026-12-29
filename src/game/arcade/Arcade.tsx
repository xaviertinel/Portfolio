import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { useNavigate } from 'react-router-dom'
import { createAvatar, type AvatarController } from '@bible-strong/avatar-web'
import strobi from '../../data/strobi.avatar.json'
import { Icon } from '../../components/Icon'
import { Flat } from '../../components/Fluent'
import GameIcon from '../tour/GameIcon'
import { useModal } from '../../lib/a11y'
import { getLenis } from '../../lib/motion'
import type { Gesture, Mood } from './types'
import { STEPS, type StepId } from '../tour/config'
import type { GameProps } from '../tour/types'
import { Guide } from '../tour/Guide'
import { setGuide } from '../tour/state'
import { useBackToClose } from '../../lib/calque'
import { openArcade } from './open'
import Fusion from '../tour/Fusion'
import Fioles from '../tour/Fioles'
import Nuance from '../tour/Nuance'
import Traversee from '../tour/Traversee'
import Mot from '../tour/Mot'

// ────────────────────────────────────────────────────────────────
//  Le tour guidé en jeux : cinq mini-jeux, animés par Bola.
//  Chaque jeu réussi ouvre une page, où Bola la présente (voir
//  Guide), puis propose le jeu suivant. Réglages : tour/config.ts.
// ────────────────────────────────────────────────────────────────

const GAMES: Record<StepId, ComponentType<GameProps>> = { fusion: Fusion, fioles: Fioles, nuance: Nuance, traversee: Traversee, mot: Mot }
const KEY = 'xt:tour'
type Screen = 'home' | 'play' | 'win' | 'lose'

/** `first` : la demande d'ouverture qui a fait charger l'arcade, à honorer tout de suite. */
export default function Arcade({ first }: { first: { next?: number } | null }) {
  const [open, setOpen] = useState(false)
  const [screen, setScreen] = useState<Screen>('home')
  const [lvl, setLvl] = useState(0)
  const [won, setWon] = useState<number>(() => Math.min(STEPS.length, +(localStorage.getItem(KEY) ?? 0) || 0))
  const [round, setRound] = useState(0)
  const [line, setLine] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const bot = useRef<AvatarController | null>(null)
  const calm = useRef(0)
  const navigate = useNavigate()

  const start = useCallback((i: number) => { setLvl(i); setUnlocked(false); setRound((r) => r + 1); setScreen('play') }, [])

  useEffect(() => {
    const on = (e: Event) => {
      setWon(Math.min(STEPS.length, +(localStorage.getItem(KEY) ?? 0) || 0)); setOpen(true)
      const next = (e as CustomEvent<number | undefined>).detail
      if (typeof next === 'number' && next < STEPS.length) start(next)
      else setScreen('home')
    }
    window.addEventListener('xt:arcade', on)
    return () => window.removeEventListener('xt:arcade', on)
  }, [start])

  useEffect(() => { if (first) openArcade(first.next) }, [first])

  const close = useCallback(() => setOpen(false), [])
  useBackToClose(open, close)
  useModal(open, box as React.RefObject<HTMLElement>, close)

  useEffect(() => {
    const l = getLenis()
    if (open) { l?.stop(); document.documentElement.classList.add('is-arcade') }
    else { l?.start(); document.documentElement.classList.remove('is-arcade') }
  }, [open])

  useEffect(() => {
    if (!open || !stage.current) return
    try { bot.current = createAvatar(stage.current, { character: strobi, state: 'happy', size: '100%', followPointer: false, ariaLabel: 'Bola' }) } catch { bot.current = null }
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

  // Un toucher sur Bola : il rit et tourne sur lui-même.
  const tickle = () => {
    const b = bot.current
    if (!b) return
    window.clearTimeout(calm.current)
    try { b.setState('laughing'); b.poke('spin') } catch { /* rien */ }
    calm.current = window.setTimeout(() => { try { bot.current?.setState('idle') } catch { /* rien */ } }, 1600)
  }

  useEffect(() => {
    if (!open) return
    if (screen === 'home') say(won >= STEPS.length ? 'Cinq sur cinq ! Rejouez celui que vous voulez.' : won ? `Étape ${won + 1} sur 5. On continue ?` : 'Cinq mini-jeux. Chacun réussi vous ouvre une page, et je vous la présente.', 'happy', 'bounce')
    if (screen === 'play') say(STEPS[lvl].intro, 'playful', 'nod')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, screen, round])

  const markWon = useCallback((i: number) => setWon((w) => { const n = Math.max(w, i + 1); localStorage.setItem(KEY, String(n)); return n }), [])

  /** Arrivée sur la page : Bola la présente là-bas. */
  const visit = useCallback((i: number) => {
    markWon(i)
    setOpen(false)
    setGuide({ mode: 'game', step: i })
    navigate(STEPS[i].to)
  }, [markWon, navigate])

  const unlock = useCallback(() => { setUnlocked(true); markWon(lvl) }, [lvl, markWon])
  const end = useCallback((ok: boolean) => {
    if (ok || unlocked) { markWon(lvl); setScreen('win'); say('Page débloquée ! Je vous y emmène.', 'excited', 'spin') }
    else { setScreen('lose'); say('Presque ! On remet ça ?', 'confused', 'bounce') }
  }, [lvl, unlocked, markWon, say])

  // Victoire : la page s'ouvre d'elle-même après quelques secondes.
  useEffect(() => {
    if (!open || screen !== 'win') return
    const t = window.setTimeout(() => visit(lvl), 3200)
    return () => window.clearTimeout(t)
  }, [open, screen, lvl, visit])

  const S = STEPS[lvl]
  const G = GAMES[S.id]
  return (
    <>
      {!open && <Guide openGame={(i) => openArcade(i)} />}
      {open && (
        <div ref={box} className="arcade" role="dialog" aria-modal="true" aria-label="Tour guidé : cinq mini-jeux">
          <header className="arcade__top">
            <button type="button" className="arcade__back" onClick={() => (screen === 'home' ? close() : setScreen('home'))} aria-label={screen === 'home' ? 'Fermer' : 'Retour à la liste des jeux'}>
              <Icon name={screen === 'home' ? 'close' : 'undo'} size={20} />
            </button>
            <div className="arcade__steps" aria-label={`${won} étape${won > 1 ? 's' : ''} sur 5`}>
              {STEPS.map((s, i) => <span key={s.id} className={i < won ? 'is-won' : i === lvl && screen !== 'home' ? 'is-cur' : ''} />)}
              <b className="mono arcade__count">{Math.min(screen === 'home' ? won : lvl + 1, 5)}/5</b>
            </div>
          </header>

          <div className="arcade__strobi">
            <button type="button" className="arcade__tickle" onClick={tickle} aria-label="Chatouiller Bola" data-cursor="Chatouiller">
              <div ref={stage} className="arcade__bot" />
            </button>
            <p className="arcade__bubble" aria-live="polite">{line}</p>
          </div>

          <div className="arcade__body">
            {screen === 'home' && (
              <ol className="arcade__levels">
                {STEPS.map((s, i) => {
                  const locked = i > won
                  return (
                    <li key={s.id}>
                      <button type="button" className={`arcade__lvl${i < won ? ' is-won' : ''}`} disabled={locked} onClick={() => start(i)}>
                        <span className="arcade__lvlicon">{locked ? <Icon name="lock" size={22} /> : <GameIcon id={s.id} />}</span>
                        <span className="arcade__lvltext"><b>{s.name}</b><span>{locked ? 'Réussissez le jeu précédent' : s.rule}</span><em className="mono">→ {s.page}</em></span>
                        <span className="mono arcade__lvln">{i < won ? <Icon name="check" size={18} /> : String(i + 1).padStart(2, '0')}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            )}

            {screen === 'play' && (
              <div className="duel">
                <div className="duel__title">
                  <span className="mono">Jeu {lvl + 1} / 5</span> {S.name}
                  {unlocked && (
                    <span className="duel__ok" role="status">
                      <b>Bravo !</b>
                      <button type="button" onClick={() => visit(lvl)}>Voir la page →</button>
                    </span>
                  )}
                </div>
                <G key={round} say={say} end={end} unlock={unlock} />
              </div>
            )}

            {screen === 'win' && (
              <div className="reward">
                <p className="mono reward__k"><Icon name="unlock" size={16} /> Débloqué · {lvl + 1} / 5</p>
                <div className="reward__logo"><Flat name={S.pageIcon} size={40} /></div>
                <h3 className="reward__title">{S.page}</h3>
                <p className="reward__text">{lvl === STEPS.length - 1 ? 'Dernière page du tour. Je vous y présente la suite.' : 'Je vous y emmène et je vous la présente. Le jeu suivant vous attendra là-bas.'}</p>
                <div className="reward__btns">
                  <button type="button" className="btn btn--ink reward__go" onClick={() => visit(lvl)}><span className="reward__fill" aria-hidden="true" />Découvrir la page</button>
                </div>
              </div>
            )}

            {screen === 'lose' && (
              <div className="reward reward--lose">
                <h3 className="reward__title">Pas cette fois.</h3>
                <p className="reward__text">{S.endless ? 'L’objectif n’était pas loin. Une nouvelle partie démarre en un clic.' : 'Une nouvelle partie démarre en un clic.'}</p>
                <div className="reward__btns">
                  <button type="button" className="btn btn--ink" onClick={() => start(lvl)}>Recommencer</button>
                  <button type="button" className="btn btn--line" onClick={() => setScreen('home')}>Liste des jeux</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
