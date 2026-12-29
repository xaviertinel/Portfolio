import { useEffect } from 'react'
import { useArticleFrame } from './ArticleFrame'
import { coarse, reduced } from '../lib/motion'
import { useT } from '../lib/i18n'
import jour from '../assets/vivant/milan.webp'
import nuit from '../assets/vivant/grandduc.webp'

/**
 * L'article sur le vivant : une grande prévisualisation jour / nuit, puis l'article en plein écran en un clic.
 * L'article est un site statique autonome, dans public/vivant.
 */
/** onOpen : remplace l'ouverture plein écran (visite guidée). */
export function VivantPreview({ heading: H = 'h2', onOpen }: { heading?: 'h2' | 'h3'; onOpen?: () => void }) {
  const { lang } = useT()
  const { card, launch, overlay } = useArticleFrame({ path: 'vivant', event: 'viv:open', label: 'L’énergie propre a un prix', title: 'L’énergie propre a un prix, article interactif' })

  // La frontière jour / nuit suit la souris ; sur téléphone, elle glisse avec le défilement.
  useEffect(() => {
    const el = card.current
    if (!el) return
    const set = (v: number) => el.style.setProperty('--n', `${Math.max(12, Math.min(88, v))}%`)
    if (reduced()) return
    if (coarse()) {
      let id = 0
      const onScroll = () => {
        if (id) return
        id = requestAnimationFrame(() => {
          id = 0
          const r = el.getBoundingClientRect()
          set(88 - ((innerHeight - r.top) / (innerHeight + r.height)) * 76)
        })
      }
      // Un appui place la frontière sous le doigt ; le défilement la reprend ensuite.
      const tap = (e: PointerEvent) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100) }
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
      el.addEventListener('pointerdown', tap, { passive: true })
      return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', onScroll); el.removeEventListener('pointerdown', tap) }
    }
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100) }
    el.addEventListener('pointermove', move, { passive: true })
    return () => el.removeEventListener('pointermove', move)
  }, [])

  return (
    <>
      <button ref={card} type="button" className="viv" onClick={onOpen ?? launch} data-cursor="Lire" {...(onOpen && { 'data-enter': '' })}>
        <img className="viv__img viv__img--j" src={jour} alt="" draggable={false} />
        <img className="viv__img viv__img--n" src={nuit} alt="" draggable={false} />
        <span className="viv__line" aria-hidden="true" />
        <span className="viv__top"><span className="mono">À la une</span><span className="mono viv__kind">Article interactif · 12 études de cas</span></span>
        <span className="viv__txt">
          <H className="viv__t">L’énergie propre a un prix. Demandez-lui.</H>
          <span className="viv__s">Ce que la recherche a mesuré sur les animaux, le jour et la nuit, et ce qui les protège.</span>
          <span className="viv__go">{onOpen ? 'Découvrir un extrait' : 'Lire en plein écran'} <i aria-hidden="true">→</i></span>
          {lang !== 'fr' && <span className="viv__fr">{lang === 'es' ? 'Artículo en francés' : 'Article in French'}</span>}
        </span>
      </button>
      {!onOpen && overlay}
    </>
  )
}

/** Raccourci visible dès l'arrivée sur l'accueil : ouvre l'article en plein écran. */
export function VivantPill() {
  return (
    <button type="button" className="viv-pill" onClick={() => window.dispatchEvent(new Event('viv:open'))} data-cursor="Lire">
      <img src={nuit} alt="" />
      <span>À lire : l’énergie propre a un prix</span>
      <i aria-hidden="true">→</i>
    </button>
  )
}
