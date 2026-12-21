import { STEPS } from './config'

// État du guide (tour en jeux ou visite sans jeu), gardé le temps de l'onglet.

export type GuideState = { mode: 'game' | 'visit'; step: number }
const KEY = 'xt:guide'
const EVT = 'xt:guide'

export function readGuide(): GuideState | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as GuideState | null
    return v && (v.mode === 'game' || v.mode === 'visit') && v.step >= 0 && v.step < STEPS.length ? v : null
  } catch { return null }
}

export function setGuide(v: GuideState | null) {
  if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY)
  window.dispatchEvent(new CustomEvent(EVT))
}

export function onGuide(fn: () => void) {
  window.addEventListener(EVT, fn)
  return () => window.removeEventListener(EVT, fn)
}

/** Lance la visite guidée sans jeu : Bola présente les cinq pages, jusqu'au contact. */
export function startVisit(navigate: (to: string) => void) {
  setGuide({ mode: 'visit', step: 0 })
  navigate(STEPS[0].to)
}
