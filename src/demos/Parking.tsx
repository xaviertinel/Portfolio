import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { fmt, rng } from '../lib/util'
import { LAW_INFO, convert, density, draw, moments, type Law, type LawType } from '../lib/laws'
import { reduced } from '../lib/motion'
import { Icon, type IconName } from '../components/Icon'
import { Tile, Views } from './ui'

// ────────────────────────────────────────────────────────────────
//  Chiffrer un parking équipé de bornes quand on n'a pas l'historique.
//  Chaque élément du chantier = quantité × prix unitaire, chacun tiré
//  d'une loi de probabilité. Ordres de grandeur publics du marché
//  français, pas les lois calibrées sur l'historique réel (confidentiel).
// ────────────────────────────────────────────────────────────────

type Id = 'mur' | 'pied' | 'pose' | 'cable' | 'chemin' | 'tranchee' | 'beton' | 'tableau' | 'raccord' | 'pilotage' | 'etudes' | 'marquage' | 'aleas'
type Item = { id: Id; name: string; icon: IconName; what: string; q: string; u: string; qty: Law; unit: Law; why: string }

const ITEMS: Item[] = [
  { id: 'mur', name: 'Bornes murales 7,4 kW', icon: 'plug', what: 'Six points de charge fixés au mur du parking couvert.', q: 'bornes', u: '€ par borne', qty: { type: 'const', p: [6] }, unit: { type: 'tri', p: [900, 1200, 1900] }, why: 'Le nombre est sur le plan. Le prix, lui, varie d’un catalogue à l’autre : trois chiffres suffisent (entrée de gamme, modèle courant, haut de gamme), d’où une triangulaire.' },
  { id: 'pied', name: 'Bornes sur pied 22 kW', icon: 'bolt', what: 'Quatre bornes sur pied pour les places extérieures.', q: 'bornes', u: '€ par borne', qty: { type: 'const', p: [4] }, unit: { type: 'tri', p: [2000, 2800, 4200] }, why: 'Même raisonnement que les bornes murales : une fourchette de catalogue, un modèle courant, pas d’historique.' },
  { id: 'pose', name: 'Pose et mise en service', icon: 'wrench', what: 'Fixation, raccordement, paramétrage et essais, borne par borne.', q: 'bornes', u: '€ par borne', qty: { type: 'const', p: [10] }, unit: { type: 'pert', p: [350, 500, 900] }, why: 'De la main-d’œuvre : la plupart des poses se ressemblent, quelques-unes dérapent. La PERT concentre les tirages autour du cas courant.' },
  { id: 'cable', name: 'Câbles d’alimentation', icon: 'cable', what: 'Du tableau aux bornes. La longueur réelle n’est connue qu’au tirage des câbles.', q: 'mètres', u: '€ par mètre posé', qty: { type: 'logn', p: [140, 0.3] }, unit: { type: 'tri', p: [18, 25, 40] }, why: 'Une longueur ne peut pas être négative et les détours imprévus l’allongent souvent, rarement l’inverse : log-normale, asymétrique vers le haut.' },
  { id: 'chemin', name: 'Chemin de câbles', icon: 'layers', what: 'Support fixé au plafond du parking couvert pour porter les câbles.', q: 'mètres', u: '€ par mètre', qty: { type: 'unif', p: [40, 70] }, unit: { type: 'tri', p: [22, 30, 45] }, why: 'On sait seulement que le tracé fera entre 40 et 70 m selon les obstacles au plafond, sans valeur plus probable : uniforme.' },
  { id: 'tranchee', name: 'Tranchée et enrobé', icon: 'shovel', what: 'Creuser sous la voie pour rejoindre les places extérieures, puis refaire l’enrobé.', q: 'mètres', u: '€ par mètre', qty: { type: 'logn', p: [25, 0.4] }, unit: { type: 'tri', p: [80, 120, 220] }, why: 'C’est le poste le plus incertain : réseaux enterrés, roche, reprise de l’enrobé. La longueur suit une log-normale, le prix au mètre une triangulaire large.' },
  { id: 'beton', name: 'Massifs béton', icon: 'box', what: 'Un socle coulé sous chaque borne sur pied.', q: 'massifs', u: '€ par massif', qty: { type: 'const', p: [4] }, unit: { type: 'norm', p: [420, 60] }, why: 'Prestation standard, répétée sur tous les chantiers : les écarts sont petits et symétriques, une normale suffit.' },
  { id: 'tableau', name: 'Tableau et protections', icon: 'grid', what: 'Tableau divisionnaire, disjoncteurs, différentiels, parafoudre.', q: 'tableau', u: '€', qty: { type: 'const', p: [1] }, unit: { type: 'tri', p: [3500, 5000, 8000] }, why: 'Le contenu dépend de la puissance et des protections exigées. Un électricien donne facilement un bas, un courant et un haut de fourchette.' },
  { id: 'raccord', name: 'Renforcement du raccordement', icon: 'warn', what: 'Si la puissance disponible ne suffit pas, le gestionnaire de réseau doit renforcer le branchement.', q: 'oui ou non', u: '€ si renforcement', qty: { type: 'bern', p: [0.3] }, unit: { type: 'logn', p: [9000, 0.5] }, why: 'Ça arrive dans environ un projet sur trois, et ça coûte cher : une Bernoulli (oui ou non) multipliée par un montant log-normal. C’est ce poste qui crée la queue de la distribution.' },
  { id: 'pilotage', name: 'Pilotage et supervision', icon: 'phone', what: 'Système de gestion de l’énergie et licence de supervision des bornes.', q: 'système', u: '€', qty: { type: 'const', p: [1] }, unit: { type: 'unif', p: [1500, 3000] }, why: 'Les offres du marché vont de 1 500 à 3 000 €, sans prix de référence : uniforme.' },
  { id: 'etudes', name: 'Études, Consuel, maîtrise d’œuvre', icon: 'doc', what: 'Note de calcul, dossier, attestation de conformité, suivi de chantier.', q: 'dossier', u: '€', qty: { type: 'const', p: [1] }, unit: { type: 'norm', p: [2200, 300] }, why: 'Forfait d’ingénierie bien rodé : normale centrée sur le prix habituel.' },
  { id: 'marquage', name: 'Signalisation et marquage', icon: 'pin', what: 'Peinture au sol et panneau sur chaque place équipée.', q: 'places', u: '€ par place', qty: { type: 'const', p: [10] }, unit: { type: 'tri', p: [60, 90, 150] }, why: 'Petit poste : une triangulaire suffit, son incertitude pèse peu sur le total.' },
  { id: 'aleas', name: 'Aléas de chantier', icon: 'flame', what: 'Carottage imprévu, réseau non repéré, reprise de maçonnerie.', q: 'aléas', u: '€ par aléa', qty: { type: 'pois', p: [1.2] }, unit: { type: 'tri', p: [300, 800, 2500] }, why: 'On compte des événements rares et indépendants : leur nombre suit une loi de Poisson (1,2 en moyenne), le coût de chacun une triangulaire.' },
]
const DEFAULT = Object.fromEntries(ITEMS.map((i) => [i.id, { qty: i.qty, unit: i.unit }])) as Record<Id, { qty: Law; unit: Law }>

