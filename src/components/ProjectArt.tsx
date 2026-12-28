import { useEffect, useId, useRef, useState, type RefObject } from 'react'
import type { DemoKey } from '../data/projects'
import { gsap, reduced } from '../lib/motion'
import { clamp, path } from '../lib/util'

// ────────────────────────────────────────────────────────────────
//  Une image animée par projet, sur le papier du site, sans fond de
//  couleur. Elle se joue une fois à l'arrivée, puis suit la souris.
// ────────────────────────────────────────────────────────────────

const K = '#2b2c30', BLUE = '#2546d4', GOLD = '#e8b21a', EDGE = '#d3cfc3'
const W = 640, H = 440
type Art = { p: number; id: string; small: boolean }

/** Nucléaire : le même graphique, avant et après. La barre balaie de droite à gauche. */
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
const SHOPS = [
  { n: 'Nord', v: [22, 23, 22, 24, 23, 25, 26, 29, 33, 38, 43, 47], c: '#ed7d31' },
  { n: 'Est', v: [30, 29, 31, 30, 28, 29, 27, 28, 27, 26, 27, 26], c: '#4472c4' },
  { n: 'Sud', v: [18, 20, 19, 21, 20, 19, 21, 20, 19, 20, 18, 19], c: '#a5a5a5' },
  { n: 'Ouest', v: [26, 25, 24, 25, 26, 24, 23, 24, 23, 22, 23, 22], c: '#ffc000' },
  { n: 'Centre', v: [14, 15, 17, 16, 15, 17, 16, 15, 16, 15, 14, 15], c: '#70ad47' },
]
function Dataviz({ p, id, small: s }: Art) {
  const cut = p * W
  const X = (i: number) => (s ? 62 : 52) + i * (s ? 41 : 44), Y = (v: number) => H - (s ? 62 : 58) - v * (s ? 5.4 : 5.7)
  const line = (v: number[]) => path(v.map((y, i) => [X(i), Y(y)] as [number, number]))
  const fs = s ? 24 : 14, ticks = s ? [0, 3, 6, 9] : MONTHS.map((_, i) => i)
  return (
    <>
      <defs>
        <clipPath id={`${id}a`}><rect width={cut} height={H} /></clipPath>
        <clipPath id={`${id}b`}><rect x={cut} width={W - cut} height={H} /></clipPath>
        <clipPath id={`${id}c`}><rect width={W} height={H} rx="10" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <g clipPath={`url(#${id}a)`}>
          <rect width={W} height={H} fill="#e3e3e8" />
          {[0, 10, 20, 30, 40, 50].map((v) => <g key={v}><line x1={X(0)} x2={X(11)} y1={Y(v)} y2={Y(v)} stroke="#b4b4bb" /><text x={X(0) - 10} y={Y(v) + 5} textAnchor="end" fontSize={fs} fill="#555">{v}</text></g>)}
          {MONTHS.map((_, i) => <line key={i} x1={X(i)} x2={X(i)} y1={Y(50)} y2={Y(0)} stroke="#cbcbd1" />)}
          {ticks.map((i) => <text key={i} x={X(i)} y={H - 26} textAnchor="middle" fontSize={fs} fill="#555">{MONTHS[i]}</text>)}
          {SHOPS.map((b) => <g key={b.n}><path d={line(b.v)} fill="none" stroke={b.c} strokeWidth="3" />{b.v.map((v, i) => <rect key={i} x={X(i) - 5} y={Y(v) - 5} width="10" height="10" fill={b.c} />)}</g>)}
          <text x={W / 2} y="38" textAnchor="middle" fontSize={s ? 26 : 18} fill="#4a4a4a">Ventes par boutique vs mois</text>
          {!s && <g transform="translate(552 122)"><rect x="-6" y="-16" width="80" height="116" fill="#f6f6f8" stroke="#aaa" />{SHOPS.map((b, i) => <g key={b.n} transform={`translate(0 ${i * 21})`}><rect y="-8" width="14" height="10" fill={b.c} /><text x="19" y="2" fontSize="13" fill="#555">{b.n}</text></g>)}</g>}
        </g>
        <g clipPath={`url(#${id}b)`}>
          <rect width={W} height={H} fill="#fff" />
          <text x={W - 20} y="50" textAnchor="end" fontSize={s ? 36 : 29} fontWeight="600" letterSpacing="-.9" fill={K}>La boutique Nord décolle</text>
          {!s && <text x={W - 20} y="76" textAnchor="end" fontSize="16" fill="#5f5d57">Livres vendus par jour, sur un an</text>}
          <line x1={X(0)} x2={X(11)} y1={Y(0)} y2={Y(0)} stroke={K} strokeOpacity=".25" />
          <text x={X(11)} y={H - 26} textAnchor="end" fontSize={s ? 24 : 16} fill="#5f5d57">décembre</text>
          {SHOPS.slice(1).map((b) => <path key={b.n} d={line(b.v)} fill="none" stroke="#c9c7c0" strokeWidth="2.6" strokeLinejoin="round" />)}
          <path d={line(SHOPS[0].v)} fill="none" stroke={BLUE} strokeWidth={s ? 8 : 6.5} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={X(11)} cy={Y(47)} r="9.5" fill={BLUE} />
          <text x={X(11) + 17} y={Y(47) + 4} fontSize="31" fontWeight="600" letterSpacing="-1" fill={BLUE}>47</text>
          {!s && <text x={X(11) + 18} y={Y(47) + 25} fontSize="15" fill={BLUE}>Nord</text>}
        </g>
        <rect x={cut - 2} width="4" height={H} fill={GOLD} />
      </g>
      <rect x=".5" y=".5" width={W - 1} height={H - 1} rx="10" fill="none" stroke={EDGE} />
      <circle cx={cut} cy={H / 2} r="22" fill={GOLD} />
      <path d={`M${cut - 5} ${H / 2 - 8}l-8 8 8 8M${cut + 5} ${H / 2 - 8}l8 8-8 8`} fill="none" stroke={K} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

/** Flotte : douze utilitaires passent du diesel à l'électrique, un par un. */
const N = 12
function Van({ on }: { on: boolean }) {
  return (
    <g>
      <g className={on ? '' : 'part__smoke'} opacity={on ? 0 : 1} fill="#a9a59a"><circle cx="-7" cy="55" r="4" /><circle cx="-14" cy="47" r="5.5" opacity=".7" /><circle cx="-20" cy="36" r="7" opacity=".4" /></g>
      <path d="M0 64V15a8 8 0 0 1 8-8h64a8 8 0 0 1 6 3l19 22a8 8 0 0 1 2 5v27z" fill={on ? BLUE : '#c4c0b4'} style={{ transition: 'fill .3s' }} />
      <path d="M73 15l16 19H69V15z" fill={on ? '#cfe0ff' : '#ece9e1'} />
      {on && <path d="M38 14L22 38h12l-5 18 20-26H37z" fill={GOLD} />}
      {[22, 77].map((x) => <g key={x}><circle cx={x} cy="65" r="12" fill={K} /><circle cx={x} cy="65" r="4.5" fill="#fff" /></g>)}
    </g>
  )
}
function Fleet({ p, small: s }: Art) {
  const done = Math.round(clamp(p * 1.12 - 0.02, 0, 1) * N)
  return (
    <>
      <text x="34" y="58" fontSize="54" fontWeight="600" letterSpacing="-2.6" fill={BLUE}>{Math.round((done / N) * 100)} %</text>
      <text x="606" y="54" textAnchor="end" fontSize={s ? 27 : 20} fill={K}>de la flotte à l’électrique</text>
      <rect x="34" y="78" width="572" height="8" rx="4" fill="#dcd8cc" />
      <rect x="34" y="78" width={(572 * done) / N} height="8" rx="4" fill={BLUE} style={{ transition: 'width .3s' }} />
      {Array.from({ length: N }, (_, i) => (
        <g key={i} transform={`translate(${46 + (i % 4) * 152} ${122 + Math.floor(i / 4) * 108})`}>
          <rect x="-12" y="77" width="124" height="3" rx="1.5" fill={EDGE} />
          <Van on={i < done} />
        </g>
      ))}
    </>
  )
}

/** Inventaire : quatre photos retrouvent leur ligne dans les comptes. */
const TO = [2, 0, 3, 1], TINT = [BLUE, '#ff5a1f', '#0f9d6b', GOLD]
const rowY = (i: number) => 62 + i * 104
function Matching({ p }: Art) {
  const things = [
    <g key="0"><circle r="20" fill={TINT[0]} /><circle r="8" fill="#fff" /></g>,
    <path key="1" d="M-18 14L0-20 18 14z" fill={TINT[1]} />,
    <path key="2" d="M-11-20h22l11 20-11 20h-22l-11-20z" fill={TINT[2]} />,
    <g key="3"><rect x="-20" y="-13" width="40" height="26" rx="4" fill={TINT[3]} /><rect x="-6" y="-21" width="12" height="9" fill={K} /></g>,
  ]
  return (
    <>
      {TO.map((to, i) => {
        const l = clamp(p * 6.4 - i, 0, 1)
        return <path key={i} d={`M124 ${rowY(i)}C260 ${rowY(i)} 250 ${rowY(to)} 384 ${rowY(to)}`} fill="none" stroke={TINT[i]} strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray={`${l} 2`} opacity={l ? 1 : 0} />
      })}
      {things.map((t, i) => (
        <g key={i} transform={`translate(74 ${rowY(i)}) rotate(${[-4, 3, -2, 5][i]})`}>
          <rect x="-46" y="-46" width="92" height="92" rx="8" fill="#fff" stroke={EDGE} strokeWidth="1.5" />
          <rect x="-37" y="-37" width="74" height="60" rx="3" fill="#eceae3" /><g transform="translate(0 -7)">{t}</g>
        </g>
      ))}
      <rect x="384" y="14" width="236" height="412" rx="10" fill="#fff" stroke={EDGE} strokeWidth="1.5" />
      {[0, 1, 2, 3].map((r) => {
        const from = TO.indexOf(r), ok = p * 6.4 - from >= 0.96
        return (
          <g key={r}>
            {r > 0 && <line x1="384" x2="620" y1={rowY(r) - 52} y2={rowY(r) - 52} stroke={EDGE} strokeWidth="1.5" />}
            <rect x="452" y={rowY(r) - 16} width={[128, 96, 140, 110][r]} height="12" rx="6" fill={K} />
            <rect x="452" y={rowY(r) + 7} width={[80, 118, 64, 90][r]} height="9" rx="4.5" fill="#c9c6bd" />
            <circle cx="418" cy={rowY(r)} r="17" fill={ok ? TINT[from] : 'none'} stroke={ok ? TINT[from] : '#a5a29a'} strokeWidth="3" strokeDasharray={ok ? undefined : '5 5'} />
            {ok && <path d={`M410 ${rowY(r)}l6 6 11-12`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        )
      })}
    </>
  )
}

/** Éolien : le vent forcit, la courbe de production se dessine. */
const MEASURES = [[60, 392], [92, 384], [118, 396], [146, 372], [168, 384], [186, 346], [206, 352], [214, 316], [238, 318], [246, 272], [268, 286], [272, 238], [300, 244], [306, 204], [334, 214], [352, 176], [384, 188], [410, 168]]
const power = (x: number) => { const t = clamp((x - 90) / 290, 0, 1); return 388 - 214 * t * t * (3 - 2 * t) }
const CURVE = path(Array.from({ length: 41 }, (_, i) => [40 + i * 10, power(40 + i * 10)] as [number, number]))
function Wind({ p }: Art) {
  const x = 40 + p * 400
  return (
    <>
      {[70, 118, 96].map((y, i) => <path key={i} className="part__wind" d={`M${20 + i * 40} ${y + i * 22}h${110 + p * 150}`} stroke="#aebdf0" strokeWidth="7" strokeLinecap="round" style={{ animationDelay: `${-i * 0.7}s` }} />)}
      <g fill="#fff" stroke={K} strokeWidth="4" strokeLinejoin="round">
        <path d="M534 150l-8 280h28l-8-280z" />
        <g transform={`translate(540 148) rotate(${p * 420})`}><g className="part__spin">{[0, 120, 240].map((r) => <path key={r} transform={`rotate(${r})`} d="M-6 0C-13-40-9-92 0-128 8-92 9-40 6 0z" />)}</g></g>
      </g>
      <circle cx="540" cy="148" r="11" fill={K} />
      <path d="M20 430H620" stroke={K} strokeWidth="4" strokeLinecap="round" />
      {MEASURES.map(([a, b]) => <circle key={a} cx={a} cy={b} r="6" fill={K} opacity=".25" />)}
      <path d={CURVE} fill="none" stroke={BLUE} strokeWidth="8" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
      <circle cx={x} cy={power(x)} r="15" fill={GOLD} stroke={K} strokeWidth="6" />
    </>
  )
}

/** Bornes : plus la voiture est loin, plus la tranchée s'allonge et plus le budget est incertain. */
function Charger({ p }: Art) {
  const car = 230 + p * 320
  const parts: [string, number][] = [[GOLD, 96], [BLUE, 40 + p * 90], [K, 34 + p * 130]]
  let x = 84
  return (
    <>
      <circle cx="42" cy="56" r="26" fill={GOLD} stroke={K} strokeWidth="5" />
      <path d="M52 46a13 13 0 1 0 0 20M26 52h17M26 60h15" fill="none" stroke={K} strokeWidth="4" strokeLinecap="round" />
      {parts.map(([c, w]) => { const r = <rect key={c} x={x} y="34" width={w} height="44" fill={c} />; x += w; return r })}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={x + i * (9 + p * 12)} y="34" width={9 + p * 12} height="44" fill={K} opacity={0.5 - i * 0.12} />)}
      <rect y="286" width={W} height="146" rx="10" fill={K} />
      <path d={`M92 286v90H${Math.min(car + 16, 620)}v-90z`} fill="#6b4a2f" />
      <path d={`M76 250v106H${car}v-86`} fill="none" stroke={GOLD} strokeWidth="9" strokeLinejoin="round" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={30 + ((i * 83) % 590)} cy={394 + ((i * 29) % 28)} r={i % 3 ? 4 : 7} fill="#fff" opacity=".16" />)}
      <rect x="42" y="196" width="68" height="90" rx="6" fill="#fff" stroke={K} strokeWidth="4" />
      <path d="M80 212l-16 28h14l-6 24 20-32H78z" fill={K} />
      <g transform={`translate(${car} 0)`}>
        <path d="M22 196c36 0 18 66 48 54" fill="none" stroke={K} strokeWidth="6" />
        <rect x="-26" y="142" width="52" height="144" rx="10" fill={BLUE} /><rect x="-15" y="156" width="30" height="34" rx="4" fill="#cfe6ff" /><circle cy="216" r="9" fill="#8ff0c0" />
      </g>
    </>
  )
}

