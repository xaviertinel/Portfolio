import { useMemo, useState } from 'react'
import { clamp, fmt, gauss, path, rng } from '../lib/util'
import { breuschPagan, durbinWatson, fmtP, pTxt, jarqueBera, mean, normInv, ols, sd, vif } from '../lib/stats'
import { Seg, Tile } from './ui'
import { Icon } from '../components/Icon'

// ────────────────────────────────────────────────────────────────
//  Expliquer la consommation d'eau par la météo et le prix.
//  312 semaines fictives (six étés), générées avec un vrai modèle
//  caché : non-linéarité au-delà de 22 °C, sécheresse cumulée,
//  arrêtés de restriction, prix, erreurs autocorrélées.
// ────────────────────────────────────────────────────────────────

type X = 'temp' | 'temp2' | 'pluie' | 'secs' | 'etp' | 'restr' | 'prix'
const VARS: { id: X; name: string; label: string; unit: string }[] = [
  { id: 'temp', name: 'temp_max', label: 'Température maximale moyenne', unit: '°C' },
  { id: 'temp2', name: '(temp_max − 20)²', label: 'Terme quadratique de température', unit: '' },
  { id: 'pluie', name: 'pluie_mm', label: 'Pluie de la semaine', unit: 'mm' },
  { id: 'secs', name: 'jours_secs', label: 'Jours consécutifs sans pluie', unit: 'jour' },
  { id: 'etp', name: 'etp_mm', label: 'Évapotranspiration', unit: 'mm' },
  { id: 'restr', name: 'restriction', label: 'Arrêté sécheresse en vigueur (0/1)', unit: '' },
  { id: 'prix', name: 'prix_m3', label: 'Prix du mètre cube', unit: '€' },
]

function build() {
  const r = rng(69)
  const rows: Record<X | 'conso' | 'week', number>[] = []
  let secs = 0, eps = 0
  for (let w = 0; w < 312; w++) {
    const season = Math.sin(((w % 52) / 52) * 2 * Math.PI - Math.PI / 2)
    const temp = +(16 + 10 * season + gauss(r) * 2.6).toFixed(1)
    const pluie = +Math.max(0, -Math.log(1 - r()) * (16 - 7 * season) - 2).toFixed(1)
    secs = pluie < 3 ? Math.min(45, secs + 7) : Math.floor(r() * 3)
    const etp = +(Math.max(2, 2.1 * temp - 8 + gauss(r) * 1.6)).toFixed(1)
    const restr = secs >= 21 && temp > 25 ? 1 : 0
    const prix = +(3.3 + 0.08 * Math.floor(w / 52)).toFixed(2)
    eps = 0.55 * eps + gauss(r) * 0.022
    const lc = Math.log(230) + 0.008 * temp + 0.0011 * Math.max(0, temp - 22) ** 2 - 0.0011 * pluie + 0.0022 * secs - 0.06 * restr - 0.14 * (prix - 3.3) + eps
    rows.push({ week: w, temp, temp2: +((temp - 20) ** 2).toFixed(2), pluie, secs, etp, restr, prix, conso: +Math.exp(lc).toFixed(1) })
  }
  return rows
}

