import { useLayoutEffect, useRef, useState } from 'react'
import type { Audience } from '../data/site'
import { useAudience } from '../lib/audience'

const OPTIONS: { id: Audience; label: string }[] = [
  { id: 'recruteur', label: 'Je recrute' },
  { id: 'client', label: 'J’ai un projet' },
  { id: 'curieux', label: 'Je suis curieux' },
]

/** Sélecteur de parcours : le contenu du site s'adapte au visiteur. */
export function AudienceSwitch({ className = '' }: { className?: string }) {
  const { audience, setAudience } = useAudience()
  const wrap = useRef<HTMLDivElement>(null)
  const [pill, setPill] = useState({ x: 0, w: 0 })
  useLayoutEffect(() => {
    const place = () => {
      const b = wrap.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      if (b) setPill({ x: b.offsetLeft, w: b.offsetWidth })
    }
    place()
    document.fonts?.ready.then(place)
    // Les libellés changent de largeur à la traduction : on suit chaque bouton.
    const ro = new ResizeObserver(place)
    wrap.current?.querySelectorAll('button').forEach((b) => ro.observe(b))
    return () => ro.disconnect()
  }, [audience])
  return (
    <div ref={wrap} className={`aswitch ${className}`} role="group" aria-label="Vous êtes">
      <span className="aswitch__pill" style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} aria-hidden="true" />
      {OPTIONS.map((o) => (
        <button key={o.id} type="button" className="aswitch__btn" aria-pressed={o.id === audience} onClick={() => setAudience(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
