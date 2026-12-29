import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { coarse, lockScroll } from '../lib/motion'
import { useBackToClose } from '../lib/calque'
import apercu from '../assets/atlas/ormuz.jpg'

/** Demande le plein écran pendant le clic ; sur téléphone, le calque couvre déjà l'écran. */
export function goFullscreen(el: HTMLElement | null) {
  if (!el || coarse()) return
  const e = el as HTMLElement & { webkitRequestFullscreen?: () => void }
  if (e.requestFullscreen) e.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
  else e.webkitRequestFullscreen?.()
}

/** Ferme un calque plein écran par Échap ou par la sortie du plein écran, et bloque le défilement dessous. */
export function useOverlay(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const onFs = () => { if (!document.fullscreenElement && !coarse()) close() }
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [open])
}

/**
 * L'atlas mondial de l'énergie : un site statique autonome (public/atlas),
 * annoncé par une vue du détroit d'Ormuz et ouvert en plein écran en un clic.
 */
export function AtlasPreview() {
  const [open, setOpen] = useState(false)
  const card = useRef<HTMLButtonElement>(null)
  const ov = useRef<HTMLDivElement>(null)

  const close = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    setOpen(false)
    requestAnimationFrame(() => card.current?.focus({ preventScroll: true }))
  }
  useOverlay(open, close)
  useBackToClose(open, close)

  return (
    <>
      <button ref={card} type="button" className="atl" onClick={() => { setOpen(true); requestAnimationFrame(() => goFullscreen(ov.current)) }} data-cursor="Ouvrir">
        <img className="atl__img" src={apercu} alt="" draggable={false} />
        <span className="atl__pin" aria-hidden="true"><i />Détroit d’Ormuz · 20,7 millions de barils par jour</span>
        <span className="atl__txt">
          <h2 className="atl__t">L’atlas mondial de l’énergie</h2>
          <span className="atl__s">Le mix électrique, les centrales une par une, les échanges et les passages par où transite le pétrole du monde.</span>
          <span className="atl__go">Ouvrir l’atlas <i aria-hidden="true">→</i></span>
        </span>
      </button>

      {open && createPortal(
        <div className="atl-ov" ref={ov} role="dialog" aria-modal="true" aria-label="Atlas mondial de l’énergie">
          <div className="atl-ov__bar">
            <span className="mono">Atlas mondial de l’énergie</span>
            <button type="button" className="atl-ov__x" onClick={close}>Fermer <span aria-hidden="true">×</span></button>
          </div>
          <iframe src={`${import.meta.env.BASE_URL}atlas/index.html#FRA`} title="Atlas mondial de l’énergie" allow="fullscreen" />
        </div>,
        document.body,
      )}
    </>
  )
}
