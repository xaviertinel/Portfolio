import { useEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import type { DuelProps } from './types'

// Blocs : faites glisser les pièces sur la grille de 8 × 8. Une ligne ou une
// colonne pleine s'efface. Trois pièces à poser, puis trois nouvelles.
// Plus aucune place pour une pièce : fin de partie. Battez le score de Strobi.

const N = 8, TARGET = 150
type Shape = [number, number][]
const SHAPES: Shape[] = [
  [[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [1, 0], [1, 1]],
  [[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 0]], [[0, 1], [1, 1], [2, 1], [2, 0]], [[0, 0], [0, 1], [0, 2], [1, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 1], [1, 0], [1, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 1], [0, 2], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
]
const COLORS = 6
type Piece = { id: number; s: Shape; c: number } | null
let uid = 0
const draw = (): Piece[] => Array.from({ length: 3 }, () => ({ id: uid++, s: SHAPES[Math.floor(Math.random() * SHAPES.length)], c: Math.floor(Math.random() * COLORS) }))
const size = (s: Shape) => [Math.max(...s.map((p) => p[0])) + 1, Math.max(...s.map((p) => p[1])) + 1]
const fits = (g: number[], s: Shape, r: number, c: number) =>
  s.every(([dr, dc]) => r + dr >= 0 && r + dr < N && c + dc >= 0 && c + dc < N && g[(r + dr) * N + c + dc] < 0)
const anyFit = (g: number[], s: Shape) => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(g, s, r, c)) return true; return false }

export default function Blocks({ say, end }: DuelProps) {
  const [g, setG] = useState<number[]>(() => Array(N * N).fill(-1))
  const [hand, setHand] = useState<Piece[]>(draw)
  const [pts, setPts] = useState(0)
  const [clearing, setClearing] = useState<number[]>([])
  const [drag, setDrag] = useState<{ i: number; x: number; y: number } | null>(null)
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null)
  const board = useRef<HTMLDivElement>(null)
  const over = useRef(false)
  const won = useRef(false)

  useEffect(() => { say(`Mon record : ${TARGET} points. Faites glisser les pièces, remplissez lignes et colonnes.`, 'playful') }, [say])

  const cell = () => (board.current ? board.current.getBoundingClientRect().width / N : 40)
  // La pièce flotte au-dessus du doigt, pour rester visible pendant le geste.
  const LIFT = 70
  const target = (i: number, x: number, y: number) => {
    const p = hand[i], b = board.current
    if (!p || !b) return null
    const rect = b.getBoundingClientRect(), k = cell()
    const [h, w] = size(p.s)
    const left = x - (w * k) / 2, top = y - LIFT - (h * k) / 2
    return { r: Math.round((top - rect.top) / k), c: Math.round((left - rect.left) / k) }
  }

  const down = (i: number) => (e: RPE) => {
    if (over.current || !hand[i]) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ i, x: e.clientX, y: e.clientY })
    setHover(target(i, e.clientX, e.clientY))
  }
  const move = (e: RPE) => {
    if (!drag) return
    setDrag({ ...drag, x: e.clientX, y: e.clientY })
    setHover(target(drag.i, e.clientX, e.clientY))
  }
  const up = () => {
    if (!drag) return
    const p = hand[drag.i], t = hover
    setDrag(null); setHover(null)
    if (!p || !t || !fits(g, p.s, t.r, t.c)) return
    const ng = [...g]
    p.s.forEach(([dr, dc]) => { ng[(t.r + dr) * N + t.c + dc] = p.c })
    // Lignes et colonnes complètes
    const full: number[] = []
    let lines = 0
    for (let r = 0; r < N; r++) if ([...Array(N)].every((_, c) => ng[r * N + c] >= 0)) { lines++; for (let c = 0; c < N; c++) full.push(r * N + c) }
    for (let c = 0; c < N; c++) if ([...Array(N)].every((_, r) => ng[r * N + c] >= 0)) { lines++; for (let r = 0; r < N; r++) full.push(r * N + c) }
    const gain = p.s.length + lines * 10 * lines
    const total = pts + gain
    setPts(total)
    let nh = hand.map((h, k) => (k === drag.i ? null : h))
    if (nh.every((h) => !h)) nh = draw()
    setHand(nh)
    const after = [...ng]
    if (full.length) {
      full.forEach((k) => { after[k] = -1 })
      setG(ng); setClearing(full)
      window.setTimeout(() => { setG(after); setClearing([]) }, 260)
      say(lines > 1 ? `${lines} lignes d’un coup !` : 'Ligne !', lines > 1 ? 'excited' : 'happy', lines > 1 ? 'spin' : 'bounce')
    } else setG(ng)
    if (total >= TARGET && !won.current) {
      won.current = true; over.current = true
      say(`${total} points… record battu.`, 'confused')
      window.setTimeout(() => end(true), 1100)
      return
    }
    if (!nh.some((h) => h && anyFit(after, h.s))) {
      over.current = true
      say(`Plus de place ! ${total} points, il en fallait ${TARGET}.`, 'laughing')
      window.setTimeout(() => end(false), 1300)
    }
  }

  const p = drag ? hand[drag.i] : null
  const ok = p && hover ? fits(g, p.s, hover.r, hover.c) : false
  const preview = new Set(ok && p && hover ? p.s.map(([dr, dc]) => (hover.r + dr) * N + hover.c + dc) : [])
  const k = cell()

  return (
    <div className="bk" onPointerMove={move} onPointerUp={up} onPointerCancel={() => { setDrag(null); setHover(null) }}>
      <div className="duel__score">
        <div className="duel__bar" style={{ ['--p' as string]: Math.min(1, pts / TARGET) }}><span /></div>
        <p className="mono"><b>{pts}</b> / {TARGET} points</p>
      </div>
      <div ref={board} className="bk__grid" role="grid" aria-label="Grille de blocs">
        {g.map((v, i) => (
          <span key={i} className={`bk__c${v >= 0 ? ` is-on c${v}` : ''}${preview.has(i) ? ` is-ghost c${p!.c}` : ''}${clearing.includes(i) ? ' is-clear' : ''}`} />
        ))}
      </div>
      <div className="bk__hand">
        {hand.map((h, i) => (
          <div key={h?.id ?? `empty${i}`} className={`bk__slot${drag?.i === i ? ' is-drag' : ''}${h && !anyFit(g, h.s) ? ' is-dead' : ''}`}
            onPointerDown={down(i)} role="button" aria-label={h ? `Pièce de ${h.s.length} cases` : 'Vide'}>
            {h && <Mini s={h.s} c={h.c} />}
          </div>
        ))}
      </div>
      {p && drag && (
        <div className="bk__float" style={{ left: drag.x, top: drag.y - LIFT, ['--cell' as string]: `${k}px` }}>
          <Mini s={p.s} c={p.c} big />
        </div>
      )}
    </div>
  )
}

function Mini({ s, c, big }: { s: Shape; c: number; big?: boolean }) {
  const [h, w] = size(s)
  return (
    <span className={`bk__piece${big ? ' is-big' : ''}`} style={{ gridTemplateRows: `repeat(${h}, var(--u))`, gridTemplateColumns: `repeat(${w}, var(--u))` }}>
      {s.map(([r, cc]) => <span key={`${r}-${cc}`} className={`bk__c is-on c${c}`} style={{ gridRow: r + 1, gridColumn: cc + 1 }} />)}
    </span>
  )
}
