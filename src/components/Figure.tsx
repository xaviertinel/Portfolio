import {
  Branches, Cabinet, Elevator, Exploded, Format, Hub, Loupe, Patch, Plot, Plug, Query, Relay, Riffle, Settle, Sieve, Stack, Terminal, Terrain,
  type HairlineProps,
} from '@lucasmarkes/hairline/react'
import type { ComponentType } from 'react'

// Figures en traits isométriques qui réagissent au pointeur.
// Hairline, de Lucas Marques, licence MIT (public/hairline/LICENSE).

const FIGS = { Branches, Cabinet, Elevator, Exploded, Format, Hub, Loupe, Patch, Plot, Plug, Query, Relay, Riffle, Settle, Sieve, Stack, Terminal, Terrain }
export type FigureName = keyof typeof FIGS

export function Figure({ name, label, className = '', intensity = 0.6 }: { name: FigureName; label: string; className?: string; intensity?: number }) {
  const F = FIGS[name] as ComponentType<HairlineProps>
  return <F className={`hfig ${className}`} theme="light" label={label} intensity={intensity} />
}
