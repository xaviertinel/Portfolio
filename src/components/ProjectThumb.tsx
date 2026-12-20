import type { DemoKey } from '../data/projects'
import { gauss, path, rng } from '../lib/util'

const W = 400
const H = 260

/** Vignette générative propre à chaque démo : un aperçu du graphique, pas une capture. */
export function ProjectThumb({ kind, className = '' }: { kind: DemoKey; className?: string }) {
  return (
    <svg className={`thumb ${className}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <Grid />
      {SHAPES[kind]()}
    </svg>
  )
}

function Grid() {
  return (
    <g className="thumb__grid">
      {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={i * 50} x2={i * 50} y1={0} y2={H} />)}
      {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1={0} x2={W} y1={i * 50 + 5} y2={i * 50 + 5} />)}
    </g>
  )
}

const SHAPES: Record<DemoKey, () => JSX.Element> = {
  cnpe: () => {
    const r = rng(3)
    const bars = Array.from({ length: 12 }, (_, i) => 60 + i * 9 + r() * 40)
    const line = bars.map((b, i) => [40 + i * 28, 230 - b * 1.05] as [number, number])
    return (
      <g>
        {bars.map((b, i) => <rect key={i} className="thumb__bar" x={30 + i * 28} y={230 - b} width={18} height={b} />)}
        <path className="thumb__line thumb__line--hot" d={path(line)} />
        {line.map(([x, y], i) => <circle key={i} className="thumb__dot" cx={x} cy={y} r={3} />)}
      </g>
    )
  },
  fleet: () => {
    const a = Array.from({ length: 11 }, (_, t) => [30 + t * 34, 200 - t * 15] as [number, number])
    const b = Array.from({ length: 11 }, (_, t) => [30 + t * 34, 160 - t * 8] as [number, number])
    return (
      <g>
        <path className="thumb__line" d={path(a)} strokeDasharray="6 6" />
        <path className="thumb__line thumb__line--hot" d={path(b)} />
        <line className="thumb__mark" x1={200} x2={200} y1={20} y2={240} />
        <circle className="thumb__ring" cx={200} cy={125} r={9} />
      </g>
    )
  },
  matching: () => (
    <g>
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <rect className="thumb__chip" x={30} y={22 + i * 38} width={120} height={22} />
          <rect className="thumb__chip" x={250} y={22 + ((i * 4) % 6) * 38} width={120} height={22} />
          <path className={`thumb__line${i < 4 ? ' thumb__line--hot' : ''}`}
            d={`M150,${33 + i * 38} C200,${33 + i * 38} 200,${33 + ((i * 4) % 6) * 38} 250,${33 + ((i * 4) % 6) * 38}`} />
        </g>
      ))}
    </g>
  ),
  wind: () => {
    const r = rng(9)
    const pts = Array.from({ length: 70 }, () => {
      const v = Math.min(22, Math.abs(8 + gauss(r) * 4.5))
      const t = Math.min(1, Math.max(0, (v - 3) / 9.5))
      const p = v < 3 ? 0 : v > 12.5 ? 1 : t * t * (3 - 2 * t)
      return [20 + v * 16, 230 - (p * 180 + gauss(r) * 10)] as [number, number]
    })
    const fit = Array.from({ length: 60 }, (_, i) => {
      const v = (i / 59) * 22
      const t = Math.min(1, Math.max(0, (v - 3) / 9.5))
      return [20 + v * 16, 230 - (v < 3 ? 0 : t * t * (3 - 2 * t)) * 180] as [number, number]
    })
    return (
      <g>
        {pts.map(([x, y], i) => <circle key={i} className="thumb__pt" cx={x} cy={y} r={2.6} />)}
        <path className="thumb__line thumb__line--hot" d={path(fit)} />
      </g>
    )
  },
  parking: () => {
    const hist = [[20, 225], [60, 215], [100, 200], [140, 180], [180, 150]] as [number, number][]
    const p50 = [[180, 150], [230, 120], [280, 95], [330, 75], [380, 58]] as [number, number][]
    const p90 = [[180, 150], [230, 100], [280, 60], [330, 32], [380, 14]] as [number, number][]
    const p10 = [[180, 150], [230, 135], [280, 125], [330, 115], [380, 108]] as [number, number][]
    return (
      <g>
        <path className="thumb__band" d={`${path(p90)} ${path([...p10].reverse()).replace('M', 'L')} Z`} />
        <path className="thumb__line" d={path(hist)} />
        <path className="thumb__line thumb__line--hot" d={path(p50)} />
        <line className="thumb__mark" x1={180} x2={180} y1={10} y2={240} />
      </g>
    )
  },
  trajectory: () => {
    const steps = [[30, 40], [90, 40], [90, 75], [150, 75], [150, 112], [210, 112], [210, 150], [270, 150], [270, 175], [370, 175]] as [number, number][]
    return (
      <g>
        <path className="thumb__line" d="M30,40 L370,190" strokeDasharray="6 6" />
        <path className="thumb__line thumb__line--hot" d={path(steps)} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} className="thumb__bar" x={40 + i * 64} y={205} width={40} height={30 - i * 4} />)}
      </g>
    )
  },
  math: () => (
    <g className="thumb__math">
      <text x={40} y={120}>π</text>
      <text x={150} y={200}>√2</text>
      <text x={280} y={110}>e</text>
      <text x={260} y={225} className="thumb__hot">i</text>
      <circle className="thumb__ring" cx={200} cy={130} r={70} />
      <line className="thumb__line thumb__line--hot" x1={200} y1={130} x2={260} y2={95} />
    </g>
  ),
  qdd: () => (
    <g>
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <rect className={i < 6 ? 'thumb__bar' : 'thumb__chip'} x={24} y={18 + i * 25} width={110} height={16} />
          {i < 6 && <path className="thumb__line thumb__line--hot" d={`M140,${26 + i * 25} l6,6 l12,-12`} />}
        </g>
      ))}
      <line className="thumb__line" x1={200} x2={380} y1={125} y2={125} />
      <rect className="thumb__chip" x={250} y={100} width={70} height={50} />
      <line className="thumb__line thumb__line--hot" x1={280} x2={280} y1={100} y2={150} />
      <circle className="thumb__ring" cx={372} cy={125} r={7} />
    </g>
  ),
  tests: () => {
    const curve = (c: number) => path(Array.from({ length: 60 }, (_, i) => { const x = i / 59 * 8 - 4; return [40 + (x + 4) * 40, 220 - Math.exp(-((x - c) ** 2) / 2) * 170] as [number, number] }))
    return (
      <g>
        <path className="thumb__line" d={curve(-0.9)} strokeDasharray="6 6" />
        <path className="thumb__line thumb__line--hot" d={curve(1.1)} />
        <line className="thumb__mark" x1={238} x2={238} y1={30} y2={230} />
      </g>
    )
  },
  regression: () => {
    const r = rng(21)
    const pts = Array.from({ length: 60 }, (_, i) => { const x = i / 59; return [30 + x * 340, 215 - (x * 90 + x * x * 90) + gauss(r) * 14] as [number, number] })
    return (
      <g>
        {pts.map(([x, y], i) => <circle key={i} className="thumb__pt" cx={x} cy={y} r={2.6} />)}
        <path className="thumb__line thumb__line--hot" d={path(Array.from({ length: 30 }, (_, i) => { const x = i / 29; return [30 + x * 340, 215 - (x * 90 + x * x * 90)] as [number, number] }))} />
      </g>
    )
  },
  sampling: () => {
    const h = [3, 6, 11, 19, 28, 34, 30, 22, 13, 7, 3]
    return (
      <g>
        {h.map((v, i) => <rect key={i} className="thumb__bar" x={60 + i * 26} y={225 - v * 5} width={22} height={v * 5} />)}
        <line className="thumb__mark" x1={203} x2={203} y1={30} y2={235} />
        <line className="thumb__line thumb__line--hot" x1={150} x2={260} y1={40} y2={40} />
        <circle className="thumb__ring" cx={205} cy={40} r={7} />
      </g>
    )
  },
}
