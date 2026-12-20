import { useEffect, useMemo, useRef, useState } from 'react'
import { fmt, norm } from '../lib/util'
import { reduced } from '../lib/motion'
import { Range, Tile, Views } from './ui'
import Snap from './Snap'
import { Icon } from '../components/Icon'
import { onTabsKeyDown, tabProps } from '../lib/a11y'

// ────────────────────────────────────────────────────────────────
//  Rapprochement inventaire physique ↔ SAP, de la photo à la commande.
//  Pièces, libellés, montants et coordonnées : FICTIFS.
//  Photos : Wikimedia Commons (auteurs et licences cités sous l'image).
//  Référentiel en ligne : Wikidata, interrogé en direct.
// ────────────────────────────────────────────────────────────────

type Kind = 'transfo' | 'disj' | 'cable' | 'groupe' | 'pylone' | 'compteur' | 'petite' | 'turbine'
type Photo = { src: string; by: string; lic: string; page: string }
type Phys = {
  id: string; label: string; city: string; region: string; cc: string; kind: Kind; size: number; unit: string; est: number
  plate: string[]; truth: string | null; photo: Photo; qid: string; detect: string; conf: number
  attrs: [string, string][]; designation: string; date: string; agent: string
}
type Sap = { id: string; label: string; city: string; region: string; cc: string; nbv: number; size: number }

