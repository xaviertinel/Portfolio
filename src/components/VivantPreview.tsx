import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { coarse, lockScroll, reduced } from '../lib/motion'
import { useT } from '../lib/i18n'
import jour from '../assets/vivant/vautourface.webp'
import nuit from '../assets/vivant/grandduc.webp'

/**
 * L'article sur le vivant : une grande prévisualisation jour / nuit, puis l'article en plein écran en un clic.
 * L'article est un site statique autonome, dans public/vivant.
 */
export function VivantPreview({ heading: H = 'h2' }: { heading?: 'h2' | 'h3' }) {
  const { lang } = useT()
  const [open, setOpen] = useState(false)
  const card = useRef<HTMLButtonElement>(null)
  const ov = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)

  const close = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    setOpen(false)
    requestAnimationFrame(() => card.current?.focus({ preventScroll: true }))
  }

  const launch = () => {
    setOpen(true)
    // Sur téléphone, le calque couvre déjà tout l'écran.
    if (coarse()) return
    // Le plein écran doit être demandé pendant le clic.
    requestAnimationFrame(() => {
      const el = ov.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null
      if (!el) return
      if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
      else el.webkitRequestFullscreen?.()
    })
  }

  // Le raccourci du hero ouvre la même fenêtre.
  useEffect(() => {
    const f = () => launch()
    window.addEventListener('viv:open', f)
    return () => window.removeEventListener('viv:open', f)
  }, [])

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
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', onScroll) }
    }
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100) }
    el.addEventListener('pointermove', move, { passive: true })
    return () => el.removeEventListener('pointermove', move)
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onMsg = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.type === 'vivant:close') close() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('message', onMsg)
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('message', onMsg)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <button ref={card} type="button" className="viv" onClick={launch} data-cursor="Lire">
        <img className="viv__img viv__img--j" src={jour} alt="" draggable={false} />
        <img className="viv__img viv__img--n" src={nuit} alt="" draggable={false} />
        <span className="viv__line" aria-hidden="true" />
        <span className="viv__top"><span className="mono">À la une</span><span className="mono viv__kind">Article interactif · 12 études de cas</span></span>
        <span className="viv__txt">
          <H className="viv__t">L’énergie propre a un prix. Demandez-lui.</H>
          <span className="viv__s">Ce que la recherche a mesuré sur les animaux, le jour et la nuit, et ce qui les protège.</span>
          <span className="viv__go">Lire en plein écran <i aria-hidden="true">→</i></span>
          {lang !== 'fr' && <span className="viv__fr">{lang === 'es' ? 'Artículo en francés' : 'Article in French'}</span>}
        </span>
      </button>
      {open && createPortal(
        <div className="viv-ov" ref={ov} role="dialog" aria-modal="true" aria-label="L’énergie propre a un prix">
          <iframe
            ref={frame}
            src={`${import.meta.env.BASE_URL}vivant/index.html?portfolio`}
            title="L’énergie propre a un prix, article interactif"
            allow="autoplay; fullscreen"
            onLoad={() => frame.current?.focus()}
          />
        </div>,
        document.body,
      )}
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
