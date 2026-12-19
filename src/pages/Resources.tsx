import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Range, Seg, Tile } from '../demos/ui'
import { Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { scrollToEl } from '../lib/motion'
import { fmt, rng } from '../lib/util'

const num = (s: string) => parseFloat(s.replace(',', '.').replace(/\s/g, ''))

/* ───────── 1. Conversion d'énergie : tout passe par le kWh ───────── */
const UNITS = [
  { id: 'kWh', k: 1 }, { id: 'MWh', k: 1000 }, { id: 'MJ', k: 1 / 3.6 }, { id: 'GJ', k: 1000 / 3.6 },
  { id: 'kcal', k: 0.001163 }, { id: 'tep', k: 11630 }, { id: 'BTU', k: 0.000293071 },
]
function Converter() {
  const [val, setVal] = useState('100')
  const [unit, setUnit] = useState('kWh')
  const kwh = num(val) * UNITS.find((u) => u.id === unit)!.k
  return (
    <>
      <div className="tool__row">
        <input className="field field--big" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} aria-label="Valeur à convertir" />
        <select className="field" value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="Unité de départ">
          {UNITS.map((u) => <option key={u.id}>{u.id}</option>)}
        </select>
      </div>
      <div className="demo__kpis">
        {UNITS.filter((u) => u.id !== unit).map((u) => (
          <Tile key={u.id} label={u.id} value={isFinite(kwh) ? fmt(kwh / u.k, kwh / u.k < 10 ? 3 : 1) : '·'} />
        ))}
      </div>
    </>
  )
}

/* ───────── 2. CO2 d'un trajet (ordres de grandeur, Base Empreinte ADEME) ───────── */
const MODES = [
  { id: 'Avion', g: 259 }, { id: 'Voiture thermique', g: 218 }, { id: 'Bus urbain', g: 113 },
  { id: 'Voiture électrique', g: 103 }, { id: 'TER', g: 28 }, { id: 'TGV', g: 3 },
]
function Trip() {
  const [km, setKm] = useState(450)
  const max = MODES[0].g * km
  return (
    <>
      <Range label="Distance" value={km} min={10} max={1500} step={10} unit={' km'} onChange={setKm} />
      <div className="bars bars--static">
        {MODES.map((m) => (
          <div key={m.id} className="bars__row">
            <span className="bars__name">{m.id}</span>
            <span className="bars__track"><span className="bars__fill" style={{ width: `${((m.g * km) / max) * 100}%` }} /></span>
            <span className="bars__val">{`${fmt((m.g * km) / 1000, 1)} kg`}</span>
          </div>
        ))}
      </div>
    </>
  )
}

/* ───────── 3. Coût de recharge d'un véhicule électrique ───────── */
function Charge() {
  const [cons, setCons] = useState(17)
  const [price, setPrice] = useState(0.2)
  const [km, setKm] = useState(12000)
  const per100 = cons * price
  return (
    <>
      <div className="demo__controls demo__controls--grid">
        <Range label="Consommation" value={cons} min={11} max={28} step={0.5} digits={1} unit={' kWh/100 km'} onChange={setCons} />
        <Range label="Prix de l'électricité" value={price} min={0.1} max={0.8} step={0.01} digits={2} unit={' €/kWh'} onChange={setPrice} />
        <Range label="Kilométrage annuel" value={km} min={3000} max={40000} step={1000} unit={' km'} onChange={setKm} />
      </div>
      <div className="demo__kpis">
        <Tile tone="blue" label="Coût aux 100 km" value={`${fmt(per100, 2)} €`} />
        <Tile label="Budget annuel" value={`${fmt((per100 * km) / 100)} €`} />
        <Tile tone="gold" label="Énergie annuelle" value={`${fmt((cons * km) / 100)} kWh`} />
      </div>
    </>
  )
}

