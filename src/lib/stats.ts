// Statistiques calculées dans le navigateur, sans dépendance.
// Lois t, F et khi² par fonctions bêta et gamma incomplètes (méthodes classiques
// de Numerical Recipes), tests usuels, régression linéaire multiple et diagnostics.

export const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
export const mean = (a: number[]) => (a.length ? sum(a) / a.length : NaN)
export function variance(a: number[], sample = true) {
  const m = mean(a)
  return sum(a.map((v) => (v - m) ** 2)) / (a.length - (sample ? 1 : 0))
}
export const sd = (a: number[], sample = true) => Math.sqrt(variance(a, sample))

/** Quantile par interpolation linéaire (méthode 7, celle de R et d'Excel). */
export function quantile(a: number[], p: number) {
  const s = [...a].sort((x, y) => x - y)
  const h = (s.length - 1) * p, lo = Math.floor(h)
  return s[lo] + (h - lo) * ((s[lo + 1] ?? s[lo]) - s[lo])
}
export const median = (a: number[]) => quantile(a, 0.5)

export function skewness(a: number[]) {
  const m = mean(a), s = sd(a, false)
  return mean(a.map((v) => ((v - m) / s) ** 3))
}
export function kurtosis(a: number[]) {
  const m = mean(a), s = sd(a, false)
  return mean(a.map((v) => ((v - m) / s) ** 4)) - 3
}

/** Boîte à moustaches de Tukey : quartiles, moustaches à 1,5 × IQR, points au-delà. */
export function boxStats(a: number[], k = 1.5) {
  const q1 = quantile(a, 0.25), q2 = quantile(a, 0.5), q3 = quantile(a, 0.75), iqr = q3 - q1
  const lo = q1 - k * iqr, hi = q3 + k * iqr
  const inside = a.filter((v) => v >= lo && v <= hi)
  return { q1, q2, q3, iqr, lo, hi, wLo: Math.min(...inside), wHi: Math.max(...inside), out: a.filter((v) => v < lo || v > hi) }
}

/* ─────────── Fonctions spéciales ─────────── */

export function lgamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]
  let y = x
  const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5)
  let s = 1.000000000190015
  for (const ci of c) s += ci / ++y
  return -t + Math.log((2.5066282746310005 * s) / x)
}

function betacf(a: number, b: number, x: number) {
  const EPS = 3e-14, FPMIN = 1e-300
  let c = 1, d = 1 - ((a + b) * x) / (a + 1)
  if (Math.abs(d) < FPMIN) d = FPMIN
  d = 1 / d
  let h = d
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2))
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d; h *= d * c
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1))
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < EPS) break
  }
  return h
}

/** Fonction bêta incomplète régularisée I_x(a, b). */
export function betai(a: number, b: number, x: number) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b
}

/** Fonction gamma incomplète régularisée P(a, x). */
export function gammap(a: number, x: number) {
  if (x <= 0) return 0
  const gln = lgamma(a)
  if (x < a + 1) {
    let ap = a, s = 1 / a, del = s
    for (let n = 0; n < 500; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 3e-14) break }
    return s * Math.exp(-x + a * Math.log(x) - gln)
  }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a); b += 2
    d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300
    c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300
    d = 1 / d; const del = d * c; h *= del
    if (Math.abs(del - 1) < 3e-14) break
  }
  return 1 - Math.exp(-x + a * Math.log(x) - gln) * h
}

/* ─────────── Lois ─────────── */

export function normCdf(z: number) {
  // Fonction d'erreur, approximation d'Abramowitz et Stegun 7.1.26 raffinée (erreur < 1,5e-7).
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2)
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2
}
export const normPdf = (z: number) => Math.exp(-(z * z) / 2) / Math.sqrt(2 * Math.PI)

/** Quantile de la loi normale (algorithme d'Acklam). */
export function normInv(p: number) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239]
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572]
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416]
  const pl = 0.02425
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1) }
  if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1) }
  const q = p - 0.5, r = q * q
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
}

