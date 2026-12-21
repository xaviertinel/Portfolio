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

/** Un versement en cours : la fiole a se lève, se penche au-dessus de b, verse, revient. */
type Pour = { a: number; b: number; n: number; color: number; prev: S; next: S; stage: 'go' | 'pour' | 'back'; dx: number; dy: number; side: 1 | -1; sx: number; sy: number; ty: number }
const T_GO = 320, T_POUR = 520, T_BACK = 300

export default function Fioles({ say, end }: GameProps) {
  const first = useMemo(makeLevel, [])
  const [hist, setHist] = useState<S[]>([first])
  const [pick, setPick] = useState<number | null>(null)
  const [shake, setShake] = useState<number | null>(null)
  const [anim, setAnim] = useState<Pour | null>(null)
  const over = useRef(false)
  const row = useRef<HTMLDivElement>(null)
  const tubes = useRef<(HTMLButtonElement | null)[]>([])
  const s = hist[hist.length - 1]

  useEffect(() => {
    if (!done(s) || over.current) return
    over.current = true
    say('Tout est trié. Joli !', 'excited', 'spin')
    window.setTimeout(() => end(true), 1000)
  }, [s, say, end])

  const run = (a: number, b: number, next: S) => {
    const box = row.current!.getBoundingClientRect()
    const ra = tubes.current[a]!.getBoundingClientRect(), rb = tubes.current[b]!.getBoundingClientRect()
    const side: 1 | -1 = ra.left < rb.left ? 1 : -1
    // Le goulot de la fiole a vient se placer juste au-dessus de b, un peu décalé.
    const mx = rb.left + rb.width / 2 - side * rb.width * 0.18, my = rb.top - rb.width * 0.9
    const top = s[a][s[a].length - 1]
    let n = 0
    while (n < s[a].length && s[a][s[a].length - 1 - n] === top) n++
    n = Math.min(n, CAP - s[b].length)
    const p: Pour = {
      a, b, n, color: top, prev: s, next, stage: 'go', side,
      dx: mx - (ra.left + ra.width / 2), dy: my - ra.top,
      sx: mx - box.left, sy: my - box.top, ty: rb.bottom - box.top - 6 - (rb.height - 8) * (s[b].length / CAP),
    }
    setAnim(p); setPick(null)
    window.setTimeout(() => setAnim({ ...p, stage: 'pour' }), T_GO)
    window.setTimeout(() => { setHist((h) => [...h, next]); setAnim({ ...p, stage: 'back' }) }, T_GO + T_POUR)
    window.setTimeout(() => setAnim(null), T_GO + T_POUR + T_BACK)
  }

  const tap = (i: number) => {
    if (over.current || anim) return
    if (pick === null) { if (s[i].length) setPick(i); return }
    if (pick === i) { setPick(null); return }
    const n = pour(s, pick, i)
    if (!n) { setShake(i); window.setTimeout(() => setShake(null), 350); setPick(s[i].length ? i : null); return }
    run(pick, i, n)
  }

  // Ce que montre chaque fiole, et quelles doses s'écoulent ou arrivent.
  const view = (i: number): { units: number[]; moving: number; kind: 'drain' | 'fill' | null } => {
    if (anim?.stage === 'pour' && i === anim.a) return { units: anim.prev[i], moving: anim.n, kind: 'drain' }
    if (anim?.stage === 'pour' && i === anim.b) return { units: anim.next[i], moving: anim.n, kind: 'fill' }
    if (anim?.stage === 'go') return { units: anim.prev[i], moving: 0, kind: null }
    return { units: s[i], moving: 0, kind: null }
  }
  const step = anim ? T_POUR / anim.n : 0

  return (
    <div className="fi">
      <div className="duel__score">
        <p className="mono">Coups <b>{hist.length - 1}</b></p>
      </div>
      <div className="fi__row" ref={row} role="group" aria-label="Fioles : touchez une fiole, puis celle où verser">
        {s.map((_, i) => {
          const v = view(i)
          const lifted = anim && i === anim.a && anim.stage !== 'back'
          const style = lifted ? { transform: `translate(${anim.dx}px, ${anim.dy}px) rotate(${anim.side * (anim.stage === 'pour' ? 104 : 78)}deg)`, zIndex: 3 } : undefined
          return (
            <button key={i} ref={(el) => { tubes.current[i] = el }} type="button"
              className={`fi__tube${pick === i ? ' is-pick' : ''}${shake === i ? ' is-no' : ''}${lifted ? ' is-lift' : ''}${anim && i === anim.a && anim.stage === 'back' ? ' is-back' : ''}`}
              style={style} onClick={() => tap(i)} aria-label={`Fiole ${i + 1}${v.units.length ? '' : ', vide'}`} aria-pressed={pick === i}>
              {v.units.map((c, j) => {
                const k = v.kind === 'drain' ? v.units.length - 1 - j : j - (v.units.length - v.moving)
                const moving = v.kind && k >= 0 && k < v.moving
                return <span key={j} className={`fi__u${moving ? ` is-${v.kind}` : ''}`}
                  style={{ background: PALETTE[c], bottom: `${(j / CAP) * 100}%`, ...(moving && { animationDuration: `${step}ms`, animationDelay: `${k * step}ms` }) }} />
              })}
            </button>
          )
        })}
        {anim?.stage === 'pour' && (
          <span className="fi__stream" aria-hidden="true"
            style={{ left: anim.sx - 3, top: anim.sy, height: Math.max(10, anim.ty - anim.sy), background: PALETTE[anim.color], animationDuration: `${T_POUR}ms` }} />
        )}
      </div>
      <div className="fi__tools">
        <button type="button" className="btn btn--line btn--sm" disabled={hist.length < 2 || !!anim} onClick={() => { setHist((h) => h.slice(0, -1)); setPick(null) }}>Annuler</button>
        <button type="button" className="btn btn--line btn--sm" disabled={hist.length < 2 || !!anim} onClick={() => { setHist([first]); setPick(null) }}>Réinitialiser</button>
      </div>
    </div>
  )
}
