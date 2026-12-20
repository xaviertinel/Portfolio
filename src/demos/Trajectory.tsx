import { useMemo, useState } from 'react'
import { fmt, path, scale } from '../lib/util'
import { Icon, type IconName } from '../components/Icon'
import { H, M, Plot, Range, Seg, Tile, W, ticks } from './ui'
import { onTabsKeyDown, tabProps } from '../lib/a11y'

// ────────────────────────────────────────────────────────────────
//  Bilan carbone, ACV et trajectoire pour votre entreprise.
//  Facteurs d'émission : ordres de grandeur de la Base Empreinte et
//  d'Impact CO2 (ADEME). Les hypothèses simplificatrices sont signalées.
//  Aucune donnée de France Travail.
// ────────────────────────────────────────────────────────────────

type Heat = 'gaz' | 'elec' | 'reseau'
type Profile = { staff: number; m2: number; heat: Heat; cars: number; ev: number; remote: number; buy: number; plane: number }
const DEF: Profile = { staff: 120, m2: 2400, heat: 'gaz', cars: 15, ev: 10, remote: 1, buy: 1.2, plane: 800 }

/** kgCO2e par unité. */
const F = {
  elec: 0.052, gaz: 0.227, reseau: 0.11, // par kWh
  car: 0.2, // véhicule thermique, par km
  commuteCar: 0.2, commuteTc: 0.03,
  plane: 0.23, train: 0.004, // par km et par passager
  buy: 0.35, // par euro d'achats, ratio monétaire moyen (hypothèse)
  laptop: 156, laptopFab: 114,
  meal: 2.0, mealVeg: 0.5,
}

type Lever = { id: string; icon: IconName; name: string; practice: string; post: Post }
type Post = 'energie' | 'flotte' | 'trajets' | 'deplacements' | 'achats' | 'numerique' | 'repas'
const POSTS: { id: Post; name: string; scope: 1 | 2 | 3 }[] = [
  { id: 'energie', name: 'Énergie des bâtiments', scope: 1 },
  { id: 'flotte', name: 'Flotte de véhicules', scope: 1 },
  { id: 'trajets', name: 'Trajets domicile-travail', scope: 3 },
  { id: 'deplacements', name: 'Déplacements professionnels', scope: 3 },
  { id: 'achats', name: 'Achats de biens et services', scope: 3 },
  { id: 'numerique', name: 'Équipements numériques', scope: 3 },
  { id: 'repas', name: 'Repas des salariés', scope: 3 },
]

const LEVERS: Lever[] = [
  { id: 'operat', icon: 'bolt', name: 'Sobriété énergétique des bureaux', practice: 'Suivi des consommations sur OPERAT, consignes de chauffage, éclairage et veille. Le décret tertiaire vise −40 % d’énergie en 2030.', post: 'energie' },
  { id: 'pac', icon: 'flame', name: 'Sortir du gaz pour le chauffage', practice: 'Pompe à chaleur ou raccordement au réseau de chaleur au prochain remplacement de chaudière.', post: 'energie' },
  { id: 'fleet', icon: 'car', name: 'Flotte réduite et électrifiée', practice: 'Moins de véhicules de service, électriques en priorité, autopartage entre équipes.', post: 'flotte' },
  { id: 'commute', icon: 'train', name: 'Mobilités douces pour venir au travail', practice: 'Pass transport pris en charge à 100 %, vélos à assistance électrique, forfait mobilités durables.', post: 'trajets' },
  { id: 'remote', icon: 'home', name: 'Un jour de télétravail en plus', practice: 'Accord de télétravail, avec des locaux redimensionnés en conséquence.', post: 'trajets' },
  { id: 'train', icon: 'train', name: 'Le train sous 4 heures de trajet', practice: 'Politique voyage : avion interdit quand le train fait le trajet en moins de 4 heures.', post: 'deplacements' },
  { id: 'buy', icon: 'cart', name: 'Critères carbone dans les achats', practice: 'Bilan carbone ou trajectoire demandés aux fournisseurs, pondération dans la notation des offres.', post: 'achats' },
  { id: 'it', icon: 'recycle', name: 'Numérique responsable', practice: 'Ordinateurs portables plutôt que fixes, reconditionné, durée de vie allongée à 6 ans, don à des associations en fin d’usage.', post: 'numerique' },
  { id: 'veg', icon: 'leaf', name: 'Menus végétariens au restaurant d’entreprise', practice: 'Option végétarienne quotidienne et un jour 100 % végétarien.', post: 'repas' },
]

