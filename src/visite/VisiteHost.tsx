import { lazy, Suspense, useEffect, useState } from 'react'
import { onVisite, type VisiteOpts } from './start'

const Visite = lazy(() => import('./Visite'))

/** Attend le lancement de la visite guidée, et ne la charge qu'à ce moment. */
export function VisiteHost() {
  const [opts, setOpts] = useState<VisiteOpts | null>(null)
  useEffect(() => onVisite(setOpts), [])
  // Retour du navigateur : la page change derrière, la visite se ferme.
  useEffect(() => {
    if (!opts) return
    const fin = () => setOpts(null)
    window.addEventListener('popstate', fin)
    return () => window.removeEventListener('popstate', fin)
  }, [opts])
  if (!opts) return null
  return <Suspense fallback={<div className="vg" aria-busy="true" />}><Visite jeu={opts.jeu} onEnd={() => setOpts(null)} /></Suspense>
}
