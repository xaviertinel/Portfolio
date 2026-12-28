import { gauss } from './util'

// ────────────────────────────────────────────────────────────────
//  Lois de probabilité usuelles pour chiffrer sous incertitude :
//  tirage, moyenne, écart-type, et conversion d'une loi à l'autre
//  en conservant la moyenne et la dispersion.
// ────────────────────────────────────────────────────────────────

export type LawType = 'const' | 'tri' | 'pert' | 'unif' | 'norm' | 'logn' | 'bern' | 'pois'
export type Law = { type: LawType; p: number[] }

export const LAW_INFO: Record<LawType, { name: string; params: string[]; when: string }> = {
  const: { name: 'Valeur fixe', params: ['valeur'], when: 'La quantité est connue sur plan : aucune incertitude.' },
  tri: { name: 'Triangulaire', params: ['min', 'plus probable', 'max'], when: 'On connaît trois chiffres (le moins cher, le plus courant, le plus cher) mais pas d’historique. Simple à faire valider par un expert.' },
  pert: { name: 'PERT (bêta)', params: ['min', 'plus probable', 'max'], when: 'Mêmes trois chiffres que la triangulaire, mais plus de poids autour du plus probable et des extrêmes moins fréquents. Bien adaptée à la main-d’œuvre.' },
  unif: { name: 'Uniforme', params: ['min', 'max'], when: 'On ne connaît que les bornes, sans valeur plus probable qu’une autre.' },
  norm: { name: 'Normale', params: ['moyenne', 'écart-type'], when: 'Prestation répétée souvent et symétrique : les écarts au-dessus et en dessous se valent.' },
  logn: { name: 'Log-normale', params: ['médiane', 'dispersion σ'], when: 'Grandeur toujours positive, avec de rares valeurs très au-dessus de la médiane : longueurs, surcoûts.' },
  bern: { name: 'Bernoulli', params: ['probabilité'], when: 'L’événement arrive ou n’arrive pas (0 ou 1), avec une probabilité donnée.' },
  pois: { name: 'Poisson', params: ['nombre moyen λ'], when: 'On compte des événements indépendants et rares : le nombre d’aléas sur un chantier.' },
}

/** Loi gamma (Marsaglia et Tsang), utile pour la bêta de la loi PERT. */
function gamma(r: () => number, k: number): number {
  if (k < 1) return gamma(r, k + 1) * r() ** (1 / k)
  const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d)
  for (;;) {
    let x: number, v: number
    do { x = gauss(r); v = 1 + c * x } while (v <= 0)
    v = v ** 3
    const u = r()
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v
  }
}

export function draw(l: Law, r: () => number): number {
  const p = l.p
  switch (l.type) {
    case 'const': return p[0]
    case 'tri': {
      const [a, c, b] = p
      if (b <= a) return a
      const u = r(), f = (c - a) / (b - a)
      return u < f ? a + Math.sqrt(u * (b - a) * (c - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - c))
    }
    case 'pert': {
      const [a, c, b] = p
      if (b <= a) return a
      const al = 1 + (4 * (c - a)) / (b - a), be = 1 + (4 * (b - c)) / (b - a)
      const x = gamma(r, al), y = gamma(r, be)
      return a + (x / (x + y)) * (b - a)
    }
    case 'unif': return p[0] + r() * (p[1] - p[0])
    case 'norm': return Math.max(0, p[0] + p[1] * gauss(r))
    case 'logn': return p[0] * Math.exp(p[1] * gauss(r))
    case 'bern': return r() < p[0] ? 1 : 0
    case 'pois': {
      const L = Math.exp(-p[0]); let k = 0, q = 1
      do { k++; q *= r() } while (q > L)
      return k - 1
    }
  }
}

export function moments(l: Law): [number, number] {
  const p = l.p
  switch (l.type) {
    case 'const': return [p[0], 0]
    case 'tri': { const [a, c, b] = p; return [(a + b + c) / 3, Math.sqrt((a * a + b * b + c * c - a * b - a * c - b * c) / 18)] }
    case 'pert': { const [a, c, b] = p; const m = (a + 4 * c + b) / 6; return [m, Math.sqrt(Math.max(0, (m - a) * (b - m) / 7))] }
    case 'unif': return [(p[0] + p[1]) / 2, (p[1] - p[0]) / Math.sqrt(12)]
    case 'norm': return [p[0], p[1]]
    case 'logn': { const m = p[0] * Math.exp(p[1] ** 2 / 2); return [m, m * Math.sqrt(Math.exp(p[1] ** 2) - 1)] }
    case 'bern': return [p[0], Math.sqrt(p[0] * (1 - p[0]))]
    case 'pois': return [p[0], Math.sqrt(p[0])]
  }
}

const r2 = (v: number) => (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 100) / 100)

/** Nouvelle loi du type demandé, de même moyenne et de dispersion voisine. */
export function convert(l: Law, to: LawType): Law {
  const [m, s0] = moments(l)
  const s = s0 || Math.abs(m) * 0.15
  switch (to) {
    case 'const': return { type: to, p: [r2(m)] }
    case 'tri': case 'pert': return { type: to, p: [r2(Math.max(0, m - 2 * s)), r2(m), r2(m + 2.2 * s)] }
    case 'unif': return { type: to, p: [r2(Math.max(0, m - 1.73 * s)), r2(m + 1.73 * s)] }
    case 'norm': return { type: to, p: [r2(m), r2(s)] }
    case 'logn': { const cv2 = (s / (m || 1)) ** 2; return { type: to, p: [r2(m / Math.sqrt(1 + cv2)), r2(Math.sqrt(Math.log(1 + cv2)))] } }
    case 'bern': return { type: to, p: [r2(Math.min(1, Math.max(0, m)))] }
    case 'pois': return { type: to, p: [r2(Math.max(0.05, m))] }
  }
}

/** Échantillon pour dessiner la densité d'une loi (histogramme). */
export function density(l: Law, n = 3000, bins = 28, seed = 7): { lo: number; hi: number; h: number[]; discrete: boolean } {
  let s = seed
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  const xs = Array.from({ length: n }, () => draw(l, r))
  const discrete = l.type === 'bern' || l.type === 'pois' || l.type === 'const'
  let lo = Math.min(...xs), hi = Math.max(...xs)
  if (discrete) { lo = Math.floor(lo) - 0.5; hi = Math.ceil(hi) + 0.5; bins = Math.max(1, Math.round(hi - lo)) }
  if (hi - lo < 1e-9) { hi = lo + 1 }
  const h = Array(bins).fill(0)
  xs.forEach((x) => { h[Math.min(bins - 1, Math.floor(((x - lo) / (hi - lo)) * bins))]++ })
  return { lo, hi, h, discrete }
}
