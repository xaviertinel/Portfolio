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

/** Descend pile sur la section : son premier bloc juste sous l'en-tête. */
function goTo(id: string) {
  const sec = document.getElementById(id)
  if (!sec) return
  const el = sec.querySelector('.demo-frame') ?? sec
  // En descendant, l'en-tête se cache : on garde juste une marge au-dessus du bloc.
  const down = el.getBoundingClientRect().top > 0
  const head = down ? 0 : document.querySelector('.header')?.getBoundingClientRect().height ?? 64
  scrollToEl(el, -(head + 14))
}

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

  // Un seul Bola, créé une fois pour tout le guide : il reste dans le coin, bulle ouverte ou non.
  const on = !!g
  useEffect(() => {
    if (!on || !stage.current) return
    try { bot.current = createAvatar(stage.current, { character: strobi, state: 'happy', size: '100%', followPointer: true, ariaLabel: 'Bola' }) } catch { bot.current = null }
    return () => { bot.current?.destroy(); bot.current = null }
  }, [on])
  // Il réagit quand sa bulle s'ouvre ou change d'étape.
  useEffect(() => {
    if (!on) return
    const t = window.setTimeout(() => {
      try { bot.current?.setState(open && here ? 'happy' : 'idle'); if (open) bot.current?.poke('bounce') } catch { /* rien */ }
    }, 250)
    return () => window.clearTimeout(t)
  }, [on, open, here, g?.step])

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

  const show = here && open
  const toggle = () => {
    // Bola rit et tourne quand on le touche, puis la bulle s'ouvre ou se range.
    try { bot.current?.setState('laughing'); bot.current?.poke('spin') } catch { /* rien */ }
    window.setTimeout(() => { try { bot.current?.setState('happy') } catch { /* rien */ } }, 1600)
    if (here) setOpen((o) => !o)
    else navigate(step.to)
  }

  return (
    <div className={`guide${show ? ' is-open' : ''}`} role="region" aria-label={g.mode === 'game' ? 'Tour en jeux' : 'Visite guidée'}>
      <div className="guide__card" aria-hidden={!show} {...(!show && { inert: '' })}>
        <div className="guide__head">
          <p className="mono guide__tag">{tag}</p>
          <button type="button" className="guide__min" onClick={() => setOpen(false)} aria-label="Réduire"><Icon name="arrow" size={16} /></button>
          <button type="button" className="guide__x" onClick={stop} aria-label="Quitter"><Icon name="close" size={16} /></button>
        </div>
        <p className="guide__say" key={`${g.mode}-${g.step}`}>{g.mode === 'game' ? step.arrive : step.visit}</p>
        <div className="guide__btns">
          {step.anchor && <button type="button" className="guide__alt" onClick={() => { setOpen(false); goTo(step.anchor!) }}>{step.anchorLabel} ↓</button>}
          <button type="button" className="guide__go" onClick={advance}>{label} <Icon name={g.mode === 'game' && next ? 'play' : 'arrow'} size={16} /></button>
        </div>
        <div className="guide__dots" aria-hidden="true">{STEPS.map((s, i) => <span key={s.id} className={i < g.step ? 'is-done' : i === g.step ? 'is-cur' : ''} />)}</div>
      </div>
      <div className="guide__dock">
        {!show && (
          <div className="guide__mini">
            <button type="button" className="guide__resume" onClick={toggle}>
              <b>{here ? `${g.step + 1} / ${STEPS.length}` : 'Reprendre'}</b>
              <small>{here ? step.page : `${g.step + 1} / ${STEPS.length} · ${step.page}`}</small>
            </button>
            {here && <button type="button" className="guide__next" onClick={advance} aria-label={label}><Icon name={g.mode === 'game' && next ? 'play' : 'arrow'} size={16} /></button>}
            <button type="button" className="guide__x" onClick={stop} aria-label="Quitter"><Icon name="close" size={14} /></button>
          </div>
        )}
        <button type="button" className="guide__bot" onClick={toggle} aria-label={show ? 'Réduire la bulle de Bola' : 'Ouvrir la bulle de Bola'} aria-expanded={show}>
          <span ref={stage} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
