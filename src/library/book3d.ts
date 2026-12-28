// Un livre en 3D : une boîte aux arêtes à peine arrondies, et son bloc de pages.
// Repère : épaisseur en x, hauteur en y (posé sur y = 0), dos vers +z, première de couverture vers +x.
import * as THREE from 'three'
import type { Book } from '../data/books'
import type { Habit } from '../data/couvertures'

const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif'

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return [c, c.getContext('2d')!]
}
function texture(source: HTMLCanvasElement | HTMLImageElement) {
  const t = new THREE.Texture(source)
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true
  return t
}
export const loadTexture = (src: string) => new Promise<THREE.Texture>((ok, no) => {
  const i = new Image()
  i.onload = () => ok(texture(i)); i.onerror = () => no(new Error(src)); i.src = src
})

/** Feuilles vues par la tranche. */
export function pagesTexture() {
  const [c, g] = canvas(256, 256)
  g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 256, 256)
  for (let x = 0; x < 256; x += 2) {
    const v = 178 + Math.sin(x * 12.9898) * 26 + (x % 14 === 0 ? -26 : 0)
    g.fillStyle = `rgba(${v},${v * 0.92},${v * 0.76},.75)`; g.fillRect(x, 0, 1, 256)
  }
  const t = texture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
/** Quatrième de couverture : l'avis de Xavier et un faux code-barres. */
function backTexture(b: Book) {
  const [c, g] = canvas(400, 600)
  g.fillStyle = b.spine; g.fillRect(0, 0, 400, 600); g.fillStyle = b.spineTexte; g.font = `500 21px ${SANS}`
  let line = '', y = 70
  for (const w of b.avis.split(' ')) {
    if (g.measureText(line + ' ' + w).width > 330) { g.fillText(line, 35, y); y += 29; line = w } else line = line ? line + ' ' + w : w
  }
  g.fillText(line, 35, y)
  g.fillStyle = '#fff'; g.fillRect(270, 500, 95, 60); g.fillStyle = '#111'
  for (let x = 276; x < 360; x += 2 + ((x * 7) % 4)) g.fillRect(x, 506, 1 + (x % 3) / 1.5, 48)
  return texture(c)
}

/** Contour vu de dessus : bout du plat arrière, arête arrondie, dos plat, arête arrondie, bout du plat avant. Points et normales (x, z). */
function outline(T: number, W: number, r: number, n = 6) {
  const p: [number, number, number, number][] = [[-T / 2, -W, -1, 0]]
  for (const side of [-1, 1]) for (let k = 0; k <= n; k++) {
    const a = (side < 0 ? k / n : 1 - k / n) * Math.PI / 2, nx = side * Math.cos(a), nz = Math.sin(a)
    p.push([side * (T / 2 - r) + r * nx, -r + r * nz, nx, nz])
  }
  p.push([T / 2, -W, 1, 0])
  return p
}
/** Peau du livre : le contour monté sur la hauteur, avec un très léger arrondi en tête et en pied. */
function skinGeometry(path: ReturnType<typeof outline>, H: number, e: number, uvOf: (x: number, z: number) => number) {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], ix: number[] = []
  const rows: [number, number, number][] = [] // hauteur, retrait, inclinaison
  for (let k = 0; k <= 3; k++) { const f = (1 - k / 3) * Math.PI / 2; rows.push([e - e * Math.sin(f), e - e * Math.cos(f), -f]) }
  for (let k = 0; k <= 3; k++) { const f = (k / 3) * Math.PI / 2; rows.push([H - e + e * Math.sin(f), e - e * Math.cos(f), f]) }
  rows.forEach(([y, d, f], j) => path.forEach(([x, z, nx, nz], i) => {
    pos.push(x - nx * d, y, z - nz * d); nor.push(nx * Math.cos(f), Math.sin(f), nz * Math.cos(f)); uv.push(uvOf(x, z), y / H)
    if (i && j) { const m = path.length, q = j * m + i; ix.push(q - m - 1, q - m, q - 1, q - 1, q - m, q) }
  }))
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
  return g
}

export function makeBook(b: Book, s: Habit, spine: THREE.Texture, pages: THREE.Texture) {
  const { t: T, h: H, l: W } = s
  const board = s.relie ? 0.26 : 0.09, over = s.relie ? 0.28 : 0
  const group = new THREE.Group()
  const mat = (p: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(p)
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const q = new THREE.Mesh(geo, m)
    q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; group.add(q)
    return q
  }
  const skin = mat({ color: b.spine }), inside = T - 2 * board
  const edge = pages.clone()
  edge.repeat.set(inside / 2.4, 1); edge.needsUpdate = true
  add(new THREE.BoxGeometry(inside, H - 2 * Math.max(over, 0.05), W - over - board), mat({ map: edge, color: s.tranche }), 0, H / 2, -(W - over) / 2 - board / 2)
  // Les arêtes entre le dos et les plats sont à peine arrondies, comme sur un vrai livre.
  const r = Math.min(T * 0.2, s.relie ? 0.34 : 0.28), e = board * 0.55, path = outline(T, W, r), mid = path.length / 2, cut = 3, gap = 0.012
  // Carton : un U vu de dessus, juste sous la peau imprimée.
  const shape = new THREE.Shape()
  path.forEach(([x, z, nx, nz], k) => { const d = e + gap, X = x - nx * d, Z = z - nz * d; if (k) shape.lineTo(X, -Z); else shape.moveTo(X, -Z) })
  const ix = T / 2 - board, iz = -board
  shape.lineTo(ix, W); shape.lineTo(ix, -iz); shape.lineTo(-ix, -iz); shape.lineTo(-ix, W)
  const carton = add(new THREE.ExtrudeGeometry(shape, { depth: H - 2 * gap, bevelEnabled: false }), skin, 0, gap)
  carton.rotation.x = -Math.PI / 2
  // Chaque image tourne sur la moitié de l'arrondi : le dos et la face se rejoignent sur l'arête.
  const back = path.slice(0, 1 + cut + 1), spinePath = path.slice(1 + cut, 2 * mid - 1 - cut), front = path.slice(2 * mid - 2 - cut)
  add(skinGeometry(spinePath, H, e, (x) => x / T + 0.5), mat({ map: spine }))
  // La face arrive ensuite : en attendant, le plat garde la couleur du livre.
  const face = mat({ color: b.spine })
  add(skinGeometry(front, H, e, (_, z) => -z / W), face)
  add(skinGeometry(back, H, e, (_, z) => 1 + z / W), mat({ map: backTexture(b) }))
  const setCover = (tex: THREE.Texture) => { face.map = tex; face.color.set('#ffffff'); face.needsUpdate = true }
  return { group, setCover }
}

export function disposeAll(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh
    m.geometry?.dispose()
    for (const x of ([] as THREE.Material[]).concat(m.material ?? [])) { (x as THREE.MeshLambertMaterial).map?.dispose(); x.dispose() }
  })
}
