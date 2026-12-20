import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fmt, gauss, path, rng, scale } from '../lib/util'
import { H, M, Plot, Range, Seg, Tile, W, ticks } from './ui'

// ────────────────────────────────────────────────────────────────
//  Taxe annuelle incitative (TAI) : barème officiel, loi de finances
//  2025, applicable depuis le 1er mars 2025 aux entreprises de 100
//  véhicules légers et plus. Montant = tarif × écart × taux de renouvellement.
//  Retours d'expérience : sources publiques citées. Usages : distribution simulée.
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

// Retours d'expérience PUBLICS uniquement : chaque carte cite sa source.
// Aucun retour interne d'Enedis n'est repris ici.
type Rex = { org: string; date: string; theme: string; t: string; nums: [string, string][]; lesson: string; src: string; url: string }
const EXPS: Rex[] = [
  {
    org: 'Enedis, enquête auprès de 300+ entreprises', date: '2024', theme: 'Recharge',
    t: 'Recharger au dépôt plutôt que sur la route',
    nums: [['95 %', 'des cas où la recharge sur site suffit'], ['84 %', 'des entreprises avec parking l’ont équipé']],
    lesson: 'La borne au dépôt couvre presque tous les besoins. Le réseau public sert d’appoint.',
    src: 'Ayvens, 31 octobre 2024', url: 'https://www.ayvens.com/fr-fr/nous-decouvrir/blog/transition-energetique/flotte-vehicule-electrique-ce-qu-en-pensent-les-entreprises-pionnieres/',
  },
  {
    org: 'Enedis et BVA, flottes d’entreprises', date: '2024', theme: 'Usages',
    t: 'Mettre l’électrique sur les tournées courtes',
    nums: [['69 km', 'par jour en moyenne pour un véhicule électrique'], ['94 km', 'pour un thermique ou un hybride']],
    lesson: 'Les entreprises affectent d’abord l’électrique aux trajets courts. L’autonomie reste le premier point négatif cité (27 %).',
    src: 'Bevolt, 16 septembre 2024', url: 'https://www.bevolt.com/fr-fr/entreprises/temoignages/239762-electrification-des-flottes-denterprises-un-retour-dexperience-positif-pour-84-des-gestionnaires/',
  },
  {
    org: 'Enedis et BVA, flottes d’entreprises', date: '2024', theme: 'Recharge',
    t: 'Piloter la recharge : encore rare',
    nums: [['20 %', 'des entreprises pilotent la recharge'], ['84 %', 'voient plus de positif que de négatif']],
    lesson: 'Le pilotage (heures creuses, puissance limitée) reste l’exception. C’est le gisement d’économies le moins exploité.',
    src: 'Bevolt, 16 septembre 2024', url: 'https://www.bevolt.com/fr-fr/entreprises/temoignages/239762-electrification-des-flottes-denterprises-un-retour-dexperience-positif-pour-84-des-gestionnaires/',
  },
  {
    org: 'Energie Service, 160 utilitaires', date: '2026', theme: 'Coûts',
    t: 'Petit utilitaire électrique en dépannage',
    nums: [['4,80 €', 'aux 100 km (20 kWh à 0,24 €)'], ['16 €', 'aux 100 km pour la version thermique']],
    lesson: 'Chiffres calculés par l’entreprise elle-même. Moins de 15 000 km par an et par véhicule suffisent à rendre l’écart visible.',
    src: 'Bevolt, 15 décembre 2026', url: 'https://www.bevolt.com/fr-fr/entreprises/temoignages/355723-temoignage-taxe-sur-les-flottes-primes-cee-recharge-la-nuit-comment-energie-service-electrifie-160-utilitaires-peugeot/',
  },
  {
    org: 'Energie Service, 160 utilitaires', date: '2026', theme: 'Coûts',
    t: 'Entretien inclus dans la location',
    nums: [['22 €', 'par mois pour l’électrique'], ['40 €', 'par mois pour le thermique']],
    lesson: 'Sur un contrat de 48 mois, l’écart d’entretien atteint 864 € par véhicule. Une prime CEE de plus de 6 000 € s’ajoute à l’achat.',
    src: 'Bevolt, 15 décembre 2026', url: 'https://www.bevolt.com/fr-fr/entreprises/temoignages/355723-temoignage-taxe-sur-les-flottes-primes-cee-recharge-la-nuit-comment-energie-service-electrifie-160-utilitaires-peugeot/',
  },
  {
    org: 'Energie Service, 160 utilitaires', date: '2026', theme: 'Recharge',
    t: 'Recharger chez le salarié, la nuit',
    nums: [['13 à 14 h', 'pour une charge complète sur prise renforcée'], ['14 €', 'par mois et par véhicule pour le logiciel de remboursement']],
    lesson: 'La nuit suffit, à condition d’outiller le remboursement de l’électricité. Aucun conducteur n’est revenu au thermique.',
    src: 'Bevolt, 15 décembre 2026', url: 'https://www.bevolt.com/fr-fr/entreprises/temoignages/355723-temoignage-taxe-sur-les-flottes-primes-cee-recharge-la-nuit-comment-energie-service-electrifie-160-utilitaires-peugeot/',
  },
  {
    org: 'La Poste', date: '2017', theme: 'Usages',
    t: 'La plus grande flotte électrique de France',
    nums: [['36 000', 'véhicules électriques sur 50 000'], ['≈ 50 km', 'par jour : seuil de rentabilité cité']],
    lesson: 'En dessous d’une cinquantaine de kilomètres par jour, l’électrique ne se rembourse pas. Mutualiser les véhicules augmente la rentabilité.',
    src: 'Actu-Environnement, 6 novembre 2017', url: 'https://www.actu-environnement.com/ae/dossiers/flotte-entreprise/Charles-Poutiers-La-Poste-vehicule-electrique-flotte-usages-rentabilite.php',
  },
  {
    org: 'La Poste', date: '2017', theme: 'Véhicules',
    t: 'Les limites de l’offre utilitaire',
    nums: [['8 à 9 m³', 'au-delà, pas d’offre électrique à l’époque'], ['=', 'accidentologie et assurance identiques au thermique']],
    lesson: 'Le frein principal était le volume utile des utilitaires, devant l’autonomie. À revérifier aujourd’hui : la gamme s’est élargie depuis.',
    src: 'Actu-Environnement, 6 novembre 2017', url: 'https://www.actu-environnement.com/ae/dossiers/flotte-entreprise/Charles-Poutiers-La-Poste-vehicule-electrique-flotte-usages-rentabilite.php',
  },
  {
    org: 'Mobileo et Avere-France, 51 entreprises', date: '2025', theme: 'Organisation',
    t: 'Gérer une flotte électrique prend plus de temps',
    nums: [['90 %', 'envisagent d’acheter du 100 % électrique'], ['90 %', 'jugent la gestion plus chronophage']],
    lesson: 'Les utilitaires sont plus difficiles à intégrer que les voitures. Le frein principal est l’organisation : recharge, affectation, remboursements.',
    src: 'Avere-France, juin 2025', url: 'https://www.avere-france.org/wp-content/uploads/2025/06/Enquete-electrification-des-flottes-Mobileo-Avere-France.pdf',
  },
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
  const kms = useMemo(() => { const r = rng(31); return Array.from({ length: 5000 }, () => Math.max(3, 56 * Math.exp(0.6 * gauss(r)))) }, [])
  const covered = kms.filter((k) => k <= range).length / kms.length
  const nb = 30, max = 300, bins = Array.from({ length: nb }, () => 0)
  kms.forEach((k) => { const b = Math.floor((k / max) * nb); if (b < nb) bins[b]++ })
  const top = Math.max(...bins)
  return (
    <div className="usage">
      <p className="mono">Kilométrage journalier · distribution simulée, calée sur la moyenne publique de 69 km par jour des véhicules électriques d’entreprise (Enedis et BVA, 2024)</p>
      <div className="usage__hist" role="img" aria-label="Histogramme du kilométrage journalier">
        {bins.map((b, i) => <span key={i} className={(i + 1) * (max / nb) <= range ? 'is-in' : ''} style={{ height: `${(b / top) * 100}%` }} />)}
        <i className="usage__cut" style={{ left: `${(range / max) * 100}%` }}><b>{range} km</b></i>
      </div>
      <div className="demo__controls demo__controls--grid">
        <Range label="Autonomie réelle en hiver, chargé" value={range} min={60} max={280} step={10} unit=" km" onChange={setRange} />
      </div>
      <p className="usage__res"><b>{fmt(covered * 100, 1)} %</b> des journées sont couvertes sans recharger en route. Le reste se traite par l’affectation des véhicules et une recharge d’appoint. Des batteries plus grosses n’y changeraient presque rien.</p>
    </div>
  )
}

