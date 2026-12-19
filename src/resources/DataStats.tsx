import { useState } from 'react'
import { fmt } from '../lib/util'

// Statistiques express d'un fichier : tout est calculé dans le navigateur,
// rien n'est envoyé. CSV, TSV, point-virgule ou JSON.

const BASE = import.meta.env.BASE_URL
const SAMPLES = [
  { f: 'eco2mix-7-jours.csv', n: 'éCO2mix, 7 jours au quart d’heure', by: 'RTE via ODRÉ' },
  { f: 'parcs-eoliens-12mw.csv', n: '822 parcs éoliens de 12 MW et plus', by: 'Registre national, ODRÉ' },
  { f: 'bornes-irve.csv', n: '3 000 points de recharge publics', by: 'Fichier IRVE consolidé, data.gouv.fr' },
  { f: 'parc-eolien-solaire-regions.csv', n: 'Éolien et solaire par région, depuis 2006', by: 'ODRÉ' },
]
const MAX = 25 * 1024 * 1024

type Col = { name: string; type: 'nombre' | 'date' | 'texte' | 'booléen'; n: number; missing: number; unique: number; num?: { min: number; max: number; mean: number; med: number; sd: number; out: number; hist: number[] }; top?: [string, number][] }
type Report = { rows: number; cols: Col[]; dup: number; corr: { a: string; b: string; r: number }[]; numCols: string[]; matrix: number[][]; name: string; size: number }

function splitLine(line: string, d: string) {
  const out: string[] = []; let cur = '', q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++ } else q = !q }
    else if (ch === d && !q) { out.push(cur); cur = '' } else cur += ch
  }
  out.push(cur); return out.map((s) => s.trim())
}
function parse(text: string): Record<string, string>[] {
  const t = text.replace(/^\uFEFF/, '').trim()
  if (t.startsWith('[') || t.startsWith('{')) {
    const j = JSON.parse(t)
    const arr = Array.isArray(j) ? j : Object.values(j).find(Array.isArray) as unknown[] ?? [j]
    return (arr as Record<string, unknown>[]).slice(0, 200000).map((o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)])))
  }
  const lines = t.split(/\r?\n/).filter((l) => l.length)
  const head = lines[0]
  const d = [';', '\t', ',', '|'].map((c) => [c, head.split(c).length] as const).sort((a, b) => b[1] - a[1])[0][0]
  const h = splitLine(head, d).map((x, i) => x || `colonne_${i + 1}`)
  return lines.slice(1, 200001).map((l) => { const v = splitLine(l, d); return Object.fromEntries(h.map((k, i) => [k, v[i] ?? ''])) })
}
const toNum = (s: string) => { const x = s.replace(/\s|\u00a0/g, '').replace(/,(?=\d{1,}$)/, '.'); return x === '' ? NaN : Number(x) }
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}/.test(s) || /^\d{2}\/\d{2}\/\d{4}/.test(s)

