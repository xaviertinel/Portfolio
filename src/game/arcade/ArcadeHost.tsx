import { lazy, Suspense, useEffect, useState } from 'react'
import { ExtraGuard } from '../../components/Secours'
import { onGuide, readGuide } from '../tour/state'

const Arcade = lazy(() => import('./Arcade'))

/** Ne charge les mini-jeux qu'à la première demande, ou si le tour en jeux est déjà en cours. */
export function ArcadeHost() {
  const [on, setOn] = useState(() => !!readGuide())
  const [first, setFirst] = useState<{ next?: number } | null>(null)
  useEffect(() => {
    if (on) return
    const ask = (e: Event) => { setFirst({ next: (e as CustomEvent<number | undefined>).detail ?? undefined }); setOn(true) }
    const off = onGuide(() => { if (readGuide()) setOn(true) })
    window.addEventListener('xt:arcade', ask)
    return () => { off(); window.removeEventListener('xt:arcade', ask) }
  }, [on])
  return on ? <ExtraGuard><Suspense fallback={null}><Arcade first={first} /></Suspense></ExtraGuard> : null
}
