import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import Kwh from '../articles/Kwh'
import { reduced } from '../lib/motion'
import { goFullscreen, useOverlay } from './AtlasPreview'

/**
 * « Je suis un kilowattheure » : la pièce est dans le noir, l'interrupteur attend.
 * Un clic le bascule, la lumière s'allume, puis le récit s'ouvre en plein écran.
 */
export function KwhPreview() {
  const [lit, setLit] = useState(false)
  const [open, setOpen] = useState(false)
  const card = useRef<HTMLButtonElement>(null)
  const ov = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  const close = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    setOpen(false)
    setLit(false)
    requestAnimationFrame(() => card.current?.focus({ preventScroll: true }))
  }
  useOverlay(open, close)
  // Un lien du récit mène ailleurs sur le site : le calque se referme.
  useEffect(() => { if (open) close() }, [pathname])

  const launch = () => {
    if (lit) return
    setLit(true)
    window.setTimeout(() => {
      setOpen(true)
      requestAnimationFrame(() => goFullscreen(ov.current))
    }, reduced() ? 0 : 650)
  }

  return (
    <>
      <button ref={card} type="button" className={`kwp${lit ? ' is-lit' : ''}`} onClick={launch} data-cursor="Allumer">
        <span className="kwp__room" aria-hidden="true">
          <span className="mono kwp__time">Il fait nuit. Il est 21 h 02.</span>
          <span className="kwp__plate"><span className="kwp__rocker" /></span>
        </span>
        <span className="kwp__txt">
          <span className="kwp__l">
            <h2 className="kwp__t">Je suis un kilowattheure.</h2>
            <span className="kwp__s">Vous m’avez payé vingt-cinq centimes sans me voir passer. Dépliez mon histoire : 31 pays et 64 métiers pour allumer votre lampe.</span>
          </span>
          <span className="kwp__go">Allumer la lumière <i aria-hidden="true">→</i></span>
        </span>
      </button>

      {open && createPortal(
        <div className="kwo" ref={ov} role="dialog" aria-modal="true" aria-label="Je suis un kilowattheure">
          <button type="button" className="atl-ov__x kwo__x" onClick={close}>Fermer <span aria-hidden="true">×</span></button>
          <div className="kwo__in shell"><div className="article"><Kwh lit /></div></div>
        </div>,
        document.body,
      )}
    </>
  )
}
