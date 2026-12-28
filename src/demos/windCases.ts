import { gauss, rng } from '../lib/util'
import {
  auc, boost, brier, forest, gp, holt, knn, lagged, linear, logit, mlp, naive, poly, quantile, rmse, sarima, sigmoid, snaive, tree,
  type Model, type TS, type Vec,
} from '../lib/ml'
import type { MId } from '../data/mlModels'

// ────────────────────────────────────────────────────────────────
//  NEUF QUESTIONS SUR LE VENT, NEUF JEUX DE DONNÉES À PRÉDIRE.
//  Données simulées (formes réalistes, chiffres fictifs). Chaque
//  modèle est réellement entraîné dans le navigateur, sur la partie
//  « entraînement », puis noté sur la partie « test » qu'il n'a pas vue.
// ────────────────────────────────────────────────────────────────

export type Kind = 'curve' | 'time' | 'clf'
export type Band = { y: number; lo: number; hi: number }
export type Out = {
  score: number
  /** part des points de test dans la bande à 80 % */
  cover?: number
  sub?: string
  line?: (Band & { x: number })[]
  fc?: Band[]
  grid?: number[][]
}
export type WCase = {
  id: string
  label: string
  q: string
  lesson: string
  kind: Kind
  unit: string
  metric: string
  higher?: boolean
  models: MId[]
  pick: MId
  pickWhy: string
  notes: Partial<Record<MId, string>>
  axes: { x: string; y: string; x0: number; x1: number; y0: number; y1: number }
  /** points affichés : x, y, rôle */
  pts: { x: number; y: number; test?: boolean; c?: number }[]
  /** pour les séries : valeurs observées sur la période de test, et index de coupure */
  split?: number
  zone?: { x0: number; x1: number; label: string }
  run: (m: MId) => Out
  /** série à confier à Timestral (historique), horizon */
  ts?: { y: number[]; h: number; x0: number; dx: number }
}

/* ─────────── Physique d'une éolienne de 3 MW ─────────── */
export const pcurve = (v: number) => (v < 3 || v > 25 ? 0 : v >= 12.5 ? 3 : 3 * ((v - 3) / 9.5) ** 2 * (3 - 2 * ((v - 3) / 9.5)))

/* ─────────── Fabrique de modèles ─────────── */
const sub = <T,>(a: T[], n: number) => (a.length <= n ? a : a.filter((_, i) => i % Math.ceil(a.length / n) === 0))
function fitReg(m: MId, X: Vec[], y: number[]): Model {
  switch (m) {
    case 'linear': return linear(X, y)
    case 'poly': return poly(X, y, X[0].length > 1 ? 3 : 5)
    case 'sigmoid': return sigmoid(X, y)
    case 'knn': return knn(X, y, 9)
    case 'tree': return tree(X, y, 5, 6)
    case 'forest': return forest(X, y, 40, 9, 3)
    case 'xgb': return boost(X, y, 150, 0.08, 3, 5)
    case 'mlp': return mlp(X, y, 16, 400, 0.02)
    case 'gp': return gp(sub(X, 200), sub(y, 200))
    case 'logit': return logit(X, y)
    default: return linear(X, y)
  }
}

/** Ajuste, évalue et dessine un modèle de régression « x → y ». */
function runCurve(m: MId, X: Vec[], y: number[], tr: boolean[], grid: number[], toX: (g: number) => Vec, toY = (p: number, _g: number) => p): Out {
  const Xtr = X.filter((_, i) => tr[i]), ytr = y.filter((_, i) => tr[i])
  const Xte = X.filter((_, i) => !tr[i]), yte = y.filter((_, i) => !tr[i])
  // Calibration de la bande : on réentraîne sur 80 % de l'entraînement, résidus sur les 20 % restants.
  const cal = Xtr.map((_, i) => i % 5 === 0)
  const mc = fitReg(m, Xtr.filter((_, i) => !cal[i]), ytr.filter((_, i) => !cal[i]))
  const res = Xtr.filter((_, i) => cal[i]).map((x, i) => Math.abs(mc.predict(x) - ytr.filter((_, k) => cal[k])[i]))
  const half = quantile(res, 0.8)
  const mod = fitReg(m, Xtr, ytr)
  const wAt = (x: Vec) => (mod.std && m === 'gp' ? 1.28 * mod.std(x) : half)
  const p = Xte.map((x) => mod.predict(x))
  return {
    score: rmse(p, yte),
    cover: Xte.filter((x, i) => Math.abs(p[i] - yte[i]) <= wAt(x)).length / Xte.length,
    line: grid.map((g) => {
      const x = toX(g), v = mod.predict(x), w = wAt(x)
      return { x: g, y: toY(v, g), lo: toY(v - w, g), hi: toY(v + w, g) }
    }),
  }
}

