import { useMemo, useState } from 'react'
import { PixelIcon } from '../components/PixelIcon'
import { fmt, gauss, rng } from '../lib/util'
import { boxStats, mean, quantile, sd, tInv } from '../lib/stats'
import { onTabsKeyDown, tabProps } from '../lib/a11y'
import { Range, Seg, Tile } from './ui'

// ────────────────────────────────────────────────────────────────
//  Une population connue de 2 400 itinéraires avec escale (fictifs),
//  pour voir ce qu'on perd et ce qu'on garde quand on n'en observe
//  qu'un échantillon.
// ────────────────────────────────────────────────────────────────

const HUBS = ['Paris', 'Maurice', 'Dubaï', 'Johannesburg'] as const
const HUB_W = [0.5, 0.2, 0.18, 0.12]
const HUB_MED = [95, 70, 140, 120]
const CLASSES = ['Économique', 'Premium', 'Affaires'] as const
const AIR = ['Compagnie A', 'Compagnie B', 'Compagnie C', 'Compagnie D']

type It = { id: number; hub: number; air: number; cls: number; stops: number; conn: number; dur: number; day: number; hour: number }

function population(): It[] {
  const r = rng(974)
  return Array.from({ length: 2400 }, (_, id) => {
    let x = r(), hub = 0
    while (x > HUB_W[hub] && hub < 3) { x -= HUB_W[hub]; hub++ }
    const hour = Math.floor(r() * 24)
    // les correspondances du matin sont plus courtes : vagues de départs organisées
    const conn = Math.round(Math.max(45, HUB_MED[hub] * Math.exp(0.45 * gauss(r)) * (hour < 10 ? 0.75 : 1.1)))
    const stops = r() < 0.85 ? 1 : 2
    const c = r()
    return { id, hub, air: Math.floor(r() * 4), cls: c < 0.8 ? 0 : c < 0.92 ? 1 : 2, stops, conn, dur: +(11 + hub * 0.8 + conn / 60 + (stops - 1) * 3 + gauss(r) * 0.8).toFixed(1), day: Math.floor(r() * 60), hour }
  })
}

type Tab = 'vars' | 'desc' | 'samp'

export default function Sampling() {
  const pop = useMemo(population, [])
  const [tab, setTab] = useState<Tab>('samp')
  return (
    <div className="demo">
      <div className="st-tabs" role="tablist" aria-label="Volets de la démo échantillonnage" onKeyDown={onTabsKeyDown}>
        {([['vars', '1 · Types de variables', 'grid'], ['desc', '2 · Position et dispersion', 'bars'], ['samp', '3 · Population et échantillon', 'scatter']] as const).map(([id, l, ic]) => (
          <button key={id} type="button" {...tabProps(`sa-${id}`, tab === id, 'sa-panel')} className="st-tab pxi-host" onClick={() => setTab(id)}>
            <PixelIcon name={ic} size={16} /> {l}
          </button>
        ))}
      </div>
      <div className="tabpanel" role="tabpanel" id="sa-panel" aria-labelledby={`tab-sa-${tab}`}>
        {tab === 'vars' && <Vars pop={pop} />}
        {tab === 'desc' && <Desc pop={pop} />}
        {tab === 'samp' && <Samp pop={pop} />}
      </div>
    </div>
  )
}

/* ─────────── 1 · Types de variables ─────────── */

const COLS = [
  { k: 'hub', name: 'hub', kind: 'Qualitative nominale', why: 'Des catégories sans ordre : on compte, on ne fait pas de moyenne.', show: 'bars' },
  { k: 'air', name: 'compagnie', kind: 'Qualitative nominale', why: 'Même chose : un mode, des effectifs, des pourcentages.', show: 'bars' },
  { k: 'cls', name: 'classe', kind: 'Qualitative ordinale', why: 'Des catégories rangées : la médiane a un sens, la moyenne non.', show: 'bars' },
  { k: 'stops', name: 'escales', kind: 'Quantitative discrète', why: 'Des entiers qu’on dénombre : 1 ou 2, jamais 1,4.', show: 'bars' },
  { k: 'conn', name: 'connexion_min', kind: 'Quantitative continue', why: 'Une mesure sur un intervalle : histogramme, quartiles, moyenne.', show: 'hist' },
  { k: 'dur', name: 'duree_h', kind: 'Quantitative continue', why: 'Idem, en heures.', show: 'hist' },
] as const
const label = (k: string, v: number) => (k === 'hub' ? HUBS[v] : k === 'air' ? AIR[v] : k === 'cls' ? CLASSES[v] : fmt(v, k === 'dur' ? 1 : 0))

