import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { createAvatar, type AvatarController } from '@bible-strong/avatar-web'
import strobi from '../../data/strobi.avatar.json'
import { Icon } from '../../components/Icon'
import { scrollToEl } from '../../lib/motion'
import { STEPS } from './config'
import { onGuide, readGuide, setGuide, type GuideState } from './state'

// ────────────────────────────────────────────────────────────────
//  Bola présente la page où l'on arrive : après un jeu du tour,
//  ou pendant la visite guidée. Ouvert à l'arrivée, il se replie en
//  pastille quand on défile, pour laisser lire la page.
// ────────────────────────────────────────────────────────────────

export function Guide({ openGame }: { openGame: (step: number) => void }) {
  const [g, setG] = useState<GuideState | null>(readGuide)
  const [open, setOpen] = useState(true)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const stage = useRef<HTMLSpanElement>(null)
  const bot = useRef<AvatarController | null>(null)

  useEffect(() => onGuide(() => setG(readGuide())), [])
  const step = g ? STEPS[g.step] : null
  const here = !!step && pathname === step.to

  // Arrivée sur la page : la bulle s'ouvre. Elle se replie après un peu de défilement.
  useEffect(() => {
    if (!here) return
    setOpen(true)
    let from: number | null = null
    const on = () => {
      from ??= window.scrollY
      if (Math.abs(window.scrollY - from) > window.innerHeight * 0.5) setOpen(false)
    }
    const t = window.setTimeout(() => window.addEventListener('scroll', on, { passive: true }), 900)
    return () => { window.clearTimeout(t); window.removeEventListener('scroll', on) }
  }, [here, g?.step])

  // Un seul Bola à l'écran : celui du coin se cache pendant le guide.
  useEffect(() => {
    document.documentElement.classList.toggle('has-guide', !!g)
    return () => document.documentElement.classList.remove('has-guide')
  }, [g])

  useEffect(() => {
    if (!g || !open || !stage.current) return
    try { bot.current = createAvatar(stage.current, { character: strobi, state: 'happy', size: '100%', followPointer: false, ariaLabel: 'Bola' }) } catch { bot.current = null }
    const t = window.setTimeout(() => { try { bot.current?.poke('bounce') } catch { /* rien */ } }, 350)
    return () => { window.clearTimeout(t); bot.current?.destroy(); bot.current = null }
  }, [g, open])

  if (!g || !step) return null
  const last = g.step >= STEPS.length - 1
  const next = last ? null : STEPS[g.step + 1]
  const stop = () => setGuide(null)
  const advance = () => {
    if (!next) { stop(); return }
    if (g.mode === 'game') { stop(); openGame(g.step + 1); return }
    setGuide({ mode: 'visit', step: g.step + 1 })
    navigate(next.to)
  }
  const label = g.mode === 'game'
    ? next ? `Jeu suivant : ${next.name}` : 'Terminer le tour'
    : next ? `Suivant : ${next.page}` : 'Terminer la visite'
  const tag = `${g.mode === 'game' ? 'Tour en jeux' : 'Visite guidée'} · ${g.step + 1} / ${STEPS.length}`

  if (!here || !open) {
    return (
      <div className="guide guide--pill" role="region" aria-label="Visite guidée">
        <button type="button" className="guide__resume" onClick={() => (here ? setOpen(true) : navigate(step.to))}>
          <span className="guide__dot" aria-hidden="true" />
          <span>{here ? 'Bola' : 'Reprendre'}<small>{tag}</small></span>
        </button>
        {here && <button type="button" className="guide__go is-sm" onClick={advance}>{next ? 'Suivant' : 'Fin'} <Icon name="arrow" size={16} /></button>}
        <button type="button" className="guide__x" onClick={stop} aria-label="Quitter la visite"><Icon name="close" size={16} /></button>
      </div>
    )
  }

  return (
    <div className="guide" role="region" aria-label="Visite guidée">
      <div className="guide__head">
        <span ref={stage} className="guide__bot" aria-hidden="true" />
        <p className="mono guide__tag">{tag}</p>
        <button type="button" className="guide__min" onClick={() => setOpen(false)} aria-label="Réduire"><Icon name="arrow" size={16} /></button>
        <button type="button" className="guide__x" onClick={stop} aria-label="Quitter la visite"><Icon name="close" size={16} /></button>
      </div>
      <p className="guide__say" key={`${g.mode}-${g.step}`}>{g.mode === 'game' ? step.arrive : step.visit}</p>
      <div className="guide__btns">
        {step.anchor && <button type="button" className="guide__alt" onClick={() => { setOpen(false); scrollToEl(`#${step.anchor}`) }}>{step.anchorLabel} ↓</button>}
        <button type="button" className="guide__go" onClick={advance}>{label} <Icon name={g.mode === 'game' && next ? 'play' : 'arrow'} size={16} /></button>
      </div>
      <div className="guide__dots" aria-hidden="true">{STEPS.map((s, i) => <span key={s.id} className={i < g.step ? 'is-done' : i === g.step ? 'is-cur' : ''} />)}</div>
    </div>
  )
}
