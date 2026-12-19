import { useEffect, useState } from 'react'
import { coarse } from './motion'

/**
 * Mode nuit : les couleurs s'inversent et la souris devient une lampe torche.
 * L'état vit sur <html class="is-night"> ; un événement 'xt:night' prévient les canvas.
 */
const KEY = 'xt:night'
export const isNight = () => document.documentElement.classList.contains('is-night')

export function setNight(on: boolean) {
  document.documentElement.classList.toggle('is-night', on)
  localStorage.setItem(KEY, on ? '1' : '0')
  window.dispatchEvent(new CustomEvent('xt:night', { detail: on }))
}
export const toggleNight = () => setNight(!isNight())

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
  useEffect(() => {
    if (localStorage.getItem(KEY) === '1') setNight(true)
  }, [])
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

export function NightToggle({ className = '' }: { className?: string }) {
  const on = useNight()
  return (
    <button type="button" className={`night-btn ${className}`} aria-pressed={on} onClick={toggleNight}
      title={on ? 'Rallumer la lumière' : 'Mode nuit : la souris devient une lampe torche'} data-cursor={on ? 'Jour' : 'Nuit'}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {on
          ? <g fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7" /></g>
          : <path fill="currentColor" d="M20.3 14.6A8.6 8.6 0 0 1 9.4 3.7a.6.6 0 0 0-.8-.7A9.6 9.6 0 1 0 21 15.4a.6.6 0 0 0-.7-.8Z" />}
      </svg>
      <span className="sr-only">Mode nuit</span>
    </button>
  )
}