/** Valeur la plus probable d'une loi : ce qu'on mettrait dans un chiffrage « à la louche ». */
function mode(l: Law) {
  const p = l.p
  if (l.type === 'tri' || l.type === 'pert') return p[1]
  if (l.type === 'unif') return (p[0] + p[1]) / 2
  if (l.type === 'bern') return p[0] >= 0.5 ? 1 : 0
  if (l.type === 'pois') return Math.floor(p[0])
  return p[0]
}

/* ─────────────── Plan du parking (schéma) ─────────────── */
const COVERED = Array.from({ length: 6 }, (_, i) => 290 + i * 90)
const OUTDOOR = Array.from({ length: 4 }, (_, i) => 380 + i * 90)

function Plan({ sel, hot, onPick, onHot }: { sel: Id; hot: Id | null; onPick: (id: Id) => void; onHot: (id: Id | null) => void }) {
  const G = ({ id, children }: { id: Id; children: ReactNode }) => (
    <g className={`pk__obj${sel === id ? ' is-sel' : ''}${hot === id ? ' is-hot' : ''}`} onClick={() => onPick(id)}
      onMouseEnter={() => onHot(id)} onMouseLeave={() => onHot(null)}>
      <title>{ITEMS.find((x) => x.id === id)!.name}</title>
      {children}
    </g>
  )
  return (
    <svg viewBox="0 0 900 540" className="pk__plan" role="img" aria-label="Plan schématique d’un parking équipé de bornes de recharge">
      <defs>
        <marker id="pk-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="pk__arrowhead" /></marker>
      </defs>
      <rect x="30" y="20" width="840" height="440" className="pk__site" />
      <rect x="40" y="30" width="820" height="88" className="pk__bldg" />
      <line x1="150" y1="30" x2="150" y2="118" className="pk__wall" />
      <line x1="260" y1="30" x2="260" y2="118" className="pk__wall" />
      <text x="95" y="52" className="pk__room">1 · LOCAL TGBT</text>
      <text x="205" y="52" className="pk__room">2 · LOCAL IRVE</text>
      <text x="560" y="78" className="pk__room pk__room--big">BÂTIMENT</text>
      <rect x="280" y="118" width="560" height="100" className="pk__cover" />
      {COVERED.map((x) => <line key={x} x1={x} y1="118" x2={x} y2="218" className="pk__bay" />)}
      <line x1="830" y1="118" x2="830" y2="218" className="pk__bay" />
      <text x="560" y="268" className="pk__road">VOIE DE CIRCULATION</text>
      <line x1="700" y1="245" x2="610" y2="245" className="pk__flow" markerEnd="url(#pk-arr)" />
      <line x1="420" y1="292" x2="510" y2="292" className="pk__flow" markerEnd="url(#pk-arr)" />
      {OUTDOOR.map((x) => <line key={x} x1={x} y1="320" x2={x} y2="420" className="pk__bay" />)}
      <line x1="740" y1="320" x2="740" y2="420" className="pk__bay" />
      <text x="170" y="300" className="pk__room">ESPACES VERTS</text>
      <rect x="0" y="470" width="900" height="70" className="pk__street" />
      <text x="450" y="510" className="pk__road">VOIE PUBLIQUE</text>

      <G id="raccord">
        <path d="M80,446 L80,104 L70,104" className="pk__net" />
        <rect x="62" y="446" width="36" height="22" className="pk__box pk__box--net" />
        <text x="80" y="461" className="pk__tag">ENEDIS</text>
        <text x="98" y="300" className="pk__note" transform="rotate(-90 98 300)">raccordement</text>
      </G>
      <G id="tableau">
        <rect x="70" y="64" width="50" height="40" className="pk__box pk__box--ghost" />
        <text x="95" y="88" className="pk__tag">TGBT</text>
        <rect x="180" y="64" width="50" height="40" className="pk__box" />
        <text x="205" y="88" className="pk__tag">TD</text>
      </G>
      <G id="pilotage">
        <circle cx="246" cy="98" r="5" className="pk__box" />
        <path d="M240,90 a9,9 0 0 1 12,0 M236,86 a14,14 0 0 1 20,0" className="pk__wave" />
      </G>
      <G id="chemin">
        <rect x="230" y="121" width="600" height="7" className="pk__tray" />
      </G>
      <G id="cable">
        <path d={`M205,104 L205,124 L825,124 ${COVERED.map((x) => `M${x + 45},124 L${x + 45},132`).join(' ')} M330,124 L330,412 L${OUTDOOR[3] + 45},412 ${OUTDOOR.map((x) => `M${x + 45},412 L${x + 45},404`).join(' ')}`} className="pk__cable" />
      </G>
      <G id="tranchee">
        <path d={`M330,218 L330,415 L${OUTDOOR[3] + 52},415`} className="pk__trench" />
      </G>
      <G id="mur">
        {COVERED.map((x) => <rect key={x} x={x + 35} y="130" width="20" height="10" className="pk__borne" />)}
      </G>
      <G id="beton">
        {OUTDOOR.map((x) => <rect key={x} x={x + 33} y="386" width="24" height="24" className="pk__slab" />)}
      </G>
      <G id="pied">
        {OUTDOOR.map((x) => <circle key={x} cx={x + 45} cy="398" r="7" className="pk__borne" />)}
      </G>
      <G id="marquage">
        {[...COVERED.map((x) => [x + 45, 180]), ...OUTDOOR.map((x) => [x + 45, 355])].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 3},${y - 10} L${x + 4},${y - 1} L${x},${y - 1} L${x + 3},${y + 10} L${x - 4},${y + 1} L${x},${y + 1} Z`} className="pk__paint" />
        ))}
      </G>
      <G id="pose">
        <circle cx="560" cy="160" r="13" className="pk__pin" />
        <text x="560" y="165" className="pk__tag pk__tag--inv">P</text>
      </G>
      <G id="aleas">
        {[[266, 104], [372, 300], [610, 440]].map(([x, y]) => <path key={x} d={`M${x},${y - 11} L${x + 11},${y + 8} L${x - 11},${y + 8} Z`} className="pk__hazard" />)}
      </G>
      <G id="etudes">
        <rect x="660" y="476" width="200" height="34" className="pk__cart" />
        <text x="760" y="497" className="pk__tag">ÉTUDES · CONSUEL · MOE</text>
      </G>
    </svg>
  )
}

/* ─────────────── Densité d'une loi (petit histogramme) ─────────────── */
function Dens({ law, unit }: { law: Law; unit: string }) {
  const d = useMemo(() => density(law), [law])
  const top = Math.max(...d.h, 1)
  return (
    <div className="pk__dens">
      <svg viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden="true">
        {d.h.map((v, i) => <rect key={i} x={(i / d.h.length) * 200 + 0.5} width={Math.max(0.5, 200 / d.h.length - 1)} y={70 - (v / top) * 66} height={(v / top) * 66} />)}
      </svg>
      <p className="mono"><span>{fmt(d.discrete ? d.lo + 0.5 : d.lo)}</span><span>{unit}</span><span>{fmt(d.discrete ? d.hi - 0.5 : d.hi)}</span></p>
    </div>
  )
}

function LawEditor({ law, def, kinds, unit, onChange }: { law: Law; def: Law; kinds: LawType[]; unit: string; onChange: (l: Law) => void }) {
  const info = LAW_INFO[law.type]
  const [m, s] = moments(law)
  return (
    <div className="pk__law">
      <div className="pk__kinds" role="group" aria-label="Choisir la loi">
        {kinds.map((k) => <button key={k} type="button" className="chip" aria-pressed={law.type === k} onClick={() => onChange(k === def.type ? def : convert(law, k))}>{LAW_INFO[k].name}</button>)}
      </div>
      <div className="pk__params">
        {info.params.map((name, i) => (
          <label key={name} className="pk__param">
            <span className="mono">{name}</span>
            <input type="number" value={law.p[i]} step={law.type === 'bern' || law.type === 'logn' ? 0.05 : law.p[i] > 100 ? 50 : 1} min={0}
              onChange={(e) => {
                const p = [...law.p]; p[i] = Math.max(0, +e.target.value)
                if (law.type === 'bern') p[0] = Math.min(1, p[0])
                if ((law.type === 'tri' || law.type === 'pert') && p[0] <= p[2]) p[1] = Math.min(p[2], Math.max(p[0], p[1]))
                onChange({ ...law, p })
              }} />
          </label>
        ))}
      </div>
      <Dens law={law} unit={unit} />
      <p className="mono pk__mom">moyenne {fmt(m, m < 10 ? 2 : 0)} · écart-type {fmt(s, s < 10 ? 2 : 0)} · {unit}</p>
      <p className="pk__when">{info.when}</p>
    </div>
  )
}

/* ─────────────── Simulation ─────────────── */
const BINS = 46
const HW = 920
type Run = { totals: number[]; parts: Record<Id, number[]>; lo: number; hi: number }

function simulate(laws: Record<Id, { qty: Law; unit: Law }>, n: number, seed: number): Run {
  const r = rng(seed)
  const parts = Object.fromEntries(ITEMS.map((i) => [i.id, [] as number[]])) as Record<Id, number[]>
  const totals: number[] = []
  for (let k = 0; k < n; k++) {
    let t = 0
    for (const it of ITEMS) { const v = draw(laws[it.id].qty, r) * draw(laws[it.id].unit, r); parts[it.id].push(v); t += v }
    totals.push(t)
  }
  const s = [...totals].sort((a, b) => a - b)
  return { totals, parts, lo: s[Math.floor(n * 0.002)] * 0.95, hi: s[Math.floor(n * 0.995)] * 1.04 }
}
const q = (s: number[], p: number) => s[Math.min(s.length - 1, Math.floor(p * s.length))]

export default function Parking() {
  const [laws, setLaws] = useState(DEFAULT)
  const [sel, setSel] = useState<Id>('tranchee')
  const [hot, setHot] = useState<Id | null>(null)
  const [side, setSide] = useState<'qty' | 'unit'>('qty')
  const [n, setN] = useState(5000)
  const [shown, setShown] = useState(5000)
  const [seed, setSeed] = useState(1)
  const [tab, setTab] = useState<'model' | 'sim' | 'lesson'>('model')
  const raf = useRef(0)

  const run = useMemo(() => simulate(laws, n, seed), [laws, n, seed])
  const play = () => {
    cancelAnimationFrame(raf.current)
    setSeed((s) => s + 1)
    if (reduced()) { setShown(n); return }
    const t0 = performance.now(), dur = 3200
    setShown(1)
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / dur)
      setShown(Math.max(1, Math.round(n * p * p)))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  // Une édition de loi ou un changement de taille recalcule tout de suite, sans animation.
  useEffect(() => { cancelAnimationFrame(raf.current); setShown(n) }, [laws, n])

  const view = useMemo(() => run.totals.slice(0, Math.max(1, Math.min(shown, n))), [run, shown, n])
  const sorted = useMemo(() => [...view].sort((a, b) => a - b), [view])
  const hist = useMemo(() => {
    const h = Array(BINS).fill(0)
    view.forEach((v) => { h[Math.max(0, Math.min(BINS - 1, Math.floor(((v - run.lo) / (run.hi - run.lo)) * BINS)))]++ })
    return h
  }, [view, run.lo, run.hi])
  const top = Math.max(...hist, 1)
  const P10 = q(sorted, 0.1), P50 = q(sorted, 0.5), P90 = q(sorted, 0.9)
  const louche = ITEMS.reduce((a, i) => a + mode(laws[i.id].qty) * mode(laws[i.id].unit), 0)
  const over = sorted.filter((v) => v > louche).length / sorted.length
  const X = (v: number) => 20 + ((v - run.lo) / (run.hi - run.lo)) * HW

  // Part de la variance du total expliquée par chaque poste (postes indépendants).
  const contrib = useMemo(() => {
    const N = run.totals.length, mt = run.totals.reduce((a, b) => a + b, 0) / N
    const vt = run.totals.reduce((a, b) => a + (b - mt) ** 2, 0) / N || 1
    return ITEMS.map((it) => {
      const xs = run.parts[it.id], mx = xs.reduce((a, b) => a + b, 0) / N
      let c = 0
      for (let k = 0; k < N; k++) c += (xs[k] - mx) * (run.totals[k] - mt)
      return { it, share: Math.max(0, c / N / vt), mean: mx }
    }).sort((a, b) => b.share - a.share)
  }, [run])

  const item = ITEMS.find((i) => i.id === sel)!
  const L = laws[sel]
  const pick = (id: Id) => { setSel(id); setSide(ITEMS.find((i) => i.id === id)!.qty.type === 'const' ? 'unit' : 'qty') }
  const setLaw = (which: 'qty' | 'unit', l: Law) => setLaws((o) => ({ ...o, [sel]: { ...o[sel], [which]: l } }))
  const isDefault = JSON.stringify(L) === JSON.stringify(DEFAULT[sel])
  const kindsQty: LawType[] = item.qty.type === 'bern' ? ['bern', 'const'] : item.qty.type === 'const' ? ['const', 'unif', 'tri', 'pois'] : ['logn', 'unif', 'tri', 'norm', 'pois', 'const']
  const kindsUnit: LawType[] = ['tri', 'pert', 'unif', 'norm', 'logn', 'const']
  const bandLo = X(P10), bandHi = X(P90)

  return (
    <div className="demo pk">
      <Views value={tab} onChange={setTab} options={[
        { id: 'model', label: 'Modéliser chaque poste' }, { id: 'sim', label: 'Simuler le chantier' }, { id: 'lesson', label: 'Ce qu’il faut retenir' },
      ]} />
      {tab === 'model' && <div className="pk__top">
        <div className="pk__planwrap">
          <Plan sel={sel} hot={hot} onPick={pick} onHot={setHot} />
          <div className="pk__list" role="group" aria-label="Éléments du chantier">
            {ITEMS.map((i) => (
              <button key={i.id} type="button" className={`pk__chip${sel === i.id ? ' is-sel' : ''}`} onClick={() => pick(i.id)}
                onMouseEnter={() => setHot(i.id)} onMouseLeave={() => setHot(null)}>
                <Icon name={i.icon} size={18} weight="regular" /> {i.name}
              </button>
            ))}
          </div>
        </div>

        <aside className="pk__side" aria-live="polite">
          <p className="mono pk__k"><Icon name={item.icon} size={18} weight="regular" /> Élément sélectionné</p>
          <h4>{item.name}</h4>
          <p className="pk__what">{item.what}</p>
          <p className="mono pk__formula">coût = {item.q} × {item.u}</p>
          <div className="seg" role="group" aria-label="Variable">
            <button type="button" className="seg__btn" aria-pressed={side === 'qty'} onClick={() => setSide('qty')}>Quantité</button>
            <button type="button" className="seg__btn" aria-pressed={side === 'unit'} onClick={() => setSide('unit')}>Prix unitaire</button>
          </div>
          {side === 'qty'
            ? <LawEditor key={sel + 'q'} law={L.qty} def={DEFAULT[sel].qty} kinds={kindsQty} unit={item.q} onChange={(l) => setLaw('qty', l)} />
            : <LawEditor key={sel + 'u'} law={L.unit} def={DEFAULT[sel].unit} kinds={kindsUnit} unit={item.u} onChange={(l) => setLaw('unit', l)} />}
          <div className="pk__why">
            <p className="mono">Pourquoi ce choix par défaut</p>
            <p>{item.why}</p>
            {!isDefault && <button type="button" className="chip" onClick={() => setLaws((o) => ({ ...o, [sel]: DEFAULT[sel] }))}>Revenir à la loi par défaut</button>}
          </div>
          <button type="button" className="btn btn--ink pk__go" onClick={() => { setTab('sim'); play() }}><Icon name="dice" size={18} weight="regular" /> Simuler 5 000 chantiers →</button>
        </aside>
      </div>}

      {tab === 'sim' && <div className="pk__sim">
        <div className="pk__simhead">
          <button type="button" className="btn btn--ink pk__go" onClick={play}><Icon name="dice" size={18} weight="regular" /> Lancer la simulation</button>
          <div className="seg" role="group" aria-label="Nombre de tirages">
            {[1000, 5000, 20000].map((v) => <button key={v} type="button" className="seg__btn" aria-pressed={n === v} onClick={() => setN(v)}>{fmt(v)} tirages</button>)}
          </div>
          <p className="mono pk__count">{fmt(view.length)} chantier{view.length > 1 ? "s" : ""} simulé{view.length > 1 ? "s" : ""}</p>
        </div>
        <div className="pk__simgrid">
        <svg viewBox="0 0 960 230" className="pk__hist" role="img" aria-label="Distribution du coût total simulé">
          {hist.map((v, i) => {
            const x0 = 20 + (i / BINS) * HW, x1 = 20 + ((i + 1) / BINS) * HW
            return <rect key={i} x={x0 + 0.5} width={HW / BINS - 1.5} y={196 - (v / top) * 170} height={(v / top) * 170} className={x1 > bandLo && x0 < bandHi ? 'is-mid' : ''} />
          })}
          {([[P10, 'P10'], [P50, 'P50'], [P90, 'P90']] as [number, string][]).map(([v, t], k) => (
            <g key={t}>
              <line x1={X(v)} x2={X(v)} y1={14 + k * 12} y2="198" className="pk__q" />
              <text x={X(v)} y={10 + k * 12} className="pk__qt">{t} · {fmt(v / 1000, 1)} k€</text>
            </g>
          ))}
          {louche > run.lo && louche < run.hi && (
            <g>
              <line x1={X(louche)} x2={X(louche)} y1="60" y2="198" className="pk__louche" />
              <text x={X(louche) - 4} y="72" className="pk__lt" textAnchor="end">à la louche</text>
            </g>
          )}
          <line x1="20" x2={20 + HW} y1="198" y2="198" className="pk__axis" />
          {[0, 0.25, 0.5, 0.75, 1].map((f) => <text key={f} x={20 + f * HW} y="216" className="pk__ax" textAnchor="middle">{fmt((run.lo + f * (run.hi - run.lo)) / 1000)} k€</text>)}
        </svg>
        <div className="pk__contrib">
          <p className="mono pk__k">Ce qui fait varier le total (part de la variance)</p>
          {contrib.slice(0, 7).map(({ it, share, mean }) => (
            <button key={it.id} type="button" className={`pk__bar${sel === it.id ? ' is-sel' : ''}`} onClick={() => pick(it.id)}>
              <span className="pk__bar-n">{it.name}</span>
              <span className="pk__bar-t"><i style={{ width: `${share * 100}%` }} /></span>
              <span className="mono pk__bar-v">{fmt(share * 100)} % · moy. {fmt(mean / 1000, 1)} k€</span>
            </button>
          ))}
        </div>
        </div>
        <div className="demo__kpis">
          <Tile tone="blue" label="P50 : une chance sur deux de faire mieux" value={`${fmt(P50 / 1000, 1)} k€`} />
          <Tile label="fourchette P10 à P90" value={`${fmt(P10 / 1000, 0)} à ${fmt(P90 / 1000, 0)} k€`} />
          <Tile tone="gold" label={`chiffrage à la louche, dépassé dans ${fmt(over * 100)} % des cas`} value={`${fmt(louche / 1000, 1)} k€`} />
          <Tile label="provision prudente (P90 − P50)" value={`+${fmt((P90 - P50) / 1000, 1)} k€`} />
        </div>
      </div>}

      {tab === 'lesson' && <div className="pk__lesson">
        <div>
          <p className="mono">Ce que montre la démo</p>
          <p>Le chiffrage « à la louche » additionne la valeur la plus probable de chaque poste. Il sort presque toujours trop bas, parce que les surcoûts rares (renforcement du raccordement, aléas, tranchée plus longue) ne se compensent pas. Le Monte Carlo les additionne tels quels et donne une fourchette qu’on peut défendre, même sans historique.</p>
        </div>
        <div>
          <p className="mono">Votre cas ressemble à ça ?</p>
          <p>Pas assez de données pour prévoir un coût, un délai ou une production ? On découpe le problème, on modélise chaque élément avec les experts du métier, et la simulation fait le reste.</p>
          <Link className="btn btn--line" to="/contact?sujet=mission">En parler</Link>
        </div>
      </div>}
    </div>
  )
}
