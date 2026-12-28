// ────────────────────────────────────────────────────────────────
//  Petits modèles de machine learning, entraînés dans le navigateur.
//  Volontairement compacts : ce sont les vrais algorithmes (moindres
//  carrés, CART, bagging, boosting, rétropropagation, Cholesky), à
//  l'échelle de quelques centaines de points.
// ────────────────────────────────────────────────────────────────
import { gauss, rng } from './util'

export type Vec = number[]
export type Model = { predict: (x: Vec) => number; std?: (x: Vec) => number }

/* ─────────── Outils ─────────── */
function scaler(X: Vec[]) {
  const d = X[0].length, n = X.length
  const mu = Array(d).fill(0), sd = Array(d).fill(0)
  X.forEach((x) => x.forEach((v, j) => (mu[j] += v / n)))
  X.forEach((x) => x.forEach((v, j) => (sd[j] += (v - mu[j]) ** 2 / n)))
  for (let j = 0; j < d; j++) sd[j] = Math.sqrt(sd[j]) || 1
  return (x: Vec) => x.map((v, j) => (v - mu[j]) / sd[j])
}

/** Résout A x = b (A symétrique définie positive) par Cholesky. */
function cholSolve(A: number[][], b: number[]) {
  const n = A.length, L = A.map(() => Array(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = A[i][j]
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j]
    }
  }
  const z = Array(n).fill(0)
  for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * z[k]; z[i] = s / L[i][i] }
  const x = Array(n).fill(0)
  for (let i = n - 1; i >= 0; i--) { let s = z[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / L[i][i] }
  return { x, L }
}

/* ─────────── Régressions ─────────── */
/** Moindres carrés (avec une pointe de ridge pour la stabilité numérique). */
export function linear(X: Vec[], y: number[], l2 = 1e-4): Model {
  const s = scaler(X), Z = X.map((x) => [1, ...s(x)]), d = Z[0].length
  const A = Array.from({ length: d }, () => Array(d).fill(0)), b = Array(d).fill(0)
  Z.forEach((z, i) => { for (let a = 0; a < d; a++) { b[a] += z[a] * y[i]; for (let c = 0; c < d; c++) A[a][c] += z[a] * z[c] } })
  for (let a = 1; a < d; a++) A[a][a] += l2 * X.length
  const { x: w } = cholSolve(A, b)
  return { predict: (x) => { const z = [1, ...s(x)]; return z.reduce((t, v, i) => t + v * w[i], 0) } }
}

/** Polynôme de degré deg sur chaque variable (sans termes croisés). */
export function poly(X: Vec[], y: number[], deg = 5): Model {
  const s = scaler(X)
  const ex = (x: Vec) => s(x).flatMap((v) => Array.from({ length: deg }, (_, k) => v ** (k + 1)))
  const m = linear(X.map(ex), y, 1e-6)
  return { predict: (x) => m.predict(ex(x)) }
}

export function knn(X: Vec[], y: number[], k = 9): Model {
  const s = scaler(X), Z = X.map(s)
  return {
    predict: (x) => {
      const q = s(x)
      const d = Z.map((z, i) => [z.reduce((t, v, j) => t + (v - q[j]) ** 2, 0), y[i]])
      d.sort((a, b) => a[0] - b[0])
      const kk = Math.min(k, d.length)
      let t = 0
      for (let i = 0; i < kk; i++) t += d[i][1]
      return t / kk
    },
  }
}

