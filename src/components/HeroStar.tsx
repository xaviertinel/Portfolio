import { useEffect, useRef } from 'react'
import { gsap } from '../lib/motion'
import { useT } from '../lib/i18n'
import { mountStar } from './heroStar/render'

// ────────────────────────────────────────────────────────────────
//  Fond de l'accueil : l'étoile de données (WebGL2, aucun service tiers).
//  Des grains de données flottent comme du gaz ; le pointeur attire les
//  bons, un clic (ou Entrée) les rassemble en un cœur dense, un nouveau
//  clic le fait éclater. Les mauvais (rouges, orange, jaunes) restent dehors.
//  Moteur : heroStar/sim.ts. Rendu en plaque photographique : heroStar/render.ts.
// ────────────────────────────────────────────────────────────────

export function HeroStar() {
  const ref = useRef<HTMLDivElement>(null)
  const { t } = useT()
  const label = t('Fond interactif : des grains de données. Le pointeur attire les bons ; un clic, ou la touche Entrée, les rassemble en un cœur dense, un nouveau clic le fait éclater.')
  useEffect(() => {
    const box = ref.current
    const host = box?.closest('.hero') as HTMLElement | null
    if (!box || !host) return
    // Canevas neuf à chaque montage : un contexte WebGL perdu ne se réutilise pas.
    const cv = document.createElement('canvas')
    cv.className = 'hero__star'
    cv.tabIndex = 0
    box.appendChild(cv)
    const stop = mountStar(cv, host, gsap.ticker)
    return () => { stop(); cv.remove() }
  }, [])
  useEffect(() => { ref.current?.querySelector('canvas')?.setAttribute('aria-label', label) }, [label])
  return <div ref={ref} className="hero__starbox" />
}
