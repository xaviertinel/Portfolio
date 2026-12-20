import { useId } from 'react'

// ────────────────────────────────────────────────────────────────
//  Logo : l'ampoule (globe jaune, col blanc lumineux, culot bleu),
//  redessinée en SVG d'après le fichier fourni pour rester nette à
//  toutes les tailles. Coordonnées relevées sur l'original 2000 px.
// ────────────────────────────────────────────────────────────────

export function Bulb({ size = 34, className = '' }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`bulb ${className}`.trim()} width={size} height={size} viewBox="22 17 56 66" aria-hidden="true">
      <defs>
        <radialGradient id={`g${id}`} gradientUnits="userSpaceOnUse" cx="50" cy="64" r="34" fx="50" fy="66">
          <stop offset="0" stopColor="#fffdf4" />
          <stop offset="0.18" stopColor="#fff1bd" />
          <stop offset="0.45" stopColor="#fdd85e" />
          <stop offset="0.75" stopColor="#fbc523" />
          <stop offset="1" stopColor="#f9b704" />
        </radialGradient>
        <linearGradient id={`n${id}`} x1="0" y1="52" x2="0" y2="67" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.7" stopColor="#fffdf6" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="67" x2="0" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#25b6ff" />
          <stop offset="0.45" stopColor="#0a68ff" />
          <stop offset="1" stopColor="#0a4fd6" />
        </linearGradient>
      </defs>
      <circle className="bulb__glass" cx="50" cy="44.7" r="24.6" fill={`url(#g${id})`} />
      <rect x="39.9" y="52" width="20.2" height="15.2" fill={`url(#n${id})`} />
      <path d="M39.9 66.8Q50 71.4 60.1 66.8A10.1 13.2 0 0 1 39.9 66.8Z" fill={`url(#b${id})`} />
    </svg>
  )
}
