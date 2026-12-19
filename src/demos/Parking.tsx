import { useMemo, useState } from 'react'
import { fmt, gauss, rng } from '../lib/util'
import { Range, Seg, Tile } from './ui'

// ────────────────────────────────────────────────────────────────
//  Chiffrage Monte Carlo d'une infrastructure de recharge.
//  Chaque poste de coût est une variable aléatoire (loi triangulaire
//  ou log-normale). Fourchettes : ordres de grandeur publics du marché
//  français, pas les lois calibrées sur l'historique réel.
// ────────────────────────────────────────────────────────────────

type Env = 'ext' | 'sous'
type Kw = 7 | 11 | 22
type Tgbt = 'entree' | 'coin' | 'fond'

const SW = 26, SH = 44, AISLE = 52, PAD = 30
const PX2M = 2.5 / SW

/** Tirage triangulaire (min, mode, max). */
function tri(r: () => number, a: number, c: number, b: number) {
  const u = r(), f = (c - a) / (b - a)
  return u < f ? a + Math.sqrt(u * (b - a) * (c - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - c))
}
const logn = (r: () => number, median: number, s: number) => median * Math.exp(s * gauss(r))

type Item = 'borne' | 'pose' | 'cable' | 'tableau' | 'raccord' | 'etudes' | 'aleas'
const ITEMS: { id: Item; name: string; law: string }[] = [
  { id: 'borne', name: 'Bornes', law: 'triangulaire, par point de charge' },
  { id: 'pose', name: 'Pose et mise en service', law: 'triangulaire, par point' },
  { id: 'cable', name: 'Câbles et cheminement', law: 'triangulaire, au mètre' },
  { id: 'tableau', name: 'Tableau et protections', law: 'triangulaire' },
  { id: 'raccord', name: 'Raccordement au réseau', law: 'log-normale, selon puissance et distance' },
  { id: 'etudes', name: 'Études et supervision', law: 'triangulaire' },
  { id: 'aleas', name: 'Aléas de chantier', law: 'Bernoulli × log-normale' },
]

function layout(places: number) {
  const rows = places <= 16 ? 2 : places <= 36 ? 4 : 6
  const cols = Math.ceil(places / rows)
  const spots: { i: number; x: number; y: number; flip: boolean; aisleY: number }[] = []
  for (let i = 0; i < places; i++) {
    const row = Math.floor(i / cols), col = i % cols
    const pair = Math.floor(row / 2), top = row % 2 === 0
    const y0 = PAD + pair * (2 * SH + AISLE + 14)
    const y = top ? y0 : y0 + SH + AISLE
    spots.push({ i, x: PAD + 40 + col * SW, y, flip: !top, aisleY: y0 + SH + AISLE / 2 })
  }
  const w = PAD * 2 + 40 + cols * SW + 30
  const h = PAD * 2 + Math.ceil(rows / 2) * (2 * SH + AISLE + 14) - 14
  return { spots, w, h, rows, cols }
}

