import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'
import { CFG, type Lane } from './config'

// ────────────────────────────────────────────────────────────────
//  Traversée : une grenouille, un seul geste. Toucher l'écran (ou
//  Espace / flèche haut) la fait sauter d'une case vers l'avant.
//  Elle ne va ni à gauche ni à droite : seuls les rondins la
//  déportent. Voitures : on repart du début. Eau sans rondin : idem.
//  Rendu en pixel art : la scène est dessinée en basse définition,
//  cisaillée colonne par colonne (vue en biais), puis agrandie.
// ────────────────────────────────────────────────────────────────

const { cols: COLS, hop: HOP, lanes: LANES } = CFG.traversee
const GOAL = LANES.length // la rangée d'arrivée
const C = 12 // taille d'une case, en pixels de la scène
const VIEW = COLS + 2 // une colonne de décor de chaque côté
const W = VIEW * C // 108 px de large
const H = 15 * C // 15 rangées visibles
const PAD = 24 // marge du tampon, pour le cisaillement
const SHEAR = 0.28 // pente des voies : la vue en biais
const SPAN = VIEW + 5 // un véhicule sorti d'un côté revient de l'autre

type Mover = { x: number }
const lay = () => LANES.map((l) => (l.kind === 'grass' ? [] : Array.from({ length: l.count }, (_, i): Mover => ({ x: (i * SPAN) / l.count + Math.random() * 1.2 - 3 }))))
const wrap = (x: number) => ((((x + 3) % SPAN) + SPAN) % SPAN) - 3

// Palette : herbe, route, eau, bois, grenouille.
const P = {
  grass: ['#86c95b', '#7abd51'], grassDark: '#5f9c3e', road: '#4b4f5c', roadLine: '#d8d6cf', water: '#5bc2e6', waterLight: '#9be0f5',
  wood: '#9a6340', woodTop: '#b97b52', trunk: '#6b4a32', leaf: '#5aa83c', leafTop: '#79c653',
  frog: '#4fb33a', frogTop: '#6fd157', frogDark: '#2f7d22', eye: '#ffffff', pupil: '#1f2024', shadow: 'rgba(0,0,0,0.22)',
  cars: [['#e0533d', '#f07a62'], ['#f2b632', '#ffd25c'], ['#6f86e8', '#94a7f5'], ['#ef7fb1', '#f7a3c9']],
  goal: ['#f1efe9', '#2b2c30'],
}

/** Une boîte vue en biais : face avant sombre, dessus clair. Coordonnées de la scène. */
function box(g: CanvasRenderingContext2D, x: number, y: number, w: number, d: number, h: number, side: string, top: string) {
  g.fillStyle = side; g.fillRect(Math.round(x), Math.round(y + d - h), Math.round(w), Math.round(h))
  g.fillStyle = top; g.fillRect(Math.round(x), Math.round(y - h), Math.round(w), Math.round(d))
}

