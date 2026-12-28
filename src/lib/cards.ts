import QR from 'qrcode'

/**
 * Cartes de visite personnalisables, dessinées en SVG.
 * Repère : 850 × 550 unités, soit 85 × 55 mm (1 unité = 0,1 mm). Le fond déborde de 4 mm pour la coupe.
 */
export type Who = { first: string; last: string; role: string; link: string }
/** Tout ce qui est écrit sur la carte se modifie : `texts` donne les phrases propres au modèle. */
export type Card = Who & { t: Record<string, string> }
export type Model = { id: string; name: string; texts: Record<string, string>; front: (w: Card) => string; back: (w: Card) => string }

const BASE = import.meta.env.BASE_URL
const FONTS = [
  { family: 'CarteTitre', file: 'bebas', weight: 400 },
  { family: 'CarteTexte', file: 'bar6', weight: 600 },
  { family: 'CarteMain', file: 'rb', weight: 400 },
  { family: 'CarteGras', file: 'bold', weight: 700 },
] as const
type Font = (typeof FONTS)[number]['family']

let loading: Promise<void> | null = null
export const loadFonts = () => (loading ??= Promise.all(FONTS.map(async (f) => {
  const face = new FontFace(f.family, `url(${BASE}cartes/f/${f.file}.woff2)`, { weight: String(f.weight) })
  document.fonts.add(await face.load())
})).then(() => undefined))