type Node = { f: number; t: number; l: Node; r: Node } | { v: number }
function grow(X: Vec[], y: number[], idx: number[], depth: number, minLeaf: number, feats: () => number[]): Node {
  const n = idx.length
  let mean = 0
  for (const i of idx) mean += y[i]
  mean /= n
  if (depth === 0 || n < 2 * minLeaf) return { v: mean }
  let best = { gain: 0, f: -1, t: 0 }
  let sse0 = 0
  for (const i of idx) sse0 += (y[i] - mean) ** 2
  for (const f of feats()) {
    const sorted = [...idx].sort((a, b) => X[a][f] - X[b][f])
    const tot = sorted.reduce((t, i) => t + y[i], 0), tot2 = sorted.reduce((t, i) => t + y[i] * y[i], 0)
    let ls = 0, ls2 = 0
    const stepN = Math.max(1, Math.floor(n / 32))
    for (let k = 0; k < n - 1; k++) {
      const i = sorted[k]
      ls += y[i]; ls2 += y[i] * y[i]
      const nl = k + 1, nr = n - nl
      if (nl < minLeaf || nr < minLeaf || k % stepN !== 0) continue
      const a = X[i][f], b = X[sorted[k + 1]][f]
      if (!(b - a > 1e-9 * (1 + Math.abs(a)))) continue
      const sse = ls2 - (ls * ls) / nl + (tot2 - ls2) - ((tot - ls) ** 2) / nr
      const gain = sse0 - sse
      if (gain > best.gain) best = { gain, f, t: (a + b) / 2 }
    }
  }
  if (best.f < 0) return { v: mean }
  const L: number[] = [], R: number[] = []
  for (const i of idx) (X[i][best.f] <= best.t ? L : R).push(i)
  if (!L.length || !R.length) return { v: mean }
  return { f: best.f, t: best.t, l: grow(X, y, L, depth - 1, minLeaf, feats), r: grow(X, y, R, depth - 1, minLeaf, feats) }
}
const walk = (n: Node, x: Vec): number => ('v' in n ? n.v : walk(x[n.f] <= n.t ? n.l : n.r, x))

export function tree(X: Vec[], y: number[], depth = 5, minLeaf = 5): Model {
  const all = X[0].map((_, j) => j)
  const root = grow(X, y, X.map((_, i) => i), depth, minLeaf, () => all)
  return { predict: (x) => walk(root, x) }
}

/** Forêt aléatoire : arbres profonds sur des échantillons bootstrap, variables tirées au hasard. */
export function forest(X: Vec[], y: number[], nTrees = 40, depth = 9, minLeaf = 3, seed = 1): Model {
  const r = rng(seed), n = X.length, d = X[0].length, m = Math.max(1, Math.round(d * 0.6))
  const trees: Node[] = []
  for (let t = 0; t < nTrees; t++) {
    const idx = Array.from({ length: n }, () => Math.floor(r() * n))
    const feats = () => { const f = X[0].map((_, j) => j); for (let i = f.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [f[i], f[k]] = [f[k], f[i]] } return f.slice(0, d === 1 ? 1 : m) }
    trees.push(grow(X, y, idx, depth, minLeaf, feats))
  }
  return {
    predict: (x) => trees.reduce((s, t) => s + walk(t, x), 0) / trees.length,
    std: (x) => { const p = trees.map((t) => walk(t, x)), mu = p.reduce((a, b) => a + b, 0) / p.length; return Math.sqrt(p.reduce((a, b) => a + (b - mu) ** 2, 0) / p.length) },
  }
}

/** Gradient boosting (principe de XGBoost) : des arbres peu profonds qui corrigent les résidus, pas à pas. */
export function boost(X: Vec[], y: number[], rounds = 150, lr = 0.08, depth = 3, minLeaf = 5, seed = 2): Model {
  const r = rng(seed), n = X.length, all = X[0].map((_, j) => j)
  const base = y.reduce((a, b) => a + b, 0) / n
  const pred = Array(n).fill(base), trees: Node[] = []
  for (let k = 0; k < rounds; k++) {
    const res = y.map((v, i) => v - pred[i])
    const idx = X.map((_, i) => i).filter(() => r() < 0.8)
    const t = grow(X, res, idx, depth, minLeaf, () => all)
    trees.push(t)
    for (let i = 0; i < n; i++) pred[i] += lr * walk(t, X[i])
  }
  return { predict: (x) => trees.reduce((s, t) => s + lr * walk(t, x), base) }
}

