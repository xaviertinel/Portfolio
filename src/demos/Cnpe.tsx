import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { CASES } from './cnpeCases'
import { FR_H, FR_W, REGIONS, project } from '../data/franceRegions'
import { fmt } from '../lib/util'
import { Seg, Tile, Views } from './ui'

// Données publiques : sites, réacteurs, paliers, mises en service (EDF, ASNR).
type Palier = '900' | '1300' | '1450' | 'EPR'
type Cold = 'mer' | 'fleuve' | 'estuaire'
type Site = { name: string; lat: number; lon: number; units: { p: Palier; mw: number; n: number }[]; cold: Cold; river: string; start: number; fact: string }

export const CNPE: Site[] = [
  { name: 'Belleville', lat: 47.51, lon: 2.875, units: [{ p: '1300', mw: 1310, n: 2 }], cold: 'fleuve', river: 'Loire', start: 1987, fact: 'Palier P’4, la version optimisée du 1 300 MW, comme Cattenom, Golfech, Nogent et Penly.' },
  { name: 'Blayais', lat: 45.256, lon: -0.693, units: [{ p: '900', mw: 910, n: 4 }], cold: 'estuaire', river: 'Gironde', start: 1981, fact: 'Inondé lors de la tempête de 1999 : l’événement a refondu les règles de protection contre les crues de tout le parc.' },
  { name: 'Bugey', lat: 45.798, lon: 5.27, units: [{ p: '900', mw: 910, n: 4 }], cold: 'fleuve', river: 'Rhône', start: 1978, fact: 'Le plus ancien site en exploitation depuis la fermeture de Fessenheim en 2020.' },
  { name: 'Cattenom', lat: 49.415, lon: 6.218, units: [{ p: '1300', mw: 1300, n: 4 }], cold: 'fleuve', river: 'Moselle', start: 1986, fact: 'Lac artificiel du Mirgenbach pour le refroidissement, et un réseau électrique tourné vers l’Allemagne et le Luxembourg.' },
  { name: 'Chinon', lat: 47.23, lon: 0.17, units: [{ p: '900', mw: 905, n: 4 }], cold: 'fleuve', river: 'Loire', start: 1982, fact: 'Le site abrite aussi les réacteurs graphite-gaz des débuts, en démantèlement.' },
  { name: 'Chooz', lat: 50.09, lon: 4.79, units: [{ p: '1450', mw: 1500, n: 2 }], cold: 'fleuve', river: 'Meuse', start: 1996, fact: 'Palier N4 : les réacteurs les plus puissants du parc avant l’EPR, avec Civaux.' },
  { name: 'Civaux', lat: 46.457, lon: 0.653, units: [{ p: '1450', mw: 1495, n: 2 }], cold: 'fleuve', river: 'Vienne', start: 1997, fact: 'Civaux 2, couplé en 1999, est resté le dernier réacteur mis en service en France pendant vingt-cinq ans.' },
  { name: 'Cruas', lat: 44.633, lon: 4.757, units: [{ p: '900', mw: 915, n: 4 }], cold: 'fleuve', river: 'Rhône', start: 1983, fact: 'Une tour de refroidissement peinte, « Le Verseau », visible depuis l’A7.' },
  { name: 'Dampierre', lat: 47.733, lon: 2.517, units: [{ p: '900', mw: 890, n: 4 }], cold: 'fleuve', river: 'Loire', start: 1980, fact: 'Quatre tours aéroréfrigérantes : la vapeur vue de l’autoroute, c’est de l’eau, pas de la fumée.' },
  { name: 'Flamanville', lat: 49.537, lon: -1.882, units: [{ p: '1300', mw: 1330, n: 2 }, { p: 'EPR', mw: 1650, n: 1 }], cold: 'mer', river: 'Manche', start: 1985, fact: 'L’EPR, couplé au réseau en décembre 2024, est le réacteur le plus puissant de France : 1 650 MW.' },
  { name: 'Golfech', lat: 44.107, lon: 0.845, units: [{ p: '1300', mw: 1310, n: 2 }], cold: 'fleuve', river: 'Garonne', start: 1990, fact: 'Ses tours de 178 m comptent parmi les plus hautes du parc.' },
  { name: 'Gravelines', lat: 51.015, lon: 2.136, units: [{ p: '900', mw: 910, n: 6 }], cold: 'mer', river: 'mer du Nord', start: 1980, fact: 'Six réacteurs : la plus grande centrale d’Europe de l’Ouest par la puissance installée.' },
  { name: 'Nogent', lat: 48.515, lon: 3.518, units: [{ p: '1300', mw: 1310, n: 2 }], cold: 'fleuve', river: 'Seine', start: 1987, fact: 'La centrale la plus proche de Paris, à une centaine de kilomètres en amont sur la Seine.' },
  { name: 'Paluel', lat: 49.858, lon: 0.636, units: [{ p: '1300', mw: 1330, n: 4 }], cold: 'mer', river: 'Manche', start: 1984, fact: 'Quatre réacteurs de 1 300 MW au pied des falaises du pays de Caux.' },
  { name: 'Penly', lat: 49.977, lon: 1.212, units: [{ p: '1300', mw: 1330, n: 2 }], cold: 'mer', river: 'Manche', start: 1990, fact: 'Site retenu pour la première paire d’EPR2 du nouveau programme nucléaire.' },
  { name: 'Saint-Alban', lat: 45.404, lon: 4.755, units: [{ p: '1300', mw: 1335, n: 2 }], cold: 'fleuve', river: 'Rhône', start: 1985, fact: 'Refroidi directement par le Rhône, sans tour : la contrainte vient alors de la température du fleuve l’été.' },
  { name: 'Saint-Laurent', lat: 47.72, lon: 1.578, units: [{ p: '900', mw: 915, n: 2 }], cold: 'fleuve', river: 'Loire', start: 1981, fact: 'Ses anciens réacteurs graphite-gaz ont connu en 1969 et 1980 les deux incidents de fusion de combustible les plus sérieux du nucléaire civil français.' },
  { name: 'Tricastin', lat: 44.33, lon: 4.732, units: [{ p: '900', mw: 915, n: 4 }], cold: 'fleuve', river: 'Rhône', start: 1980, fact: 'Sa chaleur résiduelle a longtemps chauffé des serres… et une ferme aux crocodiles à Pierrelatte.' },
]