// ── Outils de dessin
const W = '#fff', K = '#121214', BLUE = '#1f3bff'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
let ctx: CanvasRenderingContext2D | null = null
/** Boîte d'encre d'un texte, pour un corps de 1. */
function ink(t: string, f: Font) {
  ctx ??= document.createElement('canvas').getContext('2d')!
  ctx.font = `${FONTS.find((x) => x.family === f)!.weight} 100px ${f}`
  const m = ctx.measureText(t || ' ')
  return { l: -m.actualBoundingBoxLeft / 100, r: Math.max(m.actualBoundingBoxRight / 100, 0.01), u: Math.max(m.actualBoundingBoxAscent / 100, 0.01), d: m.actualBoundingBoxDescent / 100 }
}
type Anchor = 'start' | 'middle' | 'end'
/** Boîte réelle du texte autour de son point d'ancrage : gauche, haut, droite, bas. */
const tight = (t: string, f: Font, s: number, a: Anchor) => {
  const b = ink(t, f), adv = ctx!.measureText(t).width / 100, o = a === 'middle' ? adv / 2 : a === 'end' ? adv : 0
  return [b.l - o, -b.u, b.r - o, b.d].map((v) => (v * s).toFixed(1)).join(' ')
}
const text = (x: number, y: number, t: string, f: Font, s: number, c: string, a: Anchor = 'start', k = '') =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${f}" font-weight="${FONTS.find((z) => z.family === f)!.weight}" font-size="${s.toFixed(1)}" fill="${c}" text-anchor="${a}"${k ? ` data-k="${k}" data-ink="${tight(t, f, s, a)}"` : ''}>${esc(t)}</text>`
const rect = (x: number, y: number, w: number, h: number, c: string, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const bg = (c: string) => rect(-40, -40, 930, 630, c)

/** Texte ajusté à une boîte, sans le déformer : c'est la règle qui permet d'accepter tous les noms. */
function fit(lines: string[], x: number, y: number, w: number, h: number, o: { c?: string; cs?: string[]; a?: Anchor; lh?: number; f?: Font; mid?: boolean; k?: string } = {}) {
  const f = o.f ?? 'CarteTitre', lh = o.lh ?? 1, cap = ink('H', f).u
  const wide = Math.max(...lines.map((l) => { const b = ink(l, f); return b.r - b.l }))
  // Une capitale accentuée dépasse : on lui garde sa place en haut de la boîte.
  const top = f === 'CarteTitre' ? Math.max(0, ink(lines[0].toUpperCase(), f).u - cap) : 0
  const s = Math.min(w / wide, h / (top + cap + (lines.length - 1) * lh)), a = o.a ?? 'start'
  const y0 = o.mid ? y + (h - (top + cap + (lines.length - 1) * lh) * s) / 2 : y
  return lines.map((l, i) => {
    const b = ink(l, f)
    const px = a === 'start' ? x - b.l * s : a === 'end' ? x + w - b.r * s : x + w / 2 - ((b.l + b.r) / 2) * s
    return text(px, y0 + (top + cap + i * lh) * s, l, f, s, o.cs?.[i] ?? o.c ?? K, 'start', o.k)
  }).join('')
}
/** Mot étiré pour remplir sa boîte, dans une limite qui reste belle. */
function fill(t: string, x: number, y: number, w: number, h: number, c: string, k = '') {
  const b = ink(t, 'CarteTitre'), sy0 = h / (b.u + b.d)
  let sx = w / (b.r - b.l), sy = sy0
  if (sx / sy > 1.45) sx = sy * 1.45
  if (sx / sy < 0.72) sy = sx / 0.72
  return `<g transform="translate(${x - b.l * sx} ${y + b.u * sy}) scale(${sx / 100} ${sy / 100})">${text(0, 0, t, 'CarteTitre', 100, c, 'start', k)}</g>`
}
const glyph = (t: string, cx: number, cy: number, w: number, h: number, c: string) => {
  const b = ink(t, 'CarteTitre'), s = Math.min(w / (b.r - b.l), h / (b.u + b.d))
  return text(cx - ((b.l + b.r) / 2) * s, cy + ((b.u - b.d) / 2) * s, t, 'CarteTitre', s, c)
}
const small = (x: number, y: number, t: string, c: string, s: number, max: number, a: Anchor = 'start', k = '') => {
  const b = ink(t, 'CarteTexte'), z = Math.min(s, max / (b.r - b.l))
  return text(x, y, t, 'CarteTexte', z, c, a, k)
}
const cursor = (x: number, y: number, s: number) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0V72L17 56L29 84L42 78L30 51H54Z" fill="${K}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`

export const cleanLink = (l: string) => { const t = l.trim(); return !t ? 'https://xaviertinel.github.io/Portfolio/' : /^(https?:|mailto:|tel:)/i.test(t) ? t : /^[^\s/]+@[^\s/]+\.\w+$/.test(t) ? `mailto:${t}` : `https://${t}` }
/** QR code posé directement sur le fond, toujours foncé sur clair pour rester lisible par toutes les applis. */
function qr(link: string, x: number, y: number, v: number, c: string) {
  let m
  try { m = QR.create(cleanLink(link), { errorCorrectionLevel: 'M' }).modules } catch { return '' }
  const n = m.size, u = v / n
  let d = ''
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
    if (!m.data[r * n + k]) continue
    let e = k
    while (e + 1 < n && m.data[r * n + e + 1]) e++
    d += `M${(x + k * u).toFixed(2)} ${(y + r * u).toFixed(2)}h${((e - k + 1) * u).toFixed(2)}v${(u * 1.02).toFixed(2)}h-${((e - k + 1) * u).toFixed(2)}z`
    k = e
  }
  return `<g data-k="link"><rect x="${x}" y="${y}" width="${v}" height="${v}" fill="#0000"/><path d="${d}" fill="${c}"/></g>`
}
const code = (w: Card, c = K) => qr(w.link, 562, 262, 244, c)
/** Coupe un métier en une à trois lignes équilibrées. */
function split(t: string, max = 3) {
  // Le signe reste collé à son mot : « gêne ? » ne se coupe pas.
  const words = t.trim().replace(/ ([?!:;])/g, '\u00a0$1').split(/ +/)
  if (words.length <= max) return words
  let best = [t], score = Infinity
  const go = (from: number, left: number, acc: string[]) => {
    if (left === 1) { const l = [...acc, words.slice(from).join(' ')], m = Math.max(...l.map((x) => x.length)); if (m < score) { score = m; best = l } return }
    for (let i = from + 1; i <= words.length - left + 1; i++) go(i, left - 1, [...acc, words.slice(from, i).join(' ')])
  }
  go(0, max, [])
  return best
}
const full = (w: Card) => `${w.first} ${w.last}`.trim()
const initial = (w: Card) => (w.first || w.last || 'X').trim()[0].toUpperCase()

