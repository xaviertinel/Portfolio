import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP)
gsap.defaults({ ease: 'power3.out', duration: 0.9 })

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP }

/** Mouvement réduit demandé par le système : tout se résout instantanément. */
export const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Écran tactile : pas de curseur personnalisé ni de scroll lissé. */
export const coarse = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

let lenis: Lenis | null = null
export const getLenis = () => lenis

/**
 * Pont Lenis ↔ GSAP : une seule boucle d'animation (gsap.ticker),
 * ScrollTrigger synchronisé sur le scroll lissé. Désactivé en mouvement réduit et au doigt.
 */
export function startSmoothScroll() {
  if (reduced()) {
    gsap.globalTimeline.timeScale(50)
    return () => {}
  }
  if (coarse() || window.innerWidth < 768) return () => {}
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t: number) => lenis?.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  window.scrollTo(0, 0)
}

export function smoothTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.6 })
  else window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })
}

export function scrollToEl(el: Element | string, offset = -80) {
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset, duration: 1.2 })
  else (typeof el === 'string' ? document.querySelector(el) : el)?.scrollIntoView({ behavior: 'smooth' })
}

export function lockScroll(lock: boolean) {
  if (lock) lenis?.stop()
  else lenis?.start()
  document.documentElement.classList.toggle('is-locked', lock)
}