/** Série temporelle : coupe à n − h, prévoit h pas, bande tirée d'un test rétrospectif à n − 2h. */
function runTime(m: MId, y: number[], h: number, opt: { s?: number; lags?: number; exo?: Vec[] }): Out {
  const n = y.length
  const make = (hist: number[], from: number): number[] => {
    const s = opt.s ?? 0
    let ts: TS | null = null
    if (m === 'naive') ts = naive(hist)
    else if (m === 'snaive') ts = snaive(hist, s || 1)
    else if (m === 'holt') ts = holt(hist, s)
    else if (m === 'sarima') ts = sarima(hist, s, 3)
    else if (m === 'trend') { const t = hist.map((_, i) => [i]), lm = linear(t, hist); return Array.from({ length: h }, (_, i) => lm.predict([hist.length + i])) }
    if (ts) return ts.forecast(h)
    if (opt.exo) {
      const X = opt.exo.slice(0, from), mod = fitReg(m, X, hist)
      return opt.exo.slice(from, from + h).map((x) => mod.predict(x))
    }
    return lagged(hist, (X, t) => fitReg(m, X, t), opt.lags ?? 6, s).forecast(h)
  }
  const bt = make(y.slice(0, n - 2 * h), n - 2 * h), truthBt = y.slice(n - 2 * h, n - h)
  let acc = 0
  const w = bt.map((v, i) => { acc += (v - truthBt[i]) ** 2; return 1.28 * Math.sqrt(acc / (i + 1)) })
  const fc = make(y.slice(0, n - h), n - h), truth = y.slice(n - h)
  const band = fc.map((v, i) => ({ y: v, lo: v - w[i], hi: v + w[i] }))
  return { score: rmse(fc, truth), cover: band.filter((b, i) => truth[i] >= b.lo && truth[i] <= b.hi).length / h, fc: band }
}

/* ═════════════ Les cas ═════════════ */
function caseCurve(): WCase {
  const r = rng(7)
  const X: Vec[] = [], y: number[] = [], tr: boolean[] = []
  for (let i = 0; i < 260; i++) {
    const v = Math.min(24, Math.abs(8 + gauss(r) * 4.2))
    let p = pcurve(v) + gauss(r) * (0.06 + 0.12 * Math.sin(Math.min(1, Math.max(0, (v - 3) / 9.5)) * Math.PI))
    if (r() < 0.06) p = Math.min(p, 1.6) // bridage acoustique
    X.push([v]); y.push(Math.max(0, Math.min(3.1, p))); tr.push(i % 4 !== 0)
  }
  const grid = Array.from({ length: 97 }, (_, i) => i / 4)
  return {
    id: 'courbe', label: 'Courbe de puissance', q: 'Combien produit l’éolienne pour un vent donné ?',
    lesson: 'Quand la physique donne la forme, un modèle simple fait jeu égal avec le machine learning',
    kind: 'curve', unit: 'MW', metric: 'Erreur quadratique moyenne sur le test, en MW',
    models: ['linear', 'poly', 'sigmoid', 'knn', 'tree', 'forest', 'xgb', 'mlp', 'gp'], pick: 'sigmoid',
    pickWhy: 'Trois paramètres qui ont un sens (puissance nominale, vent à mi-puissance, raideur), une courbe plausible même au-delà des données, et une précision au niveau des meilleurs modèles d’apprentissage. Le boosting sert de contrôle pour repérer les écarts (bridage, givre).',
    notes: {
      linear: 'Une droite dans une courbe en S : sous-estime au milieu, prévoit une production négative à vent faible et infinie à vent fort.',
      poly: 'Suit le S au centre, mais ondule sur le plateau et part en vrille au-delà de 20 m/s, là où il y a peu de points.',
      sigmoid: 'La forme imposée colle à la physique ; seuls les points bridés (sous la courbe) lui échappent, ce qui est plutôt une qualité.',
      knn: 'Suit fidèlement les données, mais la courbe est bruitée et plate aux extrémités.',
      tree: 'Un escalier : la précision dépend du nombre de marches, la forme n’a rien de physique.',
      forest: 'L’escalier se lisse en moyennant 40 arbres ; très bon score, plateau correct.',
      xgb: 'Très précis au cœur des données, légèrement en escalier ; il apprend aussi une partie du bridage.',
      mlp: 'Une courbe douce et précise, mais il a fallu 400 passes d’entraînement pour trois paramètres d’information.',
      gp: 'Courbe douce et précise là où il y a des points. Au-delà de 17 m/s, faute de données, il revient vers la moyenne et sous-estime le plateau, mais sa bande s’élargit : il signale lui-même qu’il ne sait pas.',
    },
    axes: { x: 'Vitesse du vent (m/s)', y: 'Puissance (MW)', x0: 0, x1: 24, y0: -0.4, y1: 3.5 },
    pts: X.map((x, i) => ({ x: x[0], y: y[i], test: !tr[i] })),
    run: (m) => runCurve(m, X, y, tr, grid, (g) => [g]),
  }
}