// Symbole Wi-Fi de Material Symbols, licence Apache 2.0
const WIFI = 'M417-154q-27-27-27-63t27-63q27-27 63-27t63 27q27 27 27 63t-27 63q-27 27-63 27t-63-27Zm205.890-379.630q66.590 26.370 129.590 79.240 15.690 13.130 16.690 34.170 1 21.050-14.130 36.180-15.690 15.690-36.520 15.540-20.820-.15-38.650-12.720-50.740-41.170-100-58.480Q530.610-457 480-457q-50.040 0-99.300 17.300-49.260 17.310-100 57.920-17.830 12.560-38.940 13.280-21.110.72-36.240-14.980-15.690-15.130-14.690-36.170 1-21.050 16.690-34.180 63-52.870 129.590-79.520T480-560q76.300 0 142.890 26.370Zm95.780-219q112.370 47.370 202.240 126.670 16.260 14.130 17.760 35.460t-13.630 36.460q-15.690 15.690-38.020 15.760-22.320.06-40.150-14.070-80.740-66.610-171.500-105.630Q584.610-697 480-697t-195.370 39.020q-90.760 39.020-171.500 105.630-17.830 14.130-39.370 14.070-21.540-.07-37.240-15.760-15.690-15.130-14.690-36.460t17.260-35.460q89.870-79.300 202.240-126.670Q353.700-800 480-800q126.300 0 238.670 47.370Z'
const NIGHT = '#141a33'
const key = (x: number, y: number, s: number, t: string, b: string, c: string) => rect(x, y + s * 0.1, s, s, '#0005', s * 0.13) + rect(x, y, s, s, b, s * 0.13) + glyph(t, x + s / 2, y + s / 2, s * 0.5, s * 0.5, c)

const pair = (w: Card) => [w.first, w.last].filter(Boolean)
/** Prénom puis nom, chacun modifiable, dans une même boîte. */
function names(w: Card, x: number, y: number, wd: number, h: number, o: { c?: string; a?: Anchor }) {
  const l = pair(w), all = fit(l, x, y, wd, h, { ...o, mid: true, k: '§' })
  let i = 0
  return all.replace(/data-k="§"/g, () => `data-k="${l[i++] === w.first ? 'first' : 'last'}"`)
}

