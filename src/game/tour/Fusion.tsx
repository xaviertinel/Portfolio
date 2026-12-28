import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'
import { CFG } from './config'

// Fusion : faites glisser le plateau, deux blocs identiques fusionnent.
// Jeu infini : le palier débloque la page, la partie continue jusqu'à la grille pleine.

const { size: N, goal: GOAL } = CFG.fusion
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
        next.push({ ...place(t), v: t.v * 2, merged: true })
        gained += t.v * 2; moved = true; i++
      } else next.push(place(t))
      pos++
    }
  }
  return { next, moved, gained }
}

const stuck = (ts: T[]) => ts.length === N * N && (['l', 'r', 'u', 'd'] as Dir[]).every((d) => !slide(ts, d).moved)

export default function Fusion({ say, end, unlock }: GameProps) {
  const [ts, setTs] = useState<T[]>(() => spawn(spawn([])))
  const [pts, setPts] = useState(0)
  const over = useRef(false)
  const reached = useRef(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  const best = ts.reduce((m, t) => Math.max(m, t.v), 0)

  const go = (d: Dir) => {
    if (over.current) return
    const { next, moved, gained } = slide(ts, d)
    if (!moved) return
    const after = spawn(next)
    setTs(after)
    setPts((p) => p + gained)
    const top = after.reduce((m, t) => Math.max(m, t.v), 0)
    if (top >= GOAL && !reached.current) {
      reached.current = true
      over.current = true
      unlock()
      say(`${GOAL} ! Page débloquée.`, 'excited', 'spin')
      window.setTimeout(() => end(true), 1100)
      return
    } else if (top > best && top >= 32 && !reached.current) say(top * 2 === GOAL ? `Plus qu’une fusion avant ${GOAL}.` : `${top} ! Continuez.`, 'happy', 'bounce')
    else if (top > best && reached.current) say(`${top}. Vous visez le record ?`, 'proud', 'nod')
    if (stuck(after)) {
      over.current = true
      say(reached.current ? 'Grille pleine. Belle partie !' : 'Grille pleine. On recommence ?', reached.current ? 'proud' : 'confused')
      window.setTimeout(() => end(reached.current), 1200)
    }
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
        <div className="duel__bar" style={{ ['--p' as string]: Math.min(1, Math.log2(best) / Math.log2(GOAL)) }}><span /></div>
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
          <span key={t.id} className={`mg__t v${Math.min(t.v, 256)}${t.v > 256 ? ' vbig' : ''}${t.born ? ' is-born' : ''}${t.merged ? ' is-merged' : ''}`} style={{ ['--r' as string]: t.r, ['--c' as string]: t.c }}>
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
