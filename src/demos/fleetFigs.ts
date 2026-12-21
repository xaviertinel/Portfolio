/* eslint-disable @typescript-eslint/no-explicit-any */
// ────────────────────────────────────────────────────────────────
//  Dix scènes au trait isométrique, une par expérience de flotte.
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
type Part = { name: string; shapes: Shape[]; hero?: boolean; under?: boolean }
type Scene = { plinth: [number, number]; parts: Part[] }

// ── Le vocabulaire : véhicules et équipements, tous orientés le long de x (l'avant vers +x).
const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r = 3): Shape => ({ k: 'box', x0, y0, x1, y1, z0, z1, r })
const wheels = (x: number, y: number, at: number[], R: number): Shape[] => at.map((dx) => ({ k: 'wheel', cx: x + dx, y, R }))

function van(x: number, y: number, L = 46, W = 20): Shape[] {
  return [
    box(x, y, x + L, y + W, 4, 26, 4),
    { k: 'taper', foot: [x + L, y, x + L + 10, y + W], top: [x + L, y + 1, x + L + 3, y + W - 1], z0: 4, z1: 16, r: 3 },
    ...wheels(x, y + W, [9, L - 3], 4.6),
  ]
}
function car(x: number, y: number, L = 38, W = 18): Shape[] {
  return [
    box(x, y, x + L, y + W, 3, 12, 4),
    { k: 'taper', foot: [x + 8, y + 1.5, x + 29, y + W - 1.5], top: [x + 12, y + 3, x + 25, y + W - 3], z0: 12, z1: 21, r: 3 },
    ...wheels(x, y + W, [8, L - 8], 4),
  ]
}
function bus(x: number, y: number, L = 76, W = 20): Shape[] {
  return [
    box(x, y, x + L, y + W, 4, 30, 5),
    box(x + 22, y + 4, x + 52, y + W - 4, 30, 34, 2),
    ...wheels(x, y + W, [12, L - 12], 4.8),
  ]
}
const post = (x: number, y: number, h = 30): Shape[] => [box(x, y, x + 7, y + 7, 0, h, 2), box(x - 1, y - 1, x + 8, y + 8, h, h + 4, 2)]
const parcel = (x: number, y: number, s: number, z: number): Shape => box(x, y, x + s, y + s, z, z + s * 0.8, 1.5)
const coins = (x: number, y: number, n: number): Shape[] => Array.from({ length: n }, (_, i) => ({ k: 'cyl', cx: x, cy: y, R: 8, z0: i * 3.4, z1: i * 3.4 + 3 }))
function house(x: number, y: number, L = 34, W = 26): Shape[] {
  return [box(x, y, x + L, y + W, 0, 20, 2), { k: 'taper', foot: [x - 2, y - 2, x + L + 2, y + W + 2], top: [x - 2, y + W / 2 - 0.6, x + L + 2, y + W / 2 + 0.6], z0: 20, z1: 34, r: 1 }]
}
function factory(x: number, y: number): Shape[] {
  const out: Shape[] = [box(x, y, x + 66, y + 34, 0, 22, 2)]
  for (let i = 0; i < 3; i++) out.push({ k: 'taper', foot: [x + 2 + i * 21, y + 2, x + 22 + i * 21, y + 32], top: [x + 19 + i * 21, y + 2, x + 22 + i * 21, y + 32], z0: 22, z1: 32, r: 1 })
  out.push(box(x + 52, y + 4, x + 60, y + 12, 22, 44, 2))
  return out
}
const pylon = (x: number, y: number): Shape[] => [{ k: 'taper', foot: [x, y, x + 12, y + 12], top: [x + 4.5, y + 4.5, x + 7.5, y + 7.5], z0: 0, z1: 64, r: 1.5 }, box(x - 8, y + 4, x + 20, y + 8, 50, 53, 1)]

