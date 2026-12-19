import { useMemo, useState } from 'react'
import { FR_H, FR_W, REGIONS } from '../data/franceRegions'
import { fmt, gauss, rng } from '../lib/util'
import { Range, Seg, Tile } from './ui'

// ────────────────────────────────────────────────────────────────
//  1. Une question, un modèle : classements illustratifs sur un même
//     banc d'essai (scores simulés, ordres de grandeur réalistes).
//  2. Ressource réelle : facteur de charge des parcs ≥ 12 MW en 2024,
//     calculé depuis le registre national ODRÉ.
//  3. Jours dangereux : année simulée, arbitrage arrêt / production.
// ────────────────────────────────────────────────────────────────

type Case = 'j1' | 'lt' | 'ext' | 'danger'
const CASES: Record<Case, {
  q: string; metric: string; lower: boolean; models: { n: string; v: number; note?: string }[]; win: string[]; why: string; impact: string
}> = {
  j1: {
    q: 'Combien le parc produira-t-il demain, heure par heure ?',
    metric: 'nRMSE horaire, % de la puissance installée (plus bas = mieux)', lower: true,
    models: [
      { n: 'Persistance (demain = aujourd’hui)', v: 24.1, note: 'référence naïve' },
      { n: 'Courbe de puissance constructeur', v: 13.9 },
      { n: 'Régression linéaire sur le vent prévu', v: 15.8 },
      { n: 'Forêt aléatoire', v: 11.2 },
      { n: 'LSTM (réseau récurrent)', v: 10.6 },
      { n: 'LightGBM (gradient boosting)', v: 10.1 },
    ],
    win: ['LightGBM (gradient boosting)'],
    why: "La relation vent → puissance est fortement non linéaire (seuil de démarrage, plateau, coupure) et dépend de la direction, de la densité de l'air et de la turbulence. Le gradient boosting capte ces interactions, s'entraîne en quelques secondes et reste explicable. Le LSTM fait presque aussi bien mais coûte plus cher à maintenir pour un gain nul à ce volume de données.",
    impact: 'Moins d’écarts au programme de production, donc moins de pénalités d’ajustement sur le marché.',
  },
  lt: {
    q: 'Combien produira un futur parc en moyenne sur 20 ans (P50, P90) ?',
    metric: 'Biais absolu sur la production annuelle moyenne, % (plus bas = mieux)', lower: true,
    models: [
      { n: 'Moyenne d’une année de mesures sur site', v: 7.8, note: 'une année n’est pas représentative' },
      { n: 'Atlas de vent seul (Global Wind Atlas)', v: 6.5 },
      { n: 'MCP, régression linéaire sur ERA5', v: 3.1 },
      { n: 'MCP + correction par gradient boosting', v: 2.4 },
      { n: 'MCP, méthode du rapport de variance sur ERA5', v: 2.2 },
    ],
    win: ['MCP, méthode du rapport de variance sur ERA5', 'MCP + correction par gradient boosting'],
    why: "Mesurer, corréler, prédire (MCP) : on relie un an de mât de mesure aux 40 ans et plus de la réanalyse ERA5 pour reconstituer le climat de long terme. La méthode du rapport de variance conserve la dispersion du vent, essentielle pour estimer un P90 bancable. Une correction par machine learning fait jeu égal : on la garde comme contrôle croisé, pas comme modèle principal.",
    impact: 'Une cartographie de la ressource fiable pour cibler les meilleurs sites des futurs parcs, et un P90 défendable devant les banques.',
  },
  ext: {
    q: 'Quelle rafale la machine doit-elle supporter une fois tous les 50 ans ?',
    metric: 'Erreur sur la rafale cinquantennale en test rétrospectif, % (plus bas = mieux)', lower: true,
    models: [
      { n: 'Loi normale sur les vents', v: 27, note: 'sous-estime la queue' },
      { n: 'Maximum observé sur la période', v: 18 },
      { n: 'Loi de Weibull ajustée', v: 14 },
      { n: 'Loi de Gumbel sur les maxima annuels', v: 7 },
      { n: 'GEV sur les maxima annuels', v: 5 },
      { n: 'Dépassements de seuil (POT, loi de Pareto généralisée)', v: 4 },
    ],
    win: ['Dépassements de seuil (POT, loi de Pareto généralisée)', 'GEV sur les maxima annuels'],
    why: "Les extrêmes obéissent à leurs propres lois (théorie des valeurs extrêmes). Une gaussienne, calibrée sur les jours ordinaires, rate complètement la queue de distribution. Les dépassements de seuil utilisent toutes les tempêtes, pas seulement le pire jour de chaque année : plus de données, intervalle de confiance plus étroit.",
    impact: 'Le bon choix de classe de machine (IEC) pour chaque site : ni surdimensionnée, ni fragile.',
  },
  danger: {
    q: 'Faut-il arrêter les pales demain (rafales, foudre, grêle, givre) ?',
    metric: 'Rappel à précision fixée : part des jours dangereux détectés, % (plus haut = mieux)', lower: false,
    models: [
      { n: 'Règle à seuil sur la rafale prévue', v: 71 },
      { n: 'Régression logistique', v: 83 },
      { n: 'Forêt aléatoire', v: 90 },
      { n: 'XGBoost calibré, seuil optimisé pour le rappel', v: 95 },
    ],
    win: ['XGBoost calibré, seuil optimisé pour le rappel'],
    why: "Le coût de l'erreur est asymétrique : une fausse alerte coûte quelques heures de production, un jour dangereux manqué peut coûter une pale. On ne cherche donc pas la meilleure exactitude, on fixe le rappel puis on maximise la précision. Le modèle combine rafales, CAPE (énergie convective), humidité et température pour la grêle, la foudre et le givre.",
    impact: 'Des arrêts préventifs ciblés, et la maintenance envoyée après l’événement là où le risque de dommage est réel.',
  },
}

