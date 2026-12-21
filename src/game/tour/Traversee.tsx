import { useEffect, useRef } from 'react'
import type { GameProps } from './types'
import { CFG, type Lane, type Look } from './config'
import { BUNNY_BACK, BUNNY_PAL } from './bunny'

// ────────────────────────────────────────────────────────────────
//  Traversée : un lapin quitte sa forêt pour rejoindre l'autre, à
//  travers ce que les humains ont construit entre les deux : routes,
//  voies ferrées, tram, pistes cyclables. Un seul geste : toucher
//  l'écran (ou Espace / flèche haut) le fait bondir d'une case.
//  Un choc, et il repart de sa forêt.
//  Rendu : petits voxels en vue de trois quarts (dessus + face avant),
//  dessinés en basse définition puis agrandis sans lissage.
// ────────────────────────────────────────────────────────────────

const { cols: COLS, hop: HOP, lanes: LANES } = CFG.traversee
const GOAL = LANES.length // la rangée d'arrivée
const C = 16 // une case, en pixels de la scène
const VIEW = COLS + 2 // une colonne de décor de chaque côté
const W = VIEW * C // 144 px
const ROWS = 12
const H = ROWS * C // 192 px

type Mover = { x: number }
const spanOf = (l: Lane) => (l.kind === 'grass' ? 1 : VIEW + 5 + (l.gap ?? 0))
const lay = () => LANES.map((l) => (l.kind === 'grass' ? [] : Array.from({ length: l.count }, (_, i): Mover => ({ x: (i * spanOf(l)) / l.count + Math.random() * 1.5 - 3 }))))
const wrap = (x: number, span: number) => ((((x + 3) % span) + span) % span) - 3
const hash = (a: number, b: number) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

// Palette d'inspiration urbaine, en aplats.
const K = {
  grass: ['#93d46c', '#88cb61'], tuft: '#6fb24c', flower: ['#f6f3ea', '#f2c94c', '#f08fb0'],
  road: '#4b4e58', roadEdge: '#5c5f6a', curb: '#d9d8cf', dash: '#eceae2', zebra: '#e9f1f7',
  bike: '#a76470', bikeEdge: '#8f5560',
  gravel: '#8d847a', sleeper: '#6a4a33', rail: '#c9cdd4',
  pave: '#a3a3ab', paveEdge: '#8c8c95', wire: '#3a3d45', ink: 'rgba(28, 32, 48, 0.55)',
  trunk: '#7a4d2e', leaf: '#6fc04a', leafTop: '#8ed865', forest: ['#6cbf52', '#64b74b'], pine: '#3f9a45', pineTop: '#5bb85a',
  cone: '#f07a2b', white: '#f4f6f8', dark: '#23252b', glass: '#2c3e57', glassHi: '#5b7fa6', shadow: 'rgba(20,30,20,0.22)',
  bodies: [['#3d8fe0', '#5aa8f2'], ['#f2c230', '#ffd75a'], ['#e25541', '#f2735f'], ['#6b6f7a', '#8a8e99']],
}