/* ───────── 4. Intervalle de confiance et taille d'échantillon ───────── */
const Z = { '90': 1.645, '95': 1.96, '99': 2.576 }
function Confidence() {
  const [n, setN] = useState(400)
  const [p, setP] = useState(42)
  const [level, setLevel] = useState<keyof typeof Z>('95')
  const [margin, setMargin] = useState(3)
  const z = Z[level]
  const moe = z * Math.sqrt(((p / 100) * (1 - p / 100)) / n) * 100
  const need = Math.ceil((z * z * 0.25) / (margin / 100) ** 2)
  return (
    <>
      <Seg label="Niveau de confiance" value={level} onChange={setLevel}
        options={[{ id: '90', label: '90 %' }, { id: '95', label: '95 %' }, { id: '99', label: '99 %' }]} />
      <div className="demo__controls demo__controls--grid">
        <Range label="Taille de l'échantillon" value={n} min={30} max={3000} step={10} onChange={setN} />
        <Range label="Proportion observée" value={p} min={1} max={99} unit={' %'} onChange={setP} />
        <Range label="Marge d'erreur visée" value={margin} min={1} max={10} step={0.5} digits={1} unit={' pts'} onChange={setMargin} />
      </div>
      <div className="demo__kpis">
        <Tile tone="blue" label="Intervalle de confiance" value={`${fmt(Math.max(0, p - moe), 1)} · ${fmt(Math.min(100, p + moe), 1)} %`} />
        <Tile label="Marge d'erreur actuelle" value={`± ${fmt(moe, 1)} pts`} />
        <Tile tone="gold" label={`Échantillon pour ± ${fmt(margin, 1)} pts`} value={fmt(need)} />
      </div>
    </>
  )
}