export const models: Model[] = [
  {
    id: 'affiche', name: 'L’affiche', texts: {},
    front: (w) => bg(BLUE) + (w.last ? fill(w.first.toUpperCase(), 44, 44, 762, 268, W, 'first') + fill(w.last.toUpperCase(), 44, 346, 470, 160, W, 'last') : fill(w.first.toUpperCase(), 44, 44, 762, 320, W, 'first')) + fit(split(w.role, 2), 556, 400, 250, 106, { c: W, k: 'role' }),
    back: (w) => bg(W) + fit(split(w.role), 44, 50, 480, 456, { c: BLUE, lh: 1.12, k: 'role' }) + code(w, BLUE),
  },
  {
    id: 'glisser', name: 'Déverrouillé', texts: { a: 'Glisser pour rencontrer', b: 'Déverrouillé, enchanté' },
    front: (w) => bg('#6a2cff') + fit([full(w)], 44, 44, 762, 172, { c: W, k: 'full' }) + fit([w.role], 44, 258, 762, 66, { c: '#d5c5ff', k: 'role' }) + rect(44, 376, 762, 130, '#4a14cf', 65) + '<circle cx="109" cy="441" r="53" fill="#fff"/><path d="M99 418l24 23l-24 23" fill="none" stroke="#6a2cff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' + small(478, 458, w.t.a, '#d5c5ff', 50, 560, 'middle', 'a'),
    back: (w) => bg('#d9ccff') + fit(split(w.t.b, 2), 44, 56, 440, 240, { c: '#3a0fa8', lh: 1.05, k: 'b' }) + qr(w.link, 540, 56, 266, '#3a0fa8') + rect(44, 376, 762, 130, '#8dff3a', 65) + '<circle cx="741" cy="441" r="53" fill="#fff"/><path d="M718 442l16 17l30 -36" fill="none" stroke="#6a2cff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  {
    id: 'controle', name: 'Contrôle', texts: { a: 'Copier', b: 'Coller', c: 'Créer' },
    front: (w) => bg('#ff5a1f') + fit([w.first], 44, 44, 380, 74, { k: 'first' }) + rect(44, 172, 300, 246, '#0005', 26) + rect(44, 152, 300, 246, K, 26) + rect(62, 166, 264, 206, '#33343a', 18) + small(100, 292, 'CTRL', W, 74, 200) + text(376, 312, '+', 'CarteGras', 96, W) + key(474, 52, 330, initial(w), W, K) + (w.last ? small(44, 512, w.last, K, 42, 330, 'start', 'last') : '') + small(806, 512, w.role, K, 42, 400, 'end', 'role'),
    back: (w) => bg('#ff5a1f') + (['a', 'b', 'c'] as const).map((k, i) => key(44 + i * 168, 60, 150, (w.t[k].trim()[0] ?? '').toUpperCase(), i === 2 ? K : W, i === 2 ? W : K) + fit([w.t[k]], 44 + i * 168, 262, 150, 40, { a: 'middle', k })).join('') + small(44, 506, w.role, K, 40, 480, 'start', 'role') + code(w),
  },
  {
    id: 'cliquez', name: 'Cliquez ici', texts: { a: 'Cliquez ici', b: 'Vous venez de cliquer sur du papier' },
    front: (w) => bg('#d9ff3f') + rect(90, 170, 670, 210, '#0004', 22) + rect(90, 154, 670, 210, K, 22) + fit([full(w)], 140, 194, 570, 122, { c: '#d9ff3f', a: 'middle', mid: true, k: 'full' }) + cursor(640, 290, 2) + small(425, 90, w.t.a, K, 54, 700, 'middle', 'a') + small(425, 500, w.role, K, 38, 700, 'middle', 'role'),
    back: (w) => bg('#d9ff3f') + fit(split(w.t.b), 44, 50, 490, 420, { k: 'b' }) + code(w),
  },
  {
    id: 'introuvable', name: '404', texts: { a: '404', b: 'Ennui introuvable', c: 'Vous étiez au bon endroit' },
    front: (w) => bg('#101114') + fit([w.t.a], 44, 44, 762, 352, { c: '#8dff3a', k: 'a' }) + fit([w.t.b], 44, 424, 762, 90, { c: W, k: 'b' }),
    back: (w) => bg('#8dff3a') + fit(split(w.t.c, 2), 44, 50, 762, 172, { k: 'c' }) + fit([full(w)], 44, 372, 440, 66, { k: 'full' }) + fit([w.role], 44, 462, 440, 44, { k: 'role' }) + code(w),
  },
  {
    id: 'centre', name: 'Centré', texts: { a: 'Centré', b: 'Vous aussi, ça vous gêne ?' },
    front: (w) => { const c = '#3b0626'; return bg('#ff8ac8') + `<g fill="none" stroke="${c}"><rect x="44" y="44" width="762" height="400" stroke-width="5"/><path d="M425 44V444M44 244H806" stroke-width="3" stroke-dasharray="12 10"/></g>` + fill(w.t.a.toUpperCase(), 468, 284, 352, 178, c, 'a') + small(44, 512, full(w), c, 38, 370, 'start', 'full') + small(806, 512, w.role, c, 38, 370, 'end', 'role') },
    back: (w) => bg('#ff8ac8') + fit(split(w.t.b, 2), 44, 50, 762, 190, { c: '#3b0626', k: 'b' }) + code(w, '#3b0626'),
  },
  {
    id: 'bonjour', name: 'Bonjour', texts: { a: 'Bonjour, je m’appelle', b: 'Et vous,', c: 'c’est comment ?' },
    front: (w) => tag(fit([w.t.a], 70, 92, 710, 52, { c: W, a: 'middle', f: 'CarteGras', k: 'a' }) + rect(35, 186, 780, 264, W) + `<g transform="rotate(-3 425 318)" stroke="#16205c" stroke-width="3">${fit([full(w)], 90, 226, 670, 170, { c: '#16205c', a: 'middle', f: 'CarteMain', mid: true, k: 'full' })}</g>`),
    back: (w) => tag(fit([w.t.b], 70, 84, 700, 50, { c: W, f: 'CarteGras', k: 'b' }) + rect(35, 172, 780, 252, W) + `<g transform="rotate(-3 300 300)" stroke="#16205c" stroke-width="2.6">${fit(split(w.t.c, 2), 66, 208, 440, 186, { c: '#16205c', f: 'CarteMain', lh: 0.82, k: 'c' })}</g>` + qr(w.link, 546, 194, 208, '#16205c') + fit([w.role], 70, 452, 700, 38, { c: W, f: 'CarteGras', k: 'role' })),
  },
  {
    id: 'point', name: 'Mise au point', texts: { a: 'On fait le point ?' },
    front: (w) => {
      const r = split(w.role, 2), k = (x: number, y: number, wd: number, h: number, l = 44) => `<path d="M${x} ${y + l}V${y}H${x + l}M${x + wd - l} ${y}H${x + wd}V${y + l}M${x + wd} ${y + h - l}V${y + h}H${x + wd - l}M${x + l} ${y + h}H${x}V${y + h - l}" fill="none" stroke="#ffd400" stroke-width="9"/>`
      return bg('#ff5a3c') + '<filter id="flou" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="6.5"/></filter>' + `<g filter="url(#flou)">${fit([r[0]], 44, 30, 560, 128, { c: '#7a1206', k: 'role' })}${r[1] ? fit([r[1]], 246, 396, 560, 124, { c: '#7a1206', a: 'end', k: 'role' }) : ''}</g>` + fit([full(w)], 130, 212, 590, 126, { c: W, a: 'middle', mid: true, k: 'full' }) + k(92, 184, 666, 182)
    },
    back: (w) => bg('#ff5a3c') + fit(split(w.t.a, 2), 44, 50, 762, 200, { k: 'a' }) + fit([w.role], 44, 450, 470, 56, { k: 'role' }) + code(w),
  },
  {
    id: 'reseau', name: 'Réseau disponible', texts: { a: 'Signal excellent', b: 'Vous êtes connecté' },
    front: (w) => bg('#6fd3ff') + `<path transform="translate(70 400) scale(.4)" d="${WIFI}" fill="${K}"/>` + names(w, 530, 84, 276, 220, {}) + small(530, 372, w.t.a, K, 42, 276, 'start', 'a') + small(806, 512, w.role, K, 38, 700, 'end', 'role'),
    back: (w) => bg('#6fd3ff') + fit(split(w.t.b, 2), 44, 50, 762, 190, { k: 'b' }) + small(44, 506, w.role, K, 40, 480, 'start', 'role') + code(w),
  },
  {
    id: 'croisement', name: 'Croisement', texts: { a: 'Écouter', b: 'Dessiner', c: 'Construire', d: 'Le meilleur est au milieu' },
    front: (w) => bg(W) + '<g style="mix-blend-mode:normal"><circle cx="340" cy="190" r="162" fill="#ffe03a"/><circle cx="510" cy="190" r="162" fill="#ff7ac2"/><circle cx="425" cy="338" r="162" fill="#4fd2ff"/><path d="M425 52A162 162 0 0 1 425 328A162 162 0 0 1 425 52Z" fill="#ff7a14"/><path d="M266 311A162 162 0 0 1 488 189A162 162 0 0 1 340 352A162 162 0 0 1 266 311Z" fill="#35c46a"/><path d="M584 311A162 162 0 0 0 362 189A162 162 0 0 0 510 352A162 162 0 0 0 584 311Z" fill="#5a5fd6"/><path d="M425 328A162 162 0 0 1 362 189A162 162 0 0 1 488 189A162 162 0 0 1 425 328Z" fill="#23263d"/></g>' + glyph(initial(w), 425, 236, 50, 70, W) + small(270, 178, w.t.a, K, 38, 150, 'middle', 'a') + small(582, 178, w.t.b, K, 38, 150, 'middle', 'b') + small(425, 436, w.t.c, K, 38, 220, 'middle', 'c') + fit([w.first], 36, 440, 200, 74, { k: 'first' }) + (w.last ? fit([w.last], 614, 440, 200, 74, { a: 'end', k: 'last' }) : ''),
    back: (w) => '<defs><linearGradient id="trio" x2="1" y2=".45"><stop stop-color="#ffe03a"/><stop offset=".5" stop-color="#ff7ac2"/><stop offset="1" stop-color="#4fd2ff"/></linearGradient></defs>' + bg('url(#trio)') + fit(split(w.t.d, 2), 44, 50, 762, 190, { k: 'd' }) + small(44, 506, w.role, K, 40, 480, 'start', 'role') + code(w),
  },
  {
    id: 'nuit', name: 'Mode sombre', texts: { a: 'Les idées claires, jour et nuit' },
    front: (w) => {
      const r = split(w.role, 2), t = (c: string) => names(w, 110, 44, 630, 350, { a: 'middle', c }) + fit([r[0]], 44, 444, 330, 62, { c, k: 'role' }) + (r[1] ? fit([r[1]], 476, 444, 330, 62, { c, a: 'end', k: 'role' }) : '')
      return bg('#fff3d6') + t(K) + `<clipPath id="nuit"><rect x="425" y="-40" width="465" height="630"/></clipPath><g clip-path="url(#nuit)">${bg(NIGHT) + t('#ffe27a')}</g>`
    },
    back: (w) => bg('#fff3d6') + fit(split(w.t.a, 2), 44, 50, 762, 190, { c: NIGHT, k: 'a' }) + code(w, NIGHT),
  },
  {
    id: 'ici', name: 'Vous êtes ici', texts: { a: 'Vous êtes ici', b: 'Rencontrons-nous' },
    front: (w) => bg('#e9ecef') + '<path d="M-40 430C180 340 260 520 470 430S720 300 890 335V225C700 190 620 330 450 320S180 230 -40 310Z" fill="#a9d8ff"/><path d="M-40 132L890 59M-40 562L890 398M130 -40L242 600M420 -40L358 600M640 -40L722 600M-40 272L520 -31" stroke="#fff" stroke-width="30"/><path d="M250 40L390 28L376 128L262 112ZM660 420L800 402L810 520L676 530Z" fill="#b9e4a8"/><g transform="translate(214 438)"><ellipse cy="4" rx="42" ry="13" fill="#0003"/><path d="M0 0C-30 -80 -112 -128 -112 -206A112 112 0 0 1 112 -206C112 -128 30 -80 0 0Z" fill="#ff3b2f"/><circle cy="-206" r="68" fill="#fff"/></g>' + glyph(initial(w), 214, 232, 50, 66, '#ff3b2f') + rect(362, 157, 444, 150, K, 10) + fit([w.t.a], 396, 193, 376, 78, { c: W, a: 'middle', mid: true, k: 'a' }),
    back: (w) => bg('#e9ecef') + fit([w.t.b], 44, 50, 762, 134, { k: 'b' }) + fit([full(w)], 44, 276, 470, 84, { c: '#d92318', k: 'full' }) + fit([w.role], 44, 386, 470, 56, { k: 'role' }) + code(w),
  },
]
function tag(inner: string) { return bg('#ff4b33') + `<rect x="30" y="30" width="790" height="490" rx="26" fill="none" stroke="#fff" stroke-width="9"/>` + inner }

