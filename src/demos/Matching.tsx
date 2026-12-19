import { useMemo, useState } from 'react'
import { fmt, norm } from '../lib/util'
import { Range, Tile } from './ui'

// ────────────────────────────────────────────────────────────────
//  Rapprochement flou multicritère, inventaire physique ↔ SAP.
//  Données fictives : elles reproduisent la forme du problème.
// ────────────────────────────────────────────────────────────────

type Kind = 'transfo' | 'disj' | 'cable' | 'groupe' | 'terrain' | 'pylone' | 'compteur' | 'petite' | 'turbine'
type Phys = { id: string; label: string; city: string; region: string; cc: string; kind: Kind; size: number; unit: string; est: number; plate: string[]; truth: string | null }
type Sap = { id: string; label: string; city: string; region: string; cc: string; nbv: number; size: number }

const PHYS: Phys[] = [
  { id: 'P01', label: 'TR 400 KVA PS AIN SEBAA', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-01', kind: 'transfo', size: 400, unit: 'kVA', est: 190000, plate: ['TRANSFORMATEUR', '400 kVA · 22 / 0,4 kV', 'ANNÉE 2009'], truth: 'S01' },
  { id: 'P02', label: 'DJ 60KV CELL 4 PS OUJDA EST', city: 'Oujda', region: 'Oriental', cc: 'DT-OUJ-02', kind: 'disj', size: 60, unit: 'kV', est: 95000, plate: ['DISJONCTEUR SF6', 'Un 60 kV · In 1250 A', 'ANNÉE 2012'], truth: 'S03' },
  { id: 'P03', label: 'CABLE SOUT HTA 3X240 ALU 2,4 KM', city: 'Agadir', region: 'Souss-Massa', cc: 'DD-AGA-03', kind: 'cable', size: 2.4, unit: 'km', est: 410000, plate: ['TOURET N° 5521', 'NFC 33-226 3×240 Al', '2,4 km posés'], truth: 'S04' },
  { id: 'P04', label: 'GE 250KVA AG MARRAKECH', city: 'Marrakech', region: 'Marrakech-Safi', cc: 'DD-MAR-01', kind: 'groupe', size: 250, unit: 'kVA', est: 70000, plate: ['GROUPE ÉLECTROGÈNE', '250 kVA · 400 V', 'ANNÉE 2016'], truth: 'S05' },
  { id: 'P05', label: 'TERRAIN PS BENI MELLAL 3 200 M2', city: 'Béni Mellal', region: 'Béni Mellal-Khénifra', cc: 'FO-BEM-01', kind: 'terrain', size: 3200, unit: 'm²', est: 520000, plate: ['TITRE FONCIER 18/442', 'Surface 3 200 m²', 'Poste source'], truth: 'S06' },
  { id: 'P06', label: 'TR 630KVA PS FES SUD', city: 'Fès', region: 'Fès-Meknès', cc: 'DD-FES-02', kind: 'transfo', size: 630, unit: 'kVA', est: 230000, plate: ['TRANSFORMATEUR', '630 kVA · 22 / 0,4 kV', 'ANNÉE 2014'], truth: 'S07' },
  { id: 'P07', label: 'PYLONE 225KV LIGNE TANGER-TETOUAN N°118', city: 'Tanger', region: 'Tanger-Tétouan', cc: 'DT-TAN-01', kind: 'pylone', size: 1, unit: 'u', est: 48000, plate: ['PYLÔNE N° 118', 'Treillis acier 225 kV', 'Ligne T-T'], truth: 'S08' },
  { id: 'P08', label: 'CPT COMM TRI LOT 2019 X340', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-04', kind: 'compteur', size: 340, unit: 'u', est: 61000, plate: ['COMPTEUR TRIPHASÉ', 'Lot 2019 · 340 unités', 'Communicant'], truth: 'S09' },
  { id: 'P09', label: 'TURBINE GR2 CENTRALE JERADA (PR)', city: 'Jerada', region: 'Oriental', cc: 'PR-JER-01', kind: 'turbine', size: 1, unit: 'u', est: 2100000, plate: ['ROTOR TURBINE HP', 'Groupe 2', 'Pièce de rechange'], truth: 'S10' },
  { id: 'P10', label: 'BOULONNERIE INOX ARMOIRE B', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-01', kind: 'petite', size: 1, unit: 'lot', est: 800, plate: ['LOT VISSERIE', 'Inox A4', 'SANS RÉF.'], truth: null },
]

const SAP: Sap[] = [
  { id: 'S01', label: 'TRANSFO HTA/BT 400KVA AIN SEBAA', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-01', nbv: 176000, size: 400 },
  { id: 'S02', label: 'TRANSFO HTA/BT 400KVA HAY HASSANI', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-02', nbv: 172000, size: 400 },
  { id: 'S03', label: 'CELLULE DISJONCTEUR 60 KV OUJDA', city: 'Oujda', region: 'Oriental', cc: 'DT-OUJ-02', nbv: 88000, size: 60 },
  { id: 'S04', label: 'CABLE SOUTERRAIN HTA AGADIR 2,5KM', city: 'Agadir', region: 'Souss-Massa', cc: 'DD-AGA-03', nbv: 392000, size: 2.5 },
  { id: 'S05', label: 'GROUPE ELECTROGENE 250 KVA AGENCE MKECH', city: 'Marrakech', region: 'Marrakech-Safi', cc: 'DD-MAR-01', nbv: 64000, size: 250 },
  { id: 'S06', label: 'LOT FONCIER POSTE SOURCE B. MELLAL', city: 'Béni Mellal', region: 'Béni Mellal-Khénifra', cc: 'FO-BEM-01', nbv: 498000, size: 3150 },
  { id: 'S07', label: 'TRANSFO 630 KVA FES', city: 'Fès', region: 'Fès-Meknès', cc: 'DD-FES-02', nbv: 210000, size: 630 },
  { id: 'S08', label: 'PYLONE TREILLIS 225KV T118', city: 'Tanger', region: 'Tanger-Tétouan', cc: 'DT-TAN-01', nbv: 45000, size: 1 },
  { id: 'S09', label: 'COMPTEURS COMMUNICANTS 2019', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-04', nbv: 59000, size: 340 },
  { id: 'S10', label: 'TURBINE GR2 JERADA', city: 'Jerada', region: 'Oriental', cc: 'PR-JER-01', nbv: 1950000, size: 1 },
  { id: 'S11', label: 'BATIMENT ADMIN AGENCE SAFI', city: 'Safi', region: 'Marrakech-Safi', cc: 'DD-SAF-01', nbv: 140000, size: 1 },
  { id: 'S12', label: 'VEHICULE 4X4 2011', city: 'Rabat', region: 'Rabat-Salé-Kénitra', cc: 'AD-RAB-01', nbv: 12000, size: 1 },
]

/** Dictionnaire métier construit avec les référents de sites. */
const ACRO: Record<string, string> = {
  tr: 'transformateur', transfo: 'transformateur', ps: 'poste source', pst: 'poste', dj: 'disjoncteur', disj: 'disjoncteur',
  cell: 'cellule', ge: 'groupe electrogene', gpe: 'groupe', sout: 'souterrain', aer: 'aerien', cpt: 'compteur', comm: 'communicant',
  hta: 'haute tension a', bt: 'basse tension', ag: 'agence', mkech: 'marrakech', b: 'beni', admin: 'administratif',
  pr: 'piece de rechange', gr2: 'groupe 2', tri: 'triphase', t118: 'numero 118', m2: 'metres carres',
}
const STOP = new Set(['de', 'du', 'la', 'le', 'des', 'x', 'n', 'lot', 'ligne', 'centrale', 'a', 'source', 'haute', 'tension', 'basse', 'est', 'sud'])

type Tok = { raw: string; exp?: string }
function tokenize(label: string): Tok[] {
  return norm(label).replace(/[^a-z0-9,]+/g, ' ').trim().split(' ').filter(Boolean).map((raw) => {
    const key = raw.replace(/,/g, '')
    return ACRO[key] ? { raw, exp: ACRO[key] } : { raw }
  })
}
function bag(label: string) {
  const words = tokenize(label).flatMap((t) => (t.exp ?? t.raw).split(' '))
    .map((w) => w.replace(/(kva|kv|km)$/, '').replace(/s$/, '')).filter((w) => w && !STOP.has(w))
  return new Set(words)
}
const close = (a: string, b: string) => a === b || (a.length >= 5 && b.length >= 5 && (a.startsWith(b.slice(0, 5)) || b.startsWith(a.slice(0, 5))))
function labelScore(a: Set<string>, b: Set<string>) {
  let n = 0
  a.forEach((x) => { for (const y of b) if (close(x, y)) { n++; break } })
  return (2 * n) / (a.size + b.size || 1)
}

type Crit = 'label' | 'loc' | 'cc' | 'value' | 'size'
const CRIT: { id: Crit; name: string; w: number; help: string }[] = [
  { id: 'label', name: 'Libellé', w: 0.35, help: 'Mots communs après expansion des acronymes' },
  { id: 'loc', name: 'Localisation', w: 0.2, help: 'Même ville, ou à défaut même région' },
  { id: 'cc', name: 'Centre de coût', w: 0.15, help: 'Même centre, ou même direction' },
  { id: 'value', name: 'Valeur', w: 0.15, help: 'Valeur nette SAP cohérente avec la valeur estimée' },
  { id: 'size', name: 'Taille', w: 0.15, help: 'Puissance, longueur, surface ou quantité' },
]

function scorePair(p: Phys, s: Sap, pb: Set<string>) {
  const c: Record<Crit, number> = {
    label: labelScore(pb, bag(s.label)),
    loc: p.city === s.city ? 1 : p.region === s.region ? 0.5 : 0,
    cc: p.cc === s.cc ? 1 : p.cc.slice(0, 6) === s.cc.slice(0, 6) ? 0.5 : 0,
    value: Math.exp(-Math.abs(Math.log(s.nbv / p.est)) * 2),
    size: 1 - Math.abs(p.size - s.size) / Math.max(p.size, s.size),
  }
  return c
}

export default function Matching() {
  const [sel, setSel] = useState('P01')
  const [on, setOn] = useState<Record<Crit, boolean>>({ label: true, loc: true, cc: true, value: true, size: true })
  const [threshold, setThreshold] = useState(75)

  const all = useMemo(() => PHYS.map((p) => {
    const pb = bag(p.label)
    const cands = SAP.map((s) => {
      const c = scorePair(p, s, pb)
      const wsum = CRIT.reduce((a, k) => a + (on[k.id] ? k.w : 0), 0) || 1
      const total = CRIT.reduce((a, k) => a + (on[k.id] ? k.w * c[k.id] : 0), 0) / wsum
      return { s, c, total: total * 100 }
    }).sort((a, b) => b.total - a.total)
    return { p, cands }
  }), [on])

  const decide = (t: number) => (t >= threshold ? 'auto' : t >= threshold - 20 ? 'review' : 'none')
  const cur = all.find((x) => x.p.id === sel)!
  const toks = tokenize(cur.p.label)
  const best = cur.cands[0]
  const dec = decide(best.total)

  const used = new Set<string>()
  let auto = 0, review = 0, good = 0, autoAmt = 0
  const orphansP: Phys[] = []
  all.forEach(({ p, cands }) => {
    const d = decide(cands[0].total)
    if (d === 'auto') { auto++; autoAmt += cands[0].s.nbv; used.add(cands[0].s.id); if (cands[0].s.id === p.truth) good++ }
    else if (d === 'review') { review++; used.add(cands[0].s.id) }
    else orphansP.push(p)
  })
  const orphansS = SAP.filter((s) => !used.has(s.id))

  return (
    <div className="demo match">
      <div className="match__pick" role="tablist" aria-label="Pièce de l'inventaire physique">
        {PHYS.map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={sel === p.id} className={`match__chip is-${decide(all.find((x) => x.p.id === p.id)!.cands[0].total)}`} onClick={() => setSel(p.id)}>
            <span className="mono">{p.id}</span> {p.city}
          </button>
        ))}
      </div>

      <div className="match__grid">
        <div className="match__field">
          <p className="mono match__k">01 · Inventaire physique, relevé terrain</p>
          <div className="plate" aria-label="Photo de la plaque signalétique">
            <span className="plate__screw" /><span className="plate__screw" /><span className="plate__screw" /><span className="plate__screw" />
            {cur.p.plate.map((l, i) => <span key={i} className={`plate__l${i === 1 ? ' is-read' : ''}`}>{l}</span>)}
          </div>
          <p className="match__ocr mono">Lecture de la plaque : <b>{fmt(cur.p.size, cur.p.size < 10 && cur.p.unit === 'km' ? 1 : 0)} {cur.p.unit}</b></p>
          <dl className="match__dl">
            <div><dt>Ville</dt><dd>{cur.p.city}</dd></div>
            <div><dt>Centre de coût</dt><dd className="mono">{cur.p.cc}</dd></div>
            <div><dt>Valeur estimée</dt><dd>{fmt(cur.p.est)} €</dd></div>
          </dl>
        </div>

        <div className="match__pipe">
          <p className="mono match__k">02 · Libellé brut</p>
          <p className="match__raw mono">{cur.p.label}</p>
          <p className="mono match__k">03 · Normalisation et acronymes détectés</p>
          <p className="match__toks">
            {toks.map((t, i) => (
              <span key={i} className={`tok${t.exp ? ' tok--acro' : ''}`} title={t.exp}>{t.raw}{t.exp && <small>{t.exp}</small>}</span>
            ))}
          </p>
          <p className="mono match__k">04 · Meilleurs candidats dans SAP</p>
          <div className="cands">
            {cur.cands.slice(0, 3).map((c, i) => (
              <div key={c.s.id} className={`cand${i === 0 ? ' is-best' : ''}`}>
                <div className="cand__head"><span className="mono">{c.s.id}</span><span className="cand__lbl">{c.s.label}</span><b className="cand__tot">{fmt(c.total)}</b></div>
                <div className="cand__crit">
                  {CRIT.map((k) => (
                    <span key={k.id} className={`crit${on[k.id] ? '' : ' is-off'}`} title={k.help}>
                      <i style={{ width: `${c.c[k.id] * 100}%` }} />
                      <em>{k.name}</em>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className={`match__verdict is-${dec}`}>
            {dec === 'auto' && <>Rapproché automatiquement avec <b>{best.s.id}</b>{best.s.id === cur.p.truth ? ', et c’est la bonne immobilisation.' : '. Attention : ce n’est pas la bonne, le seuil est trop bas.'}</>}
            {dec === 'review' && <>Cas ambigu : envoyé au référent du site pour validation, priorisé par montant.</>}
            {dec === 'none' && (cur.p.kind === 'petite'
              ? <>Aucune immobilisation : pièce trop petite pour être immobilisée seule. Elle se rattache à l’équipement qui la contient.</>
              : <>Aucun candidat assez proche : à investiguer sur le terrain.</>)}
          </p>
        </div>
      </div>

      <div className="demo__controls demo__controls--grid">
        <div className="match__crits" role="group" aria-label="Critères actifs">
          {CRIT.map((k) => (
            <label key={k.id} className="check">
              <input type="checkbox" checked={on[k.id]} onChange={() => setOn((o) => ({ ...o, [k.id]: !o[k.id] }))} />
              <span>{k.name} <small className="mono">{Math.round(k.w * 100)} %</small></span>
            </label>
          ))}
        </div>
        <Range label="Seuil de rapprochement automatique" value={threshold} min={40} max={95} unit="/100" onChange={setThreshold} />
      </div>

      <div className="demo__kpis">
        <Tile tone="blue" label={`rapprochés automatiquement, ${good} justes`} value={`${auto} / ${PHYS.length}`} />
        <Tile tone="gold" label="valeur nette confirmée" value={`${fmt(autoAmt / 1e6, 2)} M€`} />
        <Tile label="à valider avec les sites" value={review} />
        <Tile label="immobilisations sans pièce (à sortir du bilan)" value={orphansS.length} />
      </div>
      <p className="demo__legend">
        Essayez de décocher « Localisation » : les deux transformateurs 400 kVA de Casablanca deviennent indiscernables. Aucun critère ne suffit seul, c’est leur combinaison qui fiabilise le rapprochement.
        {orphansP.length > 0 && <> Pièces sans immobilisation : {orphansP.map((p) => p.id).join(', ')}.</>}
      </p>
    </div>
  )
}