function caseWake(): WCase {
  const r = rng(11)
  const X: Vec[] = [], y: number[] = [], tr: boolean[] = []
  for (let i = 0; i < 320; i++) {
    const v = 4 + r() * 11, d = r() * 360
    const loss = 0.38 * Math.exp(-((((d - 225 + 540) % 360 - 180) / 16) ** 2))
    X.push([v, d]); y.push(Math.max(0, pcurve(v) * (1 - loss) + gauss(r) * 0.08)); tr.push(i % 4 !== 0)
  }
  const grid = Array.from({ length: 73 }, (_, i) => i * 5)
  const pts = X.map((x, i) => ({ x: x[1], y: pcurve(x[0]) > 0.5 ? y[i] / pcurve(x[0]) : NaN, test: !tr[i] })).filter((p) => Number.isFinite(p.y))
  return {
    id: 'sillage', label: 'Effet de sillage', q: 'Quel rendement selon la direction du vent, quand une autre éolienne est devant ?',
    lesson: 'Les arbres captent ce que les régressions ne voient pas : un creux étroit qui dépend de deux variables à la fois',
    kind: 'curve', unit: 'MW', metric: 'Erreur quadratique moyenne sur la production, en MW',
    models: ['linear', 'poly', 'knn', 'tree', 'forest', 'xgb', 'mlp', 'gp'], pick: 'xgb',
    pickWhy: 'Le creux de sillage (vent de sud-ouest, vers 225°) est une interaction : il dépend de la direction et n’existe que si l’éolienne produit. Le boosting le capte avec des données de taille réaliste, et l’analyse SHAP montre ensuite quels secteurs coûtent le plus.',
    notes: {
      linear: 'Rendement presque plat : une somme de deux effets en ligne droite ne peut pas creuser un trou à 225°.',
      poly: 'Une vague molle sur 360° : le creux est dilué, et la périodicité de la direction (0° = 360°) lui échappe.',
      knn: 'Voit le creux, mais bruité : les voisins mélangent des vitesses différentes.',
      tree: 'Trouve le secteur à risque en quelques coupes, au prix de marches brutales.',
      forest: 'Creux bien placé et bien dosé, bords adoucis par la moyenne.',
      xgb: 'Le creux le plus net, à la bonne profondeur : la correction d’erreurs successives isole précisément le secteur.',
      mlp: 'Capte le creux s’il a assez de neurones ; plus lent et moins stable d’un entraînement à l’autre.',
      gp: 'Bonne forme, mais il lisse un peu trop le creux étroit avec ce réglage de noyau.',
    },
    axes: { x: 'Direction du vent (°)', y: 'Rendement (production / courbe théorique)', x0: 0, x1: 360, y0: 0.3, y1: 1.3 },
    pts,
    run: (m) => runCurve(m, X, y, tr, grid, (g) => [9, g], (p) => p / pcurve(9)),
  }
}