export default function Traversee({ say, end }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const st = useRef({
    movers: lay(), row: 0, x: Math.floor(COLS / 2), from: 0, t: 1, queued: false,
    cam: 0, dead: 0, over: false, best: 0,
  })
  const [row, setRow] = useState(0)
  const [tries, setTries] = useState(1)
  const triesRef = useRef(1)

  const jump = () => {
    const s = st.current
    if (s.over || s.dead > 0) return
    if (s.t < 1) { s.queued = true; return }
    s.from = s.row; s.row += 1; s.t = 0
    // Quitter un rondin : la grenouille se recale sur la case la plus proche.
    if (LANES[s.row]?.kind !== 'water') s.x = Math.round(s.x)
  }

  useEffect(() => {
    const cv = canvas.current!
    const g = cv.getContext('2d')!
    const buf = document.createElement('canvas'); buf.width = W; buf.height = H + PAD * 2
    const b = buf.getContext('2d')!
    let raf = 0, last = performance.now()

    const die = (why: string) => {
      const s = st.current
      s.dead = 0.45
      triesRef.current += 1; setTries(triesRef.current)
      say(why, 'confused')
    }

    const onLog = (k: number, x: number) => {
      const l = LANES[k]
      return l.kind === 'water' && st.current.movers[k].some((m) => x + 0.5 > m.x + 0.1 && x + 0.5 < m.x + l.len - 0.1)
    }

    const step = (dt: number) => {
      const s = st.current
      LANES.forEach((l, k) => { if (l.kind !== 'grass') s.movers[k].forEach((m) => { m.x = wrap(m.x + l.speed * l.dir * dt) }) })
      if (s.dead > 0) {
        s.dead -= dt
        if (s.dead <= 0) { s.row = 0; s.from = 0; s.t = 1; s.x = Math.floor(COLS / 2); s.queued = false; setRow(0) }
        return
      }
      if (s.over) return
      if (s.t < 1) {
        s.t = Math.min(1, s.t + dt / HOP)
        if (s.t >= 1) {
          setRow(s.row)
          if (s.row >= GOAL) {
            s.over = true
            say(triesRef.current === 1 ? 'Du premier coup ! La grenouille vous remercie.' : 'Arrivée ! La grenouille vous remercie.', 'excited', 'spin')
            window.setTimeout(() => end(true), 1100)
            return
          }
          if (LANES[s.row]?.kind === 'water' && !onLog(s.row, s.x)) { die('Plouf ! On repart du début.'); return }
          if (s.queued) { s.queued = false; jump() }
        }
      }
      const l = LANES[s.row]
      if (s.t >= 1 && l && l.kind === 'water') {
        s.x += l.speed * l.dir * dt
        if (s.x < -0.3 || s.x > COLS - 0.7) { die('Emportée par le courant ! On repart.'); return }
      }
      if (s.t > 0.5 && l && l.kind === 'road' && s.movers[s.row].some((m) => s.x + 0.8 > m.x + 0.1 && s.x + 0.2 < m.x + l.len - 0.1)) die('Aïe ! On repart du début.')
    }

    const draw = () => {
      const s = st.current
      const hopRow = s.from + (s.row - s.from) * s.t
      s.cam += (Math.max(0, Math.min(GOAL - 11, hopRow - 3)) - s.cam) * 0.12
      b.fillStyle = P.grass[0]; b.fillRect(0, 0, W, buf.height)
      // Rangée r : son bas est à cette hauteur dans le tampon.
      const yOf = (r: number) => PAD + H - (r - s.cam) * C
      const lo = Math.floor(s.cam) - 2, hi = Math.ceil(s.cam) + 17
      for (let r = hi; r >= lo; r--) {
        const y = yOf(r) - C
        const l: Lane | undefined = LANES[r]
        if (r >= GOAL) {
          b.fillStyle = P.grass[r % 2]; b.fillRect(0, y, W, C)
          if (r === GOAL) for (let i = 0; i < W / 3; i++) for (let j = 0; j < 2; j++) { b.fillStyle = P.goal[(i + j) % 2]; b.fillRect(i * 3, y + C - 6 + j * 3, 3, 3) }
          continue
        }
        if (r < 0 || !l) { b.fillStyle = P.grass[((r % 2) + 2) % 2]; b.fillRect(0, y, W, C); continue }
        if (l.kind === 'grass') {
          b.fillStyle = P.grass[r % 2]; b.fillRect(0, y, W, C)
          // Décor : des arbres sur les bords, hors du chemin.
          for (const cx of [0, VIEW - 1]) { box(b, cx * C + 2, y + 3, C - 4, 6, 3, P.trunk, P.trunk); box(b, cx * C + 1, y + 1, C - 2, C - 4, 9 + ((r * 7 + cx) % 3) * 2, P.leaf, P.leafTop) }
        } else if (l.kind === 'road') {
          b.fillStyle = P.road; b.fillRect(0, y, W, C)
          if (LANES[r + 1]?.kind === 'road') { b.fillStyle = P.roadLine; for (let i = 0; i < W; i += 10) b.fillRect(i, y, 5, 1) }
        } else {
          b.fillStyle = P.water; b.fillRect(0, y, W, C)
          b.fillStyle = P.waterLight
          for (let i = 0; i < 4; i++) b.fillRect(((i * 31 + r * 17 + performance.now() / 120) % (W + 10)) - 5, y + 3 + ((i + r) % 3) * 3, 4, 1)
        }
        // Rondins et véhicules.
        if (l.kind !== 'grass') {
          s.movers[r].forEach((m, i) => {
            const x = (m.x + 1) * C, w = l.len * C
            if (l.kind === 'water') { box(b, x + 1, y + 2, w - 2, C - 4, 2, P.wood, P.woodTop); return }
            const [side, top] = P.cars[(r + i) % P.cars.length]
            b.fillStyle = P.shadow; b.fillRect(Math.round(x + 2), Math.round(y + 3), Math.round(w - 2), C - 3)
            box(b, x + 1, y + 2, w - 2, C - 4, 4, side, top)
            const cab = l.len > 1 ? w * 0.35 : w * 0.5
            const cx = l.dir > 0 ? x + w - cab - 2 : x + 2
            box(b, cx, y + 3 - 4, cab, C - 6, 3, '#d9e1ea', '#f4f7fa')
            b.fillStyle = '#1f2024'; b.fillRect(Math.round(x + 2), Math.round(y + C - 3), 2, 1); b.fillRect(Math.round(x + w - 4), Math.round(y + C - 3), 2, 1)
          })
        }
        // La grenouille, sur sa rangée (pendant le saut, sur la rangée d'arrivée).
        if (r === s.row || (r === GOAL && s.row >= GOAL)) {
          const fy = yOf(hopRow) - C
          const lift = Math.sin(Math.PI * s.t) * 6
          const fx = (s.x + 1) * C
          if (s.dead > 0 && LANES[s.row]?.kind === 'water') {
            b.fillStyle = P.waterLight; const k = (0.45 - s.dead) * 20
            b.fillRect(Math.round(fx + 6 - k), Math.round(fy + 6), Math.round(k * 2), 1)
          } else {
            b.fillStyle = P.shadow; b.fillRect(Math.round(fx + 3), Math.round(fy + 4), 7, 6)
            const squash = s.dead > 0 ? 1 : 0
            box(b, fx + 2, fy + 3 - lift, 8, 6, 4 - squash * 3, s.dead > 0 ? '#c94a3a' : P.frogDark, s.dead > 0 ? '#e0533d' : P.frog)
            // Dessus : yeux vers l'avant, dos plus clair.
            const ty = Math.round(fy + 3 - lift - 4)
            b.fillStyle = P.frogTop; b.fillRect(Math.round(fx + 4), ty + 3, 4, 2)
            b.fillStyle = P.eye; b.fillRect(Math.round(fx + 2), ty - 1, 3, 3); b.fillRect(Math.round(fx + 7), ty - 1, 3, 3)
            b.fillStyle = P.pupil; b.fillRect(Math.round(fx + 3), ty - 1, 1, 1); b.fillRect(Math.round(fx + 8), ty - 1, 1, 1)
          }
        }
      }
      // Cisaillement colonne par colonne : la vue en biais, en marches d'escalier.
      g.clearRect(0, 0, W, H)
      for (let x = 0; x < W; x++) {
        const sh = Math.round(SHEAR * (x - W / 2))
        g.drawImage(buf, x, PAD - sh, 1, H, x, 0, 1, H)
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
      if ((e.target as Element | null)?.closest('button, a, input')) return
      if (!(e.target as Element | null)?.closest('.arcade')) return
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
      <div className="duel__score"><p className="mono">Rang <b>{Math.min(row, GOAL)}</b> / {GOAL} · essai {tries}</p></div>
      <canvas ref={canvas} className="tv__cv" width={W} height={H} role="img" aria-label="Traversée : touchez l’écran pour faire sauter la grenouille vers l’avant" />
      <p className="tv__hint mono">Touchez l’écran pour sauter</p>
    </div>
  )
}
