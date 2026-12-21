// Icônes plates des cinq mini-jeux, dessinées pour le menu : chacune
// montre le jeu lui-même, dans ses propres couleurs.

import { BUNNY_FACE, BUNNY_PAL } from './bunny'

const SVG = { width: 34, height: 34, viewBox: '0 0 32 32', 'aria-hidden': true } as const

export default function GameIcon({ id }: { id: string }) {
  switch (id) {
    case 'fusion': // la case 128
      return (
        <svg {...SVG}>
          <rect x="3" y="4" width="26" height="25" rx="6" fill="#0c7d74" />
          <rect x="3" y="3" width="26" height="24" rx="6" fill="#12a59a" />
          <text x="16" y="19.6" textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize="11" fill="#fff" letterSpacing="-0.5">128</text>
        </svg>
      )
    case 'fioles': // une fiole, trois couches
      return (
        <svg {...SVG}>
          <rect x="9.5" y="2.5" width="13" height="3.5" rx="1.75" fill="#5d6470" />
          <path d="M11 6h10v19a5 5 0 0 1-10 0z" fill="#e8f1f8" />
          <path d="M11 20h10v5a5 5 0 0 1-10 0z" fill="#ff6a5a" />
          <rect x="11" y="15" width="10" height="5" fill="#f2c94c" />
          <rect x="11" y="10.5" width="10" height="4.5" fill="#9b6bf2" />
          <rect x="12.6" y="8" width="2" height="13" rx="1" fill="#fff" opacity=".55" />
        </svg>
      )
    case 'nuance': // quatre carrés, un d'une autre teinte
      return (
        <svg {...SVG}>
          <rect x="3" y="3" width="12" height="12" rx="3" fill="#2fae4f" />
          <rect x="17" y="3" width="12" height="12" rx="3" fill="#2fae4f" />
          <rect x="3" y="17" width="12" height="12" rx="3" fill="#2fae4f" />
          <rect x="17" y="17" width="12" height="12" rx="3" fill="#5cc777" />
        </svg>
      )
    case 'traversee': // le lapin, de face
      return (
        <svg width={34} height={34} viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden>
          {BUNNY_FACE.flatMap((row, y) => [...row].map((c, x) => c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y + 0.5} width={1.04} height={1.04} fill={BUNNY_PAL[c]} />))}
        </svg>
      )
    case 'mot': // une ligne de lettres : verte, jaune, grise
      return (
        <svg {...SVG}>
          <rect x="1.5" y="9" width="9" height="13" rx="2" fill="#3fa66a" />
          <rect x="11.5" y="9" width="9" height="13" rx="2" fill="#f2c230" />
          <rect x="21.5" y="9" width="9" height="13" rx="2" fill="#8a8e99" />
          <g fontFamily="system-ui, sans-serif" fontWeight="800" fontSize="8.5" textAnchor="middle">
            <text x="6" y="18.6" fill="#fff">M</text>
            <text x="16" y="18.6" fill="#2b2c30">O</text>
            <text x="26" y="18.6" fill="#fff">T</text>
          </g>
        </svg>
      )
    default:
      return null
  }
}
