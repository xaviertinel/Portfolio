import { useEffect, useRef, type ReactNode } from 'react'
import { getLenis } from '../lib/motion'
import { fmt } from '../lib/util'

/** Curseur avec libellé et valeur affichée. */
export function Range({ label, value, min, max, step = 1, unit = '', digits = 0, onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; digits?: number
  onChange: (v: number) => void
}) {
  return (
    <label className="ctl">
      <span className="ctl__row">
        <span>{label}</span>
        <output className="ctl__val">{fmt(value, digits)}{unit}</output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  )
}

/** Boutons segmentés : un seul choix actif. */
export function Seg<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" className="seg__btn" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/**
 * Onglets d'une démo : chaque vue tient dans un écran, sans défilement.
 * Les vues se suivent dans un ordre de lecture, numérotées.
 * Sur écran tactile, un glissement horizontal sur la démo passe à la vue voisine.
 */
export function Views<T extends string>({ value, options, onChange, label = 'Vues de la démo' }: {
  value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const state = useRef({ value, options, onChange })
  state.current = { value, options, onChange }

  // Ramène le haut de la démo à l'écran quand la vue change plus bas dans la page.
  const go = (id: T) => {
    if (id === state.current.value) return
    state.current.onChange(id)
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top
    if (top < 0 || top > window.innerHeight * 0.6) {
      const y = window.scrollY + el.parentElement!.getBoundingClientRect().top - 76
      const l = getLenis()
      if (l) l.scrollTo(y, { duration: 0.6 })
      else window.scrollTo({ top: y, behavior: 'smooth' })
    }
  }

  useEffect(() => {
    const el = ref.current
    const host = el?.closest('.demo-frame__body') ?? el?.parentElement
    if (!el || !host || !window.matchMedia('(pointer: coarse)').matches) return
    let sx = 0, sy = 0, ok = false
    const scrollsX = (n: Element | null) => {
      for (; n && n !== host; n = n.parentElement) {
        const cs = getComputedStyle(n)
        if (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 2) return true
      }
      return false
    }
    const start = (e: TouchEvent) => {
      const t = e.target as Element
      ok = e.touches.length === 1 && !t.closest('input, textarea, select, [data-noswipe]') && !scrollsX(t)
      sx = e.touches[0].clientX; sy = e.touches[0].clientY
    }
    const end = (e: TouchEvent) => {
      if (!ok) return
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return
      const { options: o, value: v } = state.current
      const i = o.findIndex((x) => x.id === v) + (dx < 0 ? 1 : -1)
      if (i >= 0 && i < o.length) go(o[i].id)
    }
    host.addEventListener('touchstart', start as EventListener, { passive: true })
    host.addEventListener('touchend', end as EventListener, { passive: true })
    return () => {
      host.removeEventListener('touchstart', start as EventListener)
      host.removeEventListener('touchend', end as EventListener)
    }
  }, [])

  // Garde l'onglet actif visible dans la barre si elle défile.
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    const bar = ref.current
    if (el && bar && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: el.offsetLeft - 8, behavior: 'smooth' })
  }, [value])

  const i = options.findIndex((o) => o.id === value)
  return (
    <div ref={ref} className="views" role="tablist" aria-label={label} style={{ ['--n' as string]: options.length, ['--i' as string]: i }}>
      {options.map((o, k) => (
        <button key={o.id} type="button" role="tab" className="views__tab" aria-selected={o.id === value} onClick={() => go(o.id)}>
          <span className="mono">{String(k + 1).padStart(2, '0')}</span><span className="views__l">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

/** Tuile de chiffre clé d'une démo. */
export function Tile({ label, value, tone }: { label: string; value: ReactNode; tone?: 'gold' | 'blue' }) {
  return (
    <div className={`tile-kpi${tone ? ` tile-kpi--${tone}` : ''}`}>
      <span className="tile-kpi__value">{value}</span>
      <span className="tile-kpi__label">{label}</span>
    </div>
  )
}

export const W = 640
export const H = 280
export const M = { l: 48, r: 16, t: 16, b: 32 }

/** Cadre SVG commun : graduations horizontales et étiquettes d'axes. */
export function Plot({ yTicks, xTicks, children, label }: {
  yTicks: { y: number; text: string }[]; xTicks: { x: number; text: string }[]; children: ReactNode; label: string
}) {
  return (
    <svg className="plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {yTicks.map((t) => (
        <g key={t.text + t.y}>
          <line className="plot__grid" x1={M.l} x2={W - M.r} y1={t.y} y2={t.y} />
          <text className="plot__ax" x={M.l - 8} y={t.y + 4} textAnchor="end">{t.text}</text>
        </g>
      ))}
      {xTicks.map((t) => (
        <text key={t.text + t.x} className="plot__ax" x={t.x} y={H - 10} textAnchor="middle">{t.text}</text>
      ))}
      {children}
    </svg>
  )
}

/** Graduations régulières entre deux bornes. */
export const ticks = (lo: number, hi: number, n = 4) => Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * i) / n)
