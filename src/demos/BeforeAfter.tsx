import { useMemo, useState, type ReactNode } from 'react'
import type { Project } from '../data/projects'
import { fmt, gauss, path, rng } from '../lib/util'
import { Link } from 'react-router-dom'
import { CNPE } from './Cnpe'

// ────────────────────────────────────────────────────────────────
//  AVANT / APRÈS : le même jeu de données, deux façons de le montrer.
//  La version « après » applique Storytelling with Data :
//  un message, un titre actif, la couleur réservée à l'écart.
// ────────────────────────────────────────────────────────────────

const VW = 640, VH = 300

/** Valeurs fictives, stables d'une visite à l'autre. */
function useSeries(seed: number, names: string[], lo: number, hi: number) {
  return useMemo(() => { const r = rng(seed); return names.map((n) => ({ n, v: Math.round(lo + r() * (hi - lo)) })) }, [seed, names, lo, hi])
}

/* ─────────── CNPE : couverture du stock ─────────── */
function CnpeBefore() {
  const data = useSeries(11, CNPE.map((s) => s.name), 62, 99)
  const x = (i: number) => 40 + (i * (VW - 60)) / (data.length - 1)
  const y = (v: number) => VH - 60 - ((v - 50) / 50) * (VH - 90)
  const COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#f39c12', '#1abc9c']
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="ba__svg ba__svg--old" role="img" aria-label="Version avant : courbe reliant les sites">
      <text x={VW / 2} y={18} textAnchor="middle" className="ba__oldtitle">Taux de couverture stock PdR par CNPE (%)</text>
      {[60, 70, 80, 90, 100].map((v) => <g key={v}><line x1={36} x2={VW - 16} y1={y(v)} y2={y(v)} className="ba__oldgrid" /><text x={30} y={y(v) + 4} textAnchor="end" className="ba__oldax">{v}</text></g>)}
      <path d={path(data.map((d, i) => [x(i), y(d.v)]))} className="ba__oldline" />
      {data.map((d, i) => <circle key={d.n} cx={x(i)} cy={y(d.v)} r={5} fill={COLORS[i % COLORS.length]} />)}
      {data.map((d, i) => <text key={d.n + 't'} x={x(i)} y={VH - 44} className="ba__oldax" transform={`rotate(-50 ${x(i)} ${VH - 44})`} textAnchor="end">{d.n}</text>)}
    </svg>
  )
}