/* ───────── 5. Statistiques express d'un CSV collé ───────── */
const SAMPLE = 'site;puissance_kw;disponibilite\nNord;2400;97,2\nSud;1800;94,5\nEst;3100;\nOuest;2750;98,1\nCentre;1950;91,8'
function CsvStats() {
  const [text, setText] = useState(SAMPLE)
  const cols = useMemo(() => {
    const lines = text.trim().split(/\r?\n/).filter(Boolean)
    if (lines.length < 2) return []
    const sep = [';', '\t', ','].find((s) => lines[0].includes(s)) ?? ','
    const head = lines[0].split(sep)
    const rows = lines.slice(1).map((l) => l.split(sep))
    return head.map((name, i) => {
      const raw = rows.map((r) => (r[i] ?? '').trim())
      const filled = raw.filter((v) => v !== '')
      const nums = filled.map(num).filter((v) => !isNaN(v))
      if (!nums.length || nums.length < filled.length) return { name, missing: raw.length - filled.length, text: `${new Set(filled).size} valeurs distinctes` }
      const s = [...nums].sort((a, b) => a - b)
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length
      const sd = Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, nums.length - 1))
      const med = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
      return { name, missing: raw.length - filled.length, mean, med, sd, min: s[0], max: s[s.length - 1] }
    })
  }, [text])
  return (
    <>
      <textarea className="field field--area" rows={6} value={text} onChange={(e) => setText(e.target.value)} aria-label="Données CSV" spellCheck={false} data-lenis-prevent />
      <div className="table-wrap" data-lenis-prevent>
        <table className="table">
          <thead><tr><th>Colonne</th><th>Moyenne</th><th>Médiane</th><th>Écart-type</th><th>Min · Max</th><th>Manquants</th></tr></thead>
          <tbody>
            {cols.map((c) => (
              <tr key={c.name}>
                <td><strong>{c.name}</strong></td>
                {c.mean !== undefined ? (
                  <>
                    <td className="mono">{fmt(c.mean, 2)}</td><td className="mono">{fmt(c.med!, 2)}</td>
                    <td className="mono">{fmt(c.sd!, 2)}</td><td className="mono">{`${fmt(c.min!, 2)} · ${fmt(c.max!, 2)}`}</td>
                  </>
                ) : <td colSpan={4}>{c.text}</td>}
                <td className="mono">{c.missing}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ───────── 6. Monte Carlo de planning (loi PERT) ───────── */
type Task = { name: string; a: number; m: number; b: number }
function Planning() {
  const [tasks, setTasks] = useState<Task[]>([
    { name: 'Collecte des données', a: 5, m: 8, b: 15 },
    { name: 'Modèle', a: 8, m: 12, b: 25 },
    { name: 'Tableau de bord', a: 4, m: 6, b: 10 },
    { name: 'Recette et passation', a: 2, m: 4, b: 8 },
  ])
  const sim = useMemo(() => {
    const r = rng(5)
    // Tirage PERT approché par une loi bêta (méthode de Jöhnk simplifiée via deux gammas d'Erlang).
    const gamma = (k: number) => { let s = 0; for (let i = 0; i < Math.round(k); i++) s -= Math.log(1 - r()); return s }
    const pert = (t: Task) => {
      const lo = Math.min(t.a, t.m, t.b), hi = Math.max(t.a, t.m, t.b)
      if (hi === lo) return lo
      const al = 1 + (4 * (t.m - lo)) / (hi - lo)
      const be = 1 + (4 * (hi - t.m)) / (hi - lo)
      const x = gamma(al), y = gamma(be)
      return lo + (x / (x + y || 1)) * (hi - lo)
    }
    const runs = Array.from({ length: 3000 }, () => tasks.reduce((s, t) => s + pert(t), 0)).sort((a, b) => a - b)
    const q = (f: number) => runs[Math.floor(f * (runs.length - 1))]
    const lo = runs[0], hi = runs[runs.length - 1]
    const bins = Array.from({ length: 28 }, () => 0)
    runs.forEach((v) => bins[Math.min(27, Math.floor(((v - lo) / (hi - lo || 1)) * 28))]++)
    return { p50: q(0.5), p80: q(0.8), p95: q(0.95), naive: tasks.reduce((s, t) => s + t.m, 0), bins, lo, hi }
  }, [tasks])
  const maxBin = Math.max(...sim.bins)
  const set = (i: number, k: keyof Task, v: string) =>
    setTasks((ts) => ts.map((t, j) => (j === i ? { ...t, [k]: k === 'name' ? v : Math.max(0, +v || 0) } : t)))
  return (
    <>
      <div className="table-wrap">
        <table className="table table--edit">
          <thead><tr><th>Tâche</th><th>Optimiste (j)</th><th>Probable (j)</th><th>Pessimiste (j)</th></tr></thead>
          <tbody>
            {tasks.map((t, i) => (
              <tr key={i}>
                <td><input className="field field--cell" value={t.name} onChange={(e) => set(i, 'name', e.target.value)} aria-label="Nom de la tâche" /></td>
                {(['a', 'm', 'b'] as const).map((k) => (
                  <td key={k}><input className="field field--cell mono" inputMode="numeric" value={t[k]} onChange={(e) => set(i, k, e.target.value)} aria-label={k} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="btn-row">
        <button type="button" className="btn btn--line btn--sm" onClick={() => setTasks((t) => [...t, { name: 'Nouvelle tâche', a: 2, m: 3, b: 6 }])}>+ Ajouter une tâche</button>
        {tasks.length > 1 && <button type="button" className="btn btn--line btn--sm" onClick={() => setTasks((t) => t.slice(0, -1))}>− Retirer la dernière</button>}
      </div>
      <div className="histo" aria-label="Distribution de la durée totale sur 3 000 simulations">
        {sim.bins.map((b, i) => {
          const v = sim.lo + ((i + 0.5) / 28) * (sim.hi - sim.lo)
          return <span key={i} className={v <= sim.p80 ? 'is-in' : ''} style={{ height: `${(b / maxBin) * 100}%` }} />
        })}
      </div>
      <div className="demo__kpis">
        <Tile label="Somme des durées probables" value={`${fmt(sim.naive)} j`} />
        <Tile tone="blue" label="Médiane (P50)" value={`${fmt(sim.p50)} j`} />
        <Tile tone="gold" label="Engagement prudent (P80)" value={`${fmt(sim.p80)} j`} />
        <Tile label="Pire cas raisonnable (P95)" value={`${fmt(sim.p95)} j`} />
      </div>
    </>
  )
}

/* ───────── 7. Cahier des charges de tableau de bord ───────── */
function Brief() {
  const [f, setF] = useState({
    name: 'Suivi de la maintenance',
    decision: 'Prioriser les interventions du mois suivant',
    users: 'Direction des opérations, chefs de site',
    freq: 'Hebdomadaire',
    kpis: 'Taux de réalisation\nInterventions en attente\nDélai moyen de traitement',
    sources: 'GMAO, fichier Excel de planification',
  })
  const [copied, setCopied] = useState(false)
  const md = `# Cahier des charges : ${f.name}

## 1. La décision à éclairer
${f.decision}

## 2. Utilisateurs
${f.users}
Fréquence de consultation : ${f.freq.toLowerCase()}

## 3. Indicateurs
| Indicateur | Définition | Unité | Sens souhaité | Source | Propriétaire |
|---|---|---|---|---|---|
${f.kpis.split('\n').filter(Boolean).map((k) => `| ${k.trim()} | | | ↑ / ↓ | | |`).join('\n')}

## 4. Sources de données
${f.sources}

## 5. Questions à trancher avant de construire
- Quel seuil déclenche une action ?
- Qui corrige une donnée fausse, et en combien de temps ?
- Quel niveau de détail : direction, site, équipe ?
- Que se passe-t-il si l'indicateur se dégrade trois semaines de suite ?
`
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((o) => ({ ...o, [k]: e.target.value }))
  const download = () => {
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'cahier-des-charges-tableau-de-bord.md'
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="brief">
      <div className="brief__form">
        <label className="ctl"><span>Nom du tableau de bord</span><input className="field" value={f.name} onChange={set('name')} /></label>
        <label className="ctl"><span>Quelle décision doit-il éclairer ?</span><input className="field" value={f.decision} onChange={set('decision')} /></label>
        <label className="ctl"><span>Pour qui ?</span><input className="field" value={f.users} onChange={set('users')} /></label>
        <label className="ctl"><span>À quelle fréquence ?</span>
          <select className="field" value={f.freq} onChange={set('freq')}>{['Quotidienne', 'Hebdomadaire', 'Mensuelle', 'Trimestrielle'].map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <label className="ctl"><span>Indicateurs (un par ligne)</span><textarea className="field field--area" rows={4} value={f.kpis} onChange={set('kpis')} /></label>
        <label className="ctl"><span>Sources de données</span><input className="field" value={f.sources} onChange={set('sources')} /></label>
      </div>
      <div className="brief__out">
        <pre className="brief__md" data-lenis-prevent>{md}</pre>
        <div className="btn-row">
          <button type="button" className="btn btn--ink btn--sm" onClick={download}>Télécharger (.md) ↓</button>
          <button type="button" className="btn btn--line btn--sm" onClick={() => { navigator.clipboard?.writeText(md); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? 'Copié ✓' : 'Copier'}</button>
        </div>
      </div>
    </div>
  )
}

/* ───────── 8. Palettes dataviz accessibles et contraste ───────── */
const PALETTES = [
  { name: 'Catégorielle, sûre pour les daltoniens (Okabe-Ito)', colors: ['#000000', '#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7'] },
  { name: 'Séquentielle (une grandeur qui monte)', colors: ['#FFF4E6', '#FFD8A8', '#FFA94D', '#FF7A1A', '#E8590C', '#B23A07', '#6E2302'] },
  { name: 'Divergente (écart à une cible)', colors: ['#0B4F8A', '#4C8DC9', '#A9CBEA', '#F2F0EB', '#F5B49A', '#D9653B', '#8F2A0B'] },
]
const lum = (hex: string) => {
  const c = hex.replace('#', '').match(/.{2}/g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
function Palettes() {
  const [fg, setFg] = useState('#FF4F1A')
  const [bg, setBg] = useState('#F1EFE9')
  const [copied, setCopied] = useState('')
  const ok = /^#[0-9a-f]{6}$/i
  const r = ok.test(fg) && ok.test(bg) ? ratio(fg, bg) : NaN
  return (
    <>
      {PALETTES.map((p) => (
        <div key={p.name} className="pal">
          <p className="mono pal__name">{p.name}</p>
          <div className="pal__row">
            {p.colors.map((c) => (
              <button key={c} type="button" className="pal__sw" style={{ background: c }} data-cursor="Copier"
                onClick={() => { navigator.clipboard?.writeText(c); setCopied(c); setTimeout(() => setCopied(''), 1200) }}>
                <span className="mono">{copied === c ? '✓' : c}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="contrast">
        <label className="ctl"><span>Texte</span><span className="contrast__in"><input type="color" value={ok.test(fg) ? fg : '#000000'} onChange={(e) => setFg(e.target.value)} aria-label="Couleur du texte" /><input className="field mono" value={fg} onChange={(e) => setFg(e.target.value)} /></span></label>
        <label className="ctl"><span>Fond</span><span className="contrast__in"><input type="color" value={ok.test(bg) ? bg : '#ffffff'} onChange={(e) => setBg(e.target.value)} aria-label="Couleur du fond" /><input className="field mono" value={bg} onChange={(e) => setBg(e.target.value)} /></span></label>
        <div className="contrast__demo" style={{ color: fg, background: bg }}>Aa · 12,4 GW</div>
        <div className="demo__kpis">
          <Tile tone="blue" label="Ratio de contraste" value={isNaN(r) ? '·' : `${fmt(r, 2)} : 1`} />
          <Tile label="Texte courant (AA 4,5)" value={r >= 4.5 ? 'Conforme' : 'Insuffisant'} />
          <Tile label="Grand texte, graphiques (AA 3)" value={r >= 3 ? 'Conforme' : 'Insuffisant'} />
        </div>
      </div>
    </>
  )
}

/* ───────── Données ouvertes à connaître ───────── */
const OPEN_DATA = [
  { name: 'éCO2mix', by: 'RTE', url: 'https://www.rte-france.com/eco2mix', what: 'Consommation, production et émissions de l’électricité française, au quart d’heure.' },
  { name: 'ODRÉ', by: 'Open Data Réseaux Énergies', url: 'https://odre.opendatasoft.com', what: 'Données des réseaux d’électricité et de gaz : production, consommation, infrastructures.' },
  { name: 'Agence ORE', by: 'Gestionnaires de distribution', url: 'https://www.agenceore.fr', what: 'Consommations locales d’électricité et de gaz, jusqu’à la maille IRIS.' },
  { name: 'Base Empreinte', by: 'ADEME', url: 'https://base-empreinte.ademe.fr', what: 'Facteurs d’émission officiels pour tout bilan carbone en France.' },
  { name: 'ENTSO-E Transparency', by: 'Réseaux européens', url: 'https://transparency.entsoe.eu', what: 'Production, échanges et prix de l’électricité dans toute l’Europe.' },
  { name: 'Ember', by: 'Think tank', url: 'https://ember-energy.org/data/', what: 'Mix électrique et intensité carbone de plus de 200 pays, téléchargeable.' },
  { name: 'Our World in Data', by: 'Université d’Oxford', url: 'https://ourworldindata.org/energy', what: 'Séries longues sur l’énergie, prêtes à l’emploi et bien sourcées.' },
  { name: 'Open-Meteo', by: 'API météo libre', url: 'https://open-meteo.com', what: 'Vent, ensoleillement, température : historique et prévisions, sans clé d’API.' },
]

export const RESOURCE_LIST: { id: string; title: string; tag: string; note: string; node: () => ReactNode }[] = [
  { id: 'planning', title: 'Monte Carlo de planning', tag: 'Gestion de projet', note: 'Optimiste, probable, pessimiste : 3 000 simulations donnent une date d’engagement réaliste, au lieu de la somme des durées probables.', node: () => <Planning /> },
  { id: 'cahier-des-charges', title: 'Cahier des charges de tableau de bord', tag: 'Modèle à télécharger', note: 'Six questions, un document prêt à partager. Le modèle que j’utilise en début de mission.', node: () => <Brief /> },
  { id: 'palettes', title: 'Palettes dataviz et contraste', tag: 'Accessibilité', note: 'Trois palettes testées pour les daltoniens, et un vérificateur de contraste WCAG.', node: () => <Palettes /> },
  { id: 'convertisseur', title: "Convertisseur d'énergie", tag: 'Énergie', note: 'kWh, MJ, tep, kcal, BTU : une valeur, toutes les unités.', node: () => <Converter /> },
  { id: 'co2-trajet', title: "CO₂ d'un trajet", tag: 'Carbone', note: "Comparez les modes de transport, par passager. Ordres de grandeur de la Base Empreinte de l'ADEME.", node: () => <Trip /> },
  { id: 'recharge', title: 'Coût de recharge d’un véhicule électrique', tag: 'Mobilité', note: 'Aux 100 km et sur l’année, selon votre prix du kWh.', node: () => <Charge /> },
  { id: 'echantillon', title: "Intervalle de confiance et taille d'échantillon", tag: 'Statistiques', note: 'Pour un sondage ou un test : quelle précision, et combien de réponses faut-il ?', node: () => <Confidence /> },
  { id: 'csv', title: "Statistiques express d'un CSV", tag: 'Données', note: 'Collez vos données : moyenne, médiane, écart-type et valeurs manquantes par colonne.', node: () => <CsvStats /> },
]

function Tool({ id, n, title, note, tag, children }: { id: string; n: number; title: string; note: string; tag: string; children: ReactNode }) {
  return (
    <section className="tool" id={id} aria-labelledby={`${id}-t`}>
      <header className="tool__head">
        <span className="mono tool__n">{String(n).padStart(2, '0')}</span>
        <div>
          <p className="mono tool__tag">{tag}</p>
          <h2 id={`${id}-t`} className="tool__t">{title}</h2>
          <p className="tool__note">{note}</p>
        </div>
      </header>
      <div className="tool__body">{children}</div>
    </section>
  )
}

export default function Resources() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => scrollToEl(hash), 700)
  }, [hash])
  return (
    <div className="page resources">
      <section className="shell rel">
        <Kwh id="ressources" style={{ top: 12, right: '12%' }} />
        <div className="page__head">
          <p className="mono label">Gratuit · sans inscription · rien n'est envoyé</p>
          <SplitTitle className="page__title" delay={0.5}>Ressources</SplitTitle>
          <Reveal delay={0.7}>
            <p className="page__lede">Huit outils que j'utilise en mission, ou que j'aurais aimé avoir sous la main. Tout se calcule dans votre navigateur. Servez-vous, partagez-les.</p>
          </Reveal>
        </div>
      </section>

      <div className="shell resources__grid">
        <nav className="resources__nav mono" aria-label="Outils">
          {RESOURCE_LIST.map((r, i) => (
            <button key={r.id} type="button" onClick={() => scrollToEl(`#${r.id}`)}>
              <span>{String(i + 1).padStart(2, '0')}</span>{r.title}
            </button>
          ))}
          <button type="button" onClick={() => scrollToEl('#open-data')}><span>+</span>Données ouvertes</button>
        </nav>
        <div className="resources__tools">
          {RESOURCE_LIST.map((r, i) => (
            <Tool key={r.id} id={r.id} n={i + 1} title={r.title} note={r.note} tag={r.tag}>{r.node()}</Tool>
          ))}

          <section className="tool" id="open-data" aria-labelledby="open-data-t">
            <header className="tool__head">
              <span className="mono tool__n">+</span>
              <div>
                <p className="mono tool__tag">Sources</p>
                <h2 id="open-data-t" className="tool__t">Données ouvertes à connaître</h2>
                <p className="tool__note">Les sources que j'ouvre en premier quand une question énergie arrive.</p>
              </div>
            </header>
            <ul className="rows">
              {OPEN_DATA.map((d) => (
                <li key={d.name}>
                  <a href={d.url} target="_blank" rel="noreferrer" className="row row--ext" data-cursor="Ouvrir">
                    <span className="row__t">{d.name}<span className="mono row__by">{d.by}</span></span>
                    <span className="row__d">{d.what}</span>
                    <span className="row__h mono">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