export default function Parking() {
  const [places, setPlaces] = useState(24)
  const [env, setEnv] = useState<Env>('sous')
  const [kw, setKw] = useState<Kw>(7)
  const [tgbt, setTgbt] = useState<Tgbt>('entree')
  const [dist, setDist] = useState(40)
  const [pilot, setPilot] = useState(true)
  const [chosen, setChosen] = useState<Set<number>>(() => new Set([0, 1, 2, 3, 4, 5]))

  const L = useMemo(() => layout(places), [places])
  const eq = L.spots.filter((s) => chosen.has(s.i))
  const n = eq.length

  // Position du tableau général basse tension et routage des câbles
  const T = tgbt === 'entree' ? { x: PAD - 6, y: L.h / 2 } : tgbt === 'coin' ? { x: PAD - 6, y: PAD - 6 } : { x: L.w - PAD + 6, y: L.h - PAD + 6 }
  const aisles = Array.from(new Set(eq.map((s) => s.aisleY)))
  const segs: string[] = []
  let px = 0
  aisles.forEach((ay) => {
    const xs = eq.filter((s) => s.aisleY === ay).map((s) => s.x + SW / 2)
    const far = tgbt === 'fond' ? Math.min(...xs) : Math.max(...xs)
    segs.push(`M${T.x},${T.y} L${T.x},${ay} L${far},${ay}`)
    px += Math.abs(ay - T.y) + Math.abs(far - T.x)
  })
  eq.forEach((s) => {
    const cy = s.flip ? s.y + 6 : s.y + SH - 6
    segs.push(`M${s.x + SW / 2},${s.aisleY} L${s.x + SW / 2},${cy}`)
    px += Math.abs(s.aisleY - cy) + 6
  })
  const cableM = px * PX2M * 1.15 // 15 % de mou et de remontées

  const sim = useMemo(() => {
    if (!n) return null
    const r = rng(places * 131 + n * 7 + kw + dist)
    const N = 4000
    const power = n * (kw === 7 ? 7.4 : kw) * (pilot ? 0.45 : 1)
    const rows: Record<Item, number>[] = []
    for (let k = 0; k < N; k++) {
      const v: Record<Item, number> = {
        borne: n * (kw === 22 ? tri(r, 1500, 2300, 3800) : kw === 11 ? tri(r, 900, 1400, 2400) : tri(r, 650, 1000, 1700)),
        pose: n * tri(r, 300, 550, 1000),
        cable: cableM * (env === 'sous' ? tri(r, 25, 45, 85) : tri(r, 90, 160, 300)) * (kw === 22 ? 1.5 : 1),
        tableau: tri(r, 1500, 3200, 6500) + n * tri(r, 150, 260, 450),
        raccord: power <= 36 ? tri(r, 0, 300, 1500)
          : logn(r, 2200, 0.35) + dist * tri(r, 60, 130, 280) + (power > 250 && r() < 0.7 ? tri(r, 45000, 75000, 130000) : 0),
        etudes: tri(r, 800, 1600, 3200) + n * tri(r, 40, 90, 160),
        aleas: r() < (env === 'sous' ? 0.35 : 0.2) ? logn(r, env === 'sous' ? 4500 : 3000, 0.6) : 0,
      }
      rows.push(v)
    }
    const totals = rows.map((v) => ITEMS.reduce((a, it) => a + v[it.id], 0)).sort((a, b) => a - b)
    const q = (p: number) => totals[Math.floor(p * (N - 1))]
    const stats = ITEMS.map((it) => {
      const xs = rows.map((v) => v[it.id])
      const m = xs.reduce((a, b) => a + b, 0) / N
      const varr = xs.reduce((a, b) => a + (b - m) ** 2, 0) / N
      return { ...it, mean: m, varr }
    })
    const vt = stats.reduce((a, s) => a + s.varr, 0) || 1
    return { totals, q, stats: stats.map((s) => ({ ...s, share: s.varr / vt })), power }
  }, [n, places, kw, env, dist, pilot, cableM])

  const toggle = (i: number) => setChosen((c) => { const s = new Set(c); s.has(i) ? s.delete(i) : s.add(i); return s })
  const setPlacesSafe = (p: number) => { setPlaces(p); setChosen((c) => new Set([...c].filter((i) => i < p))) }

  // Histogramme
  let hist: { bins: number[]; lo: number; hi: number } | null = null
  if (sim) {
    const lo = sim.q(0.01), hi = sim.q(0.99), nb = 36, bins = Array.from({ length: nb }, () => 0)
    sim.totals.forEach((t) => { const b = Math.floor(((t - lo) / (hi - lo || 1)) * nb); if (b >= 0 && b < nb) bins[b]++ })
    hist = { bins, lo, hi }
  }
  const top = hist ? Math.max(...hist.bins) : 1

  return (
    <div className="demo park">
      <div className="demo__controls demo__controls--grid">
        <Range label="Places de stationnement" value={places} min={8} max={60} step={2} onChange={setPlacesSafe} />
        <Range label="Distance au réseau public" value={dist} min={5} max={250} step={5} unit=" m" onChange={setDist} />
        <Seg label="Type de parking" value={env} onChange={setEnv} options={[{ id: 'sous', label: 'Souterrain' }, { id: 'ext', label: 'Extérieur' }]} />
        <Seg label="Puissance par borne" value={String(kw) as '7' | '11' | '22'} onChange={(v) => setKw(+v as Kw)} options={[{ id: '7', label: '7,4 kW' }, { id: '11', label: '11 kW' }, { id: '22', label: '22 kW' }]} />
        <Seg label="Tableau électrique" value={tgbt} onChange={setTgbt} options={[{ id: 'entree', label: 'Tableau à l’entrée' }, { id: 'coin', label: 'Dans un coin' }, { id: 'fond', label: 'Au fond' }]} />
        <label className="check"><input type="checkbox" checked={pilot} onChange={() => setPilot((p) => !p)} /><span>Recharge pilotée (foisonnement)</span></label>
      </div>

      <div className="park__stage">
        <svg viewBox={`0 0 ${L.w} ${L.h}`} className={`park__svg is-${env}`} role="group" aria-label="Maquette du parking : cliquez sur une place pour l'équiper">
          <rect x={4} y={4} width={L.w - 8} height={L.h - 8} rx={env === 'sous' ? 2 : 14} className="park__ground" />
          {env === 'ext' && Array.from({ length: Math.ceil(L.h / 60) }, (_, i) => <circle key={i} cx={14} cy={30 + i * 60} r={10} className="park__tree" />)}
          {Array.from(new Set(L.spots.map((s) => s.aisleY))).map((ay) => (
            <g key={ay}>
              <text x={L.w / 2} y={ay + 4} className="park__arrow" textAnchor="middle">→ → →</text>
            </g>
          ))}
          {env === 'sous' && L.spots.filter((s, k) => k % 3 === 0 && !s.flip).map((s) => <rect key={'p' + s.i} x={s.x - 3} y={s.aisleY - 3} width={6} height={6} className="park__pillar" />)}
          {L.spots.map((s) => {
            const on = chosen.has(s.i)
            const car = !on && (s.i * 7) % 5 < 2
            return (
              <g key={s.i} className={`park__spot${on ? ' is-on' : ''}`} onClick={() => toggle(s.i)} role="button" tabIndex={0}
                aria-pressed={on} aria-label={`Place ${s.i + 1}`} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle(s.i)}>
                <rect x={s.x} y={s.y} width={SW} height={SH} className="park__slot" />
                <line x1={s.x} x2={s.x} y1={s.y} y2={s.y + SH} className="park__line" />
                <line x1={s.x + SW} x2={s.x + SW} y1={s.y} y2={s.y + SH} className="park__line" />
                {car && <rect x={s.x + 4} y={s.y + 6} width={SW - 8} height={SH - 12} rx={5} className="park__car" />}
                {on && <g><rect x={s.x + SW / 2 - 5} y={s.flip ? s.y + 2 : s.y + SH - 12} width={10} height={10} rx={2} className="park__borne" />
                  <text x={s.x + SW / 2} y={s.y + SH / 2 + 5} textAnchor="middle" className="park__bolt">⚡</text></g>}
              </g>
            )
          })}
          {segs.map((d, i) => <path key={i} d={d} className="park__cable" />)}
          <g className="park__tgbt"><rect x={T.x - 9} y={T.y - 9} width={18} height={18} rx={3} /><text x={T.x} y={T.y + 4} textAnchor="middle">T</text></g>
        </svg>
        <p className="demo__legend"><span className="key key--gold" /> borne <span className="key key--a" /> câble depuis le tableau (T) · cliquez sur les places pour ajouter ou retirer des bornes</p>
      </div>

      {sim && hist ? (
        <>
          <div className="demo__kpis">
            <Tile tone="blue" label="coût probable (P50)" value={`${fmt(sim.q(0.5) / 1000, 1)} k€`} />
            <Tile label="optimiste (P10) · prudent (P90)" value={`${fmt(sim.q(0.1) / 1000, 0)} · ${fmt(sim.q(0.9) / 1000, 0)} k€`} />
            <Tile tone="gold" label="par point de charge (P50)" value={`${fmt(sim.q(0.5) / n)} €`} />
            <Tile label={`${n} bornes · ${fmt(cableM)} m de câble · ${fmt(sim.power)} kVA appelés`} value={sim.power > 36 ? 'Raccordement > 36 kVA' : '≤ 36 kVA'} />
          </div>
          <div className="park__res">
            <div className="park__hist" role="img" aria-label="Distribution des 4 000 simulations">
              {hist.bins.map((b, i) => {
                const v = hist!.lo + ((i + 0.5) / hist!.bins.length) * (hist!.hi - hist!.lo)
                return <span key={i} className={v > sim.q(0.9) ? 'is-tail' : v < sim.q(0.1) ? 'is-low' : ''} style={{ height: `${(b / top) * 100}%` }} />
              })}
              <p className="mono park__axis"><span>{fmt(hist.lo / 1000, 0)} k€</span><span>4 000 chantiers simulés</span><span>{fmt(hist.hi / 1000, 0)} k€</span></p>
            </div>
            <div className="park__tornado">
              <p className="mono">D’où vient l’incertitude ?</p>
              {[...sim.stats].sort((a, b) => b.share - a.share).map((s) => (
                <div key={s.id} className="tor" title={`Loi : ${s.law}`}>
                  <span className="tor__n">{s.name}</span>
                  <span className="tor__t"><i style={{ width: `${s.share * 100}%` }} /></span>
                  <b className="tor__v">{fmt(s.share * 100)} %</b>
                  <span className="tor__m mono">moy. {fmt(s.mean / 1000, 1)} k€</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : <p className="tai__note">Cliquez sur au moins une place pour y installer une borne.</p>}

      <div className="park__why">
        <p><span className="mono">Pourquoi Monte Carlo ?</span> Avec les équipes métier, maquettes de parkings à l’appui, nous avons décomposé une affaire en postes de coût. Pour chacun, une loi de probabilité a été calibrée sur environ 3 000 affaires réelles. Mais certaines combinaisons (souterrain, forte puissance, loin du réseau) étaient trop rares dans l’historique pour être estimées directement : la simulation tire chaque poste au hasard selon sa loi et reconstitue des milliers de chantiers plausibles.</p>
        <p><span className="mono">À retenir</span> Passez de 7 à 22 kW sans pilotage, ou éloignez le réseau : ce n’est pas la borne qui coûte, c’est le raccordement. La recharge pilotée est souvent le meilleur investissement d’un projet.</p>
      </div>
    </div>
  )
}
