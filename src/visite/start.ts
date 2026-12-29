// Lance la visite guidée. À part, pour que l'accueil ne charge pas la visite elle-même.

export type VisiteOpts = { jeu: boolean }
const EVT = 'xt:visite'

export function startVisite(o: VisiteOpts) { window.dispatchEvent(new CustomEvent<VisiteOpts>(EVT, { detail: o })) }

export function onVisite(fn: (o: VisiteOpts) => void) {
  const on = (e: Event) => fn((e as CustomEvent<VisiteOpts>).detail)
  window.addEventListener(EVT, on)
  return () => window.removeEventListener(EVT, on)
}