const PALIER_LABEL: Record<Palier, string> = { '900': '900 MW (CP0, CPY)', '1300': '1 300 MW (P4, P’4)', '1450': '1 450 MW (N4)', EPR: 'EPR, 1 650 MW' }
// Production nucléaire française, TWh (RTE, bilans électriques)
const PROD = [
  { y: 2015, v: 416.8 }, { y: 2016, v: 384.0 }, { y: 2017, v: 379.1 }, { y: 2018, v: 393.2 }, { y: 2019, v: 379.5 },
  { y: 2020, v: 335.4 }, { y: 2021, v: 360.7 }, { y: 2022, v: 279.0 }, { y: 2023, v: 320.4 }, { y: 2024, v: 361.7 },
]

const mwOf = (s: Site) => s.units.reduce((a, u) => a + u.mw * u.n, 0)
const nOf = (s: Site) => s.units.reduce((a, u) => a + u.n, 0)
const NOW = 2026

export default function Cnpe() {
  const [palier, setPalier] = useState<'all' | Palier>('all')
  const [cold, setCold] = useState<'all' | Cold>('all')
  const [hover, setHover] = useState<string>('Gravelines')
  const [view, setView] = useState<'before' | 'after'>('before')
  const [tab, setTab] = useState<'map' | 'lesson' | 'context'>('lesson')
  const small = useSmall()

  const visible = useMemo(() => CNPE.filter((s) =>
    (palier === 'all' || s.units.some((u) => u.p === palier)) && (cold === 'all' || s.cold === cold)), [palier, cold])
  const mw = visible.reduce((a, s) => a + mwOf(s), 0)
  const reactors = visible.reduce((a, s) => a + nOf(s), 0)
  const age = visible.length ? visible.reduce((a, s) => a + (NOW - s.start) * nOf(s), 0) / Math.max(1, reactors) : 0
  const cur = CNPE.find((s) => s.name === hover) ?? CNPE[0]
  const ci = Math.max(0, CASES.findIndex((c) => c.site === cur.name))
  const cs = CASES[ci]
  const maxP = 420

  const pick = (name: string, open = false) => {
    setHover(name)
    setView('before')
    if (open) setTab('lesson')
  }
  const step = (d: number) => pick(CASES[(ci + d + CASES.length) % CASES.length].site)

  if (small) return <div className="demo"><Swipe /></div>
  return (
    <div className="demo">
      <Views value={tab} onChange={setTab} options={[
        { id: 'lesson', label: 'Avant / après, site par site' }, { id: 'map', label: 'Le parc' }, { id: 'context', label: 'Pourquoi la maintenance' },
      ]} />
      {tab === 'map' && <>
      <div className="demo__controls">
        <Seg label="Palier" value={palier} onChange={setPalier} options={[
          { id: 'all', label: 'Tous paliers' }, { id: '900', label: '900 MW' }, { id: '1300', label: '1 300 MW' }, { id: '1450', label: '1 450 MW' }, { id: 'EPR', label: 'EPR' },
        ]} />
        <Seg label="Source froide" value={cold} onChange={setCold} options={[
          { id: 'all', label: 'Toutes sources' }, { id: 'fleuve', label: 'Fleuve' }, { id: 'mer', label: 'Mer' }, { id: 'estuaire', label: 'Estuaire' },
        ]} />
      </div>

      <div className="demo__split demo__split--map">
        <svg className="frmap" viewBox={`-10 -10 ${FR_W + 20} ${FR_H + 20}`} role="img" aria-label="Carte des 18 centrales nucléaires françaises">
          {Object.entries(REGIONS).map(([name, r]) => <path key={name} className="frmap__region" d={r.d} />)}
          {CNPE.map((s) => {
            const [x, y] = project(s.lon, s.lat)
            const on = visible.includes(s)
            const r = 4 + Math.sqrt(mwOf(s)) / 9
            const n = CASES.findIndex((c) => c.site === s.name) + 1
            return (
              <g key={s.name} className={`frmap__site${on ? '' : ' is-off'}${hover === s.name ? ' is-cur' : ''}`}
                onPointerEnter={() => setHover(s.name)} onFocus={() => setHover(s.name)} onClick={() => pick(s.name, true)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(s.name, true) } }}
                tabIndex={on ? 0 : -1} role="button" aria-label={`${s.name}, leçon ${n} : ${CASES[n - 1]?.lesson}`}>
                <circle cx={x} cy={y} r={r + 6} className="frmap__halo" />
                <circle cx={x} cy={y} r={r} className={`frmap__dot frmap__dot--${s.cold}`} />
                <text x={x} y={y + 3.5} textAnchor="middle" className="frmap__num">{n}</text>
                <text x={x + r + 5} y={y + 4} className="frmap__lbl">{s.name}</text>
              </g>
            )
          })}
        </svg>

        <div className="cnpe__side">
        <div className="demo__kpis cnpe__kpis">
          <Tile tone="blue" label="sites" value={visible.length} />
          <Tile label="réacteurs" value={reactors} />
          <Tile tone="gold" label="puissance installée" value={`${fmt(mw / 1000, 1)} GW`} />
          <Tile label="âge moyen pondéré" value={`${fmt(age, 0)} ans`} />
        </div>
        <aside className="sitecard" aria-live="polite">
          <p className="mono sitecard__k">CNPE · {cur.river}</p>
          <h4 className="sitecard__name">{cur.name}</h4>
          <dl className="sitecard__dl">
            <div><dt>Réacteurs</dt><dd>{cur.units.map((u) => `${u.n} × ${fmt(u.mw)} MW`).join(' + ')}</dd></div>
            <div><dt>Palier</dt><dd>{cur.units.map((u) => PALIER_LABEL[u.p]).join(', ')}</dd></div>
            <div><dt>Mise en service</dt><dd>{cur.start}, il y a {NOW - cur.start} ans</dd></div>
          </dl>
          <p className="sitecard__fact"><span className="mono">Le saviez-vous ?</span> {cur.fact}</p>
          <button type="button" className="sitecard__lesson" onClick={() => pick(cur.name, true)}>
            <span className="mono">Leçon {String(ci + 1).padStart(2, '0')} / 18</span>
            <strong>{cs.lesson}</strong>
            <span className="sitecard__go">Voir l’avant / après →</span>
          </button>
        </aside>
        </div>
      </div>
      </>}

      {tab === 'lesson' && <section className="lc" aria-labelledby="lc-title">
        <nav className="lc__rail" aria-label="Les 18 leçons">
          {CASES.map((c, i) => (
            <button key={c.site} type="button" className="lc__pip" aria-current={i === ci ? 'true' : undefined} onClick={() => pick(c.site)} title={`${c.site} · ${c.lesson}`}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span><span>{c.site}</span>
            </button>
          ))}
        </nav>

        <header className="lc__head">
          <p className="mono lc__k">Leçon {String(ci + 1).padStart(2, '0')} · {cs.site}</p>
          <h3 id="lc-title" className="lc__lesson">{cs.lesson}</h3>
          <p className="lc__idea">{cs.idea}</p>
          {/* Les deux versions occupent la même case : la hauteur ne bouge pas quand on bascule. */}
          <div className="lc__swap" data-view={view}>
            <dl className="lc__brief" aria-hidden={view !== 'before'}>
              <div><dt>Question</dt><dd>{cs.question}</dd></div>
              <div><dt>Public</dt><dd>{cs.audience}</dd></div>
              <div><dt>Forme</dt><dd><s>{cs.chart.before}</s> → <b>{cs.chart.after}</b></dd></div>
            </dl>
            <ol className="lc__changes" aria-hidden={view !== 'after'}>
              <li className="lc__changes-h mono">Ce qui change</li>
              {cs.changes.map((c, i) => <li key={i}><span className="mono">{String(i + 1).padStart(2, '0')}</span><p>{c}</p></li>)}
            </ol>
          </div>
        </header>

        <div className="lc__stage">
          <div className="lc__bar">
            <div className="ba__switch" role="group" aria-label="Choisir la version">
              <button type="button" aria-pressed={view === 'before'} onClick={() => setView('before')}>Avant</button>
              <button type="button" aria-pressed={view === 'after'} onClick={() => setView('after')}>Après</button>
            </div>
            <div className="lc__nav">
              <button type="button" onClick={() => step(-1)} aria-label="Leçon précédente">←</button>
              <button type="button" onClick={() => step(1)} aria-label="Leçon suivante">→</button>
            </div>
          </div>
          <div key={cs.site} className="lc__panel lc__swap" data-view={view}>
            <figure className="lc__fig" aria-hidden={view !== 'before'}>{cs.before.node()}<figcaption className="mono">Version de départ · graphique par défaut du logiciel</figcaption></figure>
            <figure className="lc__fig" aria-hidden={view !== 'after'}>
              <p className="lc__takeaway">{cs.after.takeaway}</p>
              <p className="lc__sub">{cs.after.sub}</p>
              {cs.after.node()}
              <figcaption className="mono">Données fictives · {cs.site}</figcaption>
            </figure>
          </div>
        </div>


      </section>}

      {tab === 'context' && <div className="cnpe__context">
      <div className="prodbars">
        <p className="prodbars__t"><b>En 2022, la production nucléaire tombe à 279 TWh</b>, son plus bas niveau depuis 1988</p>
        <p className="mono prodbars__s">Production nucléaire française, TWh par an (RTE)</p>
        <div className="prodbars__row">
          {PROD.map((p) => (
            <div key={p.y} className={`prodbars__col${p.y === 2022 ? ' is-low' : ''}`}>
              <span className="prodbars__v">{fmt(p.v)}</span>
              <span className="prodbars__bar" style={{ height: `${(p.v / maxP) * 100}%` }} />
              <span className="prodbars__y">{p.y}</span>
            </div>
          ))}
        </div>
        <p className="prodbars__note">
          La découverte de fissures de corrosion sous contrainte a imposé des contrôles sur de nombreux réacteurs, en plus d’un programme de maintenance décalé par la crise sanitaire. C’est exactement là que le pilotage de la maintenance devient stratégique.
        </p>
      </div>

      <ul className="facts">
        <li><b>Un arrêt tous les 12 à 18 mois</b> par réacteur pour recharger le combustible et réaliser la maintenance programmée.</li>
        <li><b>Une visite décennale tous les dix ans</b>, la quatrième conditionnant la poursuite au-delà de 40 ans.</li>
        <li><b>Grand carénage :</b> un programme de plus de 60 Md€ pour prolonger et moderniser le parc.</li>
        <li><b>Une pièce critique manquante</b> peut allonger un arrêt de plusieurs jours : chaque jour d’arrêt d’un réacteur de 1 300 MW, c’est environ 30 GWh non produits.</li>
      </ul>
      </div>}
    </div>
  )
}

