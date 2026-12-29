import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { coarse, lockScroll } from '../lib/motion'
import { useBackToClose } from '../lib/calque'

/**
 * Ouvre un article autonome (site statique dans public/) en plein écran.
 * `event` : évènement de fenêtre qui l'ouvre à distance, depuis le raccourci du hero.
 */
export function useArticleFrame({ path, label, title, event }: { path: string; label: string; title: string; event: string }) {
  const [open, setOpen] = useState(false)
  const card = useRef<HTMLButtonElement>(null)
  const ov = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)

  const close = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    setOpen(false)
    requestAnimationFrame(() => card.current?.focus({ preventScroll: true }))
  }

  useBackToClose(open, close)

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
    window.addEventListener(event, f)
    return () => window.removeEventListener(event, f)
  }, [event])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onMsg = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && /^(vivant|article):close$/.test(e.data?.type)) close() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('message', onMsg)
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('message', onMsg)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const overlay: ReactNode = open && createPortal(
    <div className="viv-ov" ref={ov} role="dialog" aria-modal="true" aria-label={label}>
      <iframe
        ref={frame}
        src={`${import.meta.env.BASE_URL}${path}/index.html?portfolio`}
        title={title}
        allow="autoplay; fullscreen; clipboard-write; web-share"
        onLoad={() => frame.current?.focus()}
      />
    </div>,
    document.body,
  )
  return { card, launch, overlay }
}