function caseDayAhead(): WCase {
  const r = rng(21), n = 24 * 21, h = 48
  let w = 8
  const wind: number[] = [], fcw: number[] = [], y: number[] = [], exo: Vec[] = []
  for (let t = 0; t < n; t++) {
    const hour = t % 24
    w = Math.max(0.5, 0.95 * w + 0.05 * (8.5 + 1.4 * Math.sin(((hour - 9) / 24) * 2 * Math.PI)) + gauss(r) * 1.05)
    wind.push(w)
    const f = Math.max(0, w + gauss(r) * 0.6)
    fcw.push(f)
    const day = Math.floor(t / 24) % 7, cap = day >= 5 && hour >= 11 && hour <= 16 ? 6 : 12 // bridage réseau le week-end à midi
    y.push(Math.max(0, Math.min(cap, pcurve(w) * 4) + gauss(r) * 0.25)) // parc de 4 machines, 12 MW
    exo.push([f, hour, day >= 5 ? 1 : 0])
  }
  const from = n - 24 * 5
  return {
    id: 'lendemain', label: 'Production du lendemain', q: 'Combien le parc produira-t-il demain et après-demain, heure par heure ?',
    lesson: 'Une bonne variable explicative vaut mieux que le meilleur modèle de série temporelle',
    kind: 'time', unit: 'MW', metric: 'Erreur quadratique moyenne sur les 48 heures de test, en MW',
    models: ['naive', 'snaive', 'holt', 'sarima', 'linear', 'knn', 'forest', 'xgb', 'mlp', 'timestral'], pick: 'xgb',
    pickWhy: 'La production de demain dépend d’abord du vent prévu par la météo, à travers la courbe en S, puis du calendrier : le week-end à midi, le réseau impose un bridage à 6 MW. Le boosting combine vent prévu, heure et jour en règles imbriquées, s’entraîne en secondes et se réexplique facilement. Les modèles qui ne lisent que l’historique, même un modèle de fondation, ne peuvent pas deviner un coup de vent annoncé.',
    notes: {
      naive: 'Recopie la dernière heure sur deux jours : correct pour l’heure suivante, faux ensuite.',
      snaive: 'Recopie la veille : le vent n’a pas de rendez-vous quotidien, l’erreur est forte.',
      holt: 'Lisse l’historique et prolonge un cycle journalier qui n’existe presque pas.',
      sarima: 'Capte l’inertie des premières heures, puis revient à la moyenne.',
      linear: 'Utilise le vent prévu, mais en ligne droite : il rate le seuil de démarrage, le plateau et le bridage du week-end.',
      knn: 'Trouve des heures passées avec un vent prévu semblable : bonne forme, un peu bruitée.',
      forest: 'Apprend la courbe en S et le bridage : très bon, plateau un peu écrasé.',
      xgb: 'Suit les coups de vent annoncés, les creux, et coupe net à 6 MW le week-end à midi.',
      mlp: 'Bon sur la courbe en S, plus hésitant sur le bridage, qui est une règle en escalier ; plus long à régler.',
      timestral: 'Zero-shot sur l’historique seul : une fourchette honnête qui s’élargit, mais aucune information sur la météo à venir.',
    },
    axes: { x: 'Heures', y: 'Production du parc (MW)', x0: from, x1: n, y0: -1, y1: 13.5 },
    pts: y.map((v, t) => ({ x: t, y: v, test: t >= n - h })).slice(from),
    split: n - h,
    run: (m) => runTime(m, y, h, { s: 24, lags: 6, exo: ['linear', 'knn', 'forest', 'xgb', 'mlp'].includes(m) ? exo : undefined }),
    ts: { y: y.slice(0, n - h), h, x0: n - h, dx: 1 },
  }
}