/** Réseau de neurones à une couche cachée (tanh), entraîné par Adam. */
export function mlp(X: Vec[], y: number[], hidden = 20, epochs = 500, lr = 0.02, seed = 3): Model {
  const r = rng(seed), s = scaler(X), Z = X.map(s), d = Z[0].length, n = Z.length
  const my = y.reduce((a, b) => a + b, 0) / n, sy = Math.sqrt(y.reduce((a, b) => a + (b - my) ** 2, 0) / n) || 1
  const t = y.map((v) => (v - my) / sy)
  const W1 = Array.from({ length: hidden }, () => Array.from({ length: d }, () => gauss(r) * Math.sqrt(1 / d)))
  const b1 = Array(hidden).fill(0), W2 = Array.from({ length: hidden }, () => gauss(r) * Math.sqrt(1 / hidden))
  let b2 = 0
  const P = [W1.flat(), b1, W2, [b2]].flat().length
  const m = Array(P).fill(0), v = Array(P).fill(0)
  const fwd = (z: Vec) => { const h = W1.map((w, j) => Math.tanh(w.reduce((a, wi, i) => a + wi * z[i], b1[j]))); return { h, o: h.reduce((a, hj, j) => a + hj * W2[j], b2) } }
  for (let e = 1; e <= epochs; e++) {
    const gW1 = W1.map((w) => w.map(() => 0)), gb1 = Array(hidden).fill(0), gW2 = Array(hidden).fill(0)
    let gb2 = 0
    for (let i = 0; i < n; i++) {
      const { h, o } = fwd(Z[i]), g = (2 * (o - t[i])) / n
      gb2 += g
      for (let j = 0; j < hidden; j++) {
        gW2[j] += g * h[j]
        const gh = g * W2[j] * (1 - h[j] * h[j])
        gb1[j] += gh
        for (let k = 0; k < d; k++) gW1[j][k] += gh * Z[i][k]
      }
    }
    const grads = [gW1.flat(), gb1, gW2, [gb2]].flat()
    const params = [W1.flat(), b1, W2, [b2]].flat()
    for (let p = 0; p < P; p++) {
      m[p] = 0.9 * m[p] + 0.1 * grads[p]; v[p] = 0.999 * v[p] + 0.001 * grads[p] ** 2
      params[p] -= (lr * m[p] / (1 - 0.9 ** e)) / (Math.sqrt(v[p] / (1 - 0.999 ** e)) + 1e-8)
    }
    let o = 0
    for (let j = 0; j < hidden; j++) for (let k = 0; k < d; k++) W1[j][k] = params[o++]
    for (let j = 0; j < hidden; j++) b1[j] = params[o++]
    for (let j = 0; j < hidden; j++) W2[j] = params[o++]
    b2 = params[o]
  }
  return { predict: (x) => fwd(s(x)).o * sy + my }
}

/** Processus gaussien à noyau RBF : une prédiction et son incertitude. */
function gpFit(X: Vec[], y: number[], ls: number, noise: number): Model {
  const s = scaler(X), Z = X.map(s), n = Z.length
  const my = y.reduce((a, b) => a + b, 0) / n, sy = Math.sqrt(y.reduce((a, b) => a + (b - my) ** 2, 0) / n) || 1
  const t = y.map((v) => (v - my) / sy)
  const k = (a: Vec, b: Vec) => Math.exp(-a.reduce((u, v, i) => u + (v - b[i]) ** 2, 0) / (2 * ls * ls))
  const K = Z.map((a, i) => Z.map((b, j) => k(a, b) + (i === j ? noise * noise : 0)))
  const { x: alpha, L } = cholSolve(K, t)
  return {
    predict: (x) => { const q = s(x); return Z.reduce((a, z, i) => a + k(q, z) * alpha[i], 0) * sy + my },
    std: (x) => {
      const q = s(x), ks = Z.map((z) => k(q, z)), v = Array(n).fill(0)
      for (let i = 0; i < n; i++) { let u = ks[i]; for (let j = 0; j < i; j++) u -= L[i][j] * v[j]; v[i] = u / L[i][i] }
      return Math.sqrt(Math.max(1 + noise * noise - v.reduce((a, b) => a + b * b, 0), 0)) * sy
    },
  }
}

