/* eslint-disable @typescript-eslint/no-explicit-any */
// ────────────────────────────────────────────────────────────────
//  Cinq scènes au trait isométrique, une par expérience de flotte.
//  Moteur : le noyau de Hairline (Lucas Marques, licence MIT,
//  src/lib/hairline/LICENSE), chargé tel quel. Chaque scène est un
//  socle et trois ou quatre objets ; celui qu'approche le pointeur se
//  soulève et prend le trait vif. Au repos, l'objet principal est
//  légèrement levé : c'est lui que l'œil lit en premier.
// ────────────────────────────────────────────────────────────────
import kernel from '../lib/hairline/kernel.js?raw'

let HL: any = null
const hl = () => (HL ??= new Function(`${kernel}\nreturn HL`)())

type Shape =
  | { k: 'box'; x0: number; y0: number; x1: number; y1: number; z0: number; z1: number; r?: number }
  | { k: 'taper'; foot: number[]; top: number[]; z0: number; z1: number; r?: number }
  | { k: 'cyl'; cx: number; cy: number; R: number; z0: number; z1: number }
  | { k: 'wheel'; cx: number; y: number; R: number }
  | { k: 'ball'; cx: number; cy: number; cz: number; R: number }
  | { k: 'wire'; pts: number[][] }
type Part = { name: string; shapes: Shape[]; hero?: boolean; under?: boolean }
type Scene = { parts: Part[] }

// ── Le vocabulaire. Les véhicules sont orientés le long de x (l'avant vers +x).
const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r = 3): Shape => ({ k: 'box', x0, y0, x1, y1, z0, z1, r })
const cyl = (cx: number, cy: number, R: number, z0: number, z1: number): Shape => ({ k: 'cyl', cx, cy, R, z0, z1 })
const ball = (cx: number, cy: number, cz: number, R: number): Shape => ({ k: 'ball', cx, cy, cz, R })
const wheel = (cx: number, y: number, R: number): Shape => ({ k: 'wheel', cx, y, R })
/** Un câble tendu entre deux points, avec un peu de mou. */
const wire = (a: number[], b: number[], sag: number): Shape => ({
  k: 'wire', pts: Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t)] }),
})
/** Un colis : un carton, et la bande adhésive qui le traverse. */
const parcel = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number): Shape[] => {
  const m = (x0 + x1) / 2
  return [box(x0, y0, x1, y1, z0, z1, 1.2), box(m - 1.6, y0 - 0.3, m + 1.6, y1 + 0.3, z1, z1 + 0.5, 0.4)]
}
/** Une pile de cellule : corps, coiffe, borne. */
const cell = (cx: number, cy: number, R: number, h: number): Shape[] => [cyl(cx, cy, R, 0, h * 0.84), cyl(cx, cy, R, h * 0.84, h), cyl(cx, cy, R * 0.36, h, h + R * 0.34)]
/** Un éclair dessiné sur la face avant d'un cylindre (centre cx, cy, rayon R), centré à la hauteur z. */
const bolt = (cx: number, cy: number, R: number, z: number, k = 1): Shape => {
  const fx = cx + R / Math.SQRT2 + 0.4, fy = cy + R / Math.SQRT2 + 0.4
  const at = ([u, h]: number[]) => [fx + (u * k) / Math.SQRT2, fy - (u * k) / Math.SQRT2, z + h * k]
  return { k: 'wire', pts: [[2, 12], [-3.5, 0], [0.5, 0], [-2, -12], [4, 3], [0, 3], [2, 12]].map(at) }
}
/** Une bouteille de gaz : fût, épaule conique, robinet. */
const bottle = (cx: number, cy: number, R: number, z0: number, h: number): Shape[] => [
  cyl(cx, cy, R, z0, z0 + h),
  { k: 'taper', foot: [cx - R, cy - R, cx + R, cy + R], top: [cx - R * 0.4, cy - R * 0.4, cx + R * 0.4, cy + R * 0.4], z0: z0 + h, z1: z0 + h + R * 0.9, r: R },
  box(cx - 1.4, cy - 1.4, cx + 1.4, cy + 1.4, z0 + h + R * 0.9, z0 + h + R * 0.9 + 4, 0.6),
]
function car(x: number, y: number, L = 38, W = 18): Shape[] {
  return [
    box(x, y, x + L, y + W, 3, 12, 4),
    { k: 'taper', foot: [x + 8, y + 1.5, x + 29, y + W - 1.5], top: [x + 12, y + 3, x + 25, y + W - 3], z0: 12, z1: 21, r: 3 },
    wheel(x + 8, y + W, 4), wheel(x + L - 8, y + W, 4),
  ]
}
const post = (x: number, y: number, h = 30): Shape[] => [box(x, y, x + 7, y + 7, 0, h, 2), box(x - 1, y - 1, x + 8, y + 8, h, h + 4, 2)]
function house(x: number, y: number, L = 34, W = 26): Shape[] {
  return [box(x, y, x + L, y + W, 0, 20, 2), { k: 'taper', foot: [x - 2, y - 2, x + L + 2, y + W + 2], top: [x - 2, y + W / 2 - 0.6, x + L + 2, y + W / 2 + 0.6], z0: 20, z1: 34, r: 1 }]
}

