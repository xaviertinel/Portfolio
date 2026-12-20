import { useEffect, useRef, useState } from 'react'
import { coarse, reduced } from '../lib/motion'

/**
 * Curseur : un point qui suit la souris et une bulle de texte au-dessus des éléments
 * marqués data-cursor="Voir". Absent au doigt et en mouvement réduit.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [enabled] = useState(() => !coarse() && !reduced())

  useEffect(() => {
    if (!enabled || !dot.current) return
    document.documentElement.classList.add('has-cursor')
    const el = dot.current
    let current = ''
    // Position appliquée directement, sans interpolation : aucune latence.
    const move = (e: PointerEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`)
      document.documentElement.style.setProperty('--my', `${e.clientY}px`)
      // Sur une figure Hairline, le curseur reste un point : la figure suit déjà le pointeur.
      const fig = !!(e.target as HTMLElement | null)?.closest?.('.hfig')
      el.classList.toggle('is-fig', fig)
      const t = fig ? null : (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor], a, button, input, textarea, select, [role="button"]')
      const next = t?.dataset.cursor ?? ''
      el.classList.toggle('is-link', !!t && !next)
      el.classList.toggle('is-text', !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'))
      if (next !== current) { current = next; setLabel(next) }
    }
    const down = () => el.classList.add('is-down')
    const up = () => el.classList.remove('is-down')
    const leave = () => el.classList.add('is-gone')
    const enter = () => el.classList.remove('is-gone')
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={dot} className={`cursor${label ? ' has-label' : ''}`} aria-hidden="true">
      <span className="cursor__ball"><span className="cursor__label">{label}</span></span>
    </div>
  )
}