/** Courbe physique en S : P = Pmax / (1 + e^(−(v − v0)/s)), ajustée par descente de gradient. */
export function sigmoid(X: Vec[], y: number[]): Model {
  const xs = X.map((x) => x[0])
  let pm = [...y].sort((a, b) => a - b)[Math.floor(y.length * 0.97)], v0 = 8, sc = 1.5
  for (let it = 0; it < 3000; it++) {
    let g0 = 0, g1 = 0, g2 = 0
    xs.forEach((v, i) => {
      const e = Math.exp(-(v - v0) / sc), f = 1 / (1 + e), r = pm * f - y[i]
      const df = f * f * e
      g0 += r * f; g1 += r * pm * (-df / sc); g2 += r * pm * (-df * (v - v0) / (sc * sc))
    })
    const n = xs.length
    pm -= 0.05 * g0 / n; v0 -= 0.5 * g1 / n; sc = Math.max(0.3, sc - 0.3 * g2 / n)
  }
  return { predict: (x) => pm / (1 + Math.exp(-(x[0] - v0) / sc)) }
}

/** Régression logistique (classification binaire), par Newton-Raphson. */
export function logit(X: Vec[], y: number[]): Model {
  const s = scaler(X), Z = X.map((x) => [1, ...s(x)]), d = Z[0].length
  let w = Array(d).fill(0)
  for (let it = 0; it < 25; it++) {
    const H = Array.from({ length: d }, () => Array(d).fill(0)), g = Array(d).fill(0)
    Z.forEach((z, i) => {
      const p = 1 / (1 + Math.exp(-z.reduce((a, v, j) => a + v * w[j], 0)))
      for (let a = 0; a < d; a++) { g[a] += (y[i] - p) * z[a]; for (let b = 0; b < d; b++) H[a][b] += p * (1 - p) * z[a] * z[b] }
    })
    for (let a = 0; a < d; a++) H[a][a] += 1e-3
    const { x: step } = cholSolve(H, g)
    w = w.map((v, i) => v + step[i])
  }
  return { predict: (x) => { const z = [1, ...s(x)]; return 1 / (1 + Math.exp(-z.reduce((a, v, j) => a + v * w[j], 0))) } }
}

/** Processus gaussien ; longueur de corrélation et bruit choisis sur un jeu de validation. */
export function gp(X: Vec[], y: number[]): Model {
  const val = X.map((_, i) => i % 5 === 0)
  let best = { e: Infinity, ls: 0.5, nz: 0.2 }
  for (const ls of [0.12, 0.25, 0.5, 1]) for (const nz of [0.08, 0.2, 0.4]) {
    const m = gpFit(X.filter((_, i) => !val[i]), y.filter((_, i) => !val[i]), ls, nz)
    const e = X.reduce((a, x, i) => (val[i] ? a + (m.predict(x) - y[i]) ** 2 : a), 0)
    if (e < best.e) best = { e, ls, nz }
  }
  return gpFit(X, y, best.ls, best.nz)
}

/* ─────────── Séries temporelles ─────────── */
export type TS = { forecast: (h: number) => number[] }

export const naive = (y: number[]): TS => ({ forecast: (h) => Array(h).fill(y[y.length - 1]) })
export const snaive = (y: number[], s: number): TS => ({ forecast: (h) => Array.from({ length: h }, (_, i) => y[y.length - s + (i % s)]) })
export const tsMean = (y: number[]): TS => { const m = y.reduce((a, b) => a + b, 0) / y.length; return { forecast: (h) => Array(h).fill(m) } }

