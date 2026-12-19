import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fmt, gauss, path, rng, scale } from '../lib/util'
import { H, M, Plot, Range, Seg, Tile, W, ticks } from './ui'

// ────────────────────────────────────────────────────────────────
//  Taxe annuelle incitative (TAI) : barème officiel, loi de finances
//  2025, applicable depuis le 1er mars 2025 aux entreprises de 100
//  véhicules légers et plus. Montant = tarif × écart × taux de renouvellement.
//  Le reste (expérimentations, usages) : exemples types, aucune donnée interne.
// ────────────────────────────────────────────────────────────────

const YEARS = [2025, 2026, 2027, 2028, 2029, 2030]
const TARGET: Record<number, number> = { 2025: 15, 2026: 18, 2027: 25, 2028: 30, 2029: 35, 2030: 48 }
const TARIFF: Record<number, number> = { 2025: 2000, 2026: 4000, 2027: 5000, 2028: 5000, 2029: 5000, 2030: 5000 }

function project(fleet: number, share0: number, renew: number, evPart: number) {
  let share = share0
  return YEARS.map((y) => {
    const gap = Math.max(0, ((TARGET[y] - share) / 100) * fleet)
    const tax = fleet >= 100 ? TARIFF[y] * gap * (renew / 100) : 0
    const out = { y, share, gap, tax }
    share = Math.min(100, share + (renew / 100) * (evPart - share))
    return out
  })
}

type Verdict = 'Industrialisé' | 'Adapté' | 'En test' | 'Abandonné'
const EXPS: { t: string; cat: string; v: Verdict; rex: string }[] = [
  { t: 'Utilitaire compact électrique en zone urbaine', cat: 'Véhicules', v: 'Industrialisé', rex: 'Autonomie largement suffisante pour les tournées urbaines, coût d’usage inférieur dès la troisième année.' },
  { t: 'Recharge pilotée de nuit sur les sites', cat: 'Recharge', v: 'Industrialisé', rex: 'Décaler la charge en heures creuses évite de renforcer le raccordement de nombreux sites.' },
  { t: 'Planification des tournées selon l’autonomie', cat: 'Organisation', v: 'Industrialisé', rex: 'Le bon véhicule sur la bonne tournée : la plupart des refus venaient d’une mauvaise affectation.' },
  { t: 'Préconditionnement thermique en hiver', cat: 'Usages', v: 'Industrialisé', rex: 'Chauffer la batterie branchée récupère une part importante de l’autonomie perdue par grand froid.' },
  { t: 'Recharge au domicile des techniciens d’astreinte', cat: 'Recharge', v: 'Adapté', rex: 'Efficace, à condition de cadrer le remboursement de l’électricité et l’éligibilité du logement.' },
  { t: 'Bornes partagées avec d’autres flottes', cat: 'Recharge', v: 'Adapté', rex: 'Pertinent en zone peu dense, nécessite une réservation et une supervision communes.' },
  { t: 'Pick-up et 4×4 électriques en zone rurale et en montagne', cat: 'Véhicules', v: 'En test', rex: 'Offre encore limitée, autonomie sensible à la charge utile et au dénivelé.' },
  { t: 'Outillage et nacelle alimentés par la batterie', cat: 'Véhicules', v: 'En test', rex: 'Supprime le groupe thermique sur chantier, mais consomme l’autonomie de roulage.' },
  { t: 'Recharge bidirectionnelle (V2G) sur site', cat: 'Recharge', v: 'En test', rex: 'Intéressant pour le réseau, modèle économique et garanties batterie encore à stabiliser.' },
  { t: 'Utilitaire à hydrogène', cat: 'Véhicules', v: 'Abandonné', rex: 'Coût du véhicule et rareté des stations rédhibitoires pour un usage diffus sur le territoire.' },
  { t: 'Rétrofit électrique d’utilitaires thermiques', cat: 'Véhicules', v: 'Abandonné', rex: 'Coût unitaire proche d’un véhicule neuf, homologation longue, peu de modèles couverts.' },
  { t: 'Batterie mobile de dépannage', cat: 'Recharge', v: 'Abandonné', rex: 'Rarement utilisée une fois les tournées bien planifiées : la prévention a suffi.' },
  { t: 'Camions-nacelles et poids lourds électriques', cat: 'Poids lourds', v: 'En test', rex: 'Sujet en cours : puissance de recharge, masse des batteries et charge utile sont les verrous.' },
  { t: 'Formation à l’écoconduite électrique', cat: 'Organisation', v: 'Industrialisé', rex: 'Freinage régénératif, anticipation : des gains d’autonomie immédiats et une adhésion plus forte.' },
]