function bilan(p: Profile, on: Set<string>): Record<Post, number> {
  const heatKwh = p.m2 * 100 * (on.has('operat') ? 0.6 : 1)
  const elecKwh = p.m2 * 70 * (on.has('operat') ? 0.6 : 1)
  const heat: Heat = on.has('pac') && p.heat === 'gaz' ? 'elec' : p.heat
  const heatF = heat === 'gaz' ? F.gaz : heat === 'reseau' ? F.reseau : F.elec / 2.8 // PAC : COP ~2,8
  const cars = p.cars * (on.has('fleet') ? 0.7 : 1), ev = on.has('fleet') ? 1 : p.ev / 100
  const km = 20000
  const days = 210 * ((5 - Math.min(4, p.remote + (on.has('remote') ? 1 : 0))) / 5)
  const carShare = on.has('commute') ? 0.4 : 0.6
  const plane = p.plane * (on.has('train') ? 0.35 : 1), train = 1500 + (on.has('train') ? p.plane * 0.65 * 1.3 : 0)
  const life = on.has('it') ? 6 : 4, recond = on.has('it') ? 0.5 : 1
  const meal = on.has('veg') ? F.meal * 0.8 : F.meal
  return {
    energie: (heatKwh * heatF + elecKwh * F.elec) / 1000,
    flotte: (cars * km * ((1 - ev) * F.car + ev * 0.17 * F.elec)) / 1000,
    trajets: (p.staff * 25 * days * (carShare * F.commuteCar + 0.3 * F.commuteTc)) / 1000,
    deplacements: (p.staff * (plane * F.plane + train * F.train)) / 1000,
    achats: (p.buy * 1e6 * F.buy * (on.has('buy') ? 0.85 : 1)) / 1000,
    numerique: (p.staff * 1.8 * ((F.laptopFab * recond) / life + (F.laptop - F.laptopFab) / 4)) / 1000,
    repas: (p.staff * 210 * meal) / 1000,
  }
}
const sum = (b: Record<Post, number>) => Object.values(b).reduce((a, v) => a + v, 0)

/* ─────────────── 100+ entreprises notées : ce que font les meilleures ─────────────── */
const PRACTICES: { icon: IconName; theme: string; items: string[] }[] = [
  { icon: 'scan', theme: 'Mesurer', items: ['Bilan carbone sur les trois scopes, refait chaque année', 'Consommations déclarées sur OPERAT', 'Objectifs à moyen terme comparés aux scénarios du GIEC'] },
  { icon: 'train', theme: 'Se déplacer', items: ['Train sous 4 heures de trajet', 'Pass transport et vélo pris en charge à 100 %', 'Forfait mobilités durables, télétravail encadré', 'Flotte réduite et électrifiée'] },
  { icon: 'phone', theme: 'Numérique', items: ['Référentiel d’écoconception RGESN', 'Portables plutôt que fixes : 50 à 80 % d’émissions en moins', 'Matériel reconditionné, durée de vie allongée', 'Serveurs virtualisés, purge régulière des données'] },
  { icon: 'recycle', theme: 'Consommer', items: ['Politique papier et zéro déchet', 'Labels EPEAT, TCO ou Ange Bleu dans les achats informatiques', 'Don du matériel en fin d’usage (Emmaüs Connect et autres)'] },
  { icon: 'user', theme: 'Embarquer les équipes', items: ['Fresque du climat pour tous les salariés', 'Référents climat dans chaque direction'] },
  { icon: 'check', theme: 'S’engager', items: ['Trajectoire validée par la SBTi', 'Adhésion au Pacte mondial des Nations unies', 'Reporting selon la GRI, certification ISO 14001 ou 50001'] },
]