// ── Les cinq scènes, dans l'ordre des cartes : un objet différent pour chacune.
export const SCENES: Scene[] = [
  { parts: [ // Amazon et Rivian : des colis, un diable, la borne du dépôt
    { name: 'borne du dépôt', shapes: post(14, 12, 28) },
    { name: 'diable', shapes: [
      wheel(106, 24, 5), box(104, 24, 118, 40, 0, 2, 1), box(103, 24, 106, 40, 2, 42, 1),
      ...parcel(107, 26, 121, 39, 2, 14), ...parcel(108, 27, 120, 38, 14, 24),
      box(102, 27, 107, 37, 42, 45, 1), wheel(106, 40.5, 5),
    ] },
    { name: 'colis', hero: true, shapes: [
      ...parcel(46, 36, 70, 58, 0, 17), ...parcel(52, 41, 66, 54, 17, 29),
      ...parcel(48, 61, 66, 78, 0, 13), ...parcel(73, 39, 91, 56, 0, 15), ...parcel(76, 42, 88, 53, 15, 24),
    ] },
  ] },
  { parts: [ // Better Place : la batterie, son module plat qu'on échange
    { name: 'module de batterie', shapes: [
      box(16, 54, 66, 82, 0, 9, 3), cyl(28, 58, 2.4, 9, 12.5), cyl(54, 58, 2.4, 9, 12.5),
      box(22, 63, 60, 65, 9, 10.2, 0.8), box(22, 69, 60, 71, 9, 10.2, 0.8), box(22, 75, 60, 77, 9, 10.2, 0.8),
    ] },
    { name: 'batterie', hero: true, shapes: [...cell(90, 34, 17, 50), bolt(90, 34, 17, 24, 1.15)] },
    { name: 'petite batterie', shapes: cell(128, 70, 9, 28) },
  ] },
  { parts: [ // Shenzhen : un bus électrique, son mât de recharge, l'abri
    { name: 'abri', shapes: [box(14, 12, 46, 14, 0, 30, 1), box(18, 15, 42, 20, 9, 11, 1), box(43, 22, 45, 24, 0, 30, 0.8), box(12, 10, 48, 26, 30, 33, 1.5)] },
    { name: 'mât de recharge', shapes: [box(150, 14, 157, 21, 0, 50, 2), box(149, 16, 158, 50, 46, 50, 2), box(146, 38, 160, 48, 40, 46, 2)] },
    { name: 'bus électrique', hero: true, shapes: [
      box(56, 34, 136, 56, 5, 32, 5), box(60, 33.4, 131, 56.6, 17, 27, 3),
      { k: 'taper', foot: [133, 34.5, 140, 55.5], top: [134, 35, 136, 55], z0: 5, z1: 31, r: 3 },
      box(78, 38, 118, 52, 32, 36, 2), wheel(71, 56.5, 5), wheel(121, 56.5, 5),
    ] },
  ] },
  { parts: [ // Hype : la molécule d'hydrogène devant ses bouteilles
    { name: 'bouteilles', shapes: [box(14, 22, 72, 40, 0, 3, 1.5), ...bottle(26, 31, 6.5, 3, 30), ...bottle(43, 31, 6.5, 3, 30), ...bottle(60, 31, 6.5, 3, 30)] },
    { name: 'hydrogène', hero: true, shapes: [ball(78, 84, 13, 12), box(86, 82, 108, 86, 11, 15, 2), ball(116, 84, 13, 12)] },
  ] },
  { parts: [ // Electric Nation : le réseau, la maison, la voiture qui charge au bon moment
    { name: 'câbles', under: true, shapes: [wire([124, 15, 51], [49, 41, 29], 7), wire([124, 18, 51], [49, 45, 29], 7)] },
    { name: 'réseau', shapes: [{ k: 'taper', foot: [130, 10, 142, 22], top: [134.5, 14.5, 137.5, 17.5], z0: 0, z1: 64, r: 1.5 }, box(122, 14, 150, 19, 50, 53, 1)] },
    { name: 'maison', shapes: house(14, 30) },
    { name: 'borne', shapes: [...post(58, 54, 22), wire([61, 61, 16], [72, 66, 9], 4)] },
    { name: 'voiture', hero: true, shapes: car(66, 66) },
  ] },
]

