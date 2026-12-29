import { STEPS } from './config'

// État du guide du tour en jeux, gardé le temps de l'onglet.

export type GuideState = { mode: 'game'; step: number }
const KEY = 'xt:guide'
const EVT = 'xt:guide'

export function readGuide(): GuideState | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as GuideState | null
    return v && v.mode === 'game' && v.step >= 0 && v.step < STEPS.length ? v : null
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
