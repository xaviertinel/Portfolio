import { useEffect, useState } from 'react'
import { coarse } from './motion'

/**
 * Nuit du jeu Black-out : les couleurs s'inversent et la souris devient une lampe torche.
 * Elle n'existe que pendant une partie. L'état vit sur <html class="is-night"> ;
 * un événement 'xt:night' prévient les canvas.
 */
export const isNight = () => document.documentElement.classList.contains('is-night')

export function setNight(on: boolean) {
  document.documentElement.classList.toggle('is-night', on)
  window.dispatchEvent(new CustomEvent('xt:night', { detail: on }))
}

export function useNight() {
  const [on, setOn] = useState(isNight)
  useEffect(() => {
    const f = (e: Event) => setOn((e as CustomEvent<boolean>).detail)
    window.addEventListener('xt:night', f)
    return () => window.removeEventListener('xt:night', f)
  }, [])
  return on
}

/** Calque de la lampe torche : un trou de lumière qui suit le pointeur, sans aucune interpolation. */
export function Torch() {
  const on = useNight()
  useEffect(() => { try { localStorage.removeItem('xt:night') } catch { /* rien */ } }, [])
  useEffect(() => {
    if (!on) return
    const root = document.documentElement
    if (coarse()) { root.style.setProperty('--mx', '50vw'); root.style.setProperty('--my', '42vh') }
    const move = (e: PointerEvent) => {
      root.style.setProperty('--mx', `${e.clientX}px`)
      root.style.setProperty('--my', `${e.clientY}px`)
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', move, { passive: true })
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', move) }
  }, [on])
  if (!on) return null
  return <div className="torch" aria-hidden="true"><span className="torch__halo" /></div>
}