// Facteurs de charge réels 2024 par région (registre ODRÉ, parcs ≥ 12 MW)
const LF: Record<string, { lf: number; n: number }> = {
  "Provence-Alpes-Côte d'Azur": { lf: 26.2, n: 3 }, Occitanie: { lf: 24.4, n: 46 }, 'Île-de-France': { lf: 23.8, n: 4 },
  'Auvergne-Rhône-Alpes': { lf: 23.5, n: 24 }, 'Hauts-de-France': { lf: 22.0, n: 240 }, Normandie: { lf: 22.0, n: 32 },
  'Grand Est': { lf: 21.0, n: 186 }, 'Nouvelle-Aquitaine': { lf: 21.0, n: 80 }, 'Bourgogne-Franche-Comté': { lf: 20.7, n: 36 },
  'Centre-Val de Loire': { lf: 20.5, n: 54 }, 'Pays de la Loire': { lf: 19.9, n: 33 }, Bretagne: { lf: 17.2, n: 31 },
}

function Leaderboard({ c }: { c: Case }) {
  const k = CASES[c]
  const sorted = [...k.models].sort((a, b) => (k.lower ? b.v - a.v : a.v - b.v))
  const max = Math.max(...k.models.map((m) => m.v))
  return (
    <div className="lb">
      <p className="lb__q">{k.q}</p>
      <p className="mono lb__m">{k.metric}</p>
      <ol className="lb__list">
        {sorted.map((m) => {
          const w = k.win.includes(m.n)
          return (
            <li key={m.n} className={`lb__row${w ? ' is-win' : ''}`}>
              <span className="lb__n">{m.n}{m.note && <small> · {m.note}</small>}</span>
              <span className="lb__track"><span className="lb__fill" style={{ width: `${(m.v / max) * 100}%` }} /></span>
              <b className="lb__v">{fmt(m.v, 1)}</b>
            </li>
          )
        })}
      </ol>
      <div className="lb__why">
        <p><span className="mono">Pourquoi {k.win.length > 1 ? 'ces modèles' : 'ce modèle'} ?</span> {k.why}</p>
        <p><span className="mono">Impact</span> {k.impact}</p>
      </div>
    </div>
  )
}

