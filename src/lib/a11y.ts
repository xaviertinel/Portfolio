import { useEffect, useRef, type KeyboardEvent, type RefObject } from 'react'

/**
 * Règles d'accessibilité reprises des modèles WAI-ARIA tels qu'Ariakit les applique.
 * Pas de dépendance : seulement le comportement attendu par le clavier et les lecteurs d'écran.
 */

const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const tabbables = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter((el) => !el.closest('[inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden')

/**
 * Fenêtre modale :
 * - focus initial : élément [data-autofocus], sinon premier élément tabulable, sinon la fenêtre ;
 * - Tab et Maj+Tab restent dans la fenêtre ;
 * - Échap ferme ;
 * - le reste de la page devient inerte (ni clic, ni focus, ni lecteur d'écran) ;
 * - à la fermeture, le focus revient sur l'élément qui l'avait avant l'ouverture.
 */
export function useModal(open: boolean, ref: RefObject<HTMLElement>, onClose: () => void, opts: { escape?: boolean; keep?: string } = {}) {
  const close = useRef(onClose)
  close.current = onClose
  const escape = opts.escape ?? true
  const keepSel = opts.keep

  useEffect(() => {
    const root = ref.current
    if (!open || !root) return
    const before = document.activeElement as HTMLElement | null

    // Rend inertes les voisins de chaque ancêtre : tout sauf la fenêtre.
    // Exception : les éléments `keep` (ex. le bouton qui ferme le menu) restent actifs.
    const keep = keepSel ? [...document.querySelectorAll<HTMLElement>(keepSel)] : []
    const inerted: HTMLElement[] = []
    const shut = (el: HTMLElement) => {
      if (el.inert || el.tagName === 'SCRIPT' || keep.includes(el)) return
      if (keep.some((k) => el.contains(k))) { for (const c of Array.from(el.children)) if (c instanceof HTMLElement) shut(c); return }
      el.inert = true
      inerted.push(el)
    }
    for (let n: HTMLElement | null = root; n && n !== document.body; n = n.parentElement) {
      const parent: HTMLElement | null = n.parentElement
      if (!parent) break
      for (const sib of Array.from(parent.children)) if (sib !== n && sib instanceof HTMLElement) shut(sib)
    }

    const focusFirst = () => {
      const auto = root.querySelector<HTMLElement>('[data-autofocus]')
      const first = auto ?? tabbables(root)[0]
      if (first) first.focus({ preventScroll: true })
      else { if (!root.hasAttribute('tabindex')) root.tabIndex = -1; root.focus({ preventScroll: true }) }
    }
    // Laisse l'animation d'ouverture rendre les éléments visibles avant de chercher le premier.
    const t = window.setTimeout(focusFirst, 40)

    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && escape) { e.stopPropagation(); close.current(); return }
      if (e.key !== 'Tab') return
      const list = [...keep, ...tabbables(root)].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      const inside = (el: Element | null) => !!el && (root.contains(el) || keep.some((k) => k.contains(el)))
      if (!list.length) { e.preventDefault(); return }
      const first = list[0], last = list[list.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || !inside(active))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (active === last || !inside(active))) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey, true)

    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey, true)
      inerted.forEach((el) => { el.inert = false })
      if (before && document.contains(before)) before.focus({ preventScroll: true })
    }
  }, [open, ref, escape, keepSel])
}

/**
 * Onglets : un seul arrêt Tab sur l'onglet actif, flèches gauche/droite (ou haut/bas),
 * Début et Fin pour circuler ; l'onglet atteint est activé tout de suite.
 */
export function onTabsKeyDown(e: KeyboardEvent<HTMLElement>) {
  const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(e.key)) return
  const tabs = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])')]
  const i = tabs.indexOf(document.activeElement as HTMLElement)
  if (i < 0) return
  e.preventDefault()
  const n = tabs.length
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1
    : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i + 1) % n : (i - 1 + n) % n
  tabs[next].focus()
  tabs[next].click()
}

/** Propriétés d'un onglet : rôle, état, lien vers son panneau, tabulation itinérante. */
export const tabProps = (id: string, selected: boolean, panel?: string) => ({
  role: 'tab' as const,
  id: `tab-${id}`,
  'aria-selected': selected,
  'aria-controls': panel,
  tabIndex: selected ? 0 : -1,
})
