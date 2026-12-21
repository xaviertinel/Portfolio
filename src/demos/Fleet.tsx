import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { mountFleetFig } from './fleetFigs'

// ────────────────────────────────────────────────────────────────
//  Dix expérimentations de mobilité électrique, toutes publiques et
//  sourcées. Aucune donnée issue d'une mission n'est utilisée ici.
// ────────────────────────────────────────────────────────────────

type Exp = {
  where: string; when: string; idea: string; ok: boolean; verdict: string
  fact: string; lesson: string; src: string; url: string
}

const EXPS: Exp[] = [
  {
    where: 'Amazon et Rivian, États-Unis', when: '2022 · 2024', ok: true, verdict: 'Ça a marché',
    idea: 'Des fourgons électriques conçus sur mesure pour la livraison de colis.',
    fact: 'Plus de **1 milliard de colis** livrés en 2024 aux États-Unis. Plus de **50 000 fourgons** dans le monde, **50 000 bornes** dans plus de 250 dépôts.',
    lesson: 'Tournées prévisibles et recharge au dépôt : le cas d’usage idéal.',
    src: 'About Amazon', url: 'https://www.aboutamazon.com/news/transportation/everything-you-need-to-know-about-amazons-electric-delivery-vans-from-rivian',
  },
  {
    where: 'Autolib’, Paris', when: '2011 · 2018', ok: false, verdict: 'Ça a coincé',
    idea: 'Des voitures électriques en libre-service, à prendre et rendre en station.',
    fact: 'Déficit estimé à **293,6 M€** par l’exploitant. Le contrat est résilié, le service s’arrête le **31 juillet 2018**.',
    lesson: 'Une flotte électrique ne sauve pas un modèle économique fragile.',
    src: 'Banque des Territoires', url: 'https://www.banquedesterritoires.fr/fin-de-partie-pour-le-service-dautopartage-autolib-en-region-parisienne',
  },
  {
    where: 'Bus de Shenzhen, Chine', when: '2017', ok: true, verdict: 'Ça a marché',
    idea: 'Passer 100 % des bus d’une métropole chinoise à l’électrique.',
    fact: '**16 359 bus** électriques fin 2017, avant l’échéance prévue. Environ **48 % de CO₂ en moins** qu’en diesel, selon le WRI.',
    lesson: 'Une décision publique forte et des aides massives font basculer une flotte entière.',
    src: 'World Resources Institute', url: 'https://www.wri.org/insights/how-did-shenzhen-china-build-worlds-largest-electric-bus-fleet',
  },
  {
    where: 'Better Place, Israël', when: '2008 · 2013', ok: false, verdict: 'Ça a coincé',
    idea: 'Échanger la batterie vide contre une pleine en station, en quelques minutes.',
    fact: 'Faillite en **mai 2013**, après environ **850 M$** dépensés. Un seul constructeur, Renault, a suivi.',
    lesson: 'Un standard que personne d’autre n’adopte reste une impasse.',
    src: 'Yale Environment 360', url: 'https://e360.yale.edu/features/gunther_why_israel_electric_car_startup_better_place_failed',
  },
  {
    where: 'La Poste, France', when: 'Aujourd’hui', ok: true, verdict: 'Ça a marché',
    idea: 'Électrifier les tournées des facteurs : voitures, utilitaires et vélos.',
    fact: 'Près de **39 000 véhicules électriques**, vélos compris : **58 % de la flotte**.',
    lesson: 'Des trajets courts et réguliers, parfaits pour l’électrique.',
    src: 'La Poste, politique RSE', url: 'https://www.laposte.fr/entreprise-collectivites/map-rse',
  },
  {
    where: 'Taxis Hype, Paris', when: '2025', ok: false, verdict: 'Ça a coincé',
    idea: 'Une flotte de taxis zéro émission roulant à l’hydrogène.',
    fact: 'En 2025, Hype abandonne l’hydrogène pour ses taxis : jusqu’à **5 fois plus cher au kilomètre** que la recharge d’une batterie.',
    lesson: 'Le coût de l’énergie au kilomètre décide de tout.',
    src: 'Automobile Propre', url: 'https://www.automobile-propre.com/articles/pourquoi-hype-abandonne-definitivement-lhydrogene-pour-les-taxis-franciliens/',
  },
  {
    where: 'Electric Nation, Royaume-Uni', when: '2017 · 2018', ok: true, verdict: 'Ça a marché',
    idea: 'Piloter à distance la recharge de 673 voitures pour soulager le réseau le soir.',
    fact: 'La recharge pilotée fonctionne. Généralisée, elle éviterait **2,2 Md£** de renforcement de réseau d’ici 2050.',
    lesson: 'Recharger au bon moment coûte moins cher que changer les câbles.',
    src: 'Zapmap', url: 'https://www.zapmap.com/news/electric-nation-finds-smart-home-ev-charging-is-key-to-infrastructure-savings',
  },
  {
    where: 'Arrival et UPS, Royaume-Uni', when: '2020 · 2024', ok: false, verdict: 'Ça a coincé',
    idea: 'Une start-up doit fabriquer jusqu’à 10 000 fourgons électriques pour UPS.',
    fact: 'Arrival entre en procédure collective en **2024**, **sans avoir vendu** de véhicule.',
    lesson: 'Miser une flotte sur un fournisseur non éprouvé est un risque industriel.',
    src: 'TechCrunch', url: 'https://techcrunch.com/2024/02/05/arrival-uk-administration-sale-assets',
  },
  {
    where: 'Bus électriques de la RATP', when: '2022', ok: true, verdict: 'Ça a marché, après un rappel',
    idea: 'Garder des bus électriques sur les lignes parisiennes, après deux incendies en avril.',
    fact: '**149 bus** retirés par précaution, rappel du constructeur. Ils reviennent ensuite en service, et la RATP prévoit d’en faire rouler **232** pour les Jeux.',
    lesson: 'Un incident se gère : retrait préventif, analyse, correctif.',
    src: 'Connaissance des Énergies (AFP)', url: 'https://www.connaissancedesenergies.org/afp/ratp-retour-des-bus-electriques-bollore-qui-avaient-ete-retires-apres-deux-incendies-240415',
  },
  {
    where: 'Leasing social, France', when: '2024', ok: true, verdict: 'Ça a marché, trop vite',
    idea: 'Une voiture électrique à environ 100 € par mois pour les ménages modestes.',
    fact: 'Environ **50 000 ménages** équipés en quelques semaines. Le dispositif est suspendu, **victime de son succès**.',
    lesson: 'Quand la mensualité baisse, la demande suit tout de suite.',
    src: 'info.gouv.fr', url: 'https://www.info.gouv.fr/actualite/fin-du-dispositif-de-location-a-100-euros-par-mois-pour-les-voitures-electriques',
  },
]

