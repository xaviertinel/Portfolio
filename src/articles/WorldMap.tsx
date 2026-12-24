import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { coarse, lockScroll } from '../lib/motion'
import apercu from '../assets/atlas/france.jpg'

/**
 * L'atlas mondial de l'énergie : un site statique autonome (public/atlas),
 * annoncé par un grand aperçu et ouvert en plein écran en un clic.
 */
export default function WorldMap() {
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
    // Sur téléphone, le calque couvre déjà l'écran : pas d'avertissement de plein écran.
    if (coarse()) return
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
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    // Quitter le plein écran par la touche du navigateur ferme aussi l'atlas.
    const onFs = () => { if (!document.fullscreenElement && !coarse()) setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [open])

  return (
    <>
      <button ref={card} type="button" className="atl" onClick={launch} data-cursor="Ouvrir">
        <img className="atl__img" src={apercu} alt="" draggable={false} />
        <span className="atl__txt">
          <span className="mono atl__kind">Atlas interactif · 3 983 sites en France</span>
          <h2 className="atl__t">L’atlas mondial de l’énergie</h2>
          <span className="atl__s">Le mix électrique, les centrales et les échanges de chaque pays.</span>
          <span className="atl__go">Ouvrir l’atlas en plein écran <i aria-hidden="true">→</i></span>
        </span>
      </button>

      <p>Choisissez un pays sur la carte : vous voyez son mix électrique, ses centrales une par une, ce qu’il consomme et ce qu’il échange avec ses voisins. L’atlas propose aussi un simulateur de crise, des récits, un classement des pays et les grands passages par où transite l’énergie.</p>
      <h2 className="xt-h2">Pourquoi un atlas</h2>
      <p><strong>Un kilowattheure n’a pas le même poids partout.</strong> La France tire plus des deux tiers de son électricité du nucléaire, l’Espagne la répartit entre soleil, gaz, vent et nucléaire. Mettre les pays côte à côte, centrale par centrale, montre d’où viennent ces écarts.</p>
      <p><strong>L’énergie voyage.</strong> Une partie de l’électricité consommée chez soi est produite chez le voisin. Les onglets « Échanges » et « Passages » montrent ces dépendances, que les bilans nationaux cachent.</p>
      <p className="xt-small">Données publiques et citées dans l’atlas (Ember, AIE, Global Energy Monitor, OpenStreetMap, entre autres) : ouvrez « Sources » en haut à droite.</p>

      {open && createPortal(
        <div className="atl-ov" ref={ov} role="dialog" aria-modal="true" aria-label="Atlas mondial de l’énergie">
          <div className="atl-ov__bar">
            <span className="mono">Atlas mondial de l’énergie</span>
            <button type="button" className="atl-ov__x" onClick={close}>Fermer <span aria-hidden="true">×</span></button>
          </div>
          <iframe
            ref={frame}
            src={`${import.meta.env.BASE_URL}atlas/index.html#FRA`}
            title="Atlas mondial de l’énergie"
            allow="fullscreen"
            onLoad={() => frame.current?.focus()}
          />
        </div>,
        document.body,
      )}
    </>
  )
}
