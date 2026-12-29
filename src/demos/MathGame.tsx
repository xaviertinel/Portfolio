import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { lockScroll } from '../lib/motion'
import { useBackToClose } from '../lib/calque'
import euler from '../assets/mathrush/euler.webp'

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

  useBackToClose(open, close)

  const launch = () => {
    setOpen(true)
    // Sur téléphone, le calque couvre déjà tout l'écran : pas de plein écran,
    // donc pas d'avertissement du navigateur (« faites glisser pour quitter »).
    if (matchMedia('(pointer: coarse)').matches) return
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
    // Sur Android, la barre de navigation prend la couleur de la page : on la fond dans le jeu.
    const root = document.documentElement, body = document.body, bg = [root.style.background, body.style.background]
    root.style.background = body.style.background = 'hsl(248 40% 12%)'
    const onMsg = (e: MessageEvent) => { if (e.data?.type === 'mathware:close') close() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('message', onMsg)
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      root.style.background = bg[0]; body.style.background = bg[1]
      window.removeEventListener('message', onMsg)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="demo tat">
      <button type="button" className="tat__poster" onClick={launch} data-cursor="Jouer" aria-label="Jouer à Math Rush 2.71">
        <span className="tat__glyphs" aria-hidden="true">
          {GLYPHS.map((g, i) => (
            <i key={i} style={{ ['--i' as string]: i, left: `${6 + ((i * 37) % 86)}%`, top: `${6 + ((i * 53) % 84)}%` }}>{g}</i>
          ))}
        </span>
        <img className="tat__euler" src={euler} alt="" draggable={false} />
        <span className="tat__brand" aria-hidden="true">
          <span className="tat__a">Math</span>
          <span className="tat__b">Rush<small>2.71</small></span>
        </span>
        <span className="tat__hook">4 vies. Jusqu’où irez-vous ?</span>
        <span className="tat__play">Jouer</span>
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