function caseShort(): WCase {
  const r = rng(5), n = 6 * 24 * 4, h = 36
  let w = 9, base = 9
  const y: number[] = []
  for (let t = 0; t < n; t++) {
    base += gauss(r) * 0.05
    w = base + 0.95 * (w - base) + gauss(r) * 0.45
    y.push(Math.max(0, w))
  }
  const from = n - 6 * 12
  return {
    id: 'court', label: 'Vent dans l’heure', q: 'Quel vent dans 10 minutes, 1 heure, 6 heures ?',
    lesson: 'À très court terme, la persistance est un adversaire redoutable : il faut la battre avant de célébrer',
    kind: 'time', unit: 'm/s', metric: 'Erreur quadratique moyenne sur 6 heures (36 pas de 10 min), en m/s',
    models: ['naive', 'holt', 'sarima', 'knn', 'forest', 'xgb', 'mlp', 'timestral'], pick: 'sarima',
    pickWhy: 'Le vent à 10 minutes a une forte inertie : la dernière mesure contient presque toute l’information. Un modèle autorégressif ajoute juste ce qu’il faut (le retour progressif vers la moyenne) et donne des intervalles propres. Les modèles d’apprentissage n’ont rien de plus à apprendre ici.',
    notes: {
      naive: 'Très difficile à battre sur la première heure ; ne sait pas que le vent revient vers sa moyenne.',
      holt: 'Proche de la persistance, avec une tendance qui peut s’emballer.',
      sarima: 'Persistance plus retour vers la moyenne : le comportement physique du vent à cette échelle.',
      knn: 'Les situations passées semblables divergent vite : prévision bruitée.',
      forest: 'Converge vers la moyenne des cas connus ; plafonne sur les valeurs fortes.',
      xgb: 'Fait jeu égal sur les premiers pas, puis dérive en prévision récursive.',
      mlp: 'Rien de non linéaire à apprendre : il ajoute surtout de la variance.',
      timestral: 'Excellent réflexe zero-shot : médiane proche de la persistance et fourchette qui s’ouvre avec l’horizon.',
    },
    axes: { x: 'Pas de 10 minutes', y: 'Vent (m/s)', x0: from, x1: n, y0: 0, y1: 18 },
    pts: y.map((v, t) => ({ x: t, y: v, test: t >= n - h })).slice(from),
    split: n - h,
    run: (m) => runTime(m, y, h, { lags: 6 }),
    ts: { y: y.slice(0, n - h), h, x0: n - h, dx: 1 },
  }
}

function caseMonthly(): WCase {
  const r = rng(13), n = 120, h = 24
  const y: number[] = []
  let yf = 1
  for (let t = 0; t < n; t++) {
    if (t % 12 === 0) yf = 1 + gauss(r) * 0.06
    const season = 1 + 0.38 * Math.cos(((t % 12) / 12) * 2 * Math.PI)
    y.push(Math.max(0, 2600 * season * yf * (1 + t * 0.0012) + gauss(r) * 190))
  }
  return {
    id: 'mensuel', label: 'Productible mensuel', q: 'Combien produira le parc chaque mois des deux prochaines années ?',
    lesson: 'Sur une série régulière et saisonnière, les méthodes statistiques classiques restent la référence',
    kind: 'time', unit: 'MWh', metric: 'Erreur quadratique moyenne sur 24 mois de test, en MWh',
    models: ['snaive', 'trend', 'holt', 'sarima', 'forest', 'xgb', 'mlp', 'timestral'], pick: 'holt',
    pickWhy: 'Dix ans de données mensuelles, une saison hiver / été très marquée, une légère croissance : c’est exactement le terrain du lissage exponentiel. Il est rapide, lisible (niveau, tendance, saison) et ne sur-apprend pas sur 120 points.',
    notes: {
      snaive: 'Recopie l’année dernière, y compris si elle était exceptionnelle.',
      trend: 'Une droite au milieu des saisons : la moyenne est juste, chaque mois est faux.',
      holt: 'Niveau, tendance et saison mis à jour en continu : la forme et l’amplitude sont justes.',
      sarima: 'Très proche de Holt-Winters, avec un cadre statistique plus formel.',
      forest: 'Apprend la saison grâce aux retards, mais ne peut pas prolonger la croissance.',
      xgb: 'Même limite que la forêt : il ne sait pas extrapoler une tendance.',
      mlp: '120 points pour un réseau : il hésite entre apprendre la saison et apprendre le bruit.',
      timestral: 'Reconnaît seul la saison annuelle et donne une fourchette, sans aucun entraînement.',
    },
    axes: { x: 'Mois', y: 'Production (MWh)', x0: 48, x1: n, y0: 0, y1: 4600 },
    pts: y.map((v, t) => ({ x: t, y: v, test: t >= n - h })).slice(48),
    split: n - h,
    run: (m) => runTime(m, y, h, { s: 12, lags: 12 }),
    ts: { y: y.slice(0, n - h), h, x0: n - h, dx: 1 },
  }
}

