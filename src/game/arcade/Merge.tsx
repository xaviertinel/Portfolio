import { useEffect, useRef, useState } from 'react'
import type { DuelProps } from './types'

// Fusion : faites glisser le plateau, les blocs identiques fusionnent.
// Atteignez le bloc de 128 avant que la grille ne soit pleine.

const N = 4, GOAL = 128
type T = { id: number; v: number; r: number; c: number; born?: boolean; merged?: boolean }
let uid = 0

function spawn(ts: T[]): T[] {
  const free: [number, number][] = []
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!ts.some((t) => t.r === r && t.c === c)) free.push([r, c])
  if (!free.length) return ts
  const [r, c] = free[Math.floor(Math.random() * free.length)]
  return [...ts, { id: uid++, v: Math.random() < 0.9 ? 2 : 4, r, c, born: true }]
}

type Dir = 'l' | 'r' | 'u' | 'd'
function slide(ts: T[], d: Dir): { next: T[]; moved: boolean; gained: number } {
  const next: T[] = []
  let moved = false, gained = 0
  for (let line = 0; line < N; line++) {
    const cells = ts
      .filter((t) => (d === 'l' || d === 'r' ? t.r === line : t.c === line))
      .sort((a, b) => (d === 'l' ? a.c - b.c : d === 'r' ? b.c - a.c : d === 'u' ? a.r - b.r : b.r - a.r))
    let pos = 0
    for (let i = 0; i < cells.length; i++) {
      const t = cells[i], u = cells[i + 1]
      const place = (x: T) => {
        const r = d === 'l' || d === 'r' ? line : d === 'u' ? pos : N - 1 - pos
        const c = d === 'u' || d === 'd' ? line : d === 'l' ? pos : N - 1 - pos
        if (x.r !== r || x.c !== c) moved = true
        return { ...x, r, c, born: false, merged: false }
      }
      if (u && u.v === t.v) {
        const m = place(t)
        next.push({ ...m, v: t.v * 2, merged: true })
        gained += t.v * 2; moved = true; i++
      } else next.push(place(t))
      pos++
    }
  }
  return { next, moved, gained }
}

const stuck = (ts: T[]) => ts.length === N * N && (['l', 'r', 'u', 'd'] as Dir[]).every((d) => !slide(ts, d).moved)

export default function Merge({ say, end }: DuelProps) {
  const [ts, setTs] = useState<T[]>(() => spawn(spawn([])))
  const [pts, setPts] = useState(0)
  const over = useRef(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  const best = ts.reduce((m, t) => Math.max(m, t.v), 0)

  useEffect(() => { say('Je parie que vous n’atteignez pas 128. Glissez dans un sens, tout le plateau suit.', 'playful') }, [say])

  const go = (d: Dir) => {
    if (over.current) return
    const { next, moved, gained } = slide(ts, d)
    if (!moved) return
    const after = spawn(next)
    setTs(after)
    setPts((p) => p + gained)
    const top = after.reduce((m, t) => Math.max(m, t.v), 0)
    if (top >= GOAL) { over.current = true; say('128… je n’y croyais pas.', 'confused'); window.setTimeout(() => end(true), 1100); return }
    if (top > best && top >= 32) say(top === 64 ? 'Plus qu’une fusion avant 128.' : `${top} ! Continuez.`, 'excited', 'bounce')
    if (stuck(after)) { over.current = true; say('Grille pleine. J’avais raison !', 'laughing'); window.setTimeout(() => end(false), 1200) }
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const d = ({ ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' } as Record<string, Dir>)[e.key]
      if (d) { e.preventDefault(); go(d) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  return (
    <div className="mg">
      <div className="duel__score">
        <div className="duel__bar" style={{ ['--p' as string]: Math.log2(best) / Math.log2(GOAL) }}><span /></div>
        <p className="mono">Meilleur bloc <b>{best}</b> / {GOAL} · {pts} pts</p>
      </div>
      <div className="mg__board" role="application" aria-label="Plateau de fusion : glissez ou utilisez les flèches"
        onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY } }}
        onPointerUp={(e) => {
          const s = start.current; start.current = null
          if (!s) return
          const dx = e.clientX - s.x, dy = e.clientY - s.y
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
          go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u')
        }}>
        {Array.from({ length: N * N }, (_, i) => <span key={i} className="mg__cell" />)}
        {ts.map((t) => (
          <span key={t.id} className={`mg__t v${Math.min(t.v, 256)}${t.born ? ' is-born' : ''}${t.merged ? ' is-merged' : ''}`} style={{ ['--r' as string]: t.r, ['--c' as string]: t.c }}>
            <span>{t.v}</span>
          </span>
        ))}
      </div>
      <div className="mg__pad" aria-label="Flèches">
        {(['l', 'u', 'd', 'r'] as Dir[]).map((d) => (
          <button key={d} type="button" onClick={() => go(d)} aria-label={{ l: 'Gauche', r: 'Droite', u: 'Haut', d: 'Bas' }[d]}>{{ l: '←', r: '→', u: '↑', d: '↓' }[d]}</button>
        ))}
      </div>
    </div>
  )
}
