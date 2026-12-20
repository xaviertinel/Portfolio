/** Petits drapeaux dessinés en SVG (France, Espagne, Royaume-Uni). */
export type FlagId = 'fr' | 'es' | 'gb'

export function Flag({ id, size = 22, className = '' }: { id: FlagId; size?: number; className?: string }) {
  const w = size * 1.5
  const common = { width: w, height: size, viewBox: '0 0 30 20', className: `flag ${className}`, role: 'img' as const }
  if (id === 'fr') {
    return (
      <svg {...common} aria-label="Drapeau français">
        <rect width="10" height="20" fill="#002654" /><rect x="10" width="10" height="20" fill="#fff" /><rect x="20" width="10" height="20" fill="#ce1126" />
      </svg>
    )
  }
  if (id === 'es') {
    return (
      <svg {...common} aria-label="Drapeau espagnol">
        <rect width="30" height="20" fill="#aa151b" /><rect y="5" width="30" height="10" fill="#f1bf00" />
      </svg>
    )
  }
  return (
    <svg {...common} aria-label="Drapeau du Royaume-Uni">
      <clipPath id="gbc"><rect width="30" height="20" /></clipPath>
      <g clipPath="url(#gbc)">
        <rect width="30" height="20" fill="#012169" />
        <path d="M0 0l30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
        <path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" strokeWidth="1.6" />
        <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6" />
        <path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="3.4" />
      </g>
    </svg>
  )
}