/* ─────────────── ACV d'un ordinateur portable ─────────────── */
function Acv() {
  const [life, setLife] = useState(4)
  const [kind, setKind] = useState<'neuf' | 'recond'>('neuf')
  const [fleet, setFleet] = useState(100)
  const fab = kind === 'recond' ? F.laptopFab * 0.2 : F.laptopFab
  const use = (F.laptop - F.laptopFab) / 4 // par an, hypothèse : le reste du cycle de vie réparti sur 4 ans
  const perYear = fab / life + use
  const ref = F.laptopFab / 4 + use
  const stages = [
    { n: 'Extraction et fabrication', v: F.laptopFab, c: 'is-a' },
    { n: 'Transport, usage et fin de vie', v: F.laptop - F.laptopFab, c: 'is-b' },
  ]
  return (
    <div className="cb__acv">
      <div className="cb__acvl">
        <p className="mono cb__k"><Icon name="phone" size={18} weight="regular" /> Cycle de vie d’un ordinateur portable</p>
        <div className="cb__stack" aria-label="Répartition du cycle de vie">
          {stages.map((s) => <span key={s.n} className={s.c} style={{ flex: s.v }}><b>{fmt(s.v)} kg</b><em>{s.n}</em></span>)}
        </div>
        <p className="cb__note">Environ <b>156 kgCO₂e</b> sur tout le cycle de vie, dont <b>114</b> avant même le premier allumage. Pour le numérique, la fabrication pèse bien plus que l’électricité consommée.</p>
        <div className="cb__ctl">
          <Range label="Durée d’usage" value={life} min={2} max={8} unit=" ans" onChange={setLife} />
          <Seg label="Achat" value={kind} onChange={setKind} options={[{ id: 'neuf', label: 'Neuf' }, { id: 'recond', label: 'Reconditionné' }]} />
          <Range label="Parc de l’entreprise" value={fleet} min={10} max={2000} step={10} unit=" postes" onChange={setFleet} />
        </div>
      </div>
      <div className="cb__acvr">
        <Tile tone="blue" label="par poste et par an" value={`${fmt(perYear, 1)} kgCO₂e`} />
        <Tile label={`pour ${fmt(fleet)} postes, chaque année`} value={`${fmt((perYear * fleet) / 1000, 1)} tCO₂e`} />
        <Tile tone={perYear < ref ? 'gold' : undefined} label="par rapport à un portable neuf gardé 4 ans" value={Math.abs(1 - perYear / ref) < 0.005 ? 'référence' : `${perYear < ref ? '−' : '+'}${fmt(Math.abs(1 - perYear / ref) * 100)} %`} />
        <p className="cb__hint">Une ACV suit un produit de l’extraction des matières à la fin de vie. Un bilan carbone additionne ces empreintes pour toute l’entreprise. Hypothèses : usage, transport et fin de vie répartis sur 4 ans ; un reconditionné réutilise l’essentiel de la fabrication (20 % conservés).</p>
      </div>
    </div>
  )
}

const YEARS = [2025, 2026, 2027, 2028, 2029, 2030]