function caseBearing(): WCase {
  const r = rng(31), n = 300, h = 80
  const y: number[] = [], exo: Vec[] = []
  let pw = 1.3
  for (let t = 0; t < n; t++) {
    pw = Math.max(0, Math.min(3, 0.75 * pw + 0.25 * 1.3 + gauss(r) * 0.4))
    const amb = 9 + 11 * Math.cos(((t - 265) / 365) * 2 * Math.PI) + (t > 236 && t < 262 ? 5 : 0) + gauss(r) * 2
    const p = pw
    const fault = t > n - 22 ? (t - (n - 22)) * 0.45 : 0
    exo.push([p, amb]); y.push(22 + 0.65 * amb + 8.5 * p + gauss(r) * 0.9 + fault)
  }
  return {
    id: 'roulement', label: 'Roulement de génératrice', q: 'Quelle température devrait avoir le roulement ? Et que signifie l’écart ?',
    lesson: 'Les arbres n’extrapolent pas : entraînés en hiver, ils sont perdus en été',
    kind: 'time', unit: '°C', metric: 'Erreur quadratique moyenne sur la période de test, en °C',
    models: ['linear', 'poly', 'knn', 'tree', 'forest', 'xgb', 'mlp', 'gp'], pick: 'linear',
    pickWhy: 'La température dépend presque linéairement de la puissance et de la température extérieure. L’été du test est plus chaud que tout l’entraînement : seule la régression linéaire prolonge correctement la relation. L’écart entre la mesure et cette prévision « normale » devient l’alarme de maintenance : la dérive des 3 dernières semaines saute aux yeux.',
    notes: {
      linear: 'Prolonge la relation au-delà des températures connues : la prévision reste juste en été, et la panne ressort nettement.',
      poly: 'Suit l’entraînement, puis ses termes au cube s’emballent dès qu’on sort de la plage connue.',
      knn: 'Ne trouve aucun voisin à 28 °C : il recopie les jours les plus chauds connus et sous-estime.',
      tree: 'Plafonne à la dernière marche apprise : écart systématique tout l’été.',
      forest: 'Même plafond que l’arbre, juste plus lisse : il prendrait l’été pour une panne.',
      xgb: 'Excellent sur l’entraînement, aveugle au-delà : fausses alarmes garanties.',
      mlp: 'Prolonge mieux que les arbres grâce à ses fonctions continues, mais sans garantie.',
      gp: 'Revient vers la moyenne loin des données, et sa bande s’élargit : il signale au moins son doute.',
    },
    axes: { x: 'Jours', y: 'Température du roulement (°C)', x0: 120, x1: n, y0: 20, y1: 70 },
    pts: y.map((v, t) => ({ x: t, y: v, test: t >= n - h })).slice(120),
    split: n - h,
    zone: { x0: n - 22, x1: n, label: 'dérive : roulement à inspecter' },
    run: (m) => {
      const o = runTime(m, y, h, { exo })
      const fc = o.fc!, truth = y.slice(n - h)
      // le score ignore les jours de panne : on mesure la qualité du modèle « normal »
      const k = h - 22
      return { ...o, score: rmse(fc.slice(0, k).map((b) => b.y), truth.slice(0, k)), cover: fc.slice(0, k).filter((b, i) => truth[i] >= b.lo && truth[i] <= b.hi).length / k }
    },
  }
}

