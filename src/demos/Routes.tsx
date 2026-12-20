import { useEffect, useMemo, useRef, useState } from 'react'
import { fmt } from '../lib/util'
import { reduced } from '../lib/motion'

// ────────────────────────────────────────────────────────────────
//  « Trouvez le trajet le plus court depuis La Réunion. »
//  Un réseau simplifié : aéroports réels, durées de vol calculées sur
//  la distance orthodromique, temps de correspondance simulés.
//  On choisit son trajet, puis l'algorithme de Dijkstra explore le
//  réseau sous vos yeux et trouve le plus rapide.
// ────────────────────────────────────────────────────────────────

type Code = 'RUN' | 'MRU' | 'CDG' | 'JNB' | 'DXB' | 'IST' | 'ADD' | 'WAW' | 'YUL' | 'BKK'
const AP: Record<Code, { city: string; lat: number; lon: number }> = {
  RUN: { city: 'La Réunion', lat: -20.89, lon: 55.51 },
  MRU: { city: 'Maurice', lat: -20.43, lon: 57.68 },
  CDG: { city: 'Paris', lat: 49.01, lon: 2.55 },
  JNB: { city: 'Johannesburg', lat: -26.14, lon: 28.24 },
  DXB: { city: 'Dubaï', lat: 25.25, lon: 55.36 },
  IST: { city: 'Istanbul', lat: 41.26, lon: 28.74 },
  ADD: { city: 'Addis-Abeba', lat: 8.98, lon: 38.8 },
  WAW: { city: 'Varsovie', lat: 52.17, lon: 20.97 },
  YUL: { city: 'Montréal', lat: 45.47, lon: -73.74 },
  BKK: { city: 'Bangkok', lat: 13.69, lon: 100.75 },
}
const LINKS: [Code, Code][] = [
  ['RUN', 'CDG'], ['RUN', 'MRU'], ['RUN', 'JNB'],
  ['MRU', 'CDG'], ['MRU', 'DXB'], ['MRU', 'IST'], ['MRU', 'JNB'],
  ['JNB', 'DXB'], ['JNB', 'ADD'], ['JNB', 'IST'],
  ['CDG', 'WAW'], ['CDG', 'YUL'], ['CDG', 'BKK'],
  ['DXB', 'WAW'], ['DXB', 'BKK'], ['DXB', 'YUL'],
  ['IST', 'WAW'], ['IST', 'YUL'], ['IST', 'BKK'],
  ['ADD', 'YUL'], ['ADD', 'BKK'],
]
const km = (a: Code, b: Code) => {
  const r = Math.PI / 180, A = AP[a], B = AP[b]
  const h = Math.sin(((B.lat - A.lat) * r) / 2) ** 2 + Math.cos(A.lat * r) * Math.cos(B.lat * r) * Math.sin(((B.lon - A.lon) * r) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}
/** Durée de vol : distance à 820 km/h, plus 30 minutes de décollage et d'atterrissage. */
const fly = (a: Code, b: Code) => km(a, b) / 820 + 0.5

type Round = { to: Code; wait: Partial<Record<Code, number>>; lesson: string }
const ROUNDS: Round[] = [
  { to: 'WAW', wait: { CDG: 5.5, MRU: 2, DXB: 3, IST: 1.5, JNB: 4, ADD: 3 }, lesson: 'Le réflexe « tout passe par Paris » coûte cher ici : l’attente à Paris est longue. Le détour par Maurice et Istanbul, plus long en kilomètres, est plus court en heures.' },
  { to: 'YUL', wait: { CDG: 2.5, MRU: 2.5, DXB: 4, IST: 3, JNB: 4.5, ADD: 3.5 }, lesson: 'Cette fois, Paris gagne : une correspondance rapide, et c’est presque sur la route. L’algorithme ne cherche pas l’original, il cherche le plus court.' },
  { to: 'BKK', wait: { CDG: 3, MRU: 1.5, DXB: 2, IST: 2.5, JNB: 3, ADD: 4 }, lesson: 'Repartir vers le nord jusqu’à Paris pour redescendre vers l’Asie double le trajet. Le Golfe est le bon carrefour vers l’est.' },
]

type Path = Code[]
const adj = (() => {
  const m = new Map<Code, Code[]>()
  for (const [a, b] of LINKS) { m.set(a, [...(m.get(a) ?? []), b]); m.set(b, [...(m.get(b) ?? []), a]) }
  return m
})()
function cost(p: Path, w: Round['wait']) {
  let t = 0, waits = 0
  for (let i = 1; i < p.length; i++) { t += fly(p[i - 1], p[i]); if (i > 1) waits += w[p[i - 1]] ?? 3 }
  return { fly: t, wait: waits, total: t + waits }
}
/** Dijkstra : renvoie l'ordre dans lequel les aéroports sont « fixés », et le meilleur chemin. */
function dijkstra(r: Round) {
  const dist = new Map<Code, number>([['RUN', 0]]), prev = new Map<Code, Code>(), done: { c: Code; t: number }[] = []
  const seen = new Set<Code>()
  while (true) {
    let u: Code | null = null, best = Infinity
    for (const [c, d] of dist) if (!seen.has(c) && d < best) { best = d; u = c }
    if (!u) break
    seen.add(u); done.push({ c: u, t: best })
    if (u === r.to) break
    for (const v of adj.get(u) ?? []) {
      if (seen.has(v) || (v !== r.to && ['WAW', 'YUL', 'BKK'].includes(v))) continue
      const d = best + (u === 'RUN' ? 0 : r.wait[u] ?? 3) + fly(u, v)
      if (d < (dist.get(v) ?? Infinity)) { dist.set(v, d); prev.set(v, u) }
    }
  }
  const path: Path = [r.to]
  while (path[0] !== 'RUN') path.unshift(prev.get(path[0])!)
  return { done, path }
}
function allPaths(to: Code) {
  const out: Path[] = []
  const go = (p: Path) => {
    const u = p[p.length - 1]
    if (u === to) { out.push(p); return }
    if (p.length > 3) return
    for (const v of adj.get(u) ?? []) if (!p.includes(v) && (v === to || !['WAW', 'YUL', 'BKK'].includes(v))) go([...p, v])
  }
  go(['RUN'])
  return out
}

const W = 600, Hh = 300
/** Plan schématique, façon plan de métro : la géographie est respectée à peu près, la lisibilité d'abord. */
const POS: Record<Code, [number, number]> = { YUL: [60, 70], CDG: [215, 80], WAW: [330, 38], IST: [360, 110], DXB: [480, 140], BKK: [560, 110], ADD: [380, 185], JNB: [300, 255], MRU: [555, 225], RUN: [490, 265] }
const px = (c: Code) => POS[c]
const arc = (a: Code, b: Code) => {
  const [x1, y1] = px(a), [x2, y2] = px(b)
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = Math.hypot(x2 - x1, y2 - y1)
  return `M${x1},${y1} Q${mx},${my - d * 0.18} ${x2},${y2}`
}
const hm = (h: number) => `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, '0')}`
const via = (p: Path) => (p.length === 2 ? 'Vol direct' : p.slice(1, -1).map((c) => AP[c].city).join(' + '))

export default function Routes() {
  const [k, setK] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [run, setRun] = useState(-1) // nombre d'aéroports déjà fixés par l'algorithme
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const timer = useRef(0)
  const r = ROUNDS[k]
  const dj = useMemo(() => dijkstra(r), [r])
  const opts = useMemo(() => {
    const all = allPaths(r.to).map((p) => ({ p, ...cost(p, r.wait) })).sort((a, b) => a.total - b.total)
    const best = all[0]
    const paris = all.find((x) => x.p.length === 3 && x.p[1] === 'CDG')!
    const rest = all.filter((x) => x !== best && x !== paris)
    const four = [best, paris, rest[Math.floor(rest.length * 0.3)], rest[rest.length - 1]].filter((x, i, a) => a.indexOf(x) === i)
    return four.sort((a, b) => via(a.p).localeCompare(via(b.p)))
  }, [r])
  const best = opts.reduce((a, b) => (b.total < a.total ? b : a))
  const done = run >= dj.done.length
  useEffect(() => () => clearInterval(timer.current), [])

  const choose = (i: number) => {
    if (pick !== null) return
    setPick(i)
    setScore((s) => ({ ok: s.ok + (opts[i] === best ? 1 : 0), n: s.n + 1 }))
    if (reduced()) { setRun(dj.done.length); return }
    setRun(0)
    let n = 0
    timer.current = window.setInterval(() => { n++; setRun(n); if (n >= dj.done.length) clearInterval(timer.current) }, 420)
  }
  const next = () => { clearInterval(timer.current); setK((x) => (x + 1) % ROUNDS.length); setPick(null); setRun(-1) }

  const fixed = new Set(dj.done.slice(0, Math.max(0, run)).map((d) => d.c))
  const mine = pick !== null ? opts[pick] : null
  const show = (c: Code) => c === 'RUN' || c === r.to || LINKS.some(([a, b]) => (a === c || b === c)) && !['WAW', 'YUL', 'BKK'].includes(c)
  const onPath = (p: Path | undefined, a: Code, b: Code) => !!p && p.some((c, i) => i > 0 && ((p[i - 1] === a && c === b) || (p[i - 1] === b && c === a)))
  const gain = mine && mine !== best ? 1 - best.total / mine.total : 0

  return (
    <div className="demo rt">
      <p className="mono rt__k"><span>Destination {k + 1} / {ROUNDS.length}</span><span className="rt__score">{score.ok} / {score.n}</span></p>
      <h3 className="rt__q">La Réunion → {AP[r.to].city} : quel trajet est le plus rapide ?</h3>

      <svg viewBox={`0 0 ${W} ${Hh}`} className="rt__map" role="img" aria-label={`Réseau de vols de La Réunion vers ${AP[r.to].city}`}>
        <defs><pattern id="rt-dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="0.9" className="rt__grid" /></pattern></defs>
        <rect width={W} height={Hh} fill="url(#rt-dots)" />
        {LINKS.filter(([a, b]) => show(a) && show(b)).map(([a, b]) => (
          <path key={a + b} d={arc(a, b)} className={`rt__link${onPath(mine?.p, a, b) ? ' is-mine' : ''}${done && onPath(dj.path, a, b) ? ' is-best' : ''}`} />
        ))}
        {(Object.keys(AP) as Code[]).filter(show).map((c) => {
          const [x, y] = px(c)
          const d = dj.done.find((v) => v.c === c)
          const lit = fixed.has(c)
          return (
            <g key={c} className={`rt__ap${c === 'RUN' ? ' is-home' : ''}${c === r.to ? ' is-to' : ''}${lit ? ' is-lit' : ''}`}>
              {lit && <circle cx={x} cy={y} r="14" className="rt__ping" />}
              <circle cx={x} cy={y} r={c === 'RUN' || c === r.to ? 7 : 5} />
              <text x={x} y={c === 'RUN' ? y + 20 : y - 12} textAnchor="middle">{AP[c].city}</text>
              {lit && d && c !== 'RUN' && <text x={x} y={y + 20} textAnchor="middle" className="rt__t">{hm(d.t)}</text>}
            </g>
          )
        })}
      </svg>

      <div className="rt__opts" role="radiogroup" aria-label="Choisir un trajet">
        {opts.map((o, i) => (
          <button key={o.p.join('-')} type="button" role="radio" aria-checked={pick === i} disabled={pick !== null}
            className={`rt__opt${pick === i ? ' is-on' : ''}${done && o === best ? ' is-best' : ''}${done && pick === i && o !== best ? ' is-bad' : ''}`} onClick={() => choose(i)}>
            <small className="mono">via</small><b>{via(o.p)}</b>
            {done && <span className="mono rt__time">{hm(o.total)}</span>}
          </button>
        ))}
      </div>

      {pick === null && <p className="rt__hint mono">Plus de kilomètres n’est pas toujours plus d’heures : les correspondances comptent.</p>}
      {pick !== null && !done && <p className="rt__run mono" aria-live="polite">L’algorithme explore le réseau, aéroport par aéroport, toujours depuis le plus proche en temps…</p>}
      {done && mine && (
        <div className={`rt__verdict${mine === best ? ' is-right' : ' is-wrong'}`} aria-live="polite">
          <p className="rt__vt">{mine === best ? '✓ Trajet optimal !' : `✗ Le plus rapide passe par ${via(best.p)}`}</p>
          <div className="rt__bars">
            {[{ n: 'Votre choix', o: mine }, ...(mine === best ? [] : [{ n: 'Optimal', o: best }])].map(({ n, o }) => (
              <div key={n} className="rt__bar">
                <span className="mono">{n}</span>
                <span className="rt__track"><i className="is-fly" style={{ width: `${(o.fly / mine.total) * 100}%` }} /><i className="is-wait" style={{ width: `${(o.wait / mine.total) * 100}%` }} /></span>
                <b>{hm(o.total)}</b>
              </div>
            ))}
            <p className="rt__legend mono"><i className="is-fly" /> en vol <i className="is-wait" /> en correspondance</p>
          </div>
          {gain > 0 && <p className="rt__gain"><b>−{fmt(gain * 100)} %</b> de temps de trajet avec le bon itinéraire.</p>}
          <p className="rt__lesson">{r.lesson}</p>
          <button type="button" className="btn btn--ink rt__go" onClick={next}>{k < ROUNDS.length - 1 ? 'Destination suivante →' : 'Recommencer'}</button>
        </div>
      )}
      <p className="rt__note mono">Aéroports réels · durées de vol calculées sur la distance · correspondances simulées</p>
    </div>
  )
}
