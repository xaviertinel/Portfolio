import { useNight } from '../lib/night'

// ────────────────────────────────────────────────────────────────
//  Fond animé de l'accueil, généré avec backgrounds.supply et
//  affiché dans une iframe : aucun script tiers dans la page.
//  Réglages d'origine conservés ; seul le fond est accordé à la
//  couleur papier du site (jour et nuit) pour se fondre dedans.
// ────────────────────────────────────────────────────────────────

const LOOK = {
  v: 3,
  p: {
    shape: 'ascent', mode: 'aura', flip: false, colors: ['#0066ff', '#14b5b5', '#ffc107'], bg: '#eef1f6', saturation: 1, thickness: 0.2,
    glow: 0.5, veil: 0.8, prism: 0, position: 0, scale: 0.45, stipple: 0.8, speck: 0.5, spread: 0.5, sparkle: 0.5, grain: 0, speed: 1,
    wobble: 0.5, secondary: 0.5, travel: 0.4, mask: 'none', maskSize: 0.5, maskSoft: 0.5, lens: 'none', lensAmount: 0.5, vignette: 0.08,
    frameShape: 'rect', margin: 0, seed: 26, width: 0.4, sheet: 0.5, split: 0.5, balCR: 0, balBY: 0, phaseOff: 0, offX: 0, offY: 0,
    rotate: 0, stretch: 1, maskX: 0, maskY: 0, maskAspect: 1, flare: 0, cohesion: 0.2, pinch: 0,
  },
  m: 'ripple',
  f: { amplitude: 0.5, wavelength: 0.45, damping: 0.5, size: 0.89 },
}

const src = (bg: string) =>
  `https://backgrounds.supply/tools/animated-background/embed#s=${btoa(JSON.stringify({ ...LOOK, p: { ...LOOK.p, bg } }))}`

export function HeroAura() {
  const night = useNight()
  return (
    <iframe
      key={night ? 'n' : 'd'}
      className="hero__aura"
      src={src(night ? '#0f1013' : '#f1efe9')}
      title="Fond animé"
      aria-hidden="true"
      tabIndex={-1}
      loading="eager"
    />
  )
}
