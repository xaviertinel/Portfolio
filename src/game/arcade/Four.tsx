import { useEffect, useRef, useState } from 'react'
import type { DuelProps } from './types'

// Quatre en ligne contre Strobi : grille de 7 colonnes sur 6 rangées.
// Strobi cherche quelques coups à l'avance (minimax), avec une part de distraction
// pour rester battable.

const C = 7, R = 6
type Cell = 0 | 1 | 2
const idx = (r: number, c: number) => r * C + c

function drop(b: Cell[], c: number): number {
  for (let r = R - 1; r >= 0; r--) if (!b[idx(r, c)]) return r
  return -1
}

const LINES: number[][] = (() => {
  const out: number[][] = []
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]]
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of dirs) {
    const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k])
    if (cells.every(([y, x]) => y >= 0 && y < R && x >= 0 && x < C)) out.push(cells.map(([y, x]) => idx(y, x)))
  }
  return out
})()

function winner(b: Cell[]): { who: Cell; cells: number[] } | null {
  for (const l of LINES) { const v = b[l[0]]; if (v && l.every((i) => b[i] === v)) return { who: v, cells: l } }
  return null
}

function score(b: Cell[]): number {
  let s = 0
  for (let r = 0; r < R; r++) if (b[idx(r, 3)] === 2) s += 3
  for (const l of LINES) {
    let a = 0, h = 0
    for (const i of l) { if (b[i] === 2) a++; else if (b[i] === 1) h++ }
    if (a && h) continue
    if (a === 3) s += 6; else if (a === 2) s += 2
    if (h === 3) s -= 8; else if (h === 2) s -= 2
  }
  return s
}

function minimax(b: Cell[], depth: number, alpha: number, beta: number, max: boolean): number {
  const w = winner(b)
  if (w) return w.who === 2 ? 1000 + depth : -1000 - depth
  if (depth === 0 || b.every(Boolean)) return score(b)
  const order = [3, 2, 4, 1, 5, 0, 6]
  let best = max ? -Infinity : Infinity
  for (const c of order) {
    const r = drop(b, c)
    if (r < 0) continue
    b[idx(r, c)] = max ? 2 : 1
    const v = minimax(b, depth - 1, alpha, beta, !max)
    b[idx(r, c)] = 0
    if (max) { best = Math.max(best, v); alpha = Math.max(alpha, v) } else { best = Math.min(best, v); beta = Math.min(beta, v) }
    if (beta <= alpha) break
  }
  return best
}

function botMove(b: Cell[]): number {
  const valid = [0, 1, 2, 3, 4, 5, 6].filter((c) => drop(b, c) >= 0)
  // Un coup gagnant ne se rate jamais.
  for (const c of valid) { const r = drop(b, c); b[idx(r, c)] = 2; const w = winner(b); b[idx(r, c)] = 0; if (w) return c }
  // Une fois sur quatre, Strobi se laisse distraire.
  if (Math.random() < 0.25) return valid[Math.floor(Math.random() * valid.length)]
  let best = valid[0], bv = -Infinity
  for (const c of valid) {
    const r = drop(b, c); b[idx(r, c)] = 2
    const v = minimax(b, 3, -Infinity, Infinity, false) + Math.random()
    b[idx(r, c)] = 0
    if (v > bv) { bv = v; best = c }
  }
  return best
}

export default function Four({ say, end }: DuelProps) {
  const [b, setB] = useState<Cell[]>(() => Array(R * C).fill(0))
  const [turn, setTurn] = useState<1 | 2>(1)
  const [last, setLast] = useState(-1)
  const [win, setWin] = useState<number[]>([])
  const over = useRef(false)

  useEffect(() => { say('À vous de commencer. Alignez quatre jetons, je bloque.', 'playful') }, [say])

  const finish = (board: Cell[]) => {
    const w = winner(board)
    if (w) {
      over.current = true; setWin(w.cells)
      say(w.who === 1 ? 'Quatre alignés… bien joué.' : 'Quatre pour moi !', w.who === 1 ? 'confused' : 'laughing')
      window.setTimeout(() => end(w.who === 1), 1400)
      return true
    }
    if (board.every(Boolean)) { over.current = true; say('Grille pleine, match nul. Revanche ?', 'curious'); window.setTimeout(() => end(false), 1400); return true }
    return false
  }

  const play = (c: number) => {
    if (over.current || turn !== 1) return
    const r = drop(b, c)
    if (r < 0) return
    const nb = [...b]; nb[idx(r, c)] = 1
    setB(nb); setLast(idx(r, c))
    if (finish(nb)) return
    setTurn(2); say('Hmm…', 'thinking')
    window.setTimeout(() => {
      const bc = botMove([...nb])
      const br = drop(nb, bc)
      const nb2 = [...nb]; nb2[idx(br, bc)] = 2
      setB(nb2); setLast(idx(br, bc))
      if (!finish(nb2)) { setTurn(1); say(['À vous.', 'Je vous vois venir.', 'Votre tour.', 'Pas mal, pas mal.'][Math.floor(Math.random() * 4)], 'playful') }
    }, 650)
  }

  return (
    <div className="four">
      <p className="duel__rule mono"><span className="four__me" /> Vous · <span className="four__bot" /> Strobi</p>
      <div className="four__grid" role="grid" aria-label="Grille de quatre en ligne">
        {Array.from({ length: C }, (_, c) => (
          <button key={c} type="button" className="four__col" onClick={() => play(c)} disabled={turn !== 1 || drop(b, c) < 0} aria-label={`Jouer dans la colonne ${c + 1}`}>
            {Array.from({ length: R }, (_, r) => {
              const v = b[idx(r, c)]
              const i = idx(r, c)
              return (
                <span key={r} className="four__hole">
                  {v > 0 && <span className={`four__disc is-${v === 1 ? 'me' : 'bot'}${win.includes(i) ? ' is-win' : ''}`} style={{ ['--r' as string]: r + 1 }} data-new={i === last || undefined} />}
                </span>
              )
            })}
          </button>
        ))}
      </div>
    </div>
  )
}