/** p-valeur bilatérale d'une statistique t à df degrés de liberté. */
export const tP2 = (t: number, df: number) => betai(df / 2, 0.5, df / (df + t * t))
/** Quantile de Student par dichotomie. */
export function tInv(p: number, df: number) {
  let lo = 0, hi = 50
  const target = 2 * (1 - p)
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (tP2(m, df) > target) lo = m; else hi = m }
  return (lo + hi) / 2
}
/** p-valeur d'une statistique F (queue droite). */
export const fP = (f: number, d1: number, d2: number) => (f <= 0 ? 1 : betai(d2 / 2, d1 / 2, d2 / (d2 + d1 * f)))
/** p-valeur d'une statistique khi² (queue droite). */
export const chi2P = (x: number, k: number) => 1 - gammap(k / 2, x / 2)

/* ─────────── Tests ─────────── */

export type TTest = { t: number; df: number; p: number; diff: number; ci: [number, number]; d: number }

/** Test t pour deux échantillons indépendants (Welch par défaut, Student si variances égales). */
export function tTestInd(a: number[], b: number[], equalVar = false): TTest {
  const na = a.length, nb = b.length, va = variance(a), vb = variance(b), diff = mean(a) - mean(b)
  let se: number, df: number
  if (equalVar) {
    const sp = ((na - 1) * va + (nb - 1) * vb) / (na + nb - 2)
    se = Math.sqrt(sp * (1 / na + 1 / nb)); df = na + nb - 2
  } else {
    se = Math.sqrt(va / na + vb / nb)
    df = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1))
  }
  const t = diff / se, q = tInv(0.975, df)
  const sPooled = Math.sqrt(((na - 1) * va + (nb - 1) * vb) / (na + nb - 2))
  return { t, df, p: tP2(t, df), diff, ci: [diff - q * se, diff + q * se], d: diff / sPooled }
}

/** Test t pour échantillons appariés (mêmes individus mesurés deux fois). */
export function tTestPaired(before: number[], after: number[]): TTest {
  const dd = after.map((v, i) => v - before[i])
  const n = dd.length, m = mean(dd), s = sd(dd), se = s / Math.sqrt(n), t = m / se, df = n - 1, q = tInv(0.975, df)
  return { t, df, p: tP2(t, df), diff: m, ci: [m - q * se, m + q * se], d: m / s }
}

/** ANOVA à un facteur : F, p, η². */
export function anova(groups: number[][]) {
  const all = groups.flat(), gm = mean(all), k = groups.length, n = all.length
  const ssb = sum(groups.map((g) => g.length * (mean(g) - gm) ** 2))
  const ssw = sum(groups.map((g) => { const m = mean(g); return sum(g.map((v) => (v - m) ** 2)) }))
  const dfb = k - 1, dfw = n - k, f = (ssb / dfb) / (ssw / dfw)
  return { f, dfb, dfw, p: fP(f, dfb, dfw), eta2: ssb / (ssb + ssw), ssb, ssw, msw: ssw / dfw }
}

/** Test de Levene (variante de Brown-Forsythe, centrée sur la médiane) : égalité des variances. */
export function levene(groups: number[][]) {
  return anova(groups.map((g) => { const m = median(g); return g.map((v) => Math.abs(v - m)) }))
}

/** Comparaisons deux à deux après ANOVA, corrigées par Bonferroni. */
export function pairwiseBonferroni(groups: number[][], names: string[]) {
  const out: { a: string; b: string; diff: number; p: number; pAdj: number }[] = []
  const m = (groups.length * (groups.length - 1)) / 2
  for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) {
    const r = tTestInd(groups[i], groups[j], true)
    out.push({ a: names[i], b: names[j], diff: r.diff, p: r.p, pAdj: Math.min(1, r.p * m) })
  }
  return out
}

