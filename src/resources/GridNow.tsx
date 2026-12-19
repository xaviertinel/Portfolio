import { useEffect, useState } from 'react'
import { fmt, path } from '../lib/util'

// Le réseau en direct : éCO2mix (RTE) via l'API ouverte d'ODRÉ.
// Mix de production, intensité carbone, et le meilleur moment pour
// lancer une machine d'après la prévision de consommation.

type Rec = { date_heure: string; consommation: number | null; prevision_j: number | null; taux_co2: number | null; nucleaire: number; eolien: number; solaire: number; hydraulique: number; gaz: number; charbon: number; fioul: number; bioenergies: number; ech_physiques: number }
const API = 'https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/eco2mix-national-tr/records'
const SOURCES: { k: keyof Rec; n: string; c: string }[] = [
  { k: 'nucleaire', n: 'Nucléaire', c: '#e8b21a' }, { k: 'hydraulique', n: 'Hydraulique', c: '#2546d4' }, { k: 'eolien', n: 'Éolien', c: '#6f86e8' },
  { k: 'solaire', n: 'Solaire', c: '#f3cf5e' }, { k: 'bioenergies', n: 'Bioénergies', c: '#1f8a4c' }, { k: 'gaz', n: 'Gaz', c: '#8b8f96' },
  { k: 'charbon', n: 'Charbon', c: '#3a3d42' }, { k: 'fioul', n: 'Fioul', c: '#5c4a3d' },
]
const hm = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

export default function GridNow() {
  const [past, setPast] = useState<Rec[]>([])
  const [future, setFuture] = useState<Rec[]>([])
  const [err, setErr] = useState('')

  useEffect(() => {
    const ctl = new AbortController()
    const q = (where: string, order: string, limit: number) =>
      fetch(`${API}?limit=${limit}&order_by=${encodeURIComponent(order)}&where=${encodeURIComponent(where)}`, { signal: ctl.signal }).then((r) => r.json()).then((d) => d.results as Rec[])
    Promise.all([
      q('taux_co2 is not null', 'date_heure desc', 96),
      q(`taux_co2 is null and prevision_j is not null and date_heure > now()`, 'date_heure asc', 60),
    ]).then(([p, f]) => { setPast(p.reverse()); setFuture(f) }).catch((e) => { if (e.name !== 'AbortError') setErr('Données RTE momentanément indisponibles.') })
    return () => ctl.abort()
  }, [])

  if (err) return <p className="tai__note">{err}</p>
  if (!past.length) return <p className="mono grid__load">Connexion à éCO2mix…</p>

  const now = past[past.length - 1]
  const prod = SOURCES.map((s) => ({ ...s, v: Math.max(0, now[s.k] as number) }))
  const tot = prod.reduce((a, s) => a + s.v, 0)
  const lowC = prod.filter((s) => ['nucleaire', 'hydraulique', 'eolien', 'solaire', 'bioenergies'].includes(s.k as string)).reduce((a, s) => a + s.v, 0)
  const co2 = past.map((r) => r.taux_co2 ?? 0)
  const minI = co2.indexOf(Math.min(...co2)), maxI = co2.indexOf(Math.max(...co2))
  const W = 560, H = 150
  const x = (i: number) => 10 + (i / (past.length - 1)) * (W - 20)
  const cmax = Math.max(...co2) * 1.15 || 1
  const y = (v: number) => H - 20 - (v / cmax) * (H - 40)
  const best = future.length ? future.reduce((a, b) => ((b.prevision_j ?? 1e9) < (a.prevision_j ?? 1e9) ? b : a)) : null
  const exp = -now.ech_physiques

  return (
    <div className="grid-now">
      <div className="grid-now__head">
        <p className="mono"><span className="pulse" aria-hidden="true" /> France, {new Date(now.date_heure).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' })} · source RTE éCO2mix</p>
      </div>
      <div className="demo__kpis">
        <div className="tile-kpi tile-kpi--blue"><span className="tile-kpi__value">{fmt(now.taux_co2 ?? 0)} g</span><span className="tile-kpi__label">de CO₂ par kWh produit</span></div>
        <div className="tile-kpi"><span className="tile-kpi__value">{fmt((now.consommation ?? 0) / 1000, 1)} GW</span><span className="tile-kpi__label">consommés en ce moment</span></div>
        <div className="tile-kpi tile-kpi--gold"><span className="tile-kpi__value">{fmt((lowC / tot) * 100, 0)} %</span><span className="tile-kpi__label">de production bas-carbone</span></div>
        <div className="tile-kpi"><span className="tile-kpi__value">{exp > 0 ? '+' : ''}{fmt(exp / 1000, 1)} GW</span><span className="tile-kpi__label">{exp > 0 ? 'exportés vers nos voisins' : 'importés'}</span></div>
      </div>
      <div className="mixbar" role="img" aria-label="Mix de production actuel">
        {prod.filter((s) => s.v > 0).map((s) => <span key={s.k as string} style={{ flexGrow: s.v, background: s.c }} title={`${s.n} : ${fmt(s.v / 1000, 1)} GW`}>{s.v / tot > 0.06 && <em>{s.n} {fmt((s.v / tot) * 100, 0)} %</em>}</span>)}
      </div>
      <div className="grid-now__chart">
        <p className="mono">Intensité carbone, dernières 24 h (g CO₂/kWh)</p>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Courbe d’intensité carbone">
          <path d={path(co2.map((v, i) => [x(i), y(v)]))} className="plot__line" />
          <circle cx={x(minI)} cy={y(co2[minI])} r={5} className="grid-now__min" />
          <text x={x(minI)} y={y(co2[minI]) + 18} textAnchor="middle" className="plot__ax">{hm(past[minI].date_heure)} · {co2[minI]} g</text>
          <circle cx={x(maxI)} cy={y(co2[maxI])} r={5} className="grid-now__max" />
          <text x={x(maxI)} y={y(co2[maxI]) - 10} textAnchor="middle" className="plot__ax">{hm(past[maxI].date_heure)} · {co2[maxI]} g</text>
        </svg>
      </div>
      <p className="grid-now__tip">
        {best
          ? <>Prochain creux de consommation prévu : <b>{hm(best.date_heure)}</b> ({fmt((best.prevision_j ?? 0) / 1000, 1)} GW). C’est le meilleur moment pour lancer lave-linge, lave-vaisselle ou recharge : le réseau est moins sollicité et l’appel aux centrales fossiles moins probable.</>
          : <>Les creux de consommation tombent souvent la nuit et en début d’après-midi les jours ensoleillés : c’est là qu’il vaut mieux lancer machines et recharges.</>}
      </p>
    </div>
  )
}