function caseIce(): WCase {
  const r = rng(41)
  const X: Vec[] = [], y: number[] = [], tr: boolean[] = []
  for (let i = 0; i < 700; i++) {
    const T = -10 + r() * 20, H = 50 + r() * 50
    const p = (1 / (1 + Math.exp(-(H - 88) / 2.5))) * Math.exp(-((((T + 2.5) / 2.6) ** 2)))
    X.push([T, H]); y.push(r() < p ? 1 : 0); tr.push(i % 10 >= 3)
  }
  const GX = 40, GY = 25
  return {
    id: 'givre', label: 'Risque de givre', q: 'Les pales vont-elles givrer cette nuit ?',
    lesson: 'Une frontière en îlot est invisible pour un modèle linéaire, mais une règle simple la capte très bien',
    kind: 'clf', unit: '', metric: 'Score de Brier sur le test (plus bas = mieux)',
    models: ['logit', 'knn', 'tree', 'forest', 'xgb', 'mlp'], pick: 'tree',
    pickWhy: 'Le givre se forme dans une bande étroite : entre −6 et +1 °C environ, et seulement avec une humidité proche de la saturation. Ni trop froid, ni trop chaud. Un arbre peu profond découpe exactement ce rectangle, fait aussi bien que les modèles complexes, et sa règle se recopie telle quelle dans la consigne d’exploitation : si la température et l’humidité tombent dans la case, on lance le dégivrage.',
    notes: {
      logit: 'Ne sait tracer qu’une frontière droite : « plus humide = plus de givre », quelle que soit la température. Il rate la borne froide.',
      knn: 'Dessine l’îlot, avec des contours dentelés là où les points sont rares.',
      tree: 'Un rectangle (« entre −6 et +1 °C et humidité au-dessus de 88 % ») : la forme réelle du risque, et une règle que tout le monde peut appliquer.',
      forest: 'Îlot bien placé, probabilités prudentes sur les bords.',
      xgb: 'Des probabilités plus nuancées sur les bords, mais aucun gain de score ici : la complexité ne paie pas.',
      mlp: 'Une forme douce et juste, mais il faut beaucoup de passes pour y arriver.',
    },
    axes: { x: 'Température (°C)', y: 'Humidité relative (%)', x0: -10, x1: 10, y0: 50, y1: 100 },
    pts: X.map((x, i) => ({ x: x[0], y: x[1], test: !tr[i], c: y[i] })),
    run: (m) => {
      const Xtr = X.filter((_, i) => tr[i]), ytr = y.filter((_, i) => tr[i])
      const Xte = X.filter((_, i) => !tr[i]), yte = y.filter((_, i) => !tr[i])
      const mod = fitReg(m, Xtr, ytr), cl = (v: number) => Math.min(1, Math.max(0, v))
      const p = Xte.map((x) => cl(mod.predict(x)))
      const grid = Array.from({ length: GY }, (_, j) => Array.from({ length: GX }, (_, i) => cl(mod.predict([-10 + (i + 0.5) * (20 / GX), 50 + (j + 0.5) * (50 / GY)]))))
      return { score: brier(p, yte), sub: `AUC ${auc(p, yte).toFixed(2)}`, grid }
    },
  }
}

function caseMcp(): WCase {
  const r = rng(17)
  const X: Vec[] = [], y: number[] = [], tr: boolean[] = []
  for (let d = 0; d < 365; d++) {
    const era = Math.max(0.5, 6.2 + 1.6 * Math.cos((d / 365) * 2 * Math.PI) + gauss(r) * 2.1)
    X.push([era]); y.push(Math.max(0, 1.12 * era + 0.35 + gauss(r) * 1.05)); tr.push(d < 245)
  }
  const grid = Array.from({ length: 61 }, (_, i) => i * 0.25)
  return {
    id: 'mcp', label: 'Vent de long terme (MCP)', q: 'Un an de mât de mesure suffit-il à connaître le vent des 20 prochaines années ?',
    lesson: 'Beaucoup de bruit, une relation simple : le modèle le plus simple gagne',
    kind: 'curve', unit: 'm/s', metric: 'Erreur quadratique moyenne sur les 4 mois de test, en m/s',
    models: ['linear', 'poly', 'knn', 'tree', 'forest', 'xgb', 'mlp', 'gp'], pick: 'linear',
    pickWhy: 'On relie le mât (un an) à la réanalyse ERA5 (plus de 40 ans) : c’est la méthode MCP, mesurer, corréler, prédire. La relation est presque une droite noyée dans le bruit journalier. Tout modèle plus souple apprend le bruit des huit premiers mois et se trompe sur les quatre suivants. En pratique, on utilise la variante « rapport de variance » pour préserver la dispersion du vent et un P90 bancable.',
    notes: {
      linear: 'Deux paramètres, estimés sur 245 jours : stable, et extrapolable aux 40 ans de réanalyse.',
      poly: 'Se tord aux extrémités pour suivre quelques jours de tempête.',
      knn: 'Suit le bruit : courbe en dents de scie, un peu moins bonne sur le test.',
      tree: 'Escalier arbitraire : chaque marche est un accident des données d’entraînement.',
      forest: 'Lisse l’escalier, mais reste derrière la droite.',
      xgb: 'Apprend des détails qui ne se répètent pas : aucun gain sur le test.',
      mlp: 'Retrouve presque une droite… après beaucoup d’efforts.',
      gp: 'Proche de la droite, avec une bande honnête aux vents forts.',
    },
    axes: { x: 'Vent ERA5 au point de grille (m/s)', y: 'Vent mesuré au mât (m/s)', x0: 0, x1: 15, y0: 0, y1: 19 },
    pts: X.map((x, i) => ({ x: x[0], y: y[i], test: !tr[i] })),
    run: (m) => runCurve(m, X, y, tr, grid, (g) => [g]),
  }
}