function analyse(rows: Record<string, string>[], name: string, size: number): Report {
  const names = Object.keys(rows[0] ?? {})
  const cols: Col[] = names.map((c) => {
    const vals = rows.map((r) => r[c] ?? '')
    const filled = vals.filter((v) => v !== '' && v.toLowerCase() !== 'null' && v !== 'NA')
    const nums = filled.map(toNum).filter((x) => !isNaN(x))
    const uniq = new Set(filled)
    const base = { name: c, n: rows.length, missing: rows.length - filled.length, unique: uniq.size }
    if (filled.length && nums.length / filled.length > 0.9) {
      const s = [...nums].sort((a, b) => a - b), q = (p: number) => s[Math.floor(p * (s.length - 1))]
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length
      const sd = Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, nums.length - 1))
      const iqr = q(0.75) - q(0.25), lo = q(0.25) - 1.5 * iqr, hi = q(0.75) + 1.5 * iqr
      const hist = Array(20).fill(0), mn = s[0], mx = s[s.length - 1]
      nums.forEach((v) => { hist[Math.min(19, Math.floor(((v - mn) / (mx - mn || 1)) * 20))]++ })
      return { ...base, type: 'nombre', num: { min: mn, max: mx, mean, med: q(0.5), sd, out: nums.filter((v) => v < lo || v > hi).length, hist } }
    }
    const count = new Map<string, number>(); filled.forEach((v) => count.set(v, (count.get(v) ?? 0) + 1))
    const top = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
    const type = filled.length && filled.filter(isDate).length / filled.length > 0.9 ? 'date' : uniq.size <= 2 && filled.length > 2 ? 'booléen' : 'texte'
    return { ...base, type, top }
  })
  const seen = new Set<string>(); let dup = 0
  rows.forEach((r) => { const k = JSON.stringify(r); if (seen.has(k)) dup++; else seen.add(k) })
  const numCols = cols.filter((c) => c.type === 'nombre' && c.unique > 2).slice(0, 8).map((c) => c.name)
  const series = numCols.map((c) => rows.map((r) => toNum(r[c] ?? '')))
  const matrix = series.map((a) => series.map((b) => {
    let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0
    for (let i = 0; i < a.length; i++) { const x = a[i], y = b[i]; if (isNaN(x) || isNaN(y)) continue; n++; sa += x; sb += y; saa += x * x; sbb += y * y; sab += x * y }
    const cov = sab / n - (sa / n) * (sb / n), va = saa / n - (sa / n) ** 2, vb = sbb / n - (sb / n) ** 2
    return n > 2 && va > 0 && vb > 0 ? cov / Math.sqrt(va * vb) : 0
  }))
  const corr: Report['corr'] = []
  matrix.forEach((row, i) => row.forEach((r, j) => { if (j > i) corr.push({ a: numCols[i], b: numCols[j], r }) }))
  corr.sort((x, y) => Math.abs(y.r) - Math.abs(x.r))
  return { rows: rows.length, cols, dup, corr: corr.slice(0, 3), numCols, matrix, name, size }
}

const short = (v: number) => Math.abs(v) >= 1e6 ? `${fmt(v / 1e6, 1)} M` : Math.abs(v) >= 1e4 ? `${fmt(v / 1e3, 1)} k` : fmt(v, Math.abs(v) < 10 ? 2 : 0)