export const toSvg = (inner: string, bleed = 0, css = '', px?: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-bleed} ${-bleed} ${850 + 2 * bleed} ${550 + 2 * bleed}"${px ? ` width="${px}" height="${Math.round((px * (550 + 2 * bleed)) / (850 + 2 * bleed))}"` : ''}>${css ? `<style>${css}</style>` : ''}${inner}</svg>`

// ── Export PDF : deux pages de 91 × 61 mm (85 × 55 mm, plus 3 mm à couper)
let css: Promise<string> | null = null
const embedded = () => (css ??= Promise.all(FONTS.map(async (f) => {
  const b = new Uint8Array(await (await fetch(`${BASE}cartes/f/${f.file}.woff2`)).arrayBuffer())
  let s = ''
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192))
  return `@font-face{font-family:${f.family};font-weight:${f.weight};src:url(data:font/woff2;base64,${btoa(s)})}`
})).then((l) => l.join('')))

async function jpeg(inner: string) {
  const px = 2400, svg = toSvg(inner, 30, await embedded(), px), img = new Image()
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  await img.decode()
  const c = document.createElement('canvas')
  c.width = px; c.height = Math.round((px * 610) / 910)
  const g = c.getContext('2d')!
  // Safari charge les polices embarquées au premier tracé : on dessine deux fois.
  g.drawImage(img, 0, 0, c.width, c.height)
  await new Promise((r) => setTimeout(r, 120))
  g.drawImage(img, 0, 0, c.width, c.height)
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.94))
  return { data: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height }
}

