import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { lockScroll } from '../lib/motion'

const GLYPHS = ['⋰', '↗', '∠', 'x̄', '◔', 'ℙ', '…', '◐', '√', 'ε', '◆', 'φ', '÷', '#', '∫']

/** Math Rush : une affiche, puis le jeu en plein écran (build statique dans public/mathware). */
export default function MathGame() {
  const [open, setOpen] = useState(false)
  const ov = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const src = `${import.meta.env.BASE_URL}mathware/index.html`

  const close = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    setOpen(false)
  }

  const launch = () => {
    setOpen(true)
    // Le plein écran doit être demandé pendant le clic.
    requestAnimationFrame(() => {
      const el = ov.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null
      if (!el) return
      if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
      else el.webkitRequestFullscreen?.()
    })
  }

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onMsg = (e: MessageEvent) => { if (e.data?.type === 'mathware:close') close() }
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
    <div className="demo tat">
      <button type="button" className="tat__poster" onClick={launch} data-cursor="Jouer">
        <span className="tat__glyphs" aria-hidden="true">
          {GLYPHS.map((g, i) => (
            <i key={i} style={{ ['--i' as string]: i, left: `${6 + ((i * 37) % 86)}%`, top: `${6 + ((i * 53) % 84)}%` }}>{g}</i>
          ))}
        </span>
        <span className="tat__logo"><span>Math</span><span>Rush</span></span>
        <span className="tat__tag">15 mini-jeux de maths de quelques secondes, de plus en plus vite, et un boss tous les douze.</span>
        <span className="tat__play">Jouer en plein écran <i aria-hidden="true">→</i></span>
        <span className="tat__meta">4 vies · un doigt, la souris ou la barre espace · avec le son</span>
      </button>
      {open && createPortal(
        <div className="tat-ov" ref={ov} role="dialog" aria-modal="true" aria-label="Math Rush">
          <iframe
            ref={frame}
            className="tat-ov__frame"
            src={src}
            title="Math Rush, mini-jeux de mathématiques"
            allow="autoplay; fullscreen"
            onLoad={() => frame.current?.focus()}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}
