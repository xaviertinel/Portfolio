import { useEffect, useMemo, useRef, useState } from 'react'
import type { GameProps } from './types'
import { CFG } from './config'

// Fioles : on verse d'une fiole à l'autre jusqu'à n'avoir qu'une couleur par fiole.
// Chaque niveau est tiré au hasard puis résolu par l'ordinateur avant d'être proposé :
// il est toujours faisable, et demande entre minMoves et maxMoves coups.

const { colors: C, empty: E, capacity: CAP, minMoves, maxMoves } = CFG.fioles
const PALETTE = ['#f2c94c', '#ff6a5a', '#12a59a', '#9b6bf2', '#6fb8ff', '#ff9fd2']
type S = number[][]

const done = (s: S) => s.every((t) => t.length === 0 || (t.length === CAP && t.every((x) => x === t[0])))

/** Verser a dans b : tout le haut de même couleur, dans la limite de la place. */
function pour(s: S, a: number, b: number): S | null {
  const A = s[a], B = s[b]
  if (a === b || !A.length || B.length >= CAP) return null
  const c = A[A.length - 1]
  if (B.length && B[B.length - 1] !== c) return null
  let run = 0
  while (run < A.length && A[A.length - 1 - run] === c) run++
  const n = Math.min(run, CAP - B.length)
  const next = s.map((t) => t.slice())
  for (let i = 0; i < n; i++) next[b].push(next[a].pop()!)
  return next
}

const key = (s: S) => s.map((t) => t.join('')).sort().join('|')

/** Nombre de coups de la plus courte solution, ou -1. */
function solve(start: S, limit = 80000): number {
  let frontier: S[] = [start]
  const seen = new Set([key(start)])
  for (let depth = 0; frontier.length && seen.size < limit; depth++) {
    const next: S[] = []
    for (const s of frontier) {
      if (done(s)) return depth
      for (let a = 0; a < s.length; a++) for (let b = 0; b < s.length; b++) {
        // Vider une fiole déjà unie dans une fiole vide ne sert à rien.
        if (!s[b].length && s[a].every((x) => x === s[a][0])) continue
        const n = pour(s, a, b)
        if (!n) continue
        const k = key(n)
        if (seen.has(k)) continue
        seen.add(k); next.push(n)
      }
    }
    frontier = next
  }
  return -1
}

function makeLevel(): S {
  let fallback: S | null = null
  for (let tries = 0; tries < 60; tries++) {
    const units = Array.from({ length: C * CAP }, (_, i) => Math.floor(i / CAP))
    for (let i = units.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [units[i], units[j]] = [units[j], units[i]] }
    const s: S = [...Array.from({ length: C }, (_, i) => units.slice(i * CAP, i * CAP + CAP)), ...Array.from({ length: E }, () => [])]
    if (done(s)) continue
    const d = solve(s)
    if (d < 0) continue
    fallback ??= s
    if (d >= minMoves && d <= maxMoves) return s
  }
  return fallback ?? [[0, 1, 0, 1], [1, 0, 1, 0], [], []]
}

export default function Fioles({ say, end }: GameProps) {
  const first = useMemo(makeLevel, [])
  const [hist, setHist] = useState<S[]>([first])
  const [pick, setPick] = useState<number | null>(null)
  const [shake, setShake] = useState<number | null>(null)
  const over = useRef(false)
  const s = hist[hist.length - 1]

  useEffect(() => {
    if (!done(s) || over.current) return
    over.current = true
    say('Tout est trié. Joli !', 'excited', 'spin')
    window.setTimeout(() => end(true), 1000)
  }, [s, say, end])

  const tap = (i: number) => {
    if (over.current) return
    if (pick === null) { if (s[i].length) setPick(i); return }
    if (pick === i) { setPick(null); return }
    const n = pour(s, pick, i)
    if (!n) { setShake(i); window.setTimeout(() => setShake(null), 350); setPick(s[i].length ? i : null); return }
    setHist((h) => [...h, n])
    setPick(null)
  }

  return (
    <div className="fi">
      <div className="duel__score">
        <p className="mono">Coups <b>{hist.length - 1}</b></p>
      </div>
      <div className="fi__row" role="group" aria-label="Fioles : touchez une fiole, puis celle où verser">
        {s.map((t, i) => (
          <button key={i} type="button" className={`fi__tube${pick === i ? ' is-pick' : ''}${shake === i ? ' is-no' : ''}`} onClick={() => tap(i)}
            aria-label={`Fiole ${i + 1}${t.length ? '' : ', vide'}`} aria-pressed={pick === i}>
            {t.map((c, j) => <span key={j} className="fi__u" style={{ background: PALETTE[c], bottom: `${(j / CAP) * 100}%` }} />)}
          </button>
        ))}
      </div>
      <div className="fi__tools">
        <button type="button" className="btn btn--line btn--sm" disabled={hist.length < 2} onClick={() => { setHist((h) => h.slice(0, -1)); setPick(null) }}>Annuler</button>
        <button type="button" className="btn btn--line btn--sm" disabled={hist.length < 2} onClick={() => { setHist([first]); setPick(null) }}>Réinitialiser</button>
      </div>
    </div>
  )
}