const WHY = [
  { v: '2 à 3×', t: 'moins de CO₂ sur toute la vie d’une voiture électrique roulant en France', s: 'ADEME 2022, via Que Choisir', url: 'https://www.quechoisir.org/actualite-voitures-electriques-sont-elles-vraiment-ecologiques-n103891/' },
  { v: '≈ 3 €', t: 'les 100 km rechargés à la maison en heures creuses, contre ≈ 9 € en gazole', s: 'EDF et Selectra', url: 'https://selectra.info/energie/actualites/marche/voiture-electrique-recharge-3-fois-moins-gazole' },
  { v: '4 sur 6', t: 'utilitaires électriques moins chers que le diesel sur toute leur vie, quel que soit le kilométrage', s: 'Arval TCO Scope 2026', url: 'https://www.automobile-propre.com/articles/arval-tco-scope-2026-couts-vehicules-electriques-vs-thermiques/' },
]

/** L'illustration au trait de l'expérience n, entre l'idée et la question. */
function Scene({ n, label }: { n: number; label: string }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!host.current) return
    try { return mountFleetFig(host.current, n, label) } catch { return undefined }
  }, [n, label])
  return <div ref={host} className="tn__fig" />
}

/** `**gras**` → <b>. */
function B({ t }: { t: string }) {
  return <>{t.split(/\*\*(.+?)\*\*/g).map((s, i) => (i % 2 ? <b key={i}>{s}</b> : s))}</>
}

