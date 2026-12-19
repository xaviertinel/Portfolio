// ────────────────────────────────────────────────────────────────
//  Lecture d'un motif dessiné : tendance, cycle, bruit, inertie.
//  Puis les modèles classiques sont testés sur la fin du tracé
//  (test rétrospectif) pour dire lequel est le plus fiable ici.
// ────────────────────────────────────────────────────────────────
import { boost, holt, lagged, linear, naive, rmse, sarima, snaive, type TS } from './ml'
import type { MId } from '../data/mlModels'

export type Pattern = {
  n: number
  slope: number      // variation sur toute la largeur du tableau (0 à 1)
  r2: number         // part expliquée par une droite
  period: number | null
  acf: number        // force du cycle
  noise: number      // bruit relatif à l'amplitude
  inertia: number    // autocorrélation au pas 1 des niveaux détendancés
  flatEnd: boolean   // la fin s'aplatit (saturation)
  kind: 'cycle' | 'tendance' | 'saturation' | 'marche' | 'plat' | 'bruit'
}

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length

function acfAt(z: number[], lag: number) {
  const m = mean(z), d = z.reduce((s, v) => s + (v - m) ** 2, 0) || 1
  let c = 0
  for (let i = lag; i < z.length; i++) c += (z[i] - m) * (z[i - lag] - m)
  return c / d
}

export function analyze(y: number[], steps = 300): Pattern {
  const n = y.length, t = y.map((_, i) => i)
  const mt = mean(t), my = mean(y)
  const b = t.reduce((s, v, i) => s + (v - mt) * (y[i] - my), 0) / (t.reduce((s, v) => s + (v - mt) ** 2, 0) || 1)
  const res = y.map((v, i) => v - (my + b * (i - mt)))
  const sst = y.reduce((s, v) => s + (v - my) ** 2, 0) || 1e-9
  const r2 = 1 - res.reduce((s, v) => s + v * v, 0) / sst

  // cycle : le plus haut pic d'autocorrélation des résidus entre 8 pas et la moitié du tracé
  let period: number | null = null, acf = 0
  const ac = Array.from({ length: Math.floor(n / 2) + 1 }, (_, l) => (l < 2 ? 1 : acfAt(res, l)))
  for (let l = 8; l < ac.length - 1; l++) {
    if (ac[l] > ac[l - 1] && ac[l] >= ac[l + 1] && ac[l] > acf) { acf = ac[l]; period = l }
  }
  if (acf < 0.3) period = null

  // bruit : ce qui reste après un lissage sur 5 pas
  const sm = y.map((_, i) => mean(y.slice(Math.max(0, i - 2), i + 3)))
  const range = Math.max(...y) - Math.min(...y) || 1e-6
  const noise = Math.sqrt(mean(y.map((v, i) => (v - sm[i]) ** 2))) / range
  const inertia = acfAt(res, 1)
  const q = Math.floor(n / 4)
  const endSlope = q > 4 ? Math.abs(y[n - 1] - y[n - 1 - q]) / q : 0
  const flatEnd = Math.abs(b) * n > 0.15 && endSlope < Math.abs(b) * 0.35

  const kind: Pattern['kind'] =
    period && acf > 0.35 ? 'cycle'
    : flatEnd ? 'saturation'
    : r2 > 0.7 ? 'tendance'
    : noise > 0.12 ? 'bruit'
    : range < 0.06 ? 'plat'
    : 'marche'
  return { n, slope: b * steps, r2, period, acf, noise, inertia, flatEnd, kind }
}

export type Cand = { id: MId; fc: number[]; lo: number[]; hi: number[]; bt: number }

function make(id: MId, y: number[], s: number): TS {
  switch (id) {
    case 'naive': return naive(y)
    case 'snaive': return snaive(y, s)
    case 'trend': { const lm = linear(y.map((_, i) => [i]), y); return { forecast: (h) => Array.from({ length: h }, (_, i) => lm.predict([y.length + i])) } }
    case 'holt': return holt(y, s)
    case 'sarima': return sarima(y, s, 3)
    case 'xgb': return lagged(y, (X, t) => boost(X, t, 80, 0.1, 3, 4), 8, s)
    default: return naive(y)
  }
}

/** Les modèles classiques, ajustés sur le tracé : prévision, bande à 80 % et erreur en test rétrospectif. */
export function classical(y: number[], h: number, p: Pattern): Cand[] {
  const s = p.period && p.period * 2 < y.length ? p.period : 0
  const ids: MId[] = ['naive', 'trend', 'holt', 'sarima', ...(s ? (['snaive'] as MId[]) : []), 'xgb']
  const L = Math.max(8, Math.min(Math.round(y.length * 0.3), h, 90))
  const head = y.slice(0, y.length - L), tail = y.slice(y.length - L)
  const sh = s && s * 2 < head.length ? s : 0
  return ids.map((id) => {
    let bt = Infinity, w = 0.1
    if (head.length >= 16 && !(id === 'snaive' && !sh)) {
      const f = make(id, head, sh).forecast(L)
      bt = rmse(f, tail)
      w = 1.28 * bt
    }
    const fc = make(id, y, s).forecast(h)
    const lo = fc.map((v, i) => v - w * Math.sqrt(Math.max(0.25, (i + 1) / L)))
    const hi = fc.map((v, i) => v + w * Math.sqrt(Math.max(0.25, (i + 1) / L)))
    return { id, fc, lo, hi, bt }
  })
}

/** Test rétrospectif identique pour Timestral : même coupe, même horizon. */
export function cut(y: number[], h: number) {
  const L = Math.max(8, Math.min(Math.round(y.length * 0.3), h, 90))
  return { head: y.slice(0, y.length - L), tail: y.slice(y.length - L), L }
}

export const KIND_TEXT: Record<Pattern['kind'], { label: string; text: string }> = {
  cycle: { label: 'Un cycle', text: 'Votre tracé se répète : c’est une saisonnalité. Les modèles qui connaissent la saison (Holt-Winters, SARIMA, naïf saisonnier) la prolongent ; une droite ou la persistance l’ignorent.' },
  tendance: { label: 'Une tendance', text: 'Votre tracé monte ou descend régulièrement. Une tendance (linéaire ou lissée par Holt) se prolonge bien à court terme, mais rien ne monte indéfiniment : la bande doit s’ouvrir avec l’horizon.' },
  saturation: { label: 'Une saturation', text: 'Le tracé ralentit et se stabilise : une croissance qui atteint son plafond, comme une courbe de puissance ou l’adoption d’un produit. Une tendance amortie (Holt) suit ce plateau ; une droite le dépasse.' },
  marche: { label: 'Une marche au hasard', text: 'Le tracé erre sans cycle ni direction nette. La meilleure prévision est souvent la dernière valeur (persistance), avec une incertitude qui grandit vite : c’est le cas du vent à quelques heures.' },
  plat: { label: 'Un niveau stable', text: 'Le tracé reste au même niveau : la moyenne ou la persistance suffisent, et toute complexité ajoutée ne fait que suivre le bruit.' },
  bruit: { label: 'Surtout du bruit', text: 'Le tracé oscille sans motif régulier. Aucun modèle ne prédit le bruit : la bonne prévision est lisse, et l’honnêteté se lit dans la largeur de la bande.' },
}