const ARTS: Partial<Record<DemoKey, (a: Art) => JSX.Element>> = { cnpe: Dataviz, fleet: Fleet, matching: Matching, wind: Wind, parking: Charger }
/** Le graphique nucléaire finit presque nettoyé : sa barre part de la droite. */
const FROM_TO = (k: DemoKey) => (k === 'cnpe' ? [0.97, 0.3] : [0.04, 0.72])

export function ProjectArt({ kind, active = true, host, small = false, className = '' }: { kind: DemoKey; active?: boolean; host?: RefObject<HTMLElement>; small?: boolean; className?: string }) {
  const id = useId().replace(/:/g, '')
  const self = useRef<SVGSVGElement>(null)
  const [p, setP] = useState(() => FROM_TO(kind)[1])
  const tween = useRef<gsap.core.Tween>()
  useEffect(() => {
    const [a, b] = FROM_TO(kind)
    if (!active || reduced()) { setP(b); return }
    const o = { p: a }
    tween.current = gsap.to(o, { p: b, duration: 1.9, ease: 'power2.inOut', onUpdate: () => setP(o.p) })
    return () => { tween.current?.kill() }
  }, [active, kind])
  useEffect(() => {
    const el = host?.current ?? self.current
    if (!el) return
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const b = self.current!.getBoundingClientRect()
      tween.current?.kill()
      setP(clamp((e.clientX - b.left) / b.width, 0, 1))
    }
    el.addEventListener('pointermove', move as EventListener, { passive: true })
    return () => el.removeEventListener('pointermove', move as EventListener)
  }, [host, kind])
  const Shape = ARTS[kind]
  return Shape ? <svg ref={self} className={`part ${className}`.trim()} viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><Shape p={p} id={id} small={small} /></svg> : null
}