function Vars({ pop }: { pop: It[] }) {
  const [col, setCol] = useState<(typeof COLS)[number]['k']>('conn')
  const c = COLS.find((x) => x.k === col)!
  const v = pop.map((x) => x[col])
  let bars: { l: string; n: number }[]
  if (c.show === 'bars') {
    const cats = [...new Set(v)].sort((a, b) => a - b)
    bars = cats.map((k) => ({ l: label(col, k), n: v.filter((x) => x === k).length }))
  } else {
    const lo = Math.min(...v), hi = quantile(v, 0.99), bins = 24
    bars = Array.from({ length: bins }, (_, i) => {
      const a = lo + ((hi - lo) * i) / bins, b = a + (hi - lo) / bins
      return { l: i % 6 === 0 ? fmt(a, col === 'dur' ? 1 : 0) : '', n: v.filter((x) => x >= a && x < b).length }
    })
  }
  const top = Math.max(...bars.map((b) => b.n))
  return (
    <div className="st-split">
      <div>
        <div className="qd__scroll">
          <table className="st-tbl sa-tbl">
            <thead><tr>{COLS.map((x) => <th key={x.k}><button type="button" className={`sa-col${x.k === col ? ' is-on' : ''}`} onClick={() => setCol(x.k)} aria-pressed={x.k === col}>{x.name}</button></th>)}</tr></thead>
            <tbody>{pop.slice(0, 6).map((r) => <tr key={r.id}>{COLS.map((x) => <td key={x.k} className={x.k === col ? 'is-on' : ''}>{label(x.k, r[x.k])}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className="demo__legend">Cliquez sur un nom de colonne · 6 itinéraires sur 2 400, fictifs</p>
      </div>
      <div>
        <p className="st-k">{c.name} · {c.kind}</p>
        <div className={`sa-bars${c.show === 'hist' ? ' is-hist' : ''}`}>
          {bars.map((b, i) => <div key={i} className="sa-bar"><i style={{ height: `${(b.n / top) * 100}%` }} /><span>{b.l}</span></div>)}
        </div>
        <p className="st-note">{c.why}</p>
      </div>
    </div>
  )
}

/* ─────────── 2 · Position et dispersion ─────────── */

function Desc({ pop }: { pop: It[] }) {
  const [extreme, setExtreme] = useState(false)
  const groups = HUBS.map((h, i) => {
    const v = pop.filter((x) => x.hub === i).map((x) => x.conn)
    if (extreme && i === 0) v.push(1440, 1380, 1500)
    return { h, v, b: boxStats(v), m: mean(v), s: sd(v), rng: Math.max(...v) - Math.min(...v) }
  })
  const W = 640, rowH = 46, X = (v: number) => 110 + (Math.min(v, 420) / 420) * (W - 130)
  return (
    <div className="sa-desc">
      <svg viewBox={`0 0 ${W} ${groups.length * rowH + 30}`} className="plot" role="img" aria-label="Boîtes à moustaches du temps de connexion par hub">
        {[0, 60, 120, 180, 240, 300, 360, 420].map((v) => <g key={v}><line className="plot__grid" x1={X(v)} x2={X(v)} y1={4} y2={groups.length * rowH} /><text className="plot__ax" x={X(v)} y={groups.length * rowH + 16} textAnchor="middle">{v === 420 ? '7 h et +' : `${v} min`}</text></g>)}
        {groups.map((g, i) => {
          const y = 10 + i * rowH
          return (
            <g key={g.h}>
              <text x={100} y={y + 18} className="plot__ax" textAnchor="end">{g.h}</text>
              <line x1={X(g.b.wLo)} x2={X(g.b.wHi)} y1={y + 14} y2={y + 14} className="qd__wh" />
              <rect x={X(g.b.q1)} y={y + 4} width={X(g.b.q3) - X(g.b.q1)} height={20} className="qd__bx" />
              <line x1={X(g.b.q2)} x2={X(g.b.q2)} y1={y + 4} y2={y + 24} className="qd__md" />
              <path d={`M${X(g.m)},${y + 28} l-5,8 l10,0 z`} className="sa-mean" />
              {g.b.out.map((o, j) => <circle key={j} cx={X(o)} cy={y + 14} r={2.4} className="qd__pt--hi" />)}
            </g>
          )
        })}
      </svg>
      <p className="demo__legend"><span className="key qd__keybox" /> de Q1 à Q3, trait = médiane <span className="key sa-keymean" /> moyenne</p>
      <label className="check"><input type="checkbox" checked={extreme} onChange={(e) => setExtreme(e.target.checked)} /> Ajouter à Paris trois vols retardés d’une journée</label>
      <div className="qd__scroll">
        <table className="st-tbl">
          <thead><tr><th>Hub</th><th>Q1</th><th>Médiane</th><th>Q3</th><th>IQR (Q3 − Q1)</th><th>Moyenne</th><th>Écart-type</th><th>Étendue</th></tr></thead>
          <tbody>{groups.map((g) => <tr key={g.h}><td>{g.h}</td><td className="mono">{fmt(g.b.q1)}</td><td className="mono">{fmt(g.b.q2)}</td><td className="mono">{fmt(g.b.q3)}</td><td className="mono is-sig">{fmt(g.b.iqr)}</td><td className="mono">{fmt(g.m)}</td><td className="mono">{fmt(g.s)}</td><td className="mono">{fmt(g.rng)}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="st-note">En minutes. {extreme ? 'Trois valeurs sur plus de mille suffisent à faire bondir la moyenne, l’écart-type et l’étendue de Paris. Médiane et IQR bougent à peine : ils ne regardent que le milieu des données.' : 'Les quartiles coupent les données triées en quatre parts égales. L’IQR mesure l’étalement des 50 % du milieu. Cochez la case pour voir qui résiste aux valeurs extrêmes.'}</p>
    </div>
  )
}

/* ─────────── 3 · Échantillonner ─────────── */

type Method = 'simple' | 'strat' | 'grappe' | 'syst' | 'conv'
const METHODS: { id: Method; label: string; prob: boolean; how: string }[] = [
  { id: 'simple', label: 'Aléatoire simple', prob: true, how: 'Chaque itinéraire a la même chance d’être tiré.' },
  { id: 'strat', label: 'Stratifié par hub', prob: true, how: 'On tire dans chaque hub en proportion de son poids : aucun hub n’est oublié par malchance.' },
  { id: 'grappe', label: 'En grappes (jours)', prob: true, how: 'On tire des jours entiers et on garde tous leurs vols. Moins cher sur le terrain, plus variable.' },
  { id: 'syst', label: 'Systématique', prob: true, how: 'Un itinéraire tous les k, à partir d’un départ tiré au hasard.' },
  { id: 'conv', label: 'De convenance', prob: false, how: 'On prend les vols du matin, les plus faciles à observer. Pratique, mais pas représentatif.' },
]

function sample(pop: It[], m: Method, n: number, r: () => number): It[] {
  const pickN = (arr: It[], k: number) => { const a = [...arr]; for (let i = 0; i < k && i < a.length; i++) { const j = i + Math.floor(r() * (a.length - i)); [a[i], a[j]] = [a[j], a[i]] } return a.slice(0, k) }
  if (m === 'simple') return pickN(pop, n)
  if (m === 'strat') return HUBS.flatMap((_, h) => pickN(pop.filter((x) => x.hub === h), Math.round(n * HUB_W[h])))
  if (m === 'syst') { const k = Math.floor(pop.length / n), s = Math.floor(r() * k); return Array.from({ length: n }, (_, i) => pop[s + i * k]) }
  if (m === 'grappe') { const days = pickN(Array.from({ length: 60 }, (_, d) => ({ day: d }) as It), Math.max(1, Math.round(n / 40))).map((d) => d.day); return pop.filter((x) => days.includes(x.day)) }
  return pickN(pop.filter((x) => x.hour < 10), n)
}

function Samp({ pop }: { pop: It[] }) {
  const [m, setM] = useState<Method>('simple')
  const [n, setN] = useState(80)
  const [seed, setSeed] = useState(1)
  const mu = mean(pop.map((x) => x.conn)), sigma = sd(pop.map((x) => x.conn), false)
  const one = useMemo(() => sample(pop, m, n, rng(seed)), [pop, m, n, seed])
  const sims = useMemo(() => {
    const r = rng(seed * 31 + 7)
    return Array.from({ length: 400 }, () => {
      const s = sample(pop, m, n, r).map((x) => x.conn)
      const xm = mean(s), half = tInv(0.975, s.length - 1) * sd(s) / Math.sqrt(s.length)
      return { xm, hit: mu >= xm - half && mu <= xm + half }
    })
  }, [pop, m, n, seed, mu])
  const sv = one.map((x) => x.conn), xm = mean(sv), s = sd(sv), se = s / Math.sqrt(sv.length), half = tInv(0.975, sv.length - 1) * se
  const means = sims.map((x) => x.xm), cover = sims.filter((x) => x.hit).length / sims.length
  const lo = mu - 45, hi = mu + 45, bins = 36
  const h = Array(bins).fill(0)
  for (const v of means) { const b = Math.floor(((v - lo) / (hi - lo)) * bins); if (b >= 0 && b < bins) h[b]++ }
  const top = Math.max(1, ...h)
  const W = 640, H = 210, X = (v: number) => 20 + ((v - lo) / (hi - lo)) * (W - 40)
  const meth = METHODS.find((x) => x.id === m)!
  return (
    <div className="sa-samp">
      <Seg label="Méthode d’échantillonnage" value={m} onChange={setM} options={METHODS.map((x) => ({ id: x.id, label: x.label }))} />
      <p className="st-note"><b>{meth.prob ? 'Méthode probabiliste.' : 'Méthode non probabiliste.'}</b> {meth.how}</p>
      <div className="st-split">
        <div>
          <p className="st-k">Moyennes de 400 échantillons de {fmt(n)} itinéraires</p>
          <svg viewBox={`0 0 ${W} ${H}`} className="plot" role="img" aria-label={`Distribution d’échantillonnage de la moyenne ; vraie moyenne ${fmt(mu)} minutes`}>
            {h.map((c, i) => <rect key={i} x={20 + i * ((W - 40) / bins) + 1} y={H - 34 - (c / top) * (H - 54)} width={(W - 40) / bins - 2} height={(c / top) * (H - 54)} className="qd__hb" />)}
            <line x1={X(mu)} x2={X(mu)} y1={10} y2={H - 34} className="plot__line plot__line--dash" />
            <text x={X(mu) + 6} y={20} className="plot__ax plot__ax--strong">μ = {fmt(mu, 1)} min (population)</text>
            <line x1={X(xm - half)} x2={X(xm + half)} y1={H - 20} y2={H - 20} className="ts-ci" />
            <circle cx={X(xm)} cy={H - 20} r={5} className="ts-mean" />
            {[-40, -20, 0, 20, 40].map((d) => <text key={d} x={X(mu + d)} y={H - 2} className="plot__ax" textAnchor="middle">{d === 0 ? 'μ' : `${d > 0 ? '+' : ''}${d} min`}</text>)}
          </svg>
          <p className="demo__legend"><span className="key qd__keybox" /> moyennes des 400 échantillons <span className="key key--a" /> votre échantillon : x̄ et IC à 95 %</p>
        </div>
        <div className="ts-ctl">
          <Range label="Taille de l’échantillon" value={n} min={10} max={400} step={10} onChange={setN} />
          <button type="button" className="qd__link" onClick={() => setSeed(seed + 1)}>Tirer un autre échantillon</button>
          <div className="demo__kpis">
            <Tile tone="blue" label={`x̄ de votre échantillon (n = ${sv.length})`} value={`${fmt(xm, 1)} min`} />
            <Tile label="erreur type s / √n" value={`${fmt(se, 1)} min`} />
            <Tile tone={cover < 0.9 ? 'gold' : undefined} label="IC à 95 % contenant μ" value={`${fmt(cover * 100)} %`} />
          </div>
          <p className="st-note">μ et σ ({fmt(sigma, 0)} min) sont des paramètres de la population, en lettres grecques ; x̄ et s, des statistiques de l’échantillon, en lettres latines. {m === 'conv'
            ? 'Les vols du matin ont des correspondances plus courtes : la distribution se décale et presque aucun intervalle ne contient μ. Augmenter n ne corrige pas un biais.'
            : m === 'grappe'
              ? 'Les vols d’un même jour se ressemblent : les grappes donnent des moyennes plus dispersées qu’un tirage simple de même taille.'
              : 'Chaque échantillon donne une moyenne un peu différente : c’est la variabilité d’échantillonnage. Elles se répartissent en cloche autour de μ, et environ 95 % des intervalles le contiennent. Quadruplez n, l’erreur type est divisée par deux.'}</p>
        </div>
      </div>
    </div>
  )
}