/** Rangs moyens (les ex æquo reçoivent la moyenne de leurs rangs). */
export function ranks(a: number[]) {
  const idx = a.map((v, i) => [v, i] as const).sort((x, y) => x[0] - y[0])
  const r = new Array(a.length)
  for (let i = 0; i < idx.length;) {
    let j = i
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++
    for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1
    i = j + 1
  }
  return r as number[]
}

/** Mann-Whitney (approximation normale) : alternative non paramétrique au test t indépendant. */
export function mannWhitney(a: number[], b: number[]) {
  const r = ranks([...a, ...b]), na = a.length, nb = b.length
  const ra = sum(r.slice(0, na)), u = ra - (na * (na + 1)) / 2
  const mu = (na * nb) / 2, s = Math.sqrt((na * nb * (na + nb + 1)) / 12), z = (u - mu) / s
  return { u, z, p: 2 * (1 - normCdf(Math.abs(z))) }
}

/** Wilcoxon des rangs signés (approximation normale) : alternative au test t apparié. */
export function wilcoxon(before: number[], after: number[]) {
  const d = after.map((v, i) => v - before[i]).filter((v) => v !== 0)
  const r = ranks(d.map(Math.abs)), n = d.length
  const wPlus = sum(r.filter((_, i) => d[i] > 0))
  const mu = (n * (n + 1)) / 4, s = Math.sqrt((n * (n + 1) * (2 * n + 1)) / 24), z = (wPlus - mu) / s
  return { w: wPlus, z, p: 2 * (1 - normCdf(Math.abs(z))) }
}

/** Kruskal-Wallis : alternative non paramétrique à l'ANOVA. */
export function kruskal(groups: number[][]) {
  const all = groups.flat(), r = ranks(all), n = all.length
  let off = 0, h = 0
  for (const g of groups) { const rg = r.slice(off, off + g.length); off += g.length; h += (sum(rg) ** 2) / g.length }
  h = (12 / (n * (n + 1))) * h - 3 * (n + 1)
  return { h, df: groups.length - 1, p: chi2P(h, groups.length - 1) }
}

export function pearson(x: number[], y: number[]) {
  const mx = mean(x), my = mean(y)
  const sxy = sum(x.map((v, i) => (v - mx) * (y[i] - my)))
  const r = sxy / Math.sqrt(sum(x.map((v) => (v - mx) ** 2)) * sum(y.map((v) => (v - my) ** 2)))
  const n = x.length, t = r * Math.sqrt((n - 2) / (1 - r * r))
  return { r, p: tP2(t, n - 2) }
}
export const spearman = (x: number[], y: number[]) => pearson(ranks(x), ranks(y))

/** Khi² d'indépendance sur un tableau de contingence, avec le V de Cramér. */
export function chi2Test(table: number[][]) {
  const rows = table.map(sum), cols = table[0].map((_, j) => sum(table.map((r) => r[j]))), n = sum(rows)
  const expected = table.map((r, i) => r.map((_, j) => (rows[i] * cols[j]) / n))
  const x2 = sum(table.flatMap((r, i) => r.map((o, j) => (o - expected[i][j]) ** 2 / expected[i][j])))
  const df = (table.length - 1) * (table[0].length - 1)
  return { x2, df, p: chi2P(x2, df), expected, v: Math.sqrt(x2 / (n * (Math.min(table.length, table[0].length) - 1))) }
}

/** Alpha de Cronbach : cohérence interne d'un ensemble d'items (lignes = répondants). */
export function cronbach(items: number[][]) {
  const k = items[0].length
  const cols = Array.from({ length: k }, (_, j) => items.map((r) => r[j]))
  const tot = items.map(sum)
  return (k / (k - 1)) * (1 - sum(cols.map((c) => variance(c))) / variance(tot))
}

/* ─────────── Régression linéaire multiple ─────────── */

function invert(m: number[][]) {
  const n = m.length, a = m.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r
    if (Math.abs(a[p][c]) < 1e-12) return null
    ;[a[c], a[p]] = [a[p], a[c]]
    const pv = a[c][c]
    for (let j = 0; j < 2 * n; j++) a[c][j] /= pv
    for (let r = 0; r < n; r++) if (r !== c) { const f = a[r][c]; for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[c][j] }
  }
  return a.map((r) => r.slice(n))
}