export default function Trajectory() {
  const [tab, setTab] = useState<'bilan' | 'acv' | 'traj' | 'best'>('bilan')
  const [p, setP] = useState(DEF)
  const [on, setOn] = useState<Set<string>>(new Set(['operat', 'train']))
  const set = <K extends keyof Profile>(k: K) => (v: Profile[K]) => setP((o) => ({ ...o, [k]: v }))
  const toggle = (id: string) => setOn((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  const base = useMemo(() => bilan(p, new Set()), [p])
  const after = useMemo(() => bilan(p, on), [p, on])
  const T0 = sum(base), T1 = sum(after)
  const scopes = [1, 2, 3].map((s) => POSTS.filter((q) => q.scope === s).reduce((a, q) => a + base[q.id], 0))
  // L'électricité des bâtiments relève du scope 2 : on la sépare de l'énergie.
  const elec = (p.m2 * 70 * F.elec + (p.heat === 'elec' ? p.m2 * 100 * F.elec : 0)) / 1000
  scopes[0] -= elec; scopes[1] += elec
  const top = Math.max(...POSTS.map((q) => base[q.id]))
  const gains = LEVERS.map((l) => ({ l, g: T0 - sum(bilan(p, new Set([l.id]))) })).sort((a, b) => b.g - a.g)

  // Trajectoire : leviers déployés progressivement de 2026 à 2030 ; cible au rythme SBTi 1,5 °C (−4,2 % par an).
  const traj = YEARS.map((_, i) => T0 - ((T0 - T1) * i) / 5)
  const sbti = YEARS.map((_, i) => T0 * (1 - 0.042 * i))
  const x = scale(2025, 2030, M.l + 8, W - M.r - 8)
  const ymax = Math.ceil((T0 * 1.08) / 100) * 100
  const y = scale(0, ymax, H - M.b, M.t)

  return (
    <div className="demo cb">
      <div className="cb__tabs" role="tablist" aria-label="Volets de la démo carbone" onKeyDown={onTabsKeyDown}>
        {([['bilan', '1 · Bilan carbone', 'bars'], ['acv', '2 · ACV d’un objet', 'recycle'], ['traj', '3 · Trajectoire', 'trend'], ['best', '4 · Ce que font les meilleurs', 'check']] as const).map(([id, l, ic]) => (
          <button key={id} type="button" {...tabProps(`cb-${id}`, tab === id, 'cb-panel')} className="cb__tab" onClick={() => setTab(id)}>
            <Icon name={ic} size={18} weight="regular" /> {l}
          </button>
        ))}
      </div>

      <div className="tabpanel" role="tabpanel" id="cb-panel" aria-labelledby={`tab-cb-${tab}`}>
      {tab === 'bilan' && (
        <div className="cb__bilan">
          <div className="cb__form">
            <p className="mono cb__k"><Icon name="factory" size={18} weight="regular" /> Décrivez votre entreprise</p>
            <Range label="Salariés" value={p.staff} min={10} max={2000} step={10} onChange={set('staff')} />
            <Range label="Surface de bureaux" value={p.m2} min={200} max={40000} step={100} unit=" m²" onChange={set('m2')} />
            <Seg label="Chauffage" value={p.heat} onChange={set('heat')} options={[{ id: 'gaz', label: 'Gaz' }, { id: 'elec', label: 'Électrique' }, { id: 'reseau', label: 'Réseau de chaleur' }]} />
            <Range label="Véhicules de service" value={p.cars} min={0} max={300} onChange={set('cars')} />
            <Range label="dont électriques" value={p.ev} min={0} max={100} step={5} unit=" %" onChange={set('ev')} />
            <Range label="Jours de télétravail par semaine" value={p.remote} min={0} max={4} onChange={set('remote')} />
            <Range label="Avion par salarié et par an" value={p.plane} min={0} max={10000} step={100} unit=" km" onChange={set('plane')} />
            <Range label="Achats annuels" value={p.buy} min={0.1} max={50} step={0.1} digits={1} unit=" M€" onChange={set('buy')} />
          </div>
          <div className="cb__res">
            <div className="demo__kpis">
              <Tile tone="blue" label="émissions annuelles" value={`${fmt(T0)} tCO₂e`} />
              <Tile label="par salarié" value={`${fmt(T0 / p.staff, 1)} t`} />
              <Tile label="scope 3 (hors de vos murs)" value={`${fmt((scopes[2] / T0) * 100)} %`} />
            </div>
            <div className="cb__scopes" aria-label="Répartition par scope">
              {scopes.map((v, i) => <span key={i} className={`cb__sc cb__sc--${i + 1}`} style={{ flex: Math.max(v, T0 * 0.03) }}><b>Scope {i + 1}</b><em>{fmt(v)} t</em></span>)}
            </div>
            <ul className="cb__posts">
              {[...POSTS].sort((a, b) => base[b.id] - base[a.id]).map((q) => (
                <li key={q.id}>
                  <span>{q.name}</span>
                  <span className="cb__bar"><i style={{ width: `${(base[q.id] / top) * 100}%` }} /></span>
                  <b className="mono">{fmt(base[q.id])} t</b>
                </li>
              ))}
            </ul>
            <p className="cb__hint">Scope 1 : ce que vous brûlez (chaudière, véhicules). Scope 2 : l’électricité achetée. Scope 3 : tout le reste, des achats aux trajets des salariés, souvent l’essentiel. Hypothèses : 170 kWh par m², 20 000 km par véhicule, 25 km de trajet par jour, achats à 0,35 kgCO₂e par euro.</p>
          </div>
        </div>
      )}

      {tab === 'acv' && <Acv />}

      {tab === 'traj' && (
        <div className="cb__traj">
          <div className="cb__levers">
            <p className="mono cb__k"><Icon name="target" size={18} weight="regular" /> Activez des leviers, classés par tonnes évitées chez vous</p>
            {gains.map(({ l, g }) => (
              <button key={l.id} type="button" className="cb__lever" aria-pressed={on.has(l.id)} onClick={() => toggle(l.id)}>
                <Icon name={l.icon} size={20} weight="duotone" />
                <span><b>{l.name}</b><small>{l.practice}</small></span>
                <em className="mono">−{fmt(g)} t</em>
              </button>
            ))}
          </div>
          <div className="cb__trajr">
            <div className="demo__kpis">
              <Tile tone="blue" label="émissions en 2030" value={`${fmt(T1)} t`} />
              <Tile tone={T1 <= sbti[5] ? 'gold' : undefined} label="rythme SBTi 1,5 °C (−4,2 % par an)" value={T1 <= sbti[5] ? 'Tenu' : `Reste ${fmt(T1 - sbti[5])} t`} />
              <Tile label="baisse par rapport à 2025" value={`−${fmt((1 - T1 / T0) * 100)} %`} />
            </div>
            <Plot label="Trajectoire d'émissions de 2025 à 2030"
              yTicks={ticks(0, ymax, 4).map((v) => ({ y: y(v), text: fmt(v) }))}
              xTicks={YEARS.map((v) => ({ x: x(v), text: `${v}` }))}>
              <path className="plot__line plot__line--dash" d={path(YEARS.map((yr, i) => [x(yr), y(sbti[i])]))} />
              <path className="plot__area" d={`${path(YEARS.map((yr, i) => [x(yr), y(traj[i])]))} L${x(2030)},${H - M.b} L${x(2025)},${H - M.b} Z`} />
              <path className="plot__line" d={path(YEARS.map((yr, i) => [x(yr), y(traj[i])]))} />
            </Plot>
            <p className="demo__legend"><span className="key key--a" /> Votre trajectoire, leviers déployés de 2026 à 2030 <span className="key key--b" /> Rythme compatible 1,5 °C selon la SBTi</p>
          </div>
        </div>
      )}

      {tab === 'best' && (
        <div className="cb__best">
          <p className="cb__lead">En notant la démarche RSE de plus de 100 entreprises, les mêmes pratiques revenaient chez les mieux classées. Les voici, regroupées par thème.</p>
          <div className="cb__grid">
            {PRACTICES.map((c) => (
              <div key={c.theme} className="cb__card">
                <p className="cb__theme"><Icon name={c.icon} size={22} weight="duotone" /> {c.theme}</p>
                <ul>{c.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn--ink" onClick={() => setTab('traj')}>Tester ces leviers sur votre entreprise →</button>
        </div>
      )}
      </div>
    </div>
  )
}