export default function Fleet() {
  const [tab, setTab] = useState<'tai' | 'rex' | 'usage'>('tai')
  const [cat, setCat] = useState('Tout')
  const cats = ['Tout', ...Array.from(new Set(EXPS.map((e) => e.theme)))]
  const list = EXPS.filter((e) => cat === 'Tout' || e.theme === cat)
  return (
    <div className="demo fleet">
      <div className="demo__controls">
        <Seg label="Vue" value={tab} onChange={setTab} options={[
          { id: 'tai', label: 'Coût de ne pas électrifier' }, { id: 'rex', label: 'Retours d’expérience publics' }, { id: 'usage', label: 'Usages réels' },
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
              <article key={e.t} className="rex__card">
                <p className="mono rex__cat">{e.theme} · {e.org} · {e.date}</p>
                <h4>{e.t}</h4>
                <dl className="rex__nums">
                  {e.nums.map(([v, l]) => <div key={l}><dt>{v}</dt><dd>{l}</dd></div>)}
                </dl>
                <p className="rex__txt">{e.lesson}</p>
                <a className="rex__src mono" href={e.url} target="_blank" rel="noreferrer">Source : {e.src} ↗</a>
              </article>
            ))}
          </div>
          <p className="demo__legend">Uniquement des retours d’expérience publiés, avec leur source. Les chiffres sont ceux des articles, y compris quand ce sont des estimations d’entreprise.</p>
        </div>
      )}

      {tab === 'usage' && <Usage />}

      <div className="offer-band">
        <div>
          <p className="mono">Accompagnement</p>
          <h4>Électrifier sans arrêter l’activité</h4>
          <p>J’analyse vos usages réels, je choisis avec vous les véhicules et la recharge en partant de ce qui a déjà marché ailleurs, je chiffre la trajectoire face à la taxe et j’accompagne les équipes.</p>
        </div>
        <Link className="btn" to="/contact?sujet=flotte">Parler de ma flotte</Link>
      </div>
    </div>
  )
}
