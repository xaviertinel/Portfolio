import { useState } from 'react'
import { Icon } from '../components/Icon'
import SpecularButton from '../vendor/reactbits/SpecularButton'
import { startVisite } from './Visite'

const KEY = 'xt:visite:jeu'
const read = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }

/** Accueil : un seul bouton, la visite guidée, et le mode jeu. */
export function VisitLauncher() {
  const [jeu, setJeu] = useState(read)
  const flip = () => setJeu((v) => {
    try { localStorage.setItem(KEY, v ? '0' : '1') } catch { /* ignoré */ }
    return !v
  })
  return (
    <div className="vl">
      <SpecularButton
        className="vl__go"
        size="lg"
        radius={14}
        tint="#2b2c30"
        tintOpacity={1}
        textColor="#f4f2ec"
        lineColor="#ffffff"
        baseColor="#6b6c72"
        idleIntensity={0.5}
        autoAnimate
        onClick={() => startVisite({ jeu })}
      >
        <Icon name="play" size={18} weight="fill" /> Visite guidée <small className="mono">5 étapes · 10 min</small>
      </SpecularButton>
      <button type="button" role="switch" aria-checked={jeu} className="vl__tog" onClick={flip}>
        <Icon name="game" size={18} weight="duotone" />
        <span className="vl__lbl"><b>Mode jeu</b><small>Un mini-jeu avant chaque étape</small></span>
        <span className="vl__sw" aria-hidden="true"><i /></span>
      </button>
    </div>
  )
}