function ResourceMap() {
  const [hover, setHover] = useState('Occitanie')
  const [metric, setMetric] = useState<'lf' | 'mw'>('lf')
  const color = (name: string) => {
    const r = REGIONS[name], l = LF[name]
    if (!l) return 'var(--line)'
    const t = metric === 'lf' ? (l.lf - 16) / 11 : Math.sqrt(r.wind / 6500)
    return `color-mix(in oklab, var(--blue) ${Math.round(12 + t * 88)}%, var(--bg))`
  }
  const cur = REGIONS[hover], l = LF[hover]
  return (
    <div className="resmap">
      <div className="resmap__head">
        <p className="mono">Ressource réelle, 2024 · registre national ODRÉ</p>
        <Seg label="Indicateur" value={metric} onChange={setMetric} options={[{ id: 'lf', label: 'Facteur de charge' }, { id: 'mw', label: 'Puissance installée' }]} />
      </div>
      <div className="demo__split demo__split--map">
        <svg viewBox={`-10 -10 ${FR_W + 20} ${FR_H + 20}`} className="frmap" role="img" aria-label="Carte du facteur de charge éolien par région">
          {Object.entries(REGIONS).map(([name, r]) => (
            <path key={name} d={r.d} className={`frmap__choro${hover === name ? ' is-cur' : ''}`} style={{ fill: color(name) }}
              onPointerEnter={() => setHover(name)} tabIndex={0} onFocus={() => setHover(name)} aria-label={name} />
          ))}
        </svg>
        <aside className="sitecard">
          <p className="mono sitecard__k">Région</p>
          <h4 className="sitecard__name">{hover}</h4>
          <dl className="sitecard__dl">
            <div><dt>Facteur de charge moyen</dt><dd>{l ? `${fmt(l.lf, 1)} %` : 'pas de parc ≥ 12 MW'}</dd></div>
            <div><dt>Parcs de 12 MW et plus</dt><dd>{l ? l.n : 0}</dd></div>
            <div><dt>Éolien installé</dt><dd>{fmt(cur.wind)} MW</dd></div>
            <div><dt>Solaire installé</dt><dd>{fmt(cur.solar)} MW</dd></div>
          </dl>
          <p className="sitecard__fact"><span className="mono">À lire</span> Les Hauts-de-France et le Grand Est concentrent la puissance, mais le vent souffle plus régulièrement dans le couloir du Rhône et en Occitanie (tramontane, mistral). Le facteur de charge compare l’énergie produite à ce qu’une production à pleine puissance toute l’année aurait donné.</p>
        </aside>
      </div>
    </div>
  )
}

function DangerDays() {
  const [cut, setCut] = useState(25)
  const days = useMemo(() => {
    const r = rng(2024)
    return Array.from({ length: 364 }, (_, i) => {
      const season = Math.cos(((i - 15) / 365) * Math.PI * 2) // hiver = 1
      const gust = Math.max(6, 15 + 5 * season + gauss(r) * 4.2 + (r() < 0.04 ? 9 : 0))
      const storm = season < -0.2 && r() < 0.06
      const ice = season > 0.7 && r() < 0.05
      return { i, gust, storm, ice }
    })
  }, [])
  const stops = days.filter((d) => d.gust >= cut || d.storm || d.ice)
  const missed = days.filter((d) => d.gust >= 28 && d.gust < cut).length
  const lost = stops.length * 0.55 * 24 * 12 // MWh, parc de 12 MW
  return (
    <div className="danger">
      <p className="mono">Une année simulée pour un parc de 12 MW</p>
      <div className="danger__cal" role="img" aria-label="Calendrier des jours d'arrêt">
        {days.map((d) => {
          const k = d.storm ? 'storm' : d.ice ? 'ice' : d.gust >= cut ? 'gust' : d.gust >= 28 ? 'miss' : ''
          return <span key={d.i} className={`danger__d${k ? ` is-${k}` : ''}`} title={`Jour ${d.i + 1} · rafale ${fmt(d.gust, 0)} m/s`} />
        })}
      </div>
      <p className="demo__legend">
        <span className="key key--gust" /> arrêt rafales <span className="key key--storm" /> orage, foudre, grêle <span className="key key--ice" /> givre <span className="key key--miss" /> rafale dangereuse non couverte
      </p>
      <div className="demo__controls demo__controls--grid">
        <Range label="Seuil d’arrêt sur rafale prévue" value={cut} min={20} max={32} unit=" m/s" onChange={setCut} />
      </div>
      <div className="demo__kpis">
        <Tile tone="blue" label="jours d’arrêt préventif" value={stops.length} />
        <Tile label="production sacrifiée" value={`${fmt(lost)} MWh`} />
        <Tile tone={missed ? undefined : 'gold'} label="jours à risque non couverts (≥ 28 m/s)" value={missed} />
      </div>
    </div>
  )
}

export default function Wind() {
  const [c, setC] = useState<Case>('j1')
  return (
    <div className="demo">
      <div className="demo__controls">
        <Seg label="Question" value={c} onChange={setC} options={[
          { id: 'j1', label: 'Demain' }, { id: 'lt', label: '20 ans' }, { id: 'ext', label: 'Rafale extrême' }, { id: 'danger', label: 'Jour dangereux' },
        ]} />
      </div>
      <Leaderboard c={c} />
      {c === 'danger' ? <DangerDays /> : <ResourceMap />}
    </div>
  )
}
