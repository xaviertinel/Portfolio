import { useEffect, useRef } from 'react'

// Un calque plein écran (quiz, article, jeu, visite) compte comme une étape de l'historique :
// le retour du téléphone le ferme, au lieu de quitter la page qui est dessous.

type State = { idx?: number; calque?: boolean } | null
const onLayer = () => !!(window.history.state as State)?.calque
let leaving = 0
let layers = 0

/** Retire l'étape du calque. Une page intégrée a pu ajouter les siennes (ancres) : on recule jusqu'à la nôtre. */
function dropStep(tries = 8) {
  if (!onLayer() || tries === 0) return
  window.history.back()
  leaving = window.setTimeout(() => dropStep(tries - 1), 250)
}

/** Une étape de calque sans calque (page rechargée, ou quittée par un lien) ne compte pas : on la saute. */
export function watchLayers() {
  const skip = () => { if (onLayer() && layers === 0) window.history.back() }
  skip()
  window.addEventListener('popstate', skip)
  return () => window.removeEventListener('popstate', skip)
}

export function useBackToClose(open: boolean, close: () => void) {
  const shut = useRef(close)
  shut.current = close
  useEffect(() => {
    if (!open) return
    window.clearTimeout(leaving)
    layers++
    const s = window.history.state as State
    // Même clé et même adresse : pour le routeur, on n'a pas changé de page.
    if (!s?.calque) window.history.pushState({ ...s, idx: (s?.idx ?? 0) + 1, calque: true }, '')
    const onPop = () => { if (!onLayer()) shut.current() }
    window.addEventListener('popstate', onPop)
    return () => {
      layers--
      window.removeEventListener('popstate', onPop)
      // Fermé par un bouton : on retire l'étape, sauf si on vient d'aller sur une autre page.
      leaving = window.setTimeout(() => dropStep(), 0)
    }
  }, [open])
}
