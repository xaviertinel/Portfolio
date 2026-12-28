import { useEffect, useState } from 'react'
import { useArticleFrame } from './ArticleFrame'
import { reduced } from '../lib/motion'

/**
 * « Je suis un kWh » : la pièce est dans le noir, l'interrupteur attend.
 * Un clic le bascule, la lumière s'allume, puis le récit s'ouvre en plein écran.
 * Le récit est une page autonome, dans public/kwh.
 */
export function KwhPreview() {
  const [lit, setLit] = useState(false)
  const { card, launch, overlay } = useArticleFrame({ path: 'kwh', event: 'kwh:open', label: 'Je suis un kWh', title: 'Je suis un kWh, récit interactif' })
  const isOpen = Boolean(overlay)

  // Le récit refermé, la pièce repasse dans le noir.
  useEffect(() => { if (!isOpen) setLit(false) }, [isOpen])

  const allumer = () => {
    if (lit) return
    setLit(true)
    window.setTimeout(launch, reduced() ? 0 : 340)
  }

  return (
    <>
      <button ref={card} type="button" className={`kwp${lit ? ' is-lit' : ''}`} onClick={allumer} data-cursor="Allumer">
        <span className="kwp__room" aria-hidden="true">
          <span className="kwp__sw"><span className="kwp__plate"><span className="kwp__frame"><span className="kwp__rocker" /></span></span></span>
        </span>
        <span className="kwp__txt">
          <span className="kwp__l">
            <h2 className="kwp__t">Je suis un kWh.</h2>
            <span className="kwp__s">Vous m’avez acheté vingt centimes et vous ne m’avez pas vu passer.</span>
          </span>
          <span className="kwp__go">Allumer la lumière <i aria-hidden="true">→</i></span>
        </span>
      </button>
      {overlay}
    </>
  )
}
