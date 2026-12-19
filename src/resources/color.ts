// Outils de couleur : conversions OKLCH, contraste WCAG, simulation du daltonisme,
// et une bibliothèque de palettes réfléchies (nommées + harmonies générées).
import { rng } from '../lib/util'

export type RGB = [number, number, number]
export const hex2rgb = (h: string): RGB => { const m = h.replace('#', '').match(/.{2}/g)!; return m.map((x) => parseInt(x, 16) / 255) as RGB }
export const rgb2hex = (c: RGB) => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const gam = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)

export function hex2oklch(h: string): [number, number, number] {
  const [r, g, b] = hex2rgb(h).map(lin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360]
}
function oklch2rgb(L: number, C: number, H: number): RGB {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}
/** OKLCH → hex, en réduisant la chroma jusqu'à rentrer dans le gamut sRGB. */
export function oklch(L: number, C: number, H: number) {
  let c = C
  for (let i = 0; i < 24; i++) {
    const rgb = oklch2rgb(L, c, H)
    if (rgb.every((v) => v >= -0.001 && v <= 1.001)) return rgb2hex(rgb)
    c *= 0.9
  }
  return rgb2hex(oklch2rgb(L, 0, H))
}

export const luminance = (h: string) => { const [r, g, b] = hex2rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
export const inkOn = (bg: string) => (contrast(bg, '#111111') >= contrast(bg, '#ffffff') ? '#111111' : '#ffffff')

/** Simulation des déficiences de la vision des couleurs (Viénot, Brettel, Mollon 1999). */
export type Vision = 'normal' | 'protan' | 'deutan' | 'tritan' | 'achro'
const MAT: Record<Exclude<Vision, 'normal' | 'achro'>, number[]> = {
  protan: [0.11238, 0.88762, 0, 0.11238, 0.88762, 0, 0.00401, -0.00401, 1],
  deutan: [0.29275, 0.70725, 0, 0.29275, 0.70725, 0, -0.02234, 0.02234, 1],
  tritan: [1, 0.14461, -0.14461, 0, 0.85924, 0.14076, 0, 0.85924, 0.14076],
}
export function simulate(h: string, v: Vision) {
  if (v === 'normal' || !/^#[0-9a-f]{6}$/i.test(h)) return h
  const [r, g, b] = hex2rgb(h).map(lin)
  if (v === 'achro') { const y = 0.2126 * r + 0.7152 * g + 0.0722 * b; return rgb2hex([gam(y), gam(y), gam(y)]) }
  const M = MAT[v]
  return rgb2hex([gam(M[0] * r + M[1] * g + M[2] * b), gam(M[3] * r + M[4] * g + M[5] * b), gam(M[6] * r + M[7] * g + M[8] * b)])
}
export const VISIONS: { id: Vision; label: string; note: string }[] = [
  { id: 'normal', label: 'Vision typique', note: '' },
  { id: 'deutan', label: 'Deutéranopie', note: 'vert peu perçu · environ 5 % des hommes avec la deutéranomalie' },
  { id: 'protan', label: 'Protanopie', note: 'rouge peu perçu · environ 1 % des hommes' },
  { id: 'tritan', label: 'Tritanopie', note: 'bleu-jaune · très rare' },
  { id: 'achro', label: 'Niveaux de gris', note: 'impression noir et blanc, ou achromatopsie' },
]

/** Écart perceptuel entre deux couleurs (distance dans OKLab, ×100). */
export function deltaE(a: string, b: string) {
  const [l1, c1, h1] = hex2oklch(a), [l2, c2, h2] = hex2oklch(b)
  const a1 = c1 * Math.cos((h1 * Math.PI) / 180), b1 = c1 * Math.sin((h1 * Math.PI) / 180)
  const a2 = c2 * Math.cos((h2 * Math.PI) / 180), b2 = c2 * Math.sin((h2 * Math.PI) / 180)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2) * 100
}

/* ─────────── Noms de couleurs (pour l'affichage) ─────────── */
const NAMES: [string, string][] = [
  ['Noir de carbone', '#111111'], ['Anthracite', '#2f3437'], ['Gris ardoise', '#5b6770'], ['Gris perle', '#c9cdd2'], ['Blanc cassé', '#f4f1ea'],
  ['Or électrique', '#e8b21a'], ['Jaune soleil', '#f6d04d'], ['Moutarde', '#c99a1e'], ['Ocre', '#cc7722'], ['Ambre', '#ffbf00'],
  ['Orange brûlé', '#cc5500'], ['Corail', '#ff7f50'], ['Saumon', '#fa8072'], ['Terre cuite', '#c0603a'], ['Rouge vermillon', '#e34234'],
  ['Rouge carmin', '#960018'], ['Bordeaux', '#6d1a36'], ['Framboise', '#c72c5b'], ['Rose poudré', '#e8b4b8'], ['Rose bonbon', '#ff7aa2'],
  ['Prune', '#5e2750'], ['Violet améthyste', '#8e44ad'], ['Lavande', '#b9a8e0'], ['Indigo', '#3f3d99'], ['Bleu de Klein', '#002fa7'],
  ['Bleu électrique', '#2546d4'], ['Bleu roi', '#1f4fd1'], ['Bleu marine', '#13213f'], ['Bleu acier', '#4682b4'], ['Bleu ciel', '#87ceeb'],
  ['Bleu glacier', '#cfe6f2'], ['Pétrole', '#1b5e6b'], ['Turquoise', '#30c5c0'], ['Menthe', '#98e2c6'], ['Vert d’eau', '#b7dfcb'],
  ['Vert émeraude', '#1f8a4c'], ['Vert sapin', '#1e4d3a'], ['Vert olive', '#7a7d2c'], ['Vert anis', '#a8d14f'], ['Vert sauge', '#9caf88'],
  ['Kaki', '#8a8458'], ['Sable', '#e2cfa8'], ['Beige lin', '#ece2d0'], ['Taupe', '#8b7d70'], ['Chocolat', '#5a3825'],
  ['Cuivre', '#b87333'], ['Bronze', '#8c6a2f'], ['Crème', '#fff4d6'], ['Pêche', '#ffcba4'], ['Lilas', '#c8a2c8'],
]
export function colorName(h: string) {
  let best = NAMES[0][0], d = Infinity
  for (const [n, c] of NAMES) { const x = deltaE(h, c); if (x < d) { d = x; best = n } }
  return best
}

/* ─────────── Bibliothèque de palettes ─────────── */
export type Palette = { name: string; colors: string[]; tags: string[]; ref?: string }

const NAMED: Palette[] = [
  { name: 'Okabe-Ito', colors: ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7'], tags: ['daltonien', 'dataviz', 'référence'], ref: 'Okabe et Ito, Color Universal Design, 2002' },
  { name: 'Tableau 10', colors: ['#4E79A7', '#F28E2B', '#E15759', '#76B7B2', '#59A14F', '#EDC948', '#B07AA1'], tags: ['dataviz', 'référence'], ref: 'Palette par défaut de Tableau (2016)' },
  { name: 'Salle de contrôle', colors: ['#111111', '#2546d4', '#e8b21a', '#f1efe9', '#6f86e8'], tags: ['énergie', 'élégant', 'ce site'], ref: 'La palette de ce portfolio' },
  { name: 'Morpho irisé', colors: ['#0b1b3a', '#1c4fd8', '#3ec7e0', '#b8f1ff', '#f6f3ec'], tags: ['nuit', 'mer', 'bleu'], ref: 'Mon ancien design system' },
  { name: 'Bauhaus', colors: ['#1d1d1b', '#e63022', '#f6c90e', '#1f4fd1', '#f2ede4'], tags: ['vif', 'graphique', 'art'], ref: 'École du Bauhaus, 1919' },
  { name: 'Mondrian', colors: ['#ffffff', '#111111', '#d40920', '#1356a2', '#f7d842'], tags: ['vif', 'art'], ref: 'Piet Mondrian, compositions des années 1920' },
  { name: 'Grande vague', colors: ['#0e2a47', '#2f5d8a', '#8fb3cf', '#e9e3d1', '#c9b48a'], tags: ['mer', 'calme', 'art'], ref: 'Hokusai, vers 1831' },
  { name: 'Nymphéas', colors: ['#3f5f4b', '#7a9b76', '#a9b8d4', '#d8c8e2', '#efe6d0'], tags: ['nature', 'doux', 'art'], ref: 'Claude Monet, série des Nymphéas' },
  { name: 'Bleu Klein et or', colors: ['#002fa7', '#0a1a4f', '#d4af37', '#f5ecd2', '#111111'], tags: ['élégant', 'luxe', 'art'], ref: 'Yves Klein, IKB, 1960' },
  { name: 'Nord', colors: ['#2e3440', '#4c566a', '#88c0d0', '#a3be8c', '#ebcb8b', '#bf616a'], tags: ['nuit', 'calme', 'interface'], ref: 'Nord theme, Arctic Ice Studio' },
  { name: 'Solarized', colors: ['#002b36', '#268bd2', '#2aa198', '#b58900', '#cb4b16', '#fdf6e3'], tags: ['interface', 'référence'], ref: 'Ethan Schoonover, 2011' },
  { name: 'Viridis', colors: ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725'], tags: ['séquentiel', 'daltonien', 'référence'], ref: 'van der Walt et Smith, matplotlib, 2015' },
  { name: 'Mix électrique', colors: ['#f6c90e', '#4fb3d9', '#1f4fd1', '#59a14f', '#8c8c8c', '#d55e00'], tags: ['énergie', 'dataviz'], ref: 'Nucléaire, éolien, hydraulique, bioénergies, gaz, charbon' },
  { name: 'Forêt de pins', colors: ['#1e3a2b', '#3e6b4a', '#8aa86b', '#d9cfa6', '#7a4f2a'], tags: ['nature', 'calme'] },
  { name: 'Coucher sur la Loire', colors: ['#2b1f3d', '#6a3d6b', '#c95b5b', '#f2a65a', '#f7e2a3'], tags: ['chaud', 'doux'] },
  { name: 'Terres cuites', colors: ['#5a3825', '#c0603a', '#e09f6b', '#f1dfc4', '#7b8a6a'], tags: ['chaud', 'nature'] },
  { name: 'Glacier', colors: ['#0f2436', '#2d5873', '#6fa3bf', '#cfe6f2', '#ffffff'], tags: ['froid', 'calme', 'mer'] },
  { name: 'Néon de nuit', colors: ['#0d0d1a', '#ff2e88', '#00e5ff', '#9d4edd', '#f8f32b'], tags: ['nuit', 'vif'] },
  { name: 'Papier kraft', colors: ['#3b2f2a', '#8c6a4f', '#c8a97e', '#e8dcc4', '#2546d4'], tags: ['doux', 'élégant'] },
  { name: 'Agrumes', colors: ['#ff9f1c', '#ffbf69', '#2ec4b6', '#cbf3f0', '#ffffff'], tags: ['vif', 'chaud'] },
  { name: 'Sobriété', colors: ['#111111', '#555555', '#999999', '#dddddd', '#c8322b'], tags: ['dataviz', 'élégant'], ref: 'Gris partout, une couleur pour le message (Storytelling with Data)' },
]

const SCHEMES: { id: string; label: string; off: number[] }[] = [
  { id: 'ana', label: 'Analogue', off: [-30, -15, 0, 15, 30] },
  { id: 'comp', label: 'Complémentaire', off: [0, 0, 0, 180, 180] },
  { id: 'tri', label: 'Triade', off: [0, 0, 120, 240, 240] },
  { id: 'split', label: 'Complémentaire divisée', off: [0, 0, 150, 210, 0] },
  { id: 'mono', label: 'Monochrome', off: [0, 0, 0, 0, 0] },
]
const MOODS: { id: string; label: string; L: number[]; C: number[]; tags: string[] }[] = [
  { id: 'doux', label: 'doux', L: [0.93, 0.85, 0.76, 0.66, 0.4], C: [0.03, 0.06, 0.08, 0.07, 0.05], tags: ['doux', 'calme'] },
  { id: 'vif', label: 'vif', L: [0.97, 0.82, 0.68, 0.56, 0.28], C: [0.02, 0.15, 0.19, 0.17, 0.06], tags: ['vif'] },
  { id: 'profond', label: 'profond', L: [0.9, 0.62, 0.48, 0.36, 0.22], C: [0.02, 0.1, 0.12, 0.1, 0.05], tags: ['élégant', 'nuit'] },
]
const hueTags = (h: number) => h < 40 || h >= 345 ? ['chaud', 'rouge'] : h < 80 ? ['chaud', 'orange'] : h < 110 ? ['énergie', 'jaune', 'chaud'] : h < 170 ? ['nature', 'vert'] : h < 215 ? ['mer', 'froid'] : h < 275 ? ['froid', 'bleu', 'mer'] : ['violet', 'élégant']

function generated(): Palette[] {
  const out: Palette[] = []
  for (let h = 0; h < 360; h += 15) for (const s of SCHEMES) for (const m of MOODS) {
    const colors = s.off.map((o, i) => oklch(m.L[i], s.id === 'mono' ? m.C[i] * 1.1 : m.C[i], (h + o + 360) % 360))
    out.push({ name: `${s.label} ${m.label} · ${h}°`, colors, tags: [...m.tags, ...hueTags(h), s.label.toLowerCase()] })
  }
  return out
}
export const LIBRARY: Palette[] = [...NAMED, ...generated()]

/** « Fausse IA » : mots-clés → étiquettes, puis tirage à graine parmi les palettes compatibles. */
const LEX: [RegExp, string[]][] = [
  [/(energ|elec|soleil|solaire|or\b|dor|jaune)/, ['énergie', 'jaune']], [/(mer|ocean|eau|plage|bleu)/, ['mer', 'bleu']],
  [/(nature|foret|vert|plante|bio|ecolo)/, ['nature', 'vert']], [/(nuit|sombre|dark|noir)/, ['nuit']],
  [/(luxe|elegan|chic|premium|classe)/, ['élégant']], [/(calme|zen|doux|pastel|apais)/, ['doux', 'calme']],
  [/(vif|fun|pop|joyeu|festi|energique)/, ['vif']], [/(chaud|automne|terre|sable)/, ['chaud']], [/(froid|hiver|glace|neige)/, ['froid']],
  [/(data|dashboard|graph|bi\b|dataviz|tableau)/, ['dataviz']], [/(daltonien|accessib|inclusi)/, ['daltonien']], [/(art|peint|musee)/, ['art']],
]
export function fakeAI(prompt: string, seed: number) {
  const p = prompt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const wanted = LEX.filter(([re]) => re.test(p)).flatMap(([, t]) => t)
  const r = rng(seed)
  const pool = wanted.length ? LIBRARY.filter((x) => wanted.some((w) => x.tags.includes(w))) : LIBRARY
  const scored = pool.map((x) => ({ x, s: wanted.filter((w) => x.tags.includes(w)).length + r() * 0.9 }))
  scored.sort((a, b) => b.s - a.s)
  return { palette: scored[0].x, considered: pool.length, tags: wanted }
}