export default function Fleet() {
  const [i, setI] = useState(0)
  const [picks, setPicks] = useState<boolean[]>([])
  const [phase, setPhase] = useState<'ask' | 'fly' | 'reveal' | 'end'>('ask')
  const [dx, setDx] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<number | null>(null)
  const e = EXPS[i]
  const score = picks.filter((p, k) => p === EXPS[k].ok).length

  const decide = (yes: boolean) => {
    if (phase !== 'ask') return
    setPicks((p) => { const n = p.slice(); n[i] = yes; return n })
    setDx(yes ? 460 : -460)
    setPhase('fly')
    window.setTimeout(() => { setDx(0); setPhase('reveal') }, 280)
  }
  const next = () => {
    if (i + 1 >= EXPS.length) { setPhase('end'); return }
    setI(i + 1); setPhase('ask')
  }
  const restart = () => { setI(0); setPicks([]); setPhase('ask') }

  const down = (ev: RPointerEvent<HTMLDivElement>) => {
    if (phase !== 'ask') return
    drag.current = ev.clientX
    setDragging(true)
    ev.currentTarget.setPointerCapture(ev.pointerId)
  }
  const move = (ev: RPointerEvent<HTMLDivElement>) => { if (drag.current !== null) setDx(ev.clientX - drag.current) }
  const up = () => {
    if (drag.current === null) return
    drag.current = null
    setDragging(false)
    if (Math.abs(dx) > 90) decide(dx > 0)
    else setDx(0)
  }

  if (phase === 'end') {
    const won = EXPS.filter((x) => x.ok), lost = EXPS.filter((x) => !x.ok)
    return (
      <div className="demo tn">
        <div className="tn__end">
          <p className="mono tn__k">Votre flair</p>
          <p className="tn__score"><b>{score}</b>/10 <span>bien vus</span></p>
          <p className="tn__rank">{score >= 9 ? 'Directeur de flotte' : score >= 7 ? 'Bon instinct terrain' : score >= 5 ? 'À moitié convaincu' : 'Encore sceptique'}</p>
          <div className="tn__cols">
            <div className="tn__col is-ok">
              <p className="mono">Ce qui a marché</p>
              <ul>{won.map((x) => <li key={x.where}><b>{x.where}</b><span>{x.lesson}</span></li>)}</ul>
            </div>
            <div className="tn__col is-ko">
              <p className="mono">Ce qui a coincé</p>
              <ul>{lost.map((x) => <li key={x.where}><b>{x.where}</b><span>{x.lesson}</span></li>)}</ul>
            </div>
          </div>
          <p className="mono tn__k">Pourquoi passer à l’électrique</p>
          <ul className="tn__why">
            {WHY.map((w) => (
              <li key={w.v}><b>{w.v}</b><span>{w.t}</span><a href={w.url} target="_blank" rel="noreferrer" className="mono">{w.s} ↗</a></li>
            ))}
          </ul>
          <p className="tn__moral">À retenir : l’électrique gagne quand <b>l’usage est prévisible</b>, que <b>la recharge se fait au dépôt</b> et que <b>le coût au kilomètre</b> est calculé avant de se lancer.</p>
          <button type="button" className="tn__again" onClick={restart}>Rejouer les 10 expériences</button>
        </div>
      </div>
    )
  }

  const tilt = Math.max(-1, Math.min(1, dx / 140))
  const right = picks[i] === e.ok
  return (
    <div className="demo tn">
      <div className="tn__top">
        <p className="mono tn__k">Expérience {i + 1} / {EXPS.length}</p>
        <div className="tn__dots" aria-hidden="true">
          {EXPS.map((x, k) => <i key={x.where} className={k < i || (k === i && phase === 'reveal') ? (picks[k] === EXPS[k].ok ? 'is-ok' : 'is-ko') : k === i ? 'is-cur' : ''} />)}
        </div>
        <p className="mono tn__k">{score} bien vu{score > 1 ? 's' : ''}</p>
      </div>

      <div className="tn__stage">
        {phase !== 'reveal' && i + 1 < EXPS.length && <div className="tn__card is-under" aria-hidden="true" />}
        {phase !== 'reveal' ? (
          <div key={i} className={`tn__card${phase === 'fly' ? ' is-fly' : ''}${dragging ? ' is-drag' : ''}`}
            style={{ transform: `translateX(${dx}px) rotate(${dx / 18}deg)` }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <span className="tn__stamp is-ok" style={{ opacity: Math.max(0, tilt) }}>Ça marche</span>
            <span className="tn__stamp is-ko" style={{ opacity: Math.max(0, -tilt) }}>Ça coince</span>
            <p className="mono tn__when">{e.when}</p>
            <h3 className="tn__where">{e.where}</h3>
            <p className="tn__idea">{e.idea}</p>
            <Scene n={i} label={`Illustration : ${e.idea}`} />
            <p className="tn__q">À votre avis, ça a marché ?</p>
            <p className="mono tn__swipe" aria-hidden="true">← Glissez la carte →</p>
          </div>
        ) : (
          <div key={`r${i}`} className={`tn__card is-reveal ${e.ok ? 'is-ok' : 'is-ko'}`}>
            <p className={`tn__you ${right ? 'is-right' : 'is-wrong'}`}>{right ? 'Bien vu !' : 'Raté !'}</p>
            <p className="tn__verdict">{e.verdict}</p>
            <h3 className="tn__where">{e.where}</h3>
            <p className="tn__fact"><B t={e.fact} /></p>
            <p className="tn__lesson"><span className="mono">La leçon</span>{e.lesson}</p>
            <a className="mono tn__src" href={e.url} target="_blank" rel="noreferrer">Source : {e.src} ↗</a>
          </div>
        )}
      </div>

      {phase === 'reveal' ? (
        <button type="button" className="tn__next" onClick={next}>{i + 1 < EXPS.length ? 'Expérience suivante →' : 'Voir le bilan →'}</button>
      ) : (
        <div className="tn__btns">
          <button type="button" className="tn__btn is-ko" onClick={() => decide(false)}><span aria-hidden="true">✕</span> Ça coince</button>
          <button type="button" className="tn__btn is-ok" onClick={() => decide(true)}><span aria-hidden="true">✓</span> Ça marche</button>
        </div>
      )}
    </div>
  )
}