const pts4 = (r: number[], z: number) => [[r[0], r[1], z], [r[2], r[1], z], [r[0], r[3], z], [r[2], r[3], z]]
function extent(s: Shape, lift: number): number[][] {
  if (s.k === 'box') return [...pts4([s.x0, s.y0, s.x1, s.y1], s.z0), ...pts4([s.x0, s.y0, s.x1, s.y1], s.z1 + lift)]
  if (s.k === 'taper') return [...pts4(s.foot, s.z0), ...pts4(s.top, s.z1 + lift)]
  if (s.k === 'cyl') return [[s.cx - s.R, s.cy - s.R, s.z0], [s.cx + s.R, s.cy + s.R, s.z1 + lift]]
  if (s.k === 'ball') return [[s.cx - s.R, s.cy - s.R, s.cz - s.R], [s.cx + s.R, s.cy + s.R, s.cz + s.R + lift]]
  if (s.k === 'wire') return s.pts.map((q, i) => (i === 0 ? q : [q[0], q[1], q[2] + lift]))
  return [[s.cx - s.R, s.y, 0], [s.cx + s.R, s.y, 2 * s.R + lift]]
}

/** Monte la scène n dans l'élément ; renvoie de quoi la démonter. */
export function mountFleetFig(host: HTMLElement, n: number, label: string): () => void {
  const { Cam, fit, proj, facing, rings, rrect, circ, prism, ringAt, run, hull, poly, open, mk, solid, put, spring, stepS, register, pointer, disposer, inject } = hl()
  const scene = SCENES[n]
  inject(document)
  host.setAttribute('data-hairline', `fleet-${n}`)
  host.setAttribute('role', 'img')
  host.setAttribute('aria-label', label)
  const svg = mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, host)
  const bag = disposer()
  const LIFT = 12, REST = 5
  // Le socle épouse les objets, avec une marge : la scène remplit le cadre.
  const objs = scene.parts.flatMap((p) => p.shapes.flatMap((s) => extent(s, 0)))
  const X0 = Math.min(...objs.map((q) => q[0])) - 10, X1 = Math.max(...objs.map((q) => q[0])) + 10
  const Y0 = Math.min(...objs.map((q) => q[1])) - 10, Y1 = Math.max(...objs.map((q) => q[1])) + 10

  // Cadrage : on mesure la scène à l'échelle 1, puis on agrandit pour remplir le cadre.
  const all: number[][] = [[X0, Y0, -5], [X1, Y0, -5], [X0, Y1, -5], [X1, Y1, -5]]
  scene.parts.forEach((p) => p.shapes.forEach((s) => all.push(...extent(s, LIFT))))
  const P1 = proj(Cam(45, 0.5, 1))
  const sp = all.map(([x, y, z]) => P1(x, y, z))
  const w = Math.max(...sp.map((q: number[]) => q[0])) - Math.min(...sp.map((q: number[]) => q[0]))
  const h = Math.max(...sp.map((q: number[]) => q[1])) - Math.min(...sp.map((q: number[]) => q[1]))
  const C = Cam(45, 0.5, Math.min(340 / w, 250 / h))
  fit(C, all, 200, 166)
  const P = proj(C), front = facing(C)

  const ground = mk('g', {}, svg)
  const [pr, pi] = rings(X0, Y0, X1, Y1, 10, 2.2)
  put(solid(ground), prism(P, front, pr, pi, -5, 0))

  // Les objets, peints du fond vers l'avant : par x + y croissant de leur centre.
  const centre = (p: Part) => {
    const e = p.shapes.flatMap((s) => extent(s, 0))
    const xs = e.map((q) => q[0]), ys = e.map((q) => q[1]), zs = e.map((q) => q[2])
    return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2]
  }
  const parts = scene.parts.map((p) => ({ ...p, c: centre(p), lift: spring(p.hero ? REST : 0, { eps: 0.03 }), drawn: NaN, els: [] as any[] }))
    .sort((a, b) => Number(!!b.under) - Number(!!a.under) || a.c[0] + a.c[1] - (b.c[0] + b.c[1]))
  parts.forEach((p) => { p.els = p.shapes.map(() => solid(svg)) })

  const ringOf = (r: number[], rad: number, inset = 0) => rrect(r[0] + inset, r[1] + inset, r[2] - inset, r[3] - inset, Math.max(0, rad - inset), 4)
  function draw(s: Shape, el: any, dz: number) {
    if (s.k === 'box') {
      const [ring, inner] = rings(s.x0, s.y0, s.x1, s.y1, s.r ?? 3, Math.min(1.2, (Math.min(s.x1 - s.x0, s.y1 - s.y0)) / 2 - 0.2))
      put(el, prism(P, front, ring, inner, s.z0 + dz, s.z1 + dz))
    } else if (s.k === 'taper') {
      const foot = ringOf(s.foot, s.r ?? 2), top = ringOf(s.top, s.r ?? 2)
      const b = Math.min(1, (Math.min(s.top[2] - s.top[0], s.top[3] - s.top[1])) / 2 - 0.1)
      const inner = b > 0.2 ? ringOf(s.top, s.r ?? 2, b) : top
      put(el, { sil: poly(hull(ringAt(P, foot, s.z0 + dz).concat(ringAt(P, top, s.z1 + dz)))), crease: open(ringAt(P, run(inner, front), s.z1 + dz)) })
    } else if (s.k === 'cyl') {
      const shift = (ring: any[]) => ring.map((q) => ({ ...q, u: q.u + s.cx, v: q.v + s.cy }))
      put(el, prism(P, front, shift(circ(s.R, 40)), shift(circ(s.R - 1, 40)), s.z0 + dz, s.z1 + dz))
    } else if (s.k === 'ball') {
      // Une sphère : un cercle à l'écran, et l'équateur vu de face pour le volume.
      const c = P(s.cx, s.cy, s.cz + dz), e = P(s.cx + s.R / Math.SQRT2, s.cy - s.R / Math.SQRT2, s.cz + dz)
      const rs = Math.hypot(e[0] - c[0], e[1] - c[1])
      el.sil.setAttribute('d', poly(Array.from({ length: 48 }, (_, k) => { const a = (k / 48) * Math.PI * 2; return [c[0] + rs * Math.cos(a), c[1] + rs * Math.sin(a)] })))
      const eq = circ(s.R * 0.97, 48).map((q: any) => ({ ...q, u: q.u + s.cx, v: q.v + s.cy }))
      el.cr.setAttribute('d', open(ringAt(P, run(eq, front), s.cz + dz)))
    } else if (s.k === 'wire') {
      el.sil.setAttribute('d', open(s.pts.map((q) => P(q[0], q[1], q[2] + dz))))
      el.sil.classList.add('nf')
    } else {
      const disc = (R: number) => Array.from({ length: 22 }, (_, k) => { const a = (k / 22) * Math.PI * 2; return P(s.cx + R * Math.cos(a), s.y + 0.4, s.R + R * Math.sin(a) + dz) })
      el.sil.setAttribute('d', poly(disc(s.R)))
      el.cr.setAttribute('d', poly(disc(s.R * 0.42)))
    }
  }
  function drawPart(p: (typeof parts)[number], on: boolean) {
    const z = p.lift.x
    if (z !== p.drawn) { p.drawn = z; p.shapes.forEach((s, i) => draw(s, p.els[i], z)) }
    p.els.forEach((el: any) => el.sil.classList.toggle('hi', on))
  }

  let want: (typeof parts)[number] | null = null
  const hero = parts.find((p) => p.hero) ?? parts[0]
  const B = register(host, (dt: number) => {
    let moving = false
    for (const p of parts) { if (stepS(p.lift, dt)) moving = true; drawPart(p, p === (want ?? hero)) }
    return moving
  })
  bag.add(B.unregister)

  // Le pointeur choisit l'objet dont le centre au repos est le plus proche : la cible ne bouge pas sous lui.
  const restScreen = parts.map((p) => P(p.c[0], p.c[1], p.c[2]))
  const choose = (q: number[] | null) => {
    let best: (typeof parts)[number] | null = null, d = 90
    if (q) parts.forEach((p, i) => { const dd = Math.hypot(restScreen[i][0] - q[0], restScreen[i][1] - q[1]); if (dd < d) { d = dd; best = p } })
    want = best
    parts.forEach((p) => { p.lift.t = want ? (p === want ? LIFT : 0) : (p.hero ? REST : 0) })
    B.wake()
  }
  bag.add(pointer(host, { move: (q: number[]) => choose(q), down: (q: number[]) => choose(q), leave: () => choose(null) }))
  B.wake()
  bag.add(() => { svg.remove(); host.removeAttribute('data-hairline') })
  return bag.dispose
}
