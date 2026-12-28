import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { reduced } from '../lib/motion'

/**
 * Effet « décodage » façon terminal : les petits textes techniques se brouillent en
 * caractères #/?1… puis se recomposent de gauche à droite, au survol et à l'entrée à l'écran.
 * Une seule couche globale, par délégation d'événements : aucun composant à modifier.
 */
// Aucun signe qui autorise un retour à la ligne (/, |, -, ], }…) : le texte brouillé se coupe comme l'original.
const GLYPHS = '#?1<>_=+*%$&@0^~'
// Seulement des textes en chasse fixe : chaque caractère a la même largeur, donc le
// brouillage ne change jamais la taille d'un bouton ni ne pousse ses voisins.
const HOVER = '[data-glitch], .mono, .label, .tool-badge, .menu__hint'
const busy = new WeakSet<Element>()

function textNodeOf(el: Element): Text | null {
  // Uniquement les éléments dont le contenu est un seul nœud texte court : la mise en page ne bouge pas.
  const nodes = Array.from(el.childNodes).filter((n) => n.nodeType !== Node.COMMENT_NODE)
  if (nodes.length !== 1 || nodes[0].nodeType !== Node.TEXT_NODE) return null
  const t = nodes[0] as Text
  const len = (t.nodeValue ?? '').trim().length
  return len > 0 && len <= 64 ? t : null
}

export function decode(el: Element, speed = 1) {
  if (reduced() || busy.has(el) || el.closest('.pitch, [data-still]')) return
  const node = textNodeOf(el)
  if (!node) return
  if (!/mono|courier|menlo|consolas/i.test(getComputedStyle(el).fontFamily)) return
  const original = node.nodeValue ?? ''
  const box = el as HTMLElement
  // Texte sur plusieurs lignes : on n'y touche pas, le brouillage pourrait changer la coupure.
  const r = box.getBoundingClientRect()
  const lh = parseFloat(getComputedStyle(box).lineHeight) || parseFloat(getComputedStyle(box).fontSize) * 1.4
  if (!r.width || r.height > lh * 1.5) return
  busy.add(el)
  // Pendant l'effet, le texte reste sur une ligne : en chasse fixe, il garde donc sa largeur exacte.
  const prev = box.style.whiteSpace
  box.style.whiteSpace = 'nowrap'
  const restore = () => { box.style.whiteSpace = prev; busy.delete(el) }
  const start = performance.now()
  const total = Math.min(520, 160 + original.length * 14) / speed
  let last = original
  const frame = (now: number) => {
    // React a réécrit le texte entre-temps : on s'arrête sans rien écraser.
    if (node.nodeValue !== last) { restore(); return }
    const p = Math.min(1, (now - start) / total)
    const solved = Math.floor(p * original.length)
    let out = ''
    for (let i = 0; i < original.length; i++) {
      const c = original[i]
      out += i < solved || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]
    }
    node.nodeValue = last = p >= 1 ? original : out
    if (p < 1) requestAnimationFrame(frame)
    else restore()
  }
  requestAnimationFrame(frame)
}

export function GlitchLayer() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (reduced()) return
    const over = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(HOVER)
      if (!el) return
      // Un bouton contient souvent un <span> : on décode le premier descendant purement textuel.
      const target = textNodeOf(el) ? el : el.querySelector(':scope > span, :scope > *')
      if (target) decode(target, 1.4)
    }
    document.addEventListener('pointerover', over, { passive: true })
    return () => document.removeEventListener('pointerover', over)
  }, [])

  // Entrée à l'écran : les étiquettes de section se décodent une fois.
  useEffect(() => {
    if (reduced()) return
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { decode(en.target, 0.8); io.unobserve(en.target) }
    }, { rootMargin: '0px 0px -12% 0px' })
    const id = window.setTimeout(() => {
      document.querySelectorAll('main .label, main .section-head .mono, main [data-glitch]').forEach((el) => io.observe(el))
    }, 250)
    return () => { window.clearTimeout(id); io.disconnect() }
  }, [pathname])

  return null
}