const WM = 'https://upload.wikimedia.org/wikipedia/commons/'
const TH = 'https://upload.wikimedia.org/wikipedia/commons/thumb/'
const PHYS: Phys[] = [
  {
    id: 'P01', label: 'TR 400 KVA PS AIN SEBAA', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-01', kind: 'transfo', size: 400, unit: 'kVA', est: 190000,
    plate: ['TRANSFORMATEUR', '400 kVA · 22 / 0,4 kV', 'ANNÉE 2009'], truth: 'S01', qid: 'Q11658', detect: 'Transformateur de distribution', conf: 0.96,
    attrs: [['Puissance', '400 kVA'], ['Tension', '22 / 0,4 kV'], ['Mise en service', '2009']], designation: 'transformateur HTA/BT 400 kVA', date: '12/03/2024 · 09:41', agent: 'Équipe inventaire 3',
    photo: { src: `${TH}e/ec/Distribution_Transformer_1.jpg/960px-Distribution_Transformer_1.jpg`, by: 'Yoshieslunchbox', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Distribution_Transformer_1.jpg' },
  },
  {
    id: 'P02', label: 'DJ 60KV CELL 4 PS OUJDA EST', city: 'Oujda', region: 'Oriental', cc: 'DT-OUJ-02', kind: 'disj', size: 60, unit: 'kV', est: 95000,
    plate: ['DISJONCTEUR SF6', 'Un 60 kV · In 1250 A', 'ANNÉE 2012'], truth: 'S03', qid: 'Q211058', detect: 'Disjoncteur haute tension', conf: 0.91,
    attrs: [['Tension', '60 kV'], ['Courant', '1 250 A'], ['Coupure', 'SF6']], designation: 'disjoncteur SF6 60 kV', date: '19/03/2024 · 14:02', agent: 'Équipe inventaire 1',
    photo: { src: `${WM}2/21/Circuit_Breaker_115_kV.jpg`, by: 'Wtshymanski', lic: 'Domaine public', page: 'https://commons.wikimedia.org/wiki/File:Circuit_Breaker_115_kV.jpg' },
  },
  {
    id: 'P03', label: 'CABLE SOUT HTA 3X240 ALU 2,4 KM', city: 'Agadir', region: 'Souss-Massa', cc: 'DD-AGA-03', kind: 'cable', size: 2.4, unit: 'km', est: 410000,
    plate: ['TOURET N° 5521', 'NFC 33-226 3×240 Al', '2,4 km posés'], truth: 'S04', qid: 'Q1939150', detect: 'Touret de câble', conf: 0.88,
    attrs: [['Section', '3 × 240 mm² alu'], ['Norme', 'NF C 33-226'], ['Longueur', '2,4 km']], designation: 'câble HTA NF C 33-226 3x240 aluminium', date: '02/04/2024 · 10:15', agent: 'Équipe inventaire 4',
    photo: { src: `${WM}c/ce/Cable_Drum_-_geograph.org.uk_-_286185.jpg`, by: 'Paul McIlroy', lic: 'CC BY-SA 2.0', page: 'https://commons.wikimedia.org/wiki/File:Cable_Drum_-_geograph.org.uk_-_286185.jpg' },
  },
  {
    id: 'P04', label: 'GE 250KVA AG MARRAKECH', city: 'Marrakech', region: 'Marrakech-Safi', cc: 'DD-MAR-01', kind: 'groupe', size: 250, unit: 'kVA', est: 70000,
    plate: ['GROUPE ÉLECTROGÈNE', '250 kVA · 400 V', 'ANNÉE 2016'], truth: 'S05', qid: 'Q1254365', detect: 'Groupe électrogène', conf: 0.93,
    attrs: [['Puissance', '250 kVA'], ['Tension', '400 V'], ['Mise en service', '2016']], designation: 'groupe électrogène diesel 250 kVA', date: '08/04/2024 · 16:30', agent: 'Équipe inventaire 2',
    photo: { src: `${TH}f/f6/Caterpillar_%28Olympian%29_Generator_Set.jpg/960px-Caterpillar_%28Olympian%29_Generator_Set.jpg`, by: 'Gregsedits', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Caterpillar_(Olympian)_Generator_Set.jpg' },
  },
  {
    id: 'P06', label: 'TR 630KVA PS FES SUD', city: 'Fès', region: 'Fès-Meknès', cc: 'DD-FES-02', kind: 'transfo', size: 630, unit: 'kVA', est: 230000,
    plate: ['TRANSFORMATEUR', '630 kVA · 22 / 0,4 kV', 'ANNÉE 2014'], truth: 'S07', qid: 'Q11658', detect: 'Transformateur de poste', conf: 0.94,
    attrs: [['Puissance', '630 kVA'], ['Tension', '22 / 0,4 kV'], ['Mise en service', '2014']], designation: 'transformateur HTA/BT 630 kVA', date: '15/04/2024 · 11:05', agent: 'Équipe inventaire 3',
    photo: { src: `${TH}7/7b/Substation_transformer%2C_Meols.JPG/960px-Substation_transformer%2C_Meols.JPG`, by: 'Rept0n1x', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Substation_transformer,_Meols.JPG' },
  },
  {
    id: 'P07', label: 'PYLONE 225KV LIGNE TANGER-TETOUAN N°118', city: 'Tanger', region: 'Tanger-Tétouan', cc: 'DT-TAN-01', kind: 'pylone', size: 1, unit: 'u', est: 48000,
    plate: ['PYLÔNE N° 118', 'Treillis acier 225 kV', 'Ligne T-T'], truth: 'S08', qid: 'Q914711', detect: 'Pylône à treillis', conf: 0.97,
    attrs: [['Tension', '225 kV'], ['Structure', 'treillis acier'], ['Repère', 'n° 118']], designation: 'pylône treillis 225 kV', date: '22/04/2024 · 08:50', agent: 'Équipe inventaire 5',
    photo: { src: `${TH}c/c8/Seil_-_Lattice_steel_pylon.JPG/960px-Seil_-_Lattice_steel_pylon.JPG`, by: 'Rémi Mathis', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Seil_-_Lattice_steel_pylon.JPG' },
  },
  {
    id: 'P08', label: 'CPT COMM TRI LOT 2019 X340', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-04', kind: 'compteur', size: 340, unit: 'u', est: 61000,
    plate: ['COMPTEUR TRIPHASÉ', 'Lot 2019 · 340 unités', 'Communicant'], truth: 'S09', qid: 'Q622756', detect: 'Compteurs électriques', conf: 0.9,
    attrs: [['Type', 'triphasé communicant'], ['Lot', '2019'], ['Quantité', '340']], designation: 'compteur électrique triphasé communicant', date: '29/04/2024 · 13:20', agent: 'Équipe inventaire 1',
    photo: { src: `${TH}e/eb/Electronic_Electricity_Meters.jpg/960px-Electronic_Electricity_Meters.jpg`, by: 'Mamlik', lic: 'CC0', page: 'https://commons.wikimedia.org/wiki/File:Electronic_Electricity_Meters.jpg' },
  },
  {
    id: 'P09', label: 'TURBINE GR2 CENTRALE JERADA (PR)', city: 'Jerada', region: 'Oriental', cc: 'PR-JER-01', kind: 'turbine', size: 1, unit: 'u', est: 2100000,
    plate: ['ROTOR TURBINE HP', 'Groupe 2', 'Pièce de rechange'], truth: 'S10', qid: 'Q189859', detect: 'Rotor de turbine à vapeur', conf: 0.86,
    attrs: [['Pièce', 'rotor haute pression'], ['Groupe', '2'], ['Statut', 'pièce de rechange']], designation: 'rotor turbine à vapeur haute pression', date: '06/05/2024 · 09:12', agent: 'Équipe inventaire 6',
    photo: { src: `${TH}d/d7/Dampfturbine_Laeufer01.jpg/960px-Dampfturbine_Laeufer01.jpg`, by: 'Siemens (communiqué de presse)', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Dampfturbine_Laeufer01.jpg' },
  },
  {
    id: 'P10', label: 'BOULONNERIE INOX ARMOIRE B', city: 'Casablanca', region: 'Casablanca-Settat', cc: 'DD-CAS-01', kind: 'petite', size: 1, unit: 'lot', est: 800,
    plate: ['LOT VISSERIE', 'Inox A4', 'SANS RÉF.'], truth: null, qid: 'Q11022', detect: 'Visserie, boulons', conf: 0.82,
    attrs: [['Matière', 'inox A4'], ['Conditionnement', 'lot'], ['Référence', 'absente']], designation: 'boulon inox A4', date: '12/03/2024 · 10:03', agent: 'Équipe inventaire 3',
    photo: { src: `${TH}4/4a/Bolts_and_Nuts.jpg/960px-Bolts_and_Nuts.jpg`, by: 'Sbrennan83', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Bolts_and_Nuts.jpg' },
  },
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

/** Coordonnées publiques des villes (lat, lon). */
const GEO: Record<string, [number, number]> = {
  Casablanca: [33.57, -7.59], Oujda: [34.68, -1.91], Agadir: [30.43, -9.6], Marrakech: [31.63, -8.0], 'Béni Mellal': [32.34, -6.36],
  Fès: [34.03, -5.0], Tanger: [35.77, -5.8], Jerada: [34.31, -2.16], Safi: [32.3, -9.24], Rabat: [34.02, -6.84],
}
const km = (a: string, b: string) => {
  const [p1, l1] = GEO[a], [p2, l2] = GEO[b], r = Math.PI / 180
  const h = Math.sin(((p2 - p1) * r) / 2) ** 2 + Math.cos(p1 * r) * Math.cos(p2 * r) * Math.sin(((l2 - l1) * r) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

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
const words = (label: string) => [...new Set(tokenize(label).flatMap((t) => (t.exp ?? t.raw).split(' '))
  .map((w) => w.replace(/(kva|kv|km)$/, '').replace(/s$/, '')).filter((w) => w && !STOP.has(w)))]
const close = (a: string, b: string) => a === b || (a.length >= 5 && b.length >= 5 && (a.startsWith(b.slice(0, 5)) || b.startsWith(a.slice(0, 5))))
function labelScore(a: string[], b: string[]) {
  let n = 0
  a.forEach((x) => { if (b.some((y) => close(x, y))) n++ })
  return (2 * n) / (a.length + b.length || 1)
}

type Crit = 'label' | 'loc' | 'cc' | 'value' | 'size'
const CRIT: { id: Crit; name: string; w: number; help: string }[] = [
  { id: 'label', name: 'Libellé', w: 0.35, help: 'Mots communs après expansion des acronymes' },
  { id: 'loc', name: 'Localisation', w: 0.2, help: 'Distance entre la photo géolocalisée et le site SAP' },
  { id: 'cc', name: 'Centre de coût', w: 0.15, help: 'Même centre, ou même direction' },
  { id: 'value', name: 'Valeur', w: 0.15, help: 'Valeur nette SAP cohérente avec la valeur estimée' },
  { id: 'size', name: 'Taille', w: 0.15, help: 'Puissance, longueur, surface ou quantité lue sur la plaque' },
]

function scorePair(p: Phys, s: Sap, pw: string[]): Record<Crit, number> {
  const d = km(p.city, s.city)
  return {
    label: labelScore(pw, words(s.label)),
    loc: d < 15 ? 1 : p.region === s.region ? 0.5 : Math.max(0, 0.3 - d / 2000),
    cc: p.cc === s.cc ? 1 : p.cc.slice(0, 6) === s.cc.slice(0, 6) ? 0.5 : 0,
    value: Math.exp(-Math.abs(Math.log(s.nbv / p.est)) * 2),
    size: 1 - Math.abs(p.size - s.size) / Math.max(p.size, s.size),
  }
}

/** Fiche Wikidata, lue en direct (repli statique si le réseau ne répond pas). */
type Ref = { label: string; desc: string; parents: string[]; status: 'load' | 'ok' | 'off' }
const refCache = new Map<string, Ref>()
async function wikidata(qid: string): Promise<Ref> {
  if (refCache.has(qid)) return refCache.get(qid)!
  const api = (ids: string) => `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids}&props=labels|descriptions|claims&languages=fr|en&format=json&origin=*`
  const r = await fetch(api(qid)).then((x) => x.json())
  const e = r.entities[qid]
  const pick = (o: Record<string, { value: string }> | undefined) => o?.fr?.value ?? o?.en?.value ?? ''
  const pids: string[] = (e.claims?.P279 ?? []).slice(0, 3).map((c: { mainsnak: { datavalue?: { value: { id: string } } } }) => c.mainsnak.datavalue?.value.id).filter(Boolean)
  let parents: string[] = []
  if (pids.length) {
    const pr = await fetch(api(pids.join('|'))).then((x) => x.json())
    parents = pids.map((id) => pick(pr.entities[id]?.labels)).filter(Boolean)
  }
  const ref: Ref = { label: pick(e.labels), desc: pick(e.descriptions), parents, status: 'ok' }
  refCache.set(qid, ref)
  return ref
}

/** Carte schématique du Maroc (contour simplifié). */
const OUTLINE: [number, number][] = [[-5.9, 35.8], [-5.3, 35.9], [-4.3, 35.2], [-2.2, 35.1], [-1.75, 34.75], [-1.7, 33.3], [-1.2, 32.1], [-3.6, 31.6], [-5.0, 29.9], [-8.7, 28.3], [-11.5, 28.1], [-9.8, 29.5], [-9.6, 30.4], [-9.8, 31.4], [-9.2, 32.4], [-8.5, 33.2], [-7.6, 33.6], [-6.8, 34.1], [-6.3, 35.0]]
const mx = (lon: number) => ((lon + 12) / 11) * 200
const my = (lat: number) => ((36.2 - lat) / 8.4) * 150

const STAGES = ['Photo terrain', 'Analyse de l’image', 'Référentiel en ligne', 'Rapprochement SAP', 'Remplacer la pièce']

export default function Matching() {
  const [sel, setSel] = useState('P01')
  const [stage, setStage] = useState(0)
  const [tab, setTab] = useState<'snap' | 'id' | 'match' | 'sum'>('snap')
  const [pickCand, setPickCand] = useState(0)
  const [on, setOn] = useState<Record<Crit, boolean>>({ label: true, loc: true, cc: true, value: true, size: true })
  const [threshold, setThreshold] = useState(75)
  const [ref, setRef] = useState<Ref>({ label: '', desc: '', parents: [], status: 'load' })
  const timers = useRef<number[]>([])

  const all = useMemo(() => PHYS.map((p) => {
    const pw = words(p.label)
    const cands = SAP.map((s) => {
      const c = scorePair(p, s, pw)
      const wsum = CRIT.reduce((a, k) => a + (on[k.id] ? k.w : 0), 0) || 1
      const total = CRIT.reduce((a, k) => a + (on[k.id] ? k.w * c[k.id] : 0), 0) / wsum
      return { s, c, total: total * 100, d: km(p.city, s.city) }
    }).sort((a, b) => b.total - a.total)
    return { p, pw, cands }
  }), [on])

  const cur = all.find((x) => x.p.id === sel)!
  const P = cur.p

  // Déroulé animé : une étape toutes les ~0,9 s.
  const run = () => {
    timers.current.forEach(clearTimeout)
    if (reduced() || tab !== 'id') { setStage(5); return }
    setStage(1)
    timers.current = [2, 3, 4, 5].map((s, i) => window.setTimeout(() => setStage(s), 900 * (i + 1) + (s >= 3 ? 300 : 0)))
  }
  useEffect(() => { setPickCand(0); run(); return () => timers.current.forEach(clearTimeout) }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let live = true
    setRef({ label: '', desc: '', parents: [], status: 'load' })
    wikidata(P.qid).then((r) => live && setRef(r)).catch(() => live && setRef({ label: P.detect, desc: 'Référentiel injoignable : désignation conservée telle que détectée.', parents: [], status: 'off' }))
    return () => { live = false }
  }, [P.qid, P.detect])

  const decide = (t: number) => (t >= threshold ? 'auto' : t >= threshold - 20 ? 'review' : 'none')
  const best = cur.cands[0]
  const dec = decide(best.total)
  const shown = cur.cands[Math.min(pickCand, 3)]
  const sw = words(shown.s.label)

  const used = new Set<string>()
  let auto = 0, review = 0, good = 0, autoAmt = 0
  all.forEach(({ p, cands }) => {
    const d = decide(cands[0].total)
    if (d === 'auto') { auto++; autoAmt += cands[0].s.nbv; used.add(cands[0].s.id); if (cands[0].s.id === p.truth) good++ }
    else if (d === 'review') { review++; used.add(cands[0].s.id) }
  })
  const orphansS = SAP.filter((s) => !used.has(s.id))
  const q = encodeURIComponent(P.designation)
  const shops = [
    { n: 'RS Components', u: `https://fr.rs-online.com/web/c/?searchTerm=${q}` },
    { n: 'Schneider Electric', u: `https://www.se.com/fr/fr/search/?q=${q}` },
    { n: 'Recherche fournisseurs', u: `https://www.google.com/search?q=${encodeURIComponent(`${P.designation} fournisseur devis`)}` },
  ]

  return (
    <div className="demo mx">
      <div className="mx__pick" role="tablist" aria-label="Pièce de l'inventaire physique" onKeyDown={onTabsKeyDown}>
        {PHYS.map((p) => {
          const d = decide(all.find((x) => x.p.id === p.id)!.cands[0].total)
          return (
            <button key={p.id} type="button" {...tabProps(`mx-${p.id}`, sel === p.id, 'mx-panel')} className={`mx__thumb is-${d}`} onClick={() => setSel(p.id)} title={p.label}>
              <img src={p.photo.src} alt="" loading="lazy" />
              <span className="mono">{p.id}</span>
            </button>
          )
        })}
      </div>

      <Views value={tab} onChange={(t) => { setTab(t); if (t !== 'id') { timers.current.forEach(clearTimeout); setStage(5) } }} options={[
        { id: 'snap', label: 'Votre photo' }, { id: 'id', label: 'Photos de terrain' }, { id: 'match', label: 'Rapprocher avec SAP' }, { id: 'sum', label: 'Régler le seuil, bilan' },
      ]} />
      {tab === 'snap' && <Snap />}

      {tab === 'id' && <ol className="mx__stages mono" aria-label="Étapes">
        {STAGES.map((s, i) => <li key={s} className={stage > i + 1 || stage === 5 ? 'is-done' : stage === i + 1 ? 'is-now' : ''}><span>{String(i + 1).padStart(2, '0')}</span>{s}</li>)}
        <li className="mx__replay">
          <button type="button" className="chip" onClick={run}>Rejouer</button>
          {stage >= 3 && <button type="button" className="chip chip--go" onClick={() => setTab('match')}>Rapprocher avec SAP →</button>}
        </li>
      </ol>}

      <div className={`mx__grid is-${tab}`} role="tabpanel" id="mx-panel" aria-labelledby={`tab-mx-${sel}`}>
        {tab === 'id' && <>
        <section className={`mx__card mx__photo${stage >= 1 ? ' is-in' : ''}`}>
          <p className="mono mx__k"><Icon name="camera" size={18} weight="regular" /> 01 · Photo prise sur le site</p>
          <figure className={`mx__img${stage === 1 ? ' is-scan' : ''}${stage >= 2 ? ' is-found' : ''}`}>
            <img src={P.photo.src} alt={`Photo : ${P.detect}`} />
            <span className="mx__beam" aria-hidden="true" />
            <span className="mx__box" aria-hidden="true"><b className="mono">{P.detect} · {Math.round(P.conf * 100)} %</b></span>
          </figure>
          <p className="mono mx__credit"><a href={P.photo.page} target="_blank" rel="noreferrer">Photo : {P.photo.by}, {P.photo.lic}, Wikimedia Commons ↗</a></p>
          <dl className="mx__meta mono">
            <div><dt>Prise le</dt><dd>{P.date}</dd></div>
            <div><dt>GPS</dt><dd>{GEO[P.city][0].toFixed(2)}° N, {Math.abs(GEO[P.city][1]).toFixed(2)}° O</dd></div>
            <div><dt>Site</dt><dd>{P.city}</dd></div>
            <div><dt>Relevé par</dt><dd>{P.agent}</dd></div>
            <div><dt>Libellé saisi</dt><dd>{P.label}</dd></div>
          </dl>
        </section>

        <section className={`mx__card${stage >= 2 ? ' is-in' : ''}`}>
          <p className="mono mx__k"><Icon name="scan" size={18} weight="regular" /> 02 · Lecture de la plaque signalétique</p>
          <div className="plate" aria-label="Plaque signalétique">
            <span className="plate__screw" /><span className="plate__screw" /><span className="plate__screw" /><span className="plate__screw" />
            {P.plate.map((l, i) => <span key={P.id + i} className="plate__l mx__type" style={{ animationDelay: `${i * 0.25}s` }}>{l}</span>)}
          </div>
          <ul className="mx__attrs">
            {P.attrs.map(([k, v], i) => <li key={k} style={{ transitionDelay: `${0.4 + i * 0.15}s` }}><span className="mono">{k}</span><b>{v}</b></li>)}
          </ul>
          <p className="mono mx__k">Acronymes du libellé saisi</p>
          <p className="match__toks">
            {tokenize(P.label).map((t, i) => <span key={i} className={`tok${t.exp ? ' tok--acro' : ''}`}>{t.raw}{t.exp && <small>{t.exp}</small>}</span>)}
          </p>
        </section>

        <section className={`mx__card${stage >= 3 ? ' is-in' : ''}`}>
          <p className="mono mx__k"><Icon name="globe" size={18} weight="regular" /> 03 · Référentiel en ligne · Wikidata</p>
          <div className="mx__ref">
            {ref.status === 'load' ? <p className="mono">Interrogation de Wikidata…</p> : (
              <>
                <p className="mx__ref-t">{ref.label} <a className="mono" href={`https://www.wikidata.org/wiki/${P.qid}`} target="_blank" rel="noreferrer">{P.qid} ↗</a></p>
                <p className="mx__ref-d">{ref.desc}</p>
                {ref.parents.length > 0 && <p className="mono mx__ref-p">Classe parente : {ref.parents.join(' · ')}</p>}
                <p className="mx__ref-n">Désignation normalisée retenue : <b>{P.designation}</b></p>
                {ref.status === 'off' && <p className="mono">Hors ligne : repli sur la détection.</p>}
              </>
            )}
          </div>
          <p className="mx__hint">Le référentiel donne un nom standard à ce que montre la photo. Ce nom, complété par les attributs lus sur la plaque, est comparé aux libellés comptables.</p>
        </section>
        </>}

        {tab === 'match' && <>
        <div className="match__crits mx__crits" role="group" aria-label="Critères actifs">
          <span className="mono">Critères</span>
          {CRIT.map((k) => (
            <label key={k.id} className="check">
              <input type="checkbox" checked={on[k.id]} onChange={() => setOn((o) => ({ ...o, [k.id]: !o[k.id] }))} />
              <span>{k.name} <small className="mono">{Math.round(k.w * 100)} %</small></span>
            </label>
          ))}
        </div>

        <section className={`mx__card mx__wide${stage >= 4 ? ' is-in' : ''}`}>
          <p className="mono mx__k"><Icon name="link" size={18} weight="regular" /> 04 · Rapprochement flou avec SAP · cliquez un candidat</p>
          <div className="mx__match">
            <div className="mx__cands">
              {cur.cands.slice(0, 4).map((c, i) => (
                <button key={c.s.id} type="button" className={`cand mx__cand${i === pickCand ? ' is-best' : ''}`} onClick={() => setPickCand(i)}>
                  <div className="cand__head"><span className="mono">{c.s.id}</span><span className="cand__lbl">{c.s.label}</span><b className="cand__tot">{fmt(c.total)}</b></div>
                  <div className="cand__crit">
                    {CRIT.map((k) => (
                      <span key={k.id} className={`crit${on[k.id] ? '' : ' is-off'}`} title={k.help}>
                        <i style={{ width: stage >= 4 ? `${c.c[k.id] * 100}%` : 0 }} />
                        <em>{k.name}</em>
                      </span>
                    ))}
                  </div>
                  <span className="mono mx__dist">{c.d < 15 ? 'même site' : `${fmt(c.d)} km de la photo`}</span>
                </button>
              ))}
            </div>
            <div className="mx__viz">
              <p className="mono mx__k">Mots en commun avec {shown.s.id}</p>
              <div className="mx__words">
                <ul>{cur.pw.map((w) => <li key={w} className={sw.some((y) => close(w, y)) ? 'is-hit' : ''}>{w}</li>)}</ul>
                <span className="mx__arrow mono" aria-hidden="true">⇄</span>
                <ul>{sw.map((w) => <li key={w} className={cur.pw.some((y) => close(w, y)) ? 'is-hit' : ''}>{w}</li>)}</ul>
              </div>
              <p className="mono mx__k">Localisation</p>
              <svg viewBox="0 0 200 150" className="mx__map" role="img" aria-label="Carte schématique des sites">
                <path d={`M${OUTLINE.map(([lo, la]) => `${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('L')}Z`} className="mx__land" />
                {cur.cands.slice(0, 4).map((c, i) => (
                  <g key={c.s.id}>
                    <line x1={mx(GEO[P.city][1])} y1={my(GEO[P.city][0])} x2={mx(GEO[c.s.city][1])} y2={my(GEO[c.s.city][0])} className={`mx__ray${i === pickCand ? ' is-on' : ''}`} />
                    <circle cx={mx(GEO[c.s.city][1])} cy={my(GEO[c.s.city][0])} r={i === pickCand ? 4 : 2.6} className="mx__sap" />
                  </g>
                ))}
                <circle cx={mx(GEO[P.city][1])} cy={my(GEO[P.city][0])} r={5} className="mx__here" />
                <text x={mx(GEO[P.city][1]) + 7} y={my(GEO[P.city][0]) + 3} className="mx__lbl">{P.city}</text>
              </svg>
              <p className="mono mx__legend"><span className="key key--a" /> photo <span className="key key--b" /> immobilisations candidates · carte schématique</p>
            </div>
          </div>
          <p className={`match__verdict is-${dec}`}>
            {dec === 'auto' && <>Rapproché automatiquement avec <b>{best.s.id}</b>{best.s.id === P.truth ? ', et c’est la bonne immobilisation.' : '. Attention : ce n’est pas la bonne, le seuil est trop bas.'}</>}
            {dec === 'review' && <>Cas ambigu : envoyé au référent du site pour validation, en commençant par les plus gros montants.</>}
            {dec === 'none' && (P.kind === 'petite'
              ? <>Aucune immobilisation : pièce trop petite pour être immobilisée seule. Elle se rattache à l’équipement qui la contient.</>
              : <>Aucun candidat assez proche : à vérifier sur place.</>)}
          </p>
        </section>
        </>}

        {tab === 'sum' && <>
        <div className="mx__sum">
          <Range label="Seuil de rapprochement automatique" value={threshold} min={40} max={95} unit="/100" onChange={setThreshold} />
          <div className="demo__kpis">
            <Tile tone="blue" label={`rapprochés automatiquement, ${good} justes`} value={`${auto} / ${PHYS.length}`} />
            <Tile tone="gold" label="valeur nette confirmée" value={`${fmt(autoAmt / 1e6, 2)} M€`} />
            <Tile label="à valider avec les sites" value={review} />
            <Tile label="immobilisations sans pièce (à sortir du bilan)" value={orphansS.length} />
          </div>
          <p className="demo__legend">
            Décochez « Localisation » dans l’étape précédente : les deux transformateurs 400 kVA de Casablanca deviennent indiscernables. Aucun critère ne suffit seul. C’est leur combinaison qui rend le rapprochement fiable.
          </p>
        </div>
        <section className={`mx__card mx__wide${stage >= 5 ? ' is-in' : ''}`}>
          <p className="mono mx__k"><Icon name="cart" size={18} weight="regular" /> 05 · Remplacer la pièce</p>
          <div className="mx__shop">
            <p>Désignation à commander : <b>{P.designation}</b> · {P.attrs.map(([k, v]) => `${k.toLowerCase()} ${v}`).join(', ')}</p>
            <div className="mx__shops">
              {shops.map((s) => (
                <a key={s.n} className="mx__shopbtn" href={s.u} target="_blank" rel="noreferrer">
                  <Icon name="cart" size={18} weight="regular" /> {s.n} ↗
                </a>
              ))}
            </div>
            <p className="mx__hint">Liens de recherche ouverts avec la désignation normalisée, sans affiliation. En mission, ils pointent vers les contrats cadres de l’entreprise.</p>
          </div>
        </section>
        </>}
      </div>

    </div>
  )
}
