import { useState } from 'react'

/** Le vrai MathWare, intégré tel quel (build statique dans public/mathware). */
export default function MathGame() {
  const [on, setOn] = useState(false)
  const src = `${import.meta.env.BASE_URL}mathware/index.html`
  return (
    <div className="demo mathware">
      {on ? (
        <iframe className="mathware__frame" src={src} title="MathWare, mini-jeux de mathématiques" allow="autoplay" />
      ) : (
        <button type="button" className="mathware__start" onClick={() => setOn(true)} data-cursor="Jouer">
          <span className="mathware__glyphs mono" aria-hidden="true">π √2 e i φ ∞</span>
          <span className="mathware__play">Lancer MathWare</span>
          <span className="mono">8 micro-jeux · 4 vies · le son peut être activé</span>
        </button>
      )}
      <p className="demo__legend">
        <a href={src} target="_blank" rel="noreferrer">Ouvrir en plein écran ↗</a>
      </p>
    </div>
  )
}
