import { lazy, Suspense, useEffect, useState } from 'react'
import { ExtraGuard } from '../components/Secours'
import { useBackToClose } from '../lib/calque'
import { onVisite, type VisiteOpts } from './start'

const Visite = lazy(() => import('./Visite'))

/** Attend le lancement de la visite guidée, et ne la charge qu'à ce moment. */
export function VisiteHost() {
  const [opts, setOpts] = useState<VisiteOpts | null>(null)
  useEffect(() => onVisite(setOpts), [])
  // Retour du navigateur : la visite se ferme, la page d'où l'on vient reste là.
  useBackToClose(!!opts, () => setOpts(null))
  if (!opts) return null
  return <ExtraGuard onFail={() => setOpts(null)}><Suspense fallback={<div className="vg" aria-busy="true" />}><Visite jeu={opts.jeu} onEnd={() => setOpts(null)} /></Suspense></ExtraGuard>
}
