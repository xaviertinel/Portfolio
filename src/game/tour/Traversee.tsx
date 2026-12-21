import { useEffect, useRef, useState } from 'react'
import { Flat } from '../../components/Fluent'
import type { GameProps } from './types'
import { CFG } from './config'

// Traversée : le hérisson part du bas et doit atteindre le pré en haut, entre les voies.
// Un choc le renvoie au départ, tout de suite. Flèches, glissement ou boutons.

const { cols: W, lanes: LANES } = CFG.traversee
const R = LANES.length + 2 // pré d'arrivée + voies + départ
const SPAN = W + 3 // les véhicules sortent d'un côté et reviennent de l'autre
const rowOf = (k: number) => R - 2 - k // les voies sont listées de bas en haut

type Car = { x: number }
const startCars = () => LANES.map((l) => Array.from({ length: l.count }, (_, i): Car => ({ x: (i * SPAN) / Math.max(1, l.count) + Math.random() * 0.8 - 2 })))
const wrap = (x: number) => ((((x + 2) % SPAN) + SPAN) % SPAN) - 2

type Dir = 'u' | 'd' | 'l' | 'r'

export default function Traversee({ say, end }: GameProps) {
  const cars = useRef(startCars())
  const me = useRef({ r: R - 1, c: Math.floor(W / 2) })
  const [, setTick] = useState(0)
  const [hit, setHit] = useState(0)
  const [tries, setTries] = useState(1)
  const over = useRef(false)
  const start = useRef<{ x: number; y: number } | null>(null)

  const touches = () => {
    const { r, c } = me.current
    return LANES.some((l, k) => rowOf(k) === r && l.len > 0 && cars.current[k].some((v) => v.x + 0.12 < c + 0.8 && v.x + l.len - 0.12 > c + 0.2))
  }
  const crash = () => {
    me.current = { r: R - 1, c: Math.floor(W / 2) }
    setHit((h) => h + 1)
    setTries((t) => t + 1)
    say('Aïe ! On repart du bas.', 'confused')
  }

  useEffect(() => {
    let raf = 0, last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!over.current) {
        LANES.forEach((l, k) => { cars.current[k].forEach((v) => { v.x = wrap(v.x + l.speed * l.dir * dt) }) })
        if (touches()) crash()
        setTick((t) => (t + 1) % 1e6)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const move = (d: Dir) => {
    if (over.current) return
    const m = me.current
    const r = Math.max(0, Math.min(R - 1, m.r + (d === 'u' ? -1 : d === 'd' ? 1 : 0)))
    const c = Math.max(0, Math.min(W - 1, m.c + (d === 'l' ? -1 : d === 'r' ? 1 : 0)))
    me.current = { r, c }
    if (touches()) { crash(); return }
    if (r === 0) {
      over.current = true
      say(tries === 1 ? 'Du premier coup ! Le hérisson vous remercie.' : 'Arrivé ! Le hérisson vous remercie.', 'excited', 'spin')
      window.setTimeout(() => end(true), 1000)
    }
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const d = ({ ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', z: 'u', s: 'd', a: 'l', q: 'l', d: 'r' } as Record<string, Dir>)[e.key]
      if (d) { e.preventDefault(); move(d) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const pct = (n: number, of: number) => `${(n / of) * 100}%`
  return (
    <div className="tv">
      <div className="duel__score"><p className="mono">Essai <b>{tries}</b></p></div>
      <div className={`tv__board${hit ? ' is-hit' : ''}`} key={hit} role="application" aria-label="Traversée : flèches, glissement ou boutons"
        style={{ ['--w' as string]: W, ['--h' as string]: R }}
        onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY } }}
        onPointerUp={(e) => {
          const s = start.current; start.current = null
          if (!s) return
          const dx = e.clientX - s.x, dy = e.clientY - s.y
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) { move('u'); return } // un simple toucher fait avancer
          move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u')
        }}>
        {Array.from({ length: R }, (_, r) => {
          const k = LANES.findIndex((_, i) => rowOf(i) === r)
          const kind = r === 0 ? 'goal' : r === R - 1 ? 'start' : LANES[k].len ? 'road' : 'grass'
          return <div key={r} className={`tv__row is-${kind}`} style={{ top: pct(r, R), height: pct(1, R) }}>
            {r === 0 && <span className="tv__goal"><Flat name="clover" size={22} /><Flat name="herb" size={22} /><Flat name="clover" size={22} /></span>}
          </div>
        })}
        {LANES.map((l, k) => l.len > 0 && cars.current[k].map((v, i) => (
          <span key={`${k}-${i}`} className={`tv__car${l.dir > 0 ? ' is-right' : ''}`} style={{ left: pct(v.x, W), top: pct(rowOf(k), R), width: pct(l.len, W), height: pct(1, R) }}>
            <Flat name={l.icon === 'grass' ? 'herb' : l.icon} size={64} />
          </span>
        )))}
        <span className="tv__me" style={{ left: pct(me.current.c, W), top: pct(me.current.r, R), width: pct(1, W), height: pct(1, R) }}>
          <Flat name="hedgehog" size={48} />
        </span>
      </div>
      <div className="tv__pad" aria-label="Commandes">
        <button type="button" onClick={() => move('l')} aria-label="Gauche">←</button>
        <button type="button" onClick={() => move('u')} aria-label="Avancer">↑</button>
        <button type="button" onClick={() => move('d')} aria-label="Reculer">↓</button>
        <button type="button" onClick={() => move('r')} aria-label="Droite">→</button>
      </div>
    </div>
  )
}