function Tai() {
  const [fleet, setFleet] = useState(450)
  const [share, setShare] = useState(8)
  const [renew, setRenew] = useState(22)
  const [ev, setEv] = useState(60)
  const year = 2026

  const keep = useMemo(() => project(fleet, share, renew, share), [fleet, share, renew])
  const plan = useMemo(() => project(fleet, share, renew, ev), [fleet, share, renew, ev])
  const yr = keep.find((k) => k.y === year)!
  const cumKeep = keep.reduce((a, k) => a + k.tax, 0)
  const cumPlan = plan.reduce((a, k) => a + k.tax, 0)

  const hi = Math.max(10000, ...keep.map((k) => k.tax)) * 1.1
  const x = scale(2025, 2030, M.l + 20, W - M.r - 20)
  const y = scale(0, hi, H - M.b, M.t)

  return (
    <div className="tai">
      <div className="demo__controls demo__controls--grid">
        <Range label="Véhicules légers dans la flotte" value={fleet} min={50} max={3000} step={10} onChange={setFleet} />
        <Range label="Part actuelle de véhicules à faibles émissions" value={share} min={0} max={60} unit=" %" onChange={setShare} />
        <Range label="Taux de renouvellement annuel" value={renew} min={5} max={40} unit=" %" onChange={setRenew} />
        <Range label="Part d’électriques dans vos achats (scénario)" value={ev} min={0} max={100} step={5} unit=" %" onChange={setEv} />
      </div>
      {fleet < 100 ? (
        <p className="tai__note">Sous 100 véhicules légers, votre entreprise n’est pas redevable de la taxe. Les objectifs restent un bon repère pour anticiper.</p>
      ) : (
        <>
          <div className="demo__kpis">
            <Tile tone="blue" label={`taxe ${year} si rien ne change`} value={`${fmt(yr.tax)} €`} />
            <Tile label={`véhicules manquants en ${year} (cible ${TARGET[year]} %)`} value={fmt(yr.gap, 1)} />
            <Tile tone="gold" label="cumul 2025 · 2030 sans électrifier" value={`${fmt(cumKeep / 1000, 0)} k€`} />
            <Tile label={`cumul avec ${ev} % d’électriques`} value={`${fmt(cumPlan / 1000, 0)} k€`} />
          </div>
          <Plot label="Taxe annuelle selon le scénario"
            yTicks={ticks(0, hi).map((v) => ({ y: y(v), text: `${fmt(v / 1000)} k€` }))}
            xTicks={YEARS.map((yy) => ({ x: x(yy), text: String(yy) }))}>
            <path className="plot__line plot__line--dash" d={path(keep.map((k) => [x(k.y), y(k.tax)]))} />
            <path className="plot__line" d={path(plan.map((k) => [x(k.y), y(k.tax)]))} />
            {plan.map((k) => <circle key={k.y} className="plot__dot" cx={x(k.y)} cy={y(k.tax)} r={4} />)}
          </Plot>
          <p className="demo__legend"><span className="key key--b" /> sans électrifier <span className="key key--a" /> avec votre scénario d’achats</p>
        </>
      )}
      <p className="tai__formula mono">Taxe = tarif unitaire ({fmt(TARIFF[year])} € en {year}) × écart à l’objectif, en véhicules × taux de renouvellement</p>
      <p className="tai__note">Attention aux raccourcis : on lit souvent « 4 000 € par véhicule manquant ». Le taux de renouvellement réduit fortement le montant réel ; en revanche, la cible grimpe vite (48 % en 2030) et le tarif passe à 5 000 € dès 2027. Estimation indicative, à confirmer avec votre fiscaliste.</p>
    </div>
  )
}