function CnpeAfter() {
  const raw = useSeries(11, CNPE.map((s) => s.name), 62, 99)
  const [sort, setSort] = useState<'desc' | 'asc' | 'az'>('desc')
  const target = 85
  const data = [...raw].sort((a, b) => sort === 'az' ? a.n.localeCompare(b.n) : sort === 'desc' ? b.v - a.v : a.v - b.v)
  const below = raw.filter((d) => d.v < target).length
  const bh = 13, gap = 3, left = 96, W = VW - left - 40
  const xv = (v: number) => left + ((v - 50) / 50) * W
  const H = data.length * (bh + gap) + 34
  return (
    <div>
      <p className="ba__title"><span className="is-bad">{below} sites sur 18</span> sont sous la cible de {target} % : à réapprovisionner en priorité.</p>
      <div className="ba__tools mono">
        Tri :
        {(['desc', 'asc', 'az'] as const).map((k) => (
          <button key={k} type="button" className="ba__chip" aria-pressed={sort === k} onClick={() => setSort(k)}>
            {k === 'desc' ? 'meilleurs d’abord' : k === 'asc' ? 'pires d’abord' : 'A → Z'}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${VW} ${H}`} className="ba__svg" role="img" aria-label="Version après : barres triées avec seuil cible">
        {data.map((d, i) => {
          const yy = 8 + i * (bh + gap)
          return (
            <g key={d.n} className="ba__row" style={{ transform: `translateY(${yy}px)` }}>
              <text x={left - 8} y={bh - 2} textAnchor="end" className="ba__lbl">{d.n}</text>
              <rect x={left} y={0} width={xv(d.v) - left} height={bh} className={d.v >= target ? 'ba__bar is-good' : 'ba__bar is-bad'} />
              <text x={xv(d.v) + 4} y={bh - 2} className="ba__val">{d.v}</text>
            </g>
          )
        })}
        <line x1={xv(target)} x2={xv(target)} y1={2} y2={H - 26} className="ba__target" />
        <text x={xv(target)} y={H - 12} textAnchor="middle" className="ba__tlabel">cible {target} %</text>
      </svg>
    </div>
  )
}

/* ─────────── Enedis : électrification par territoire ─────────── */
const TERR = ['Normandie', 'Bretagne', 'Pays de la Loire', 'Centre', 'Grand Est', 'Hauts-de-France', 'IDF Est', 'IDF Ouest', 'Auvergne', 'Rhône-Alpes', 'Occitanie', 'Aquitaine', 'PACA']
function FleetBefore() {
  const data = useSeries(23, TERR, 18, 62)
  return (
    <div className="ba__pies" role="img" aria-label="Version avant : un camembert par territoire">
      {data.map((d) => {
        const a = (d.v / 100) * Math.PI * 2
        const x = 20 + 18 * Math.sin(a), y = 20 - 18 * Math.cos(a)
        return (
          <figure key={d.n} className="ba__pie">
            <svg viewBox="0 0 40 40"><circle cx={20} cy={20} r={18} fill="#cfd8dc" /><path d={`M20,20 L20,2 A18,18 0 ${d.v > 50 ? 1 : 0} 1 ${x},${y} Z`} fill="#4caf50" /></svg>
            <figcaption>{d.n}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}
function FleetAfter() {
  const data = [...useSeries(23, TERR, 18, 62)].sort((a, b) => b.v - a.v)
  const target = 35
  const late = data.filter((d) => d.v < target).length
  const left = 120, W = VW - left - 40, bh = 14, gap = 4
  const xv = (v: number) => left + (v / 70) * W
  const H = data.length * (bh + gap) + 30
  return (
    <div>
      <p className="ba__title"><span className="is-bad">{late} territoires</span> sont sous la trajectoire de {target} % fixée pour l’année.</p>
      <svg viewBox={`0 0 ${VW} ${H}`} className="ba__svg" role="img" aria-label="Version après : barres triées avec la cible">
        {data.map((d, i) => (
          <g key={d.n} transform={`translate(0 ${6 + i * (bh + gap)})`}>
            <text x={left - 8} y={bh - 3} textAnchor="end" className="ba__lbl">{d.n}</text>
            <rect x={left} width={xv(d.v) - left} height={bh} className={d.v >= target ? 'ba__bar is-good' : 'ba__bar is-bad'} />
            <text x={xv(d.v) + 4} y={bh - 3} className="ba__val">{d.v} %</text>
          </g>
        ))}
        <line x1={xv(target)} x2={xv(target)} y1={2} y2={H - 22} className="ba__target" />
        <text x={xv(target)} y={H - 8} textAnchor="middle" className="ba__tlabel">trajectoire {target} %</text>
      </svg>
    </div>
  )
}

/* ─────────── ONEE : cascade de l'assainissement ─────────── */
const STEPS = [
  { n: 'Encours de départ', v: 112, kind: 'total' },
  { n: 'Rapproché automatiquement', v: -61, kind: 'step' },
  { n: 'Validé avec les sites', v: -24, kind: 'step' },
  { n: 'Sorti du bilan', v: -17, kind: 'step' },
  { n: 'Reste à traiter', v: 10, kind: 'rest' },
]
function OneeBefore() {
  const r = rng(5)
  const rows = Array.from({ length: 9 }, (_, i) => ({
    id: `IMM-${(204811 + i * 37).toString()}`, lib: ['TR 63/22KV PS AIN SEBAA', 'CABLE HTA 3X240 ALU', 'DJ 225KV CELL 4', 'TERRAIN LOT 12 BENI MELLAL', 'CPT ELEC TRI', 'POTEAU BETON 12M', 'GROUPE ELECTRO 400KVA', 'BAT ADMIN AGENCE', 'PS 60KV OUJDA'][i],
    val: Math.round(5000 + r() * 900000), ecart: r() > 0.5 ? 'OUI' : 'A VERIFIER',
  }))
  return (
    <div className="ba__sheet" role="img" aria-label="Version avant : un tableur d'écarts">
      <div className="ba__sheetbar mono">ecarts_inventaire_v12_FINAL(3).xlsx · 40 213 lignes</div>
      <table><thead><tr><th>N° immo</th><th>Libellé SAP</th><th>Valeur nette</th><th>Écart ?</th></tr></thead>
        <tbody>{rows.map((x) => <tr key={x.id}><td>{x.id}</td><td>{x.lib}</td><td>{fmt(x.val)}</td><td>{x.ecart}</td></tr>)}</tbody></table>
    </div>
  )
}
function OneeAfter() {
  let acc = 0
  const max = 112, left = 40, W = VW - 60, bw = W / STEPS.length - 18
  const y = (v: number) => 30 + (1 - v / max) * 200
  return (
    <div>
      <p className="ba__title">Il ne reste que <span className="is-bad">10 M€</span> à traiter sur 112 M€ d’encours, dont 61 M€ rapprochés par l’algorithme.</p>
      <svg viewBox={`0 0 ${VW} ${VH}`} className="ba__svg" role="img" aria-label="Version après : cascade">
        {STEPS.map((s, i) => {
          const x = left + i * (W / STEPS.length)
          let top: number, bot: number
          if (s.kind === 'total') { top = y(s.v); bot = y(0); acc = s.v }
          else if (s.kind === 'step') { top = y(acc); acc += s.v; bot = y(acc) }
          else { top = y(acc); bot = y(0) }
          return (
            <g key={s.n}>
              <rect x={x} y={top} width={bw} height={bot - top} className={s.kind === 'rest' ? 'ba__bar is-bad' : s.kind === 'total' ? 'ba__bar is-neutral' : 'ba__bar is-good'} />
              <text x={x + bw / 2} y={top - 6} textAnchor="middle" className="ba__val">{s.v > 0 ? '' : '−'}{Math.abs(s.v)} M€</text>
              <foreignObject x={x - 6} y={y(0) + 8} width={bw + 12} height={44}><p className="ba__wlbl">{s.n}</p></foreignObject>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ─────────── Éolien : prévision et bande ─────────── */
function windData() {
  const r = rng(77)
  return Array.from({ length: 30 }, (_, i) => {
    const base = 42 + 22 * Math.sin(i / 3.2) + gauss(r) * 6
    const real = Math.max(2, base + gauss(r) * 9 + (i === 9 || i === 21 ? 26 : 0))
    return { i, f: Math.max(4, base), real, lo: Math.max(0, base - 13), hi: base + 13 }
  })
}
function WindBefore() {
  const d = windData().slice(0, 10)
  return (
    <div className="ba__sheet" role="img" aria-label="Version avant : tableau de chiffres">
      <div className="ba__sheetbar mono">KPI_prod_parc_mensuel · Tableau</div>
      <table><thead><tr><th>Jour</th><th>Prévu (MWh)</th><th>Réalisé (MWh)</th><th>Écart %</th></tr></thead>
        <tbody>{d.map((x) => <tr key={x.i}><td>J{x.i + 1}</td><td>{fmt(x.f * 10)}</td><td>{fmt(x.real * 10)}</td><td>{fmt(((x.real - x.f) / x.f) * 100, 1)}</td></tr>)}</tbody></table>
    </div>
  )
}
function WindAfter() {
  const d = windData()
  const x = (i: number) => 40 + (i * (VW - 60)) / 29
  const y = (v: number) => VH - 30 - (v / 100) * (VH - 60)
  const out = d.filter((p) => p.real > p.hi || p.real < p.lo)
  const mape = d.reduce((a, p) => a + Math.abs(p.real - p.f) / p.real, 0) / d.length
  const band = path(d.map((p) => [x(p.i), y(p.hi)])) + ' ' + path([...d].reverse().map((p) => [x(p.i), y(p.lo)])).replace('M', 'L') + 'Z'
  return (
    <div>
      <p className="ba__title">Erreur moyenne de {fmt(mape * 100, 0)} % ; <span className="is-bad">{out.length} jours</span> sortent de la fourchette, tous lors de fronts orageux.</p>
      <svg viewBox={`0 0 ${VW} ${VH}`} className="ba__svg" role="img" aria-label="Version après : prévision avec bande d'incertitude">
        <path d={band} className="ba__band" />
        <path d={path(d.map((p) => [x(p.i), y(p.f)]))} className="ba__fline" />
        <path d={path(d.map((p) => [x(p.i), y(p.real)]))} className="ba__rline" />
        {out.map((p) => <circle key={p.i} cx={x(p.i)} cy={y(p.real)} r={6} className="ba__outlier" />)}
        <text x={x(29)} y={y(d[29].f) - 10} textAnchor="end" className="ba__val">prévision P10 · P90</text>
      </svg>
    </div>
  )
}

/* ─────────── Monte Carlo : un chiffre contre une distribution ─────────── */
function McBefore() {
  return (
    <div className="ba__big" role="img" aria-label="Version avant : un chiffre unique">
      <span className="mono">Coût estimé du projet</span>
      <strong>48 000 €</strong>
      <span className="mono">(hypothèse moyenne)</span>
    </div>
  )
}
function McAfter() {
  const sims = useMemo(() => { const r = rng(9); return Array.from({ length: 4000 }, () => 30000 * Math.exp(0.32 * gauss(r)) + 9000 + (r() < 0.18 ? 14000 * r() : 0)).sort((a, b) => a - b) }, [])
  const q = (p: number) => sims[Math.floor(p * (sims.length - 1))]
  const lo = 15000, hi = 95000, nb = 40
  const bins = Array.from({ length: nb }, () => 0)
  sims.forEach((v) => { const b = Math.floor(((v - lo) / (hi - lo)) * nb); if (b >= 0 && b < nb) bins[b]++ })
  const mx = Math.max(...bins), bw = (VW - 60) / nb
  const xv = (v: number) => 40 + ((v - lo) / (hi - lo)) * (VW - 60)
  return (
    <div>
      <p className="ba__title">Probablement <b>{fmt(q(0.5) / 1000, 0)} k€</b>, mais prévoyez jusqu’à <span className="is-bad">{fmt(q(0.9) / 1000, 0)} k€</span> dans un cas sur dix.</p>
      <svg viewBox={`0 0 ${VW} ${VH}`} className="ba__svg" role="img" aria-label="Version après : histogramme des simulations">
        <rect x={xv(q(0.1))} y={20} width={xv(q(0.9)) - xv(q(0.1))} height={VH - 60} className="ba__band" />
        {bins.map((b, i) => <rect key={i} x={40 + i * bw + 1} y={VH - 40 - (b / mx) * (VH - 80)} width={bw - 2} height={(b / mx) * (VH - 80)} className={40 + i * bw > xv(q(0.9)) ? 'ba__bar is-bad' : 'ba__bar is-neutral'} />)}
        {[0.1, 0.5, 0.9].map((p) => (
          <g key={p}><line x1={xv(q(p))} x2={xv(q(p))} y1={16} y2={VH - 40} className="ba__target" />
            <text x={xv(q(p))} y={12} textAnchor="middle" className="ba__tlabel">{p === 0.1 ? 'optimiste' : p === 0.5 ? 'probable' : 'prudent'} {fmt(q(p) / 1000, 0)} k€</text></g>
        ))}
        {[20, 40, 60, 80].map((v) => <text key={v} x={xv(v * 1000)} y={VH - 22} textAnchor="middle" className="ba__lbl">{v} k€</text>)}
      </svg>
    </div>
  )
}

const PAIRS: Record<string, [() => ReactNode, () => ReactNode]> = {
  'edf-maintenance-cnpe': [CnpeBefore, CnpeAfter],
  'enedis-veille-mobilite': [FleetBefore, FleetAfter],
  'onee-rapprochement-inventaire': [OneeBefore, OneeAfter],
  'edf-ps-prediction-eolien': [WindBefore, WindAfter],
  'cre-dgec-monte-carlo-irve': [McBefore, McAfter],
}

export default function BeforeAfter({ p }: { p: Project }) {
  const [view, setView] = useState<'before' | 'after'>('after')
  const pair = PAIRS[p.slug]
  if (!p.viz || !pair) return null
  const [Before, After] = pair
  return (
    <section className="shell ba" aria-labelledby="ba-title">
      <header className="section-head">
        <p className="label">Avant · après</p>
        <h2 id="ba-title" className="display-m">Mieux montrer la même donnée</h2>
        <p className="ba__lead">{p.viz.title}. Mêmes chiffres (fictifs), deux graphiques. Ma méthode : partir de la décision à prendre, puis appliquer les principes de <a href="https://www.storytellingwithdata.com/books" target="_blank" rel="noreferrer">Storytelling with Data</a> (Cole Nussbaumer Knaflic, 2015).</p>
      </header>
      <div className="ba__grid">
        <div className="ba__stage">
          <div className="ba__switch" role="group" aria-label="Choisir la version">
            <button type="button" aria-pressed={view === 'before'} onClick={() => setView('before')}>Avant</button>
            <button type="button" aria-pressed={view === 'after'} onClick={() => setView('after')}>Après</button>
          </div>
          <div className={`ba__panel is-${view}`}>{view === 'before' ? <Before /> : <After />}</div>
          <p className="ba__caption">{view === 'before' ? p.viz.before : p.viz.after}</p>
        </div>
        <ol className="ba__steps">
          {p.viz.steps.map((s, i) => <li key={i}><span className="mono">{String(i + 1).padStart(2, '0')}</span><p>{s}</p></li>)}
          <li className="ba__cta"><span className="mono">→</span><p>Vos tableaux de bord ressemblent à la version « avant » ? <Link to="/contact?sujet=dataviz">Parlons-en</Link> : c’est souvent une semaine de travail pour un gain durable.</p></li>
        </ol>
      </div>
    </section>
  )
}