// ── Les dix scènes, dans l'ordre des cartes.
export const SCENES: Scene[] = [
  { plinth: [150, 96], parts: [ // Amazon et Rivian : fourgon au dépôt, colis, borne
    { name: 'borne', shapes: post(14, 14) },
    { name: 'colis', shapes: [parcel(104, 14, 14, 0), parcel(122, 16, 12, 0), parcel(108, 16, 11, 11.2)] },
    { name: 'fourgon', hero: true, shapes: van(40, 52) },
  ] },
  { plinth: [150, 96], parts: [ // Autolib' : une station, trois bornes, une voiture
    { name: 'bornes', shapes: [...post(20, 14, 26), ...post(52, 14, 26), ...post(84, 14, 26)] },
    { name: 'voiture', hero: true, shapes: car(48, 54) },
    { name: 'abri', shapes: [box(114, 12, 140, 34, 0, 30, 2), box(110, 8, 144, 38, 30, 33, 2)] },
  ] },
  { plinth: [170, 100], parts: [ // Shenzhen : toute la flotte de bus, au dépôt
    { name: 'bornes', shapes: [...post(16, 10, 30), ...post(150, 10, 30)] },
    { name: 'bus', shapes: bus(30, 22) },
    { name: 'bus électrique', hero: true, shapes: bus(54, 62) },
  ] },
  { plinth: [150, 100], parts: [ // Better Place : la batterie qu'on échange sous la voiture
    { name: 'station', under: true, shapes: [box(20, 14, 100, 40, 0, 4, 3), box(30, 18, 90, 36, 4, 6, 2)] },
    { name: 'voiture', shapes: car(40, 18) },
    { name: 'batterie', hero: true, shapes: [box(56, 62, 94, 82, 0, 7, 2.5), box(62, 66, 70, 70, 7, 9, 1), box(80, 66, 88, 70, 7, 9, 1)] },
  ] },
  { plinth: [150, 96], parts: [ // La Poste : utilitaire, boîte aux lettres, courrier
    { name: 'boîte aux lettres', shapes: [box(18, 20, 22, 24, 0, 22, 1), box(12, 14, 28, 30, 22, 36, 4)] },
    { name: 'utilitaire', hero: true, shapes: van(48, 46, 40, 18) },
    { name: 'courrier', shapes: [box(112, 16, 132, 30, 0, 2, 1), box(114, 18, 130, 28, 2, 4, 1), box(113, 17, 131, 29, 4, 6, 1)] },
  ] },
  { plinth: [150, 96], parts: [ // Hype : un taxi et la pompe à hydrogène
    { name: 'pompe à hydrogène', shapes: [box(18, 14, 34, 34, 0, 32, 3), { k: 'cyl', cx: 50, cy: 22, R: 9, z0: 0, z1: 40 }] },
    { name: 'taxi', hero: true, shapes: [...car(64, 50), box(83, 56, 91, 62, 21, 25, 1.5)] },
  ] },
  { plinth: [160, 100], parts: [ // Electric Nation : la maison, la voiture qui charge, le réseau
    { name: 'réseau', shapes: pylon(124, 10) },
    { name: 'maison', shapes: house(14, 14) },
    { name: 'borne', shapes: post(56, 26, 24) },
    { name: 'voiture', hero: true, shapes: car(60, 62) },
  ] },
  { plinth: [160, 100], parts: [ // Arrival et UPS : l'usine, et un fourgon jamais livré
    { name: 'usine', shapes: factory(12, 10) },
    { name: 'châssis', shapes: [box(92, 60, 140, 80, 3, 6, 2), ...wheels(92, 80, [9, 40], 4.6)] },
    { name: 'carrosserie', hero: true, shapes: [box(94, 60, 138, 80, 16, 36, 4)] },
  ] },
  { plinth: [160, 100], parts: [ // RATP : un bus au dépôt, sous son pantographe
    { name: 'pantographe', shapes: [box(20, 8, 28, 16, 0, 44, 2), box(20, 8, 120, 16, 44, 48, 2), box(64, 16, 72, 40, 41, 44, 1.5)] },
    { name: 'bus', hero: true, shapes: bus(28, 26) },
    { name: 'balise', shapes: [{ k: 'taper', foot: [128, 70, 138, 80], top: [132, 74, 134, 76], z0: 0, z1: 14, r: 1 }] },
  ] },
  { plinth: [150, 96], parts: [ // Leasing social : une voiture, une pile de pièces
    { name: 'mensualité', shapes: coins(34, 30, 4) },
    { name: 'voiture', hero: true, shapes: car(58, 46, 44, 20) },
  ] },
]

const pts4 = (r: number[], z: number) => [[r[0], r[1], z], [r[2], r[1], z], [r[0], r[3], z], [r[2], r[3], z]]
function extent(s: Shape, lift: number): number[][] {
  if (s.k === 'box') return [...pts4([s.x0, s.y0, s.x1, s.y1], s.z0), ...pts4([s.x0, s.y0, s.x1, s.y1], s.z1 + lift)]
  if (s.k === 'taper') return [...pts4(s.foot, s.z0), ...pts4(s.top, s.z1 + lift)]
  if (s.k === 'cyl') return [[s.cx - s.R, s.cy - s.R, s.z0], [s.cx + s.R, s.cy + s.R, s.z1 + lift]]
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