export default function Traversee({ say, end }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const st = useRef({ movers: lay(), row: 0, x: Math.floor(COLS / 2), from: 0, t: 1, queued: false, cam: -2, dead: 0, over: false })
  const triesRef = useRef(1)

  const jump = () => {
    const s = st.current
    if (s.over || s.dead > 0) return
    if (s.t < 1) { s.queued = true; return }
    s.from = s.row; s.row += 1; s.t = 0
  }

  useEffect(() => {
    const g = canvas.current!.getContext('2d')!
    g.imageSmoothingEnabled = false
    let raf = 0, last = performance.now()

    const R = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
    /** Un voxel : emprise au sol (x, y, w, d), hauteur h. On voit le dessus et la face avant. */
    const vox = (x: number, y: number, w: number, d: number, h: number, top: string, side: string) => { R(x, y + d - h, w, h, side); R(x, y - h, w, d, top) }
    /** Le même bloc, cerné d'un trait sombre : les objets se détachent du sol. */
    const voxo = (x: number, y: number, w: number, d: number, h: number, top: string, side: string) => { R(x - 1, y - h - 1, w + 2, d + 2, K.ink); vox(x, y, w, d, h, top, side) }
    const sprite = (rows: string[], pal: Record<string, string>, x: number, y: number) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') R(x + i, y + j, 1, 1, pal[row[i]]) })
    const die = (why: string) => {
      const s = st.current
      s.dead = 0.6
      triesRef.current += 1
      say(why, 'confused')
    }
    const hits = (k: number, x: number) => {
      const l = LANES[k]
      return (l.kind === 'road' || l.kind === 'bike' || l.kind === 'rail') && st.current.movers[k].some((m) => x + 0.8 > m.x + 0.1 && x + 0.2 < m.x + l.len - 0.1)
    }

    const step = (dt: number) => {
      const s = st.current
      LANES.forEach((l, k) => { if (l.kind !== 'grass') s.movers[k].forEach((m) => { m.x = wrap(m.x + l.speed * l.dir * dt, spanOf(l)) }) })
      if (s.dead > 0) {
        s.dead -= dt
        if (s.dead <= 0) { s.row = 0; s.from = 0; s.t = 1; s.x = Math.floor(COLS / 2); s.queued = false }
        return
      }
      if (s.over) return
      if (s.t < 1) {
        s.t = Math.min(1, s.t + dt / HOP)
        if (s.t >= 1) {
          if (s.row >= GOAL) {
            s.over = true
            say(triesRef.current === 1 ? 'Du premier coup ! Le lapin a rejoint la forêt.' : 'Arrivé ! Le lapin a rejoint la forêt.', 'excited', 'spin')
            window.setTimeout(() => end(true), 1100)
            return
          }
          if (s.queued) { s.queued = false; jump() }
        }
      }
      const l = LANES[s.row]
      if (s.t > 0.5 && l && hits(s.row, s.x)) die(l.kind === 'rail' ? (l.look === 'tram' ? 'Le tram ! On repart de la forêt.' : 'Le train ! On repart de la forêt.') : 'Aïe ! On repart de la forêt.')
    }

    // ── Mobiles : x à gauche, y haut de la rangée, w largeur en pixels, dir sens de marche.
    const drawMover = (look: Look, x: number, y: number, w: number, dir: number, i: number) => {
      const [side, top] = K.bodies[i % K.bodies.length]
      const front = dir > 0 ? x + w : x
      const wheel = (wx: number) => R(wx, y + 13, 3, 2, K.dark)
      R(x + 2, y + 11, w - 3, 4, K.shadow)
      if (look === 'car') {
        voxo(x + 1, y + 6, w - 2, 7, 4, top, side)
        vox(x + 4, y + 4, w - 8, 4, 3, K.white, '#d5dbe2'); R(x + 5, y + 7, w - 10, 2, K.glass)
        R(dir > 0 ? front - 3 : front + 1, y + 9, 2, 1, '#ffe9a6')
        wheel(x + 2); wheel(x + w - 5)
      } else if (look === 'van' || look === 'truck') {
        const cab = 9, bx = dir > 0 ? x + 1 : x + cab + 1, cx = dir > 0 ? x + w - cab - 1 : x + 1
        R(x, y - 6, w, 20, K.ink); vox(bx, y + 5, w - cab - 2, 8, 10, K.white, '#d8dde4')
        vox(cx, y + 6, cab, 7, 6, top, side); R(cx + 2, y + 7, cab - 4, 2, K.glass)
        if (look === 'van') R(bx + 4, y + 6, 6, 2, '#6fcf6b')
        wheel(x + 3); wheel(x + w - 6); if (w > 30) wheel(x + w / 2)
      } else if (look === 'bus') {
        voxo(x + 1, y + 5, w - 2, 8, 11, K.white, '#e3e7ec')
        for (let k = 0; k < (w - 8) / 6; k++) R(x + 4 + k * 6, y + 4, 4, 3, K.glass)
        R(x + 1, y + 9, w - 2, 1, '#57c27a'); R(x + w / 2 - 4, y - 7, 8, 2, '#57c27a')
        wheel(x + 4); wheel(x + w - 7)
      } else if (look === 'bike') {
        // Dessiné vers la droite, retourné s'il roule vers la gauche.
        const P = (px: number, py: number, pw: number, ph: number, c: string) => R(dir > 0 ? x + px : x + w - px - pw, y + py, pw, ph, c)
        const wheel = (cx: number) => { P(cx - 1, 9, 3, 1, K.dark); P(cx - 1, 13, 3, 1, K.dark); P(cx - 2, 10, 1, 3, K.dark); P(cx + 2, 10, 1, 3, K.dark); P(cx, 11, 1, 1, '#9aa3ad') }
        wheel(4); wheel(12)
        P(4, 11, 4, 1, side); P(7, 9, 1, 3, side); P(8, 11, 4, 1, side); P(11, 8, 1, 3, side); P(10, 7, 3, 1, K.dark) // cadre, guidon
        P(6, 8, 3, 1, K.dark) // selle
        P(7, 6, 1, 3, '#3a3d45'); P(8, 9, 1, 2, '#3a3d45') // jambe
        P(6, 2, 3, 5, top); P(9, 4, 2, 1, top); P(10, 5, 1, 2, '#f1c8a0') // buste, bras
        P(6, -1, 3, 3, '#f1c8a0'); P(5, -2, 5, 2, side); P(8, 0, 1, 1, K.dark) // tête, casque, œil
      } else if (look === 'tram') {
        voxo(x + 1, y + 4, w - 2, 9, 11, '#f4f6f8', '#e2e6ea')
        for (let k = 0; k < (w - 8) / 7; k++) R(x + 5 + k * 7, y + 3, 5, 4, K.glass)
        R(x + 1, y + 9, w - 2, 2, '#2fae6a'); R(x + 1, y + 11, w - 2, 1, '#258c55')
        R(dir > 0 ? front - 4 : front + 1, y + 2, 3, 7, K.glass)
        R(x + w / 2 - 4, y - 10, 8, 1, K.wire); R(x + w / 2 - 1, y - 9, 2, 3, K.wire) // pantographe
      } else if (look === 'train') {
        voxo(x + 1, y + 4, w - 2, 9, 12, '#e9edf2', '#cfd6de')
        for (let k = 0; k < (w - 10) / 7; k++) { R(x + 5 + k * 7, y + 3, 5, 4, K.glass); R(x + 5 + k * 7, y + 3, 1, 4, K.glassHi) }
        R(x + 1, y + 9, w - 2, 1, '#3b73d6'); R(dir > 0 ? front - 5 : front + 1, y + 2, 4, 6, '#2b2c30')
        for (let k = 0; k < w / 16; k++) R(x + 8 + k * 16, y + 4, 1, 9, '#a7b0bb')
      }
    }

    const draw = () => {
      const s = st.current
      const hopRow = s.from + (s.row - s.from) * s.t
      s.cam += (Math.max(-2, Math.min(GOAL + 3 - ROWS, hopRow - 2)) - s.cam) * 0.12
      const yTop = (r: number) => H - (r - s.cam + 1) * C
      const lo = Math.floor(s.cam) - 1, hi = Math.ceil(s.cam) + ROWS
      const now = performance.now()
      // Le lapin est peint avec sa rangée : ce qui est devant lui (plus bas à l'écran) le cache.
      const hopperRow = Math.round(hopRow)
      const drawBunny = () => {
        const fy = yTop(hopRow)
        const lift = Math.sin(Math.PI * s.t) * 8
        const fx = (s.x + 1) * C
        R(fx + 2, fy + 13, 12, 3, K.shadow)
        if (s.dead > 0 && Math.floor(now / 90) % 2 === 0) return // il clignote après un choc
        sprite(BUNNY_BACK, BUNNY_PAL, fx - 2, fy - 4 - lift)
      }
      /** Un arbre de la forêt : sapin ou feuillu, selon la case. */
      const tree = (x: number, y: number, h: number) => {
        R(x + 1, y + 12, 13, 3, K.shadow)
        vox(x + 6, y + 11, 3, 2, 4, K.trunk, K.trunk)
        if (h < 0.5) voxo(x + 1, y + 6, 13, 7, 10 + Math.round(h * 6), K.leafTop, K.leaf)
        else { voxo(x + 2, y + 6, 11, 6, 8, K.pineTop, K.pine); voxo(x + 4, y - 1, 7, 4, 6, K.pineTop, K.pine) }
      }
      for (let r = hi; r >= lo; r--) {
        const y = yTop(r)
        const l: Lane | undefined = LANES[r]
        const kind = r >= GOAL || r < 0 || !l ? 'grass' : l.kind
        // Le sol.
        const wild = r <= 0 || r >= GOAL // les deux forêts
        if (kind === 'grass') {
          R(0, y, W, C, wild ? K.forest[((r % 2) + 2) % 2] : K.grass[((r % 2) + 2) % 2])
          for (let c = 0; c < VIEW; c++) {
            const h = hash(r, c)
            if (h < 0.35) R(c * C + 3 + h * 20, y + 5 + h * 12, 1, 2, K.tuft)
            if (h > 0.9 && c > 0 && c < VIEW - 1) R(c * C + 6, y + 6, 2, 2, K.flower[Math.floor(h * 30) % 3])
          }
        } else if (kind === 'road') {
          R(0, y, W, C, K.road); R(0, y, W, 1, K.roadEdge)
          if (LANES[r + 1]?.kind === 'road') { for (let i = 0; i < W; i += 12) R(i + 2, y, 6, 1, K.dash) } else R(0, y - 1, W, 2, K.curb)
          if (LANES[r - 1]?.kind !== 'road') R(0, y + C - 1, W, 2, K.curb)
          if (r % 5 === 2) for (let k = 0; k < 4; k++) R(2 * C + 2, y + 1 + k * 4, 12, 2, K.zebra)
        } else if (kind === 'bike') {
          R(0, y, W, C, K.bike); R(0, y, W, 1, K.bikeEdge); R(0, y + C - 1, W, 1, K.bikeEdge)
          for (let i = 0; i < W; i += 10) R(i, y + 8, 5, 1, '#f3e7e9')
        } else if (kind === 'rail' && l && l.kind === 'rail' && l.look === 'tram') {
          R(0, y, W, C, K.pave); R(0, y, W, 1, K.paveEdge); R(0, y + C - 1, W, 1, K.paveEdge)
          R(0, y + 5, W, 1, K.rail); R(0, y + 11, W, 1, K.rail)
          R(0, y - 10, W, 1, K.wire) // la ligne aérienne
        } else if (kind === 'rail') {
          R(0, y, W, C, K.gravel)
          for (let i = 0; i < W; i += 5) R(i, y + 3, 3, 11, K.sleeper)
          R(0, y + 5, W, 1, K.rail); R(0, y + 11, W, 1, K.rail)
        }
        // Décor des bords : arbres, cônes, réverbères, signal du train.
        if (wild) {
          // Forêt dense au-delà, lisière ouverte sur la rangée de départ et d'arrivée.
          const edge = r === 0 || r === GOAL
          if (r === -1) {
            // Juste devant le lapin, une haie basse : elle ne le cache pas.
            for (let c = 0; c < VIEW; c++) if (hash(r, c) > 0.3) voxo(c * C + 2, y + 8, 12, 5, 4, K.leafTop, K.leaf)
          } else for (let c = 0; c < VIEW; c++) if (!edge || c === 0 || c === VIEW - 1 || (r === 0 && (c === 1 || c === VIEW - 2))) tree(c * C, y, hash(r, c))
        } else if (kind === 'grass') {
          for (const c of [0, VIEW - 1]) if (hash(r, c + 7) > 0.25) {
            const x = c * C + 2
            R(x + 1, y + 12, 12, 3, K.shadow); vox(x + 5, y + 10, 4, 3, 4, K.trunk, K.trunk); voxo(x + 1, y + 6, 12, 7, 10, K.leafTop, K.leaf)
          } else R(c * C + 5, y + 7, 6, 4, '#a7a9ad')
        }
        if (kind === 'road') for (const c of [0, VIEW - 1]) if (hash(r, c) > 0.5) { R(c * C + 6, y + 6, 4, 2, K.cone); R(c * C + 7, y + 3, 2, 3, K.cone); R(c * C + 7, y + 4, 2, 1, K.white) }
        if (kind === 'bike') for (const c of [0, VIEW - 1]) { R(c * C + 7, y - 10, 2, 22, '#3a3d45'); R(c * C + 5, y - 12, 6, 3, '#3a3d45'); R(c * C + 6, y - 10, 4, 1, '#ffe28a') }
        if (kind === 'rail' && l && l.kind === 'rail' && l.look === 'train') {
          const near = s.movers[r].some((m) => m.x > -10 && m.x < COLS + 3)
          const blink = near && Math.floor(now / 250) % 2 === 0
          R(4, y - 12, 2, 16, '#3a3d45'); R(2, y - 15, 6, 5, '#2b2c30'); R(4, y - 14, 2, 3, blink ? '#ff4b3a' : '#5a1c18')
        }
        // Les mobiles de la rangée.
        if (l && l.kind !== 'grass') s.movers[r].forEach((m, i) => drawMover(l.look, (m.x + 1) * C, y, l.len * C, l.dir, i + r))
        if (r === hopperRow) drawBunny()
      }
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      step(dt); draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Un toucher n'importe où (hors boutons) ou Espace / flèche haut : un saut.
  useEffect(() => {
    const tap = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (!t?.closest('.arcade') || t.closest('button, a, input')) return
      jump()
    }
    const key = (e: KeyboardEvent) => {
      if ([' ', 'ArrowUp', 'w', 'z', 'W', 'Z'].includes(e.key)) { e.preventDefault(); jump() }
    }
    window.addEventListener('pointerdown', tap)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('pointerdown', tap); window.removeEventListener('keydown', key) }
  })

  return (
    <div className="tv">
      <canvas ref={canvas} className="tv__cv" width={W} height={H} role="img" aria-label="Traversée : touchez l’écran pour faire bondir le lapin vers l’autre forêt" />
    </div>
  )
}