function casePrice(): WCase {
  const r = rng(23)
  const X: Vec[] = [], y: number[] = [], tr: boolean[] = []
  for (let i = 0; i < 360; i++) {
    const s = Math.min(0.85, Math.max(0, 0.32 + gauss(r) * 0.18)), d = 45 + r() * 30
    const resid = d * (1 - s)
    X.push([s * 100, d]); y.push(150 / (1 + Math.exp(-(resid - 30) / 2.2)) - 20 + gauss(r) * 9); tr.push(i % 4 !== 0)
  }
  const grid = Array.from({ length: 43 }, (_, i) => i * 2)
  return {
    id: 'prix', label: 'Prix et cannibalisation', q: 'Que vaut un MWh éolien quand tout le monde produit en même temps ?',
    lesson: 'Une courbe lisse qui naît d’une interaction entre deux variables : le terrain du réseau de neurones',
    kind: 'curve', unit: '€/MWh', metric: 'Erreur quadratique moyenne sur le test, en €/MWh',
    models: ['linear', 'poly', 'knn', 'tree', 'forest', 'xgb', 'mlp', 'gp'], pick: 'mlp',
    pickWhy: 'Le prix dépend de la consommation restante une fois l’éolien et le solaire servis, c’est-à-dire du produit de deux variables (demande × part non renouvelable). Au-dessus d’un seuil, les centrales chères fixent le prix ; en dessous, il s’effondre jusqu’à devenir négatif. Le réseau de neurones apprend cette interaction comme une surface lisse, là où les arbres l’approchent par paliers. Un analyste ferait encore mieux en fabriquant directement la variable « demande résiduelle » : un simple modèle sur cette variable suffirait.',
    notes: {
      linear: 'Une pente moyenne : il ne voit ni l’effondrement, ni les prix négatifs.',
      poly: 'Courbe le bon sens, mais rate le plateau des prix hauts et la falaise.',
      knn: 'Retrouve la falaise, avec du bruit.',
      tree: 'Trouve le seuil en une coupe : la règle « au-delà d’une certaine part d’éolien et de solaire, prix bas » se lit directement, mais en escalier.',
      forest: 'Bonne falaise, prix négatifs adoucis ; les paliers restent visibles.',
      xgb: 'Seuil et plateau bien placés, mais l’interaction est approchée par paliers : un peu moins précis que le réseau.',
      mlp: 'Une seule surface lisse qui suit la falaise et le plateau : la meilleure erreur, pour un coût d’entraînement qui reste ici modeste.',
      gp: 'Forme correcte, incertitude qui s’ouvre au-delà de 70 % d’éolien et solaire, où les heures sont rares.',
    },
    axes: { x: 'Part de l’éolien et du solaire dans la demande (%)', y: 'Prix spot (€/MWh)', x0: 0, x1: 85, y0: -45, y1: 150 },
    pts: X.map((x, i) => ({ x: x[0], y: y[i], test: !tr[i] })),
    run: (m) => runCurve(m, X, y, tr, grid, (g) => [g, 60]),
  }
}

let cache: WCase[] | null = null
export function windCases(): WCase[] {
  if (!cache) cache = [caseCurve(), caseWake(), caseDayAhead(), caseShort(), caseMonthly(), caseBearing(), caseIce(), caseMcp(), casePrice()]
  return cache
}
