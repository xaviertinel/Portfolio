import {
  Branches, Cabinet, Elevator, Exploded, Format, Hub, Loupe, Patch, Plot, Plug, Query, Relay, Riffle, Settle, Sieve, Stack, Terminal, Terrain,
  type HairlineProps,
} from '@lucasmarkes/hairline/react'
import { useLayoutEffect, useRef, type ComponentType } from 'react'

// Figures en traits isométriques qui réagissent au pointeur.
// Hairline, de Lucas Marques, licence MIT (public/hairline/LICENSE).

const FIGS = { Branches, Cabinet, Elevator, Exploded, Format, Hub, Loupe, Patch, Plot, Plug, Query, Relay, Riffle, Settle, Sieve, Stack, Terminal, Terrain }
export type FigureName = keyof typeof FIGS

// Chaque figure dessine son objet à un endroit différent de son cadre
// (400 × 320) : certaines plus bas, d'autres plus petites. On recadre
// donc le viewBox sur le dessin réel pour que toutes partagent le même
// centre et une taille comparable, d'une carte à l'autre.
const VB_W = 400, VB_H = 320
const FILL_W = 0.8, FILL_H = 0.7          // part du cadre occupée par le dessin
const MIN_W = 300, MAX_W = 430            // bornes du zoom, pour garder des traits fins

function fit(svg: SVGSVGElement) {
  let b: DOMRect
  try { b = svg.getBBox() } catch { return }
  if (!b.width || !b.height) return
  const w = Math.min(MAX_W, Math.max(MIN_W, b.width / FILL_W, (b.height / FILL_H) * (VB_W / VB_H)))
  const h = w * (VB_H / VB_W)
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2
  svg.setAttribute('viewBox', `${(cx - w / 2).toFixed(1)} ${(cy - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`)
  svg.style.overflow = 'visible'
}

export function Figure({ name, label, className = '', intensity = 0.6 }: { name: FigureName; label: string; className?: string; intensity?: number }) {
  const F = FIGS[name] as ComponentType<HairlineProps>
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const svg = ref.current?.querySelector('svg')
    if (svg) fit(svg)
  }, [name])
  return (
    <span ref={ref} className="hfig-wrap">
      <F className={`hfig ${className}`} theme="light" label={label} intensity={intensity} />
    </span>
  )
}