const mq = '(max-width: 760px)'
function useSmall() {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(mq); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => window.matchMedia(mq).matches, () => false,
  )
}

/** Mobile : un avant / après qu'on fait glisser au pouce, puis le site suivant. Rien d'autre. */
function Swipe() {
  const [ci, setCi] = useState(0)
  const [side, setSide] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const cs = CASES[ci]
  const nx = CASES[(ci + 1) % CASES.length]
  const nn = (i: number) => String(i + 1).padStart(2, '0')

  useEffect(() => { track.current?.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior }); setSide(0) }, [ci])
  const onScroll = () => { const t = track.current; if (t) setSide(Math.round(t.scrollLeft / Math.max(1, t.clientWidth))) }
  const show = (i: number) => { const t = track.current; t?.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' }) }
  const go = (d: number) => setCi((c) => (c + d + CASES.length) % CASES.length)

  return (
    <section className="cs" aria-labelledby="cs-title">
      <header className="cs__head">
        <p className="mono cs__k">Site {nn(ci)} / {CASES.length} · {cs.site}</p>
        <h3 id="cs-title" className="cs__lesson">{cs.lesson}</h3>
      </header>
      <div className="cs__switch" role="tablist" aria-label="Version" data-side={side}>
        <button type="button" role="tab" aria-selected={side === 0} onClick={() => show(0)}>Avant</button>
        <button type="button" role="tab" aria-selected={side === 1} onClick={() => show(1)}>Après</button>
      </div>
      <div ref={track} className="cs__track" onScroll={onScroll} data-noswipe>
        <figure className="cs__slide" aria-hidden={side !== 0}>
          <p className="cs__q"><span className="mono">La question</span>{cs.question}</p>
          <div className="cs__chart">{cs.before.node()}</div>
          <figcaption className="mono">Le graphique par défaut du logiciel</figcaption>
        </figure>
        <figure className="cs__slide is-after" aria-hidden={side !== 1}>
          <p className="cs__take">{cs.after.takeaway}</p>
          <div className="cs__chart">{cs.after.node()}</div>
          <ol className="cs__why">
            <li className="mono">Pourquoi ce visuel</li>
            {cs.changes.map((c, i) => <li key={i}><b>{i + 1}</b><p>{c}</p></li>)}
          </ol>
        </figure>
      </div>
      {!side && <p className="cs__hint mono" aria-hidden="true">Glissez pour voir l’après →</p>}
      <div className="cs__nav">
        <button type="button" className="cs__prev" onClick={() => go(-1)} aria-label="Site précédent">←</button>
        <button type="button" className="cs__next" onClick={() => go(1)}>
          <span className="mono">Site suivant · {nn((ci + 1) % CASES.length)}</span><b>{nx.site} →</b>
        </button>
      </div>
    </section>
  )
}