export default function Regression() {
  const rows = useMemo(build, [])
  const [sel, setSel] = useState<Set<X>>(new Set(['temp', 'pluie', 'prix']))
  const [ylog, setYlog] = useState<'lin' | 'log'>('lin')
  const ids = VARS.filter((v) => sel.has(v.id))
  const y = rows.map((x) => (ylog === 'log' ? Math.log(x.conso) : x.conso))
  const Xs = ids.map((v) => rows.map((x) => x[v.id]))
  const m = useMemo(() => (ids.length ? ols(y, Xs, ids.map((v) => v.name)) : null), [sel, ylog]) // eslint-disable-line react-hooks/exhaustive-deps
  const vifs = useMemo(() => (ids.length > 1 ? vif(Xs, ids.map((v) => v.name)) : []), [sel]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (id: X) => setSel((prev) => { const s = new Set(prev); if (s.has(id)) s.delete(id); else s.add(id); return s })

  if (!m) return (
    <div className="demo rg">
      <Picker sel={sel} toggle={toggle} ylog={ylog} setYlog={setYlog} />
      <p className="st-note">Choisissez au moins une variable explicative.</p>
    </div>
  )

  const dw = durbinWatson(m.resid), jb = jarqueBera(m.resid), bp = breuschPagan(m.resid, m.fitted)
  const maxVif = Math.max(1, ...vifs.map((v) => v.vif))
  const prix = m.coef.find((c) => c.name === 'prix_m3')
  const prixEffect = prix ? (ylog === 'log' ? (Math.exp(prix.b * 0.1) - 1) * 100 : (prix.b * 0.1 / mean(y)) * 100) : null
  const checks = [
    { ok: dw > 1.5 && dw < 2.5, t: `Indépendance des erreurs · Durbin-Watson ${fmt(dw, 2)}` },
    { ok: bp.p >= 0.05, t: `Variance constante · Breusch-Pagan, ${pTxt(bp.p)}` },
    { ok: jb.p >= 0.05, t: `Normalité des résidus · Jarque-Bera, ${pTxt(jb.p)}` },
    { ok: maxVif < 5, t: `Pas de multicolinéarité · VIF max ${fmt(maxVif, 1)}` },
  ]
  return (
    <div className="demo rg">
      <Picker sel={sel} toggle={toggle} ylog={ylog} setYlog={setYlog} />
      <div className="demo__kpis">
        <Tile tone="blue" label="R² ajusté" value={fmt(m.adjR2, 3)} />
        <Tile label={`F(${m.k}, ${m.n - m.k - 1}) · ${pTxt(m.fp)}`} value={fmt(m.f, 0)} />
        <Tile label="erreur type résiduelle" value={ylog === 'log' ? `${fmt(m.sigma * 100, 1)} %` : `${fmt(m.sigma, 1)} k m³`} />
        {prixEffect !== null && <Tile tone="gold" label="effet de +10 c€ par m³" value={`${fmt(prixEffect, 1)} %`} />}
      </div>
      <div className="qd__scroll">
        <table className="st-tbl">
          <thead><tr><th>Variable</th><th>Coefficient</th><th>IC à 95 %</th><th>t</th><th>p</th><th>Lecture</th></tr></thead>
          <tbody>{m.coef.map((c) => {
            const v = VARS.find((x) => x.name === c.name)
            const read = c.name === 'Constante' ? 'niveau de base' : ylog === 'log'
              ? `${c.b > 0 ? '+' : ''}${fmt((Math.exp(c.b) - 1) * 100, 2)} % par ${v?.unit || 'unité'}`
              : `${c.b > 0 ? '+' : ''}${fmt(c.b, 2)} k m³/j par ${v?.unit || 'unité'}`
            return (
              <tr key={c.name}>
                <td className="mono">{c.name}</td><td className="mono">{fmt(c.b, ylog === 'log' ? 4 : 2)}</td>
                <td className="mono">[{fmt(c.ci[0], ylog === 'log' ? 4 : 2)} ; {fmt(c.ci[1], ylog === 'log' ? 4 : 2)}]</td>
                <td className="mono">{fmt(c.t, 1)}</td><td className={`mono${c.p < 0.05 ? ' is-sig' : ''}`}>{fmtP(c.p)}</td><td>{read}</td>
              </tr>
            )
          })}</tbody>
        </table>
      </div>
      <div className="st-chips">{checks.map((c) => <span key={c.t} className={`st-chip ${c.ok ? 'is-ok' : 'is-ko'}`}><Icon name={c.ok ? 'check' : 'warn'} size={16} weight="regular" /> {c.t}</span>)}</div>
      <div className="rg__diag">
        <ResidFitted fitted={m.fitted} resid={m.resid} />
        <QQ resid={m.resid} />
        <ResidTime resid={m.resid} dw={dw} />
        <Vifs vifs={vifs} />
      </div>
      <p className="st-note">{advice(sel, ylog, dw, maxVif)}</p>
    </div>
  )
}

function advice(sel: Set<X>, ylog: string, dw: number, maxVif: number) {
  if (maxVif >= 5) return 'Température et évapotranspiration racontent presque la même chose : leurs coefficients deviennent instables et leurs intervalles s’élargissent. On garde l’une des deux.'
  if (!sel.has('temp2') && sel.has('temp')) return 'Les résidus dessinent un sourire : la consommation accélère au-delà de 22 °C (arrosage, piscines). Ajoutez le terme quadratique.'
  if (!sel.has('secs')) return 'Une semaine sèche après trois semaines sèches ne pèse pas comme une semaine sèche isolée : ajoutez les jours sans pluie consécutifs.'
  if (ylog === 'lin') return 'Les écarts grossissent avec le niveau de consommation. Passer au logarithme stabilise la variance, et chaque coefficient se lit en pourcentage.'
  if (dw < 1.5) return 'Il reste une autocorrélation : une semaine ressemble à la précédente. Les erreurs types sont alors trop optimistes. Il faudrait un modèle de série temporelle (erreurs AR(1)) ou des erreurs types robustes (Newey-West).'
  return 'Le modèle tient ses hypothèses principales. Reste à le valider sur des étés qu’il n’a pas vus avant de s’en servir pour la tarification.'
}

function Picker({ sel, toggle, ylog, setYlog }: { sel: Set<X>; toggle: (id: X) => void; ylog: 'lin' | 'log'; setYlog: (v: 'lin' | 'log') => void }) {
  return (
    <div className="rg__pick">
      <div>
        <p className="st-k">Variable expliquée</p>
        <Seg label="Forme de la variable expliquée" value={ylog} onChange={setYlog} options={[{ id: 'lin', label: 'Consommation (k m³/j)' }, { id: 'log', label: 'log(consommation)' }]} />
      </div>
      <div>
        <p className="st-k">Variables explicatives</p>
        <div className="rg__vars">
          {VARS.map((v) => (
            <button key={v.id} type="button" className="rg__var" aria-pressed={sel.has(v.id)} onClick={() => toggle(v.id)} title={v.label}>
              <span className="mono">{v.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const MW = 300, MH = 170
function Mini({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <figure className="rg__mini">
      <figcaption className="mono">{title}</figcaption>
      <svg viewBox={`0 0 ${MW} ${MH}`} role="img" aria-label={`${title} : ${note}`}>{children}</svg>
      <p>{note}</p>
    </figure>
  )
}

function ResidFitted({ fitted, resid }: { fitted: number[]; resid: number[] }) {
  const f0 = Math.min(...fitted), f1 = Math.max(...fitted), s = sd(resid) * 3.5
  const X = (v: number) => 10 + ((v - f0) / (f1 - f0 || 1)) * (MW - 20)
  const Y = (v: number) => MH / 2 - (clamp(v, -s, s) / s) * (MH / 2 - 10)
  const bins = 10
  const trend = Array.from({ length: bins }, (_, b) => {
    const lo = f0 + ((f1 - f0) * b) / bins, hi = lo + (f1 - f0) / bins
    const sel = resid.filter((_, i) => fitted[i] >= lo && fitted[i] <= hi)
    return sel.length ? [X((lo + hi) / 2), Y(mean(sel))] as [number, number] : null
  }).filter((p): p is [number, number] => !!p)
  return (
    <Mini title="Résidus selon les valeurs ajustées" note="Un nuage plat et sans forme : linéarité et variance constante.">
      <line x1={0} x2={MW} y1={MH / 2} y2={MH / 2} className="plot__grid" />
      {resid.map((e, i) => <circle key={i} cx={X(fitted[i])} cy={Y(e)} r={1.8} className="rg__pt" />)}
      <path d={path(trend)} className="plot__line" />
    </Mini>
  )
}

function QQ({ resid }: { resid: number[] }) {
  const s = sd(resid), z = [...resid].map((e) => e / s).sort((a, b) => a - b), n = z.length
  const P = (v: number) => clamp(v, -3.5, 3.5)
  const X = (v: number) => MW / 2 + (P(v) / 3.5) * (MW / 2 - 10)
  const Y = (v: number) => MH / 2 - (P(v) / 3.5) * (MH / 2 - 10)
  return (
    <Mini title="Diagramme quantile-quantile" note="Les points sur la diagonale : résidus normaux.">
      <line x1={X(-3.5)} y1={Y(-3.5)} x2={X(3.5)} y2={Y(3.5)} className="plot__line plot__line--dash" />
      {z.map((v, i) => <circle key={i} cx={X(normInv((i + 0.5) / n))} cy={Y(v)} r={1.8} className="rg__pt" />)}
    </Mini>
  )
}

function ResidTime({ resid, dw }: { resid: number[]; dw: number }) {
  const s = sd(resid) * 3.5
  const X = (i: number) => 6 + (i / (resid.length - 1)) * (MW - 12)
  const Y = (v: number) => MH / 2 - (clamp(v, -s, s) / s) * (MH / 2 - 10)
  return (
    <Mini title={`Résidus dans le temps · DW ${fmt(dw, 2)}`} note={dw < 1.5 ? 'Des vagues longues : chaque semaine ressemble à la précédente.' : 'Pas de motif net dans le temps.'}>
      <line x1={0} x2={MW} y1={MH / 2} y2={MH / 2} className="plot__grid" />
      <path d={path(resid.map((e, i) => [X(i), Y(e)]))} className="rg__ts" />
    </Mini>
  )
}

function Vifs({ vifs }: { vifs: { name: string; vif: number }[] }) {
  const top = Math.max(10, ...vifs.map((v) => Math.min(v.vif, 60)))
  const bw = (MW - 20) / Math.max(1, vifs.length)
  const Y = (v: number) => MH - 24 - (Math.min(v, top) / top) * (MH - 40)
  return (
    <Mini title="Facteur d’inflation de la variance" note="Au-delà de 5, deux variables disent la même chose.">
      <line x1={0} x2={MW} y1={Y(5)} y2={Y(5)} className="plot__mark" />
      <text x={MW - 4} y={Y(5) - 4} className="plot__ax" textAnchor="end">5</text>
      {vifs.map((v, i) => (
        <g key={v.name}>
          <rect x={10 + i * bw + 4} y={Y(v.vif)} width={bw - 8} height={MH - 24 - Y(v.vif)} className={v.vif >= 5 ? 'rg__bad' : 'rg__bar'} />
          <text x={10 + i * bw + bw / 2} y={MH - 8} className="plot__ax" textAnchor="middle">{v.name.replace(/_.*/, '').slice(0, 6)}</text>
          <text x={10 + i * bw + bw / 2} y={Y(v.vif) - 4} className="plot__ax" textAnchor="middle">{fmt(v.vif, 1)}</text>
        </g>
      ))}
      {!vifs.length && <text x={MW / 2} y={MH / 2} className="plot__ax" textAnchor="middle">une seule variable</text>}
    </Mini>
  )
}