function Usage() {
  const [range, setRange] = useState(140)
  const kms = useMemo(() => { const r = rng(31); return Array.from({ length: 5000 }, () => Math.max(3, 48 * Math.exp(0.62 * gauss(r)))) }, [])
  const covered = kms.filter((k) => k <= range).length / kms.length
  const nb = 30, max = 300, bins = Array.from({ length: nb }, () => 0)
  kms.forEach((k) => { const b = Math.floor((k / max) * nb); if (b < nb) bins[b]++ })
  const top = Math.max(...bins)
  return (
    <div className="usage">
      <p className="mono">Kilométrage journalier d’un utilitaire d’intervention · exemple type</p>
      <div className="usage__hist" role="img" aria-label="Histogramme du kilométrage journalier">
        {bins.map((b, i) => <span key={i} className={(i + 1) * (max / nb) <= range ? 'is-in' : ''} style={{ height: `${(b / top) * 100}%` }} />)}
        <i className="usage__cut" style={{ left: `${(range / max) * 100}%` }}><b>{range} km</b></i>
      </div>
      <div className="demo__controls demo__controls--grid">
        <Range label="Autonomie réelle en hiver, chargé" value={range} min={60} max={280} step={10} unit=" km" onChange={setRange} />
      </div>
      <p className="usage__res"><b>{fmt(covered * 100, 1)} %</b> des journées sont couvertes sans recharger en route. Le reste se traite par l’affectation des véhicules et une recharge d’appoint, pas par des batteries plus grosses.</p>
    </div>
  )
}

export default function Fleet() {
  const [tab, setTab] = useState<'tai' | 'rex' | 'usage'>('tai')
  const [cat, setCat] = useState('Tout')
  const cats = ['Tout', ...Array.from(new Set(EXPS.map((e) => e.cat)))]
  const list = EXPS.filter((e) => cat === 'Tout' || e.cat === cat)
  return (
    <div className="demo fleet">
      <div className="demo__controls">
        <Seg label="Vue" value={tab} onChange={setTab} options={[
          { id: 'tai', label: 'Coût de ne pas électrifier' }, { id: 'rex', label: 'Ce qui marche (60+ expérimentations)' }, { id: 'usage', label: 'Usages réels' },
        ]} />
      </div>

      {tab === 'tai' && <Tai />}

      {tab === 'rex' && (
        <div className="rex">
          <div className="rex__cats">
            {cats.map((c) => <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <div className="rex__grid">
            {list.map((e) => (
              <article key={e.t} className={`rex__card is-${e.v.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase()}`}>
                <p className="mono rex__cat">{e.cat}</p>
                <h4>{e.t}</h4>
                <p className="rex__txt">{e.rex}</p>
                <span className="rex__v mono">{e.v}</span>
              </article>
            ))}
          </div>
          <p className="demo__legend">Une sélection représentative des familles testées, reformulée sans donnée interne. Chaque expérimentation finit par un retour d’expérience écrit et une décision : industrialiser, adapter ou abandonner.</p>
        </div>
      )}

      {tab === 'usage' && <Usage />}

      <div className="offer-band">
        <div>
          <p className="mono">Accompagnement</p>
          <h4>Électrifier sans arrêter l’activité</h4>
          <p>Diagnostic de vos usages réels, choix des véhicules et de la recharge à partir de ce qui a fait ses preuves sur le terrain, trajectoire chiffrée face à la taxe, et conduite du changement avec les équipes.</p>
        </div>
        <Link className="btn" to="/contact?sujet=flotte">Parler de ma flotte</Link>
      </div>
    </div>
  )
}