export async function cardPdf(m: Model, w: Card) {
  await loadFonts()
  const pages = [await jpeg(m.front(w)), await jpeg(m.back(w))]
  const mm = 72 / 25.4, PW = (91 * mm).toFixed(3), PH = (61 * mm).toFixed(3), trim = [3, 3, 88, 58].map((v) => (v * mm).toFixed(3)).join(' ')
  const enc = new TextEncoder(), parts: Uint8Array[] = [], offs: number[] = []
  let len = 0
  const put = (d: string | Uint8Array) => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length }
  const obj = (n: number, body: () => void) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n') }
  put('%PDF-1.4\n')
  obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>'))
  obj(2, () => put('<</Type/Pages/Count 2/Kids[3 0 R 6 0 R]>>'))
  pages.forEach((p, i) => {
    const o = 3 + i * 3, draw = `q ${PW} 0 0 ${PH} 0 0 cm /I Do Q`
    obj(o, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/BleedBox[0 0 ${PW} ${PH}]/TrimBox[${trim}]/Resources<</XObject<</I ${o + 1} 0 R>>>>/Contents ${o + 2} 0 R>>`))
    obj(o + 1, () => { put(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.data.length}>>\nstream\n`); put(p.data); put('\nendstream') })
    obj(o + 2, () => put(`<</Length ${draw.length}>>\nstream\n${draw}\nendstream`))
  })
  const x = len
  put(`xref\n0 9\n0000000000 65535 f \n${offs.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size 9/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`)
  return new Blob(parts as BlobPart[], { type: 'application/pdf' })
}
