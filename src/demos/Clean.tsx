import { useEffect, useRef, useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { reduced } from '../lib/motion'

// ────────────────────────────────────────────────────────────────
//  Mise en qualité, en quatre gestes, sur huit projets fictifs venus
//  de cinq outils. Chaque étape balaie le tableau ligne par ligne.
//  Le vrai projet : 1 600 projets, cinq critères ; ici un seul critère,
//  simplifié (trains par jour et par million d'euros).
// ────────────────────────────────────────────────────────────────

type Row = {
  id: string; src: string; dup?: string
  raw: { lib: string; cost: string; traf: string }
  lib: string; cost?: number; traf?: number
  fillCost?: { v: number; rule: string }; fillTraf?: { v: number; rule: string }
}
const ROWS: Row[] = [
  { id: 'a', src: 'Banque travaux', raw: { lib: 'RVB L4 PK12-18', cost: '3,2 M€', traf: '120' }, lib: 'Ligne 4 · PK 12 à 18', cost: 3.2, traf: 120 },
  { id: 'b', src: 'Outil B', dup: 'a', raw: { lib: 'renouvellement voie ligne 4 pk 12 à 18', cost: '3200000', traf: '' }, lib: '', cost: 3.2 },
  { id: 'c', src: 'Outil C', raw: { lib: 'RV L.12 PK 40-46', cost: '4.8M', traf: '45' }, lib: 'Ligne 12 · PK 40 à 46', cost: 4.8, traf: 45 },
  { id: 'd', src: 'Banque travaux', raw: { lib: 'Régé. voie L7 PK 3-9', cost: '2 900 k€', traf: '' }, lib: 'Ligne 7 · PK 3 à 9', cost: 2.9, fillTraf: { v: 70, rule: 'trafic moyen de la ligne' } },
  { id: 'e', src: 'Outil D', raw: { lib: 'RVB ligne 9 pk 60-64', cost: '1,9 M€', traf: '210' }, lib: 'Ligne 9 · PK 60 à 64', cost: 1.9, traf: 210 },
  { id: 'f', src: 'Outil E', dup: 'c', raw: { lib: 'RV L12 PK40-46', cost: '4,8 M€', traf: '45' }, lib: '', cost: 4.8, traf: 45 },
  { id: 'g', src: 'Outil B', raw: { lib: 'R.V. L 2 pk 15/22', cost: '', traf: '95' }, lib: 'Ligne 2 · PK 15 à 22', traf: 95, fillCost: { v: 3.5, rule: '0,5 M€ par km × 7 km' } },
  { id: 'h', src: 'Banque travaux', raw: { lib: 'RVB L5 PK 30-35', cost: '2,4 M€', traf: '160' }, lib: 'Ligne 5 · PK 30 à 35', cost: 2.4, traf: 160 },
]
const STEPS: { name: string; icon: IconName; what: string }[] = [
  { name: 'Dédoublonner', icon: 'copy', what: 'Même ligne, mêmes points kilométriques : c’est le même projet saisi dans deux outils. On fusionne.' },
  { name: 'Normaliser', icon: 'text', what: 'Un seul format de libellé, une seule unité pour les coûts (M€). Les sigles (RVB, RV, Régé.) deviennent lisibles.' },
  { name: 'Compléter', icon: 'pen', what: 'Une donnée manque ? On applique la règle écrite dans le mode opératoire, et on la signale.' },
  { name: 'Classer', icon: 'bars', what: 'Chaque projet reçoit sa note : trains par jour et par million d’euros. Le classement se fait tout seul.' },
]
const H = 58

const cost = (r: Row) => r.cost ?? r.fillCost?.v ?? 0
const traf = (r: Row) => r.traf ?? r.fillTraf?.v ?? 0
const KEEP = ROWS.filter((r) => !r.dup)
const RAW_SCORE = Object.fromEntries(KEEP.map((r) => [r.id, traf(r) / cost(r)]))
const MAX = Math.max(...Object.values(RAW_SCORE))
const score = (r: Row) => Math.round((RAW_SCORE[r.id] / MAX) * 100)

/** Part des cellules « propres » selon le niveau atteint par chaque ligne. */
function quality(lv: Record<string, number>) {
  let ok = 0, all = 0
  for (const r of ROWS) {
    const l = lv[r.id]
    if (r.dup) { all += 3; if (l >= 1) ok += 3; continue }
    all += 3
    if (l >= 2) ok += 1
    if (l >= 2 && (r.cost != null || l >= 3)) ok += 1
    if (r.traf != null ? l >= 2 || r.raw.traf !== '' : l >= 3) ok += 1
  }
  return Math.round((ok / all) * 100)
}

export default function Clean() {
  const [step, setStep] = useState(0) // étapes terminées
  const [lv, setLv] = useState<Record<string, number>>(() => Object.fromEntries(ROWS.map((r) => [r.id, 0])))
  const [scan, setScan] = useState(-1)
  const [busy, setBusy] = useState(false)
  const [cur, setCur] = useState(0)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const play = (target: number) => {
    if (busy || target > STEPS.length) return
    setBusy(true); setCur(target)
    const order = ROWS.map((r) => r.id)
    const dt = reduced() ? 0 : 260
    order.forEach((id, i) => {
      timers.current.push(window.setTimeout(() => { setScan(i); setLv((o) => ({ ...o, [id]: target })) }, dt * (i + 1)))
    })
    timers.current.push(window.setTimeout(() => { setScan(-1); setStep(target); setBusy(false) }, dt * (order.length + 1) + 120))
  }
  const reset = () => { timers.current.forEach(clearTimeout); setStep(0); setScan(-1); setBusy(false); setLv(Object.fromEntries(ROWS.map((r) => [r.id, 0]))) }

  const q = quality(lv)
  const ranked = step >= 4
  const visible = ROWS.filter((r) => !(r.dup && lv[r.id] >= 1))
  const order = ranked ? [...visible].sort((a, b) => score(b) - score(a)) : visible
  const pos = Object.fromEntries(order.map((r, i) => [r.id, i]))
  const next = STEPS[step]

  return (
    <div className="demo qc">
      <div className="qc__head">
        <div className="qc__gauge" style={{ ['--q' as string]: q }}>
          <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" /><circle cx="22" cy="22" r="18" className="qc__arc" style={{ strokeDasharray: `${q * 1.131} 200` }} /></svg>
          <b>{q}<small>%</small></b>
        </div>
        <div>
          <p className="mono qc__k">Qualité des données</p>
          <p className="qc__sub">{ROWS.length} lignes, 5 outils sources{step >= 1 ? ` → ${visible.length} projets` : ''}</p>
        </div>
      </div>

      <ol className="qc__steps" aria-label="Étapes">
        {STEPS.map((s, i) => <li key={s.name} className={i < step ? 'is-done' : i === step ? 'is-next' : ''}><Icon name={i < step ? 'check' : s.icon} size={14} weight="bold" /><span>{s.name}</span></li>)}
      </ol>

      <div className="qc__table" style={{ height: visible.length * H + 2 }}>
        {scan >= 0 && <span className="qc__scan" style={{ transform: `translateY(${(pos[ROWS[scan].id] ?? pos[ROWS[scan].dup ?? ''] ?? 0) * H}px)` }} aria-hidden="true" />}
        {ROWS.map((r) => {
          const l = lv[r.id]
          const gone = r.dup && l >= 1
          const merged = ROWS.some((x) => x.dup === r.id) && l >= 1
          const i = gone ? (pos[r.dup!] ?? 0) : (pos[r.id] ?? 0)
          const norm = l >= 2
          const c = r.cost != null ? (norm ? `${r.cost.toFixed(1).replace('.', ',')} M€` : r.raw.cost) : l >= 3 ? `≈ ${r.fillCost!.v.toFixed(1).replace('.', ',')} M€` : ''
          const t = r.traf != null && r.raw.traf !== '' ? r.raw.traf : r.fillTraf && l >= 3 ? `≈ ${r.fillTraf.v}` : r.raw.traf
          return (
            <div key={r.id} className={`qc__row${gone ? ' is-gone' : ''}${ROWS[scan]?.id === r.id && !gone ? ' is-hit' : ''}`} style={{ transform: `translateY(${i * H}px)` }}>
              <div className="qc__lib">
                <b className={norm ? 'is-clean' : ''}>{norm ? r.lib : r.raw.lib}</b>
                <small className="mono">{r.src}{merged && <em> + 1 doublon fusionné</em>}</small>
              </div>
              <span className={`qc__cell${!c ? ' is-miss' : c.startsWith('≈') ? ' is-fill' : ''}`}>{c || 'vide'}</span>
              <span className={`qc__cell${!t ? ' is-miss' : t.startsWith('≈') ? ' is-fill' : ''}`}>{t ? `${t} tr/j` : 'vide'}</span>
              {ranked && !gone && <span className="qc__score" style={{ ['--s' as string]: score(r) / 100 }}><i /><b>{score(r)}</b></span>}
            </div>
          )
        })}
      </div>

      <p className="qc__what" aria-live="polite">
        {step === 0 && !busy ? 'Huit projets, saisis dans cinq outils différents : doublons, formats mélangés, cases vides. Impossible de les classer tels quels.'
          : busy ? STEPS[cur - 1].what
            : step >= 4 ? `Les ${visible.length} projets sont classés. Les valeurs estimées (en italique) restent signalées, pour qu’on puisse les vérifier.`
              : STEPS[step - 1].what}
      </p>

      {step < STEPS.length
        ? <button type="button" className="btn btn--ink qc__go" disabled={busy} onClick={() => play(step + 1)}><Icon name={next.icon} size={18} /> {step + 1}. {next.name}</button>
        : <button type="button" className="btn btn--line qc__go" onClick={reset}>Recommencer</button>}
      <p className="qc__note mono">Données fictives · un seul critère ici, cinq dans le vrai projet</p>
    </div>
  )
}
