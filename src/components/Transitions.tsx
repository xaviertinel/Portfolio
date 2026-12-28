import { useLayoutEffect, useRef } from 'react'
import { gsap, reduced } from '../lib/motion'

/** Quand le logo vient d'allumer l'écran, le rideau sombre ne joue pas : la lumière s'en charge. */
export const curtainSkip = { next: false }

/**
 * Clic sur le logo : l'ampoule s'allume, sa lumière remplit l'écran
 * depuis le logo, la page d'accueil se charge dessous, puis la lumière
 * se retire vers le haut comme le rideau habituel.
 */
export function lightUp(from: Element, go: () => void) {
  if (reduced()) { go(); return }
  const r = from.getBoundingClientRect()
  const x = r.left + r.width / 2
  const y = r.top + r.height * 0.42
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.04
  const el = document.createElement('div')
  el.className = 'lightfill'
  el.setAttribute('aria-hidden', 'true')
  el.style.setProperty('--x', `${x}px`)
  el.style.setProperty('--y', `${y}px`)
  document.body.appendChild(el)
  from.classList.add('is-lit')
  gsap.timeline({ onComplete: () => { el.remove(); from.classList.remove('is-lit') } })
    .fromTo(el, { clipPath: `circle(0px at ${x}px ${y}px)`, '--glow': 0.2 }, { clipPath: `circle(${R}px at ${x}px ${y}px)`, '--glow': 1, duration: 0.75, ease: 'power2.in' }, 0.12)
    .add(() => { curtainSkip.next = true; go() })
    .set(el, { clipPath: 'inset(0 0 0% 0)' })
    .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'expo.inOut' }, '+=0.18')
}

/** Rideau qui se retire à chaque arrivée sur une page, avec le nom de la page. */
export function Curtain({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (curtainSkip.next) { curtainSkip.next = false; return }
    // Premier affichage : on arrive directement sur la page, pas de rideau.
    // (React Router numérote l'historique : idx 0 = page d'arrivée.)
    if (!window.history.state?.idx) return
    if (reduced() || !ref.current) return
    const tl = gsap.timeline()
    tl.set(ref.current, { autoAlpha: 1, clipPath: 'inset(0 0 0% 0)' })
      .from('.curtain__label', { yPercent: 100, duration: 0.45, ease: 'expo.out' }, 0)
      .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.75, ease: 'expo.inOut' }, 0.35)
      .set(ref.current, { autoAlpha: 0 })
    return () => { tl.kill() }
  }, [])
  return (
    <div ref={ref} className="curtain" aria-hidden="true">
      <span className="curtain__mask"><span className="curtain__label">{label}</span></span>
    </div>
  )
}