export default function DataStats() {
  const [rep, setRep] = useState<Report | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)

  const run = (text: string, name: string, size: number) => {
    try { const rows = parse(text); if (!rows.length) throw new Error('Fichier vide ou illisible'); setRep(analyse(rows, name, size)); setErr('') }
    catch (e) { setErr(`Impossible de lire ce fichier : ${(e as Error).message}. Formats acceptés : CSV, TSV, texte délimité, JSON.`) }
    finally { setBusy(false) }
  }
  const onFile = (f?: File | null) => {
    if (!f) return
    if (f.size > MAX) { setErr('Fichier trop lourd (25 Mo maximum).'); return }
    setBusy(true)
    f.text().then((t) => run(t, f.name, f.size)).catch(() => { setErr('Lecture impossible.'); setBusy(false) })
  }
  const sample = (f: string) => { setBusy(true); fetch(`${BASE}samples/${f}`).then((r) => r.text()).then((t) => run(t, f, t.length)).catch(() => { setErr('Échantillon indisponible.'); setBusy(false) }) }

  const completeness = rep ? 1 - rep.cols.reduce((a, c) => a + c.missing, 0) / (rep.rows * rep.cols.length || 1) : 0

  return (
    <div className="stats">
      <p className="stats__warn"><b>Vos données restent chez vous.</b> L’analyse tourne entièrement dans votre navigateur, rien n’est envoyé. Par prudence, n’y déposez pas de données personnelles ou confidentielles.</p>
      <label className={`drop${drag ? ' is-drag' : ''}`} onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]) }}>
        <input type="file" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        <b>{busy ? 'Analyse en cours…' : 'Déposez un fichier ici, ou cliquez pour choisir'}</b>
        <span className="mono">CSV, TSV, JSON · 25 Mo maximum · séparateur détecté automatiquement</span>
      </label>
      <div className="stats__samples">
        <span className="mono">Ou testez avec des données ouvertes :</span>
        {SAMPLES.map((s) => <button key={s.f} type="button" className="chip" onClick={() => sample(s.f)} title={s.by}>{s.n}</button>)}
      </div>
      {err && <p className="gb-err" role="alert">{err}</p>}

      {rep && (
        <div className="report">
          <div className="report__head">
            <p className="mono">{rep.name} · {fmt(rep.size / 1024, 0)} Ko</p>
            <div className="demo__kpis">
              <div className="tile-kpi tile-kpi--blue"><span className="tile-kpi__value">{fmt(rep.rows)}</span><span className="tile-kpi__label">lignes</span></div>
              <div className="tile-kpi"><span className="tile-kpi__value">{rep.cols.length}</span><span className="tile-kpi__label">colonnes</span></div>
              <div className="tile-kpi tile-kpi--gold"><span className="tile-kpi__value">{fmt(completeness * 100, 1)} %</span><span className="tile-kpi__label">de cellules remplies</span></div>
              <div className="tile-kpi"><span className="tile-kpi__value">{fmt(rep.dup)}</span><span className="tile-kpi__label">lignes en double</span></div>
            </div>
          </div>
          {rep.corr.length > 0 && (
            <p className="report__insight">
              <span className="mono">À retenir</span> La relation la plus forte relie <b>{rep.corr[0].a}</b> et <b>{rep.corr[0].b}</b> (corrélation de {fmt(rep.corr[0].r, 2)}).
              {Math.abs(rep.corr[0].r) > 0.95 && ' Si forte qu’il s’agit peut-être de la même information sous deux formes.'}
            </p>
          )}
          <div className="report__cols">
            {rep.cols.map((c) => (
              <article key={c.name} className={`colcard is-${c.type}`}>
                <header><b title={c.name}>{c.name}</b><span className="mono">{c.type}</span></header>
                <div className="colcard__fill"><i style={{ width: `${(1 - c.missing / c.n) * 100}%` }} /></div>
                <p className="mono colcard__meta">{fmt((1 - c.missing / c.n) * 100, 0)} % rempli · {fmt(c.unique)} valeurs distinctes</p>
                {c.num ? (
                  <>
                    <div className="colcard__hist">{c.num.hist.map((h, i) => <i key={i} style={{ height: `${(h / Math.max(...c.num!.hist)) * 100}%` }} />)}</div>
                    <dl className="colcard__dl">
                      <div><dt>min</dt><dd>{short(c.num.min)}</dd></div><div><dt>médiane</dt><dd>{short(c.num.med)}</dd></div>
                      <div><dt>moyenne</dt><dd>{short(c.num.mean)}</dd></div><div><dt>max</dt><dd>{short(c.num.max)}</dd></div>
                      <div><dt>écart-type</dt><dd>{short(c.num.sd)}</dd></div><div><dt>atypiques</dt><dd>{fmt(c.num.out)}</dd></div>
                    </dl>
                  </>
                ) : (
                  <ul className="colcard__top">{c.top?.map(([v, n]) => <li key={v}><span title={v}>{v.length > 28 ? v.slice(0, 27) + '…' : v}</span><i style={{ width: `${(n / (c.top![0][1] || 1)) * 100}%` }} /><b className="mono">{fmt(n)}</b></li>)}</ul>
                )}
              </article>
            ))}
          </div>
          {rep.numCols.length > 1 && (
            <div className="corrmat">
              <p className="mono">Corrélations entre colonnes numériques</p>
              <div className="corrmat__grid" style={{ gridTemplateColumns: `140px repeat(${rep.numCols.length}, 1fr)` }}>
                <span />
                {rep.numCols.map((c) => <span key={c} className="corrmat__h mono" title={c}>{c.slice(0, 10)}</span>)}
                {rep.matrix.map((row, i) => [
                  <span key={`l${i}`} className="corrmat__l mono" title={rep.numCols[i]}>{rep.numCols[i]}</span>,
                  ...row.map((r, j) => <span key={`${i}-${j}`} className="corrmat__c" style={{ background: r >= 0 ? `color-mix(in oklab, var(--blue) ${Math.round(Math.abs(r) * 90)}%, var(--bg))` : `color-mix(in oklab, var(--bad) ${Math.round(Math.abs(r) * 90)}%, var(--bg))`, color: Math.abs(r) > 0.55 ? '#fff' : undefined }}>{fmt(r, 2)}</span>),
                ])}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