export type Ols = {
  coef: { name: string; b: number; se: number; t: number; p: number; ci: [number, number] }[]
  r2: number; adjR2: number; f: number; fp: number; n: number; k: number
  fitted: number[]; resid: number[]; sigma: number
}

/** Moindres carrés ordinaires avec constante. X : une colonne par prédicteur. */
export function ols(y: number[], X: number[][], names: string[]): Ols | null {
  const n = y.length, k = X.length
  const D = y.map((_, i) => [1, ...X.map((c) => c[i])])
  const p = k + 1
  const xtx = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => sum(D.map((r) => r[a] * r[b]))))
  const inv = invert(xtx)
  if (!inv) return null
  const xty = Array.from({ length: p }, (_, a) => sum(D.map((r, i) => r[a] * y[i])))
  const beta = inv.map((r) => sum(r.map((v, j) => v * xty[j])))
  const fitted = D.map((r) => sum(r.map((v, j) => v * beta[j])))
  const resid = y.map((v, i) => v - fitted[i])
  const rss = sum(resid.map((e) => e * e)), my = mean(y), tss = sum(y.map((v) => (v - my) ** 2))
  const s2 = rss / (n - p), q = tInv(0.975, n - p)
  const coef = beta.map((b, j) => {
    const se = Math.sqrt(s2 * inv[j][j]), t = b / se
    return { name: j ? names[j - 1] : 'Constante', b, se, t, p: tP2(t, n - p), ci: [b - q * se, b + q * se] as [number, number] }
  })
  const r2 = 1 - rss / tss, f = ((tss - rss) / k) / s2
  return { coef, r2, adjR2: 1 - (1 - r2) * (n - 1) / (n - p), f, fp: fP(f, k, n - p), n, k, fitted, resid, sigma: Math.sqrt(s2) }
}

/** Facteur d'inflation de la variance de chaque prédicteur : 1 / (1 − R²) de sa régression sur les autres. */
export function vif(X: number[][], names: string[]) {
  return X.map((col, j) => {
    const others = X.filter((_, k) => k !== j)
    const m = others.length ? ols(col, others, names.filter((_, k) => k !== j)) : null
    return { name: names[j], vif: m ? 1 / Math.max(1e-9, 1 - m.r2) : 1 }
  })
}

/** Format d'une p-valeur à la française. */
export const fmtP = (p: number) => (p < 0.001 ? '< 0,001' : p.toLocaleString('fr-FR', { maximumFractionDigits: 3, minimumFractionDigits: 3 }))

/** Durbin-Watson : autour de 2, pas d'autocorrélation des résidus ; vers 0, autocorrélation positive. */
export function durbinWatson(e: number[]) {
  let num = 0
  for (let i = 1; i < e.length; i++) num += (e[i] - e[i - 1]) ** 2
  return num / sum(e.map((v) => v * v))
}

/** Jarque-Bera : normalité des résidus à partir de l'asymétrie et de l'aplatissement. */
export function jarqueBera(e: number[]) {
  const s = skewness(e), k = kurtosis(e), jb = (e.length / 6) * (s * s + (k * k) / 4)
  return { jb, p: chi2P(jb, 2) }
}

/** Breusch-Pagan (version studentisée de Koenker) : variance des résidus liée aux valeurs ajustées. */
export function breuschPagan(e: number[], fitted: number[]) {
  const m = ols(e.map((v) => v * v), [fitted], ['ajusté'])
  const lm = m ? e.length * m.r2 : 0
  return { lm, p: chi2P(lm, 1) }
}

/** « p = 0,012 » ou « p < 0,001 ». */
export const pTxt = (p: number) => (p < 0.001 ? 'p < 0,001' : `p = ${fmtP(p)}`)
