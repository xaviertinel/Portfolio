import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, reduced } from '../lib/motion'

/**
 * Écran de démarrage : « mise sous tension », compteur de 0 à 100.
 * Une seule fois par session, ignoré en mouvement réduit.
 */
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null)
  const [show] = useState(() => {
    try {
      if (reduced() || sessionStorage.getItem('xt:booted')) return false
      sessionStorage.setItem('xt:booted', '1')
    } catch { return false }
    return true
  })
  const [gone, setGone] = useState(!show)
  const num = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!show || !ref.current) return
    const o = { v: 0 }
    const tl = gsap.timeline({ onComplete: () => setGone(true) })
    tl.to(o, {
      v: 100, duration: 1.1, ease: 'power2.inOut',
      onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(o.v)).padStart(3, '0') },
    })
      .to('.preloader__bar', { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
      .to('.preloader__inner', { yPercent: -30, autoAlpha: 0, duration: 0.5, ease: 'power3.in' }, '+=0.1')
      .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'expo.inOut' }, '-=0.2')
    return () => { tl.kill() }
  }, [show])

  if (gone) return null
  return (
    <div ref={ref} className="preloader" aria-hidden="true">
      <div className="preloader__inner">
        <p className="mono">Mise sous tension</p>
        <p className="preloader__num"><span ref={num}>000</span><span className="preloader__pct">%</span></p>
        <span className="preloader__track"><span className="preloader__bar" /></span>
        <p className="mono preloader__hz">50,00 Hz · réseau synchronisé</p>
      </div>
    </div>
  )
}

/** Rideau qui se retire à chaque arrivée sur une page, avec le nom de la page. */
export function Curtain({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // Premier affichage : le préchargeur fait déjà l'entrée, pas de rideau.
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
