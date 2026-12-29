import { useLayoutEffect, useRef } from 'react'
import { NavigationType, useLocation, useNavigationType } from 'react-router-dom'
import { getLenis, scrollToTop } from './motion'

// Retour arrière : on retrouve la page là où on l'avait laissée. Une nouvelle page s'ouvre en haut.

const KEY = 'xt:defil'
type Positions = Record<string, number>
const read = (): Positions => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Positions } catch { return {} } }
const pos: Positions = typeof window === 'undefined' ? {} : read()
let first = true
let returning = false

/** Vrai quand on revient sur une page déjà lue : elle ne doit pas défiler d'elle-même vers une ancre. */
export const isReturning = () => returning

const save = () => {
  const keys = Object.keys(pos)
  for (const k of keys.slice(0, Math.max(0, keys.length - 60))) delete pos[k]
  try { sessionStorage.setItem(KEY, JSON.stringify(pos)) } catch { /* bloqué */ }
}

export function useScrollMemory() {
  const { pathname, key } = useLocation()
  const type = useNavigationType()
  // Une ancre ou une recherche change la clé sans changer de page : la position suit la dernière.
  const id = useRef('')
  useLayoutEffect(() => { id.current = `${key}|${pathname}` }, [key, pathname])

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    // Premier affichage : on ne reprend la position qu'après un rechargement ou un retour depuis un autre site.
    const nav = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type
    const back = first ? nav === 'reload' || nav === 'back_forward' : type === NavigationType.Pop
    first = false
    const want = back ? pos[id.current] ?? 0 : 0
    returning = back && want > 0

    let raf = 0, holding = returning
    const until = performance.now() + 2000
    const release = () => { holding = false; cancelAnimationFrame(raf) }
    // La page grandit parfois après coup (images, textes) : on vise la position jusqu'à l'atteindre.
    const aim = () => {
      if (!holding) return
      const l = getLenis()
      if (l) { l.resize(); l.scrollTo(want, { immediate: true, force: true }) }
      window.scrollTo(0, want)
      if (Math.abs(window.scrollY - want) < 2 || performance.now() > until) { release(); return }
      raf = requestAnimationFrame(aim)
    }
    if (returning) aim()
    else scrollToTop()

    const note = () => { if (!holding) { delete pos[id.current]; pos[id.current] = Math.round(window.scrollY) } }
    const hands = ['touchstart', 'wheel', 'keydown', 'pointerdown'] as const
    hands.forEach((t) => window.addEventListener(t, release, { passive: true }))
    window.addEventListener('scroll', note, { passive: true })
    window.addEventListener('pagehide', save)
    return () => {
      release()
      hands.forEach((t) => window.removeEventListener(t, release))
      window.removeEventListener('scroll', note)
      window.removeEventListener('pagehide', save)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
}
