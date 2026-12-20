import { useEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import { Icon, type IconName } from '../../components/Icon'
import type { DuelProps } from './types'

// Rapprochement : faites glisser une pièce vers sa voisine pour aligner trois
// pièces identiques ou plus. Les chaînes rapportent davantage. 15 coups pour
// dépasser le score de Strobi.

const N = 7, MOVES = 15, TARGET = 500
const KINDS: IconName[] = ['sun', 'wind', 'atom', 'bolt', 'leaf']
type Tile = { id: number; k: number; f?: number }
type Grid = (Tile | null)[]

let uid = 0
const rnd = () => Math.floor(Math.random() * KINDS.length)

function matches(g: Grid): Set<number> {
  const out = new Set<number>()
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const i = r * N + c, k = g[i]?.k
    if (k === undefined) continue
    if (c <= N - 3 && g[i + 1]?.k === k && g[i + 2]?.k === k) { let j = c; while (j < N && g[r * N + j]?.k === k) out.add(r * N + j++) }
    if (r <= N - 3 && g[i + N]?.k === k && g[i + 2 * N]?.k === k) { let j = r; while (j < N && g[j * N + c]?.k === k) out.add(j++ * N + c) }
  }
  return out
}

const swapped = (g: Grid, a: number, b: number) => { const n = [...g]; [n[a], n[b]] = [n[b], n[a]]; return n }
const adjacent = (a: number, b: number) => (Math.abs(a - b) === 1 && Math.floor(a / N) === Math.floor(b / N)) || Math.abs(a - b) === N

function hasMove(g: Grid) {
  for (let i = 0; i < N * N; i++) for (const j of [i + 1, i + N]) {
    if (j >= N * N || !adjacent(i, j)) continue
    if (matches(swapped(g, i, j)).size) return true
  }
  return false
}

function fresh(): Grid {
  let g: Grid
  do {
    g = []
    for (let i = 0; i < N * N; i++) {
      let k = rnd()
      // Pas d'alignement au départ.
      while ((i % N >= 2 && g[i - 1]?.k === k && g[i - 2]?.k === k) || (i >= 2 * N && g[i - N]?.k === k && g[i - 2 * N]?.k === k)) k = rnd()
      g.push({ id: uid++, k })
    }
  } while (!hasMove(g))
  return g
}

/** Fait tomber les pièces restantes et complète par le haut. */
function collapse(g: Grid, gone: Set<number>): Grid {
  const n: Grid = Array(N * N).fill(null)
  for (let c = 0; c < N; c++) {
    const keep: Tile[] = []
    for (let r = N - 1; r >= 0; r--) { const t = g[r * N + c]; if (t && !gone.has(r * N + c)) keep.push({ id: t.id, k: t.k }) }
    const add = N - keep.length
    for (let r = N - 1, j = 0; r >= 0; r--, j++) n[r * N + c] = j < keep.length ? keep[j] : { id: uid++, k: rnd(), f: add }
  }
  return n
}

export default function Match({ say, end }: DuelProps) {
  const [g, setG] = useState<Grid>(fresh)
  const [gone, setGone] = useState<Set<number>>(new Set())
  const [sel, setSel] = useState(-1)
  const selRef = useRef(-1)
  const [moves, setMoves] = useState(MOVES)
  const [pts, setPts] = useState(0)
  const [pop, setPop] = useState<{ v: number; id: number } | null>(null)
  const busy = useRef(false)
  const drag = useRef<{ i: number; x: number; y: number } | null>(null)
  const timers = useRef<number[]>([])
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useEffect(() => { say(`Mon record : ${TARGET} points en ${MOVES} coups. Faites glisser une pièce vers sa voisine.`, 'playful') }, [say])

  const resolve = (grid: Grid, combo: number, total: number, left: number) => {
    const m = matches(grid)
    if (!m.size) {
      busy.current = false
      if (total >= TARGET) { say('Vous m’avez dépassé…', 'confused'); later(() => end(true), 900); busy.current = true; return }
      if (left === 0) { say(`${total} points. Il en fallait ${TARGET}. Revanche ?`, 'laughing'); later(() => end(false), 1200); busy.current = true; return }
      if (!hasMove(grid)) { say('Plus aucun coup possible, je rebats les cartes.', 'curious'); setG(fresh()) }
      return
    }
    const gain = m.size * 10 * combo
    total += gain
    setGone(m); setPts(total); setPop({ v: gain, id: uid++ })
    if (combo === 2) say('Une réaction en chaîne !', 'excited', 'bounce')
    if (combo >= 3) say(`Chaîne ×${combo} !`, 'excited', 'spin')
    later(() => {
      const n = collapse(grid, m)
      setGone(new Set()); setG(n)
      later(() => resolve(n, combo + 1, total, left), 300)
    }, 220)
  }

  const trySwap = (a: number, b: number) => {
    if (busy.current || !adjacent(a, b)) return
    busy.current = true
    selRef.current = -1; setSel(-1)
    const n = swapped(g, a, b)
    setG(n)
    later(() => {
      if (!matches(n).size) {
        setG(g); say('Ça ne rapproche rien.', 'curious')
        later(() => { busy.current = false }, 240)
        return
      }
      const left = moves - 1
      setMoves(left)
      resolve(n, 1, pts, left)
    }, 200)
  }

  const down = (i: number) => (e: RPE) => {
    (e.target as Element).releasePointerCapture?.(e.pointerId)
    drag.current = { i, x: e.clientX, y: e.clientY }
  }
  const move = (e: RPE) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.hypot(dx, dy) < 18) return
    const c = d.i % N, r = Math.floor(d.i / N)
    let t = -1
    if (Math.abs(dx) > Math.abs(dy)) t = dx > 0 && c < N - 1 ? d.i + 1 : dx < 0 && c > 0 ? d.i - 1 : -1
    else t = dy > 0 && r < N - 1 ? d.i + N : dy < 0 && r > 0 ? d.i - N : -1
    drag.current = null
    if (t >= 0) trySwap(d.i, t)
  }
  const up = (i: number) => () => {
    if (!drag.current) return
    drag.current = null
    if (busy.current) return
    const s = selRef.current
    const pick = (v: number) => { selRef.current = v; setSel(v) }
    if (s < 0) pick(i)
    else if (s === i) pick(-1)
    else if (adjacent(s, i)) { pick(-1); trySwap(s, i) }
    else pick(i)
  }

  return (
    <div className="m3">
      <div className="duel__score">
        <div className="duel__bar" style={{ ['--p' as string]: Math.min(1, pts / TARGET) }}><span /></div>
        <p className="mono"><b>{pts}</b> / {TARGET} · {moves} coup{moves > 1 ? 's' : ''}</p>
      </div>
      <div className="m3__board" onPointerMove={move} onPointerLeave={() => { drag.current = null }} role="grid" aria-label="Plateau de rapprochement">
        {g.map((t, i) => t && (
          <button key={t.id} type="button" className={`m3__t k${t.k}${gone.has(i) ? ' is-gone' : ''}${sel === i ? ' is-sel' : ''}${t.f ? ' is-new' : ''}`}
            style={{ ['--r' as string]: Math.floor(i / N), ['--c' as string]: i % N, ['--f' as string]: t.f ?? 0 }}
            onPointerDown={down(i)} onPointerUp={up(i)} aria-label={KINDS[t.k]}>
            <Icon name={KINDS[t.k]} size={22} weight="fill" />
          </button>
        ))}
        {pop && <span key={pop.id} className="m3__pop mono">+{pop.v}</span>}
      </div>
    </div>
  )
}