/** Holt-Winters additif ; paramètres choisis sur une petite grille (erreur à un pas). */
export function holt(y: number[], s = 0): TS {
  const run = (a: number, b: number, g: number) => {
    let l = y[0], t = 0, sse = 0
    const se = s ? Array.from({ length: s }, (_, i) => y[i] - y.slice(0, s).reduce((u, v) => u + v, 0) / s) : []
    if (s) l = y.slice(0, s).reduce((u, v) => u + v, 0) / s
    for (let i = s || 1; i < y.length; i++) {
      const si = s ? se[i % s] : 0, f = l + t + si
      sse += (y[i] - f) ** 2
      const ln = a * (y[i] - si) + (1 - a) * (l + t)
      t = b * (ln - l) + (1 - b) * t
      if (s) se[i % s] = g * (y[i] - ln) + (1 - g) * si
      l = ln
    }
    return { sse, l, t, se }
  }
  let best = { sse: Infinity, a: 0.3, b: 0.05, g: 0.1 }
  for (const a of [0.05, 0.15, 0.3, 0.5, 0.8]) for (const b of [0, 0.02, 0.1]) for (const g of s ? [0.05, 0.2, 0.5] : [0]) {
    const r = run(a, b, g)
    if (r.sse < best.sse) best = { sse: r.sse, a, b, g }
  }
  const { l, t, se } = run(best.a, best.b, best.g)
  return { forecast: (h) => Array.from({ length: h }, (_, i) => l + t * (i + 1) * 0.9 ** (i / 6) + (s ? se[(y.length + i) % s] : 0)) }
}

/** SARIMA simplifié : différence saisonnière, puis AR(p) + terme saisonnier, estimé par moindres carrés. */
export function sarima(y: number[], s = 0, p = 3): TS {
  if (!s) {
    // sans saison : AR(p) sur les niveaux (d = 0), qui garde le retour vers la moyenne
    const X: Vec[] = [], t: number[] = []
    for (let i = p; i < y.length; i++) { X.push(Array.from({ length: p }, (_, k) => y[i - 1 - k])); t.push(y[i]) }
    const m = linear(X, t, 1e-4)
    return { forecast: (h) => { const a = [...y]; for (let i = 0; i < h; i++) a.push(m.predict(Array.from({ length: p }, (_, k) => a[a.length - 1 - k]))); return a.slice(y.length) } }
  }
  const z = y.map((v, i) => (i >= s ? v - y[i - s] : NaN)).slice(s)
  const lagMax = Math.max(p, s)
  const X: Vec[] = [], t: number[] = []
  for (let i = lagMax; i < z.length; i++) { X.push([...Array.from({ length: p }, (_, k) => z[i - 1 - k]), z[i - s]]); t.push(z[i]) }
  const m = X.length > p + 3 ? linear(X, t, 1e-3) : null
  return {
    forecast: (h) => {
      const zz = [...z], out = [...y]
      for (let i = 0; i < h; i++) {
        const k = zz.length
        const zn = m ? m.predict([...Array.from({ length: p }, (_, j) => zz[k - 1 - j]), zz[k - s]]) : 0
        zz.push(zn)
        out.push(out[out.length - s] + zn)
      }
      return out.slice(y.length)
    },
  }
}

/** N'importe quel régresseur appliqué aux retards (prévision récursive). */
export function lagged(y: number[], fit: (X: Vec[], t: number[]) => Model, lags = 6, s = 0): TS {
  const feat = (a: number[], i: number) => [...Array.from({ length: lags }, (_, k) => a[i - 1 - k]), ...(s ? [a[i - s], Math.sin((2 * Math.PI * i) / s), Math.cos((2 * Math.PI * i) / s)] : [])]
  const start = Math.max(lags, s)
  const X: Vec[] = [], t: number[] = []
  for (let i = start; i < y.length; i++) { X.push(feat(y, i)); t.push(y[i]) }
  const m = fit(X, t)
  return { forecast: (h) => { const a = [...y]; for (let i = 0; i < h; i++) a.push(m.predict(feat(a, a.length))); return a.slice(y.length) } }
}

/* ─────────── Mesures ─────────── */
export const rmse = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length)
export const mae = (a: number[], b: number[]) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length
export const quantile = (a: number[], q: number) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))))] }
export const brier = (p: number[], y: number[]) => p.reduce((s, v, i) => s + (v - y[i]) ** 2, 0) / p.length
/** Aire sous la courbe ROC (probabilité qu'un positif soit mieux classé qu'un négatif). */
export function auc(p: number[], y: number[]) {
  const pos = p.filter((_, i) => y[i] === 1), neg = p.filter((_, i) => y[i] === 0)
  let c = 0
  for (const a of pos) for (const b of neg) c += a > b ? 1 : a === b ? 0.5 : 0
  return c / Math.max(1, pos.length * neg.length)
}
