import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { Fluent, type FluentName } from '../components/Fluent'
import { Icon } from '../components/Icon'

// ────────────────────────────────────────────────────────────────
//  Cinq expérimentations de mobilité électrique, toutes publiques et
//  sourcées. Aucune donnée issue d'une mission n'est utilisée ici.
// ────────────────────────────────────────────────────────────────

type Exp = {
  icon: FluentName
  where: string; when: string; idea: string; ok: boolean; verdict: string
  fact: string; more: string; lesson: string; src: string; url: string
}

const EXPS: Exp[] = [
  {
    icon: 'package', where: 'Amazon et Rivian, États-Unis', when: '2022 · 2024', ok: true, verdict: 'Ça a marché',
    idea: 'Des fourgons électriques conçus sur mesure pour la livraison de colis.',
    fact: 'Plus de **1 milliard de colis** livrés en 2024 aux États-Unis. Plus de **50 000 fourgons** dans le monde.',
    more: 'Les fourgons rentrent chaque soir au dépôt, où les attendent plus de **50 000 bornes**, dans plus de 250 sites. Amazon vise au moins **100 000 fourgons électriques** d’ici 2030.',
    lesson: 'Tournées prévisibles et recharge au dépôt : le cas d’usage idéal.',
    src: 'About Amazon', url: 'https://www.aboutamazon.com/news/transportation/everything-you-need-to-know-about-amazons-electric-delivery-vans-from-rivian',
  },
  {
    icon: 'battery', where: 'Better Place, Israël', when: '2008 · 2013', ok: false, verdict: 'Ça a coincé',
    idea: 'Échanger la batterie vide contre une pleine en station, en quelques minutes.',
    fact: 'Début 2013 : **moins de 750 voitures** vendues et **37 stations** d’échange, pour environ **850 M$** levés et plus de 500 M$ de pertes.',
    more: 'Un seul constructeur, Renault, a fabriqué une voiture compatible. Sans aide de l’État à l’achat, et avec des stations lentes à construire, le pari demandait trop de confiance aux clients.',
    lesson: 'Un standard que personne d’autre n’adopte reste une impasse.',
    src: 'Yale Environment 360', url: 'https://e360.yale.edu/features/gunther_why_israel_electric_car_startup_better_place_failed',
  },
  {
    icon: 'bus', where: 'Bus de Shenzhen, Chine', when: '2017', ok: true, verdict: 'Ça a marché',
    idea: 'Passer 100 % des bus d’une métropole chinoise à l’électrique.',
    fact: '**16 359 bus** électriques fin 2017 : la première flotte de bus 100 % électrique au monde.',
    more: 'Les subventions couvraient plus de la moitié du prix d’un bus. Certains opérateurs louaient les bus au lieu de les acheter, et la recharge se faisait surtout **la nuit**, au tarif le plus bas.',
    lesson: 'Une décision publique forte et des aides massives font basculer une flotte entière.',
    src: 'World Resources Institute', url: 'https://www.wri.org/insights/how-did-shenzhen-china-build-worlds-largest-electric-bus-fleet',
  },
  {
    icon: 'taxi', where: 'Taxis Hype, Paris', when: '2025', ok: false, verdict: 'Ça a coincé',
    idea: 'Une flotte de taxis zéro émission roulant à l’hydrogène.',
    fact: 'En 2025, Hype abandonne l’hydrogène pour ses taxis : jusqu’à **5 fois plus cher au kilomètre** que la recharge d’une batterie.',
    more: 'Le kilo d’hydrogène est passé d’environ **9 €** en 2021 à **16 à 18 €** en 2025. En juin 2025, McPhy, partenaire de Hype pour ses stations, est placé en redressement judiciaire.',
    lesson: 'Le coût de l’énergie au kilomètre décide de tout.',
    src: 'Bevolt (ex Automobile Propre)', url: 'https://www.bevolt.com/fr-fr/entreprises/actualites/taxis-et-vtc/275585-pourquoi-hype-abandonne-definitivement-lhydrogene-pour-les-taxis-franciliens/',
  },
  {
    icon: 'plug', where: 'Electric Nation, Royaume-Uni', when: '2017 · 2018', ok: true, verdict: 'Ça a marché',
    idea: 'Piloter à distance la recharge de 673 voitures pour soulager le réseau le soir.',
    fact: '**140 000 recharges** en 18 mois. Branchées plus de **12 heures** en moyenne, les voitures chargent quand le réseau est calme, la nuit plutôt qu’en début de soirée.',
    more: 'Quand 40 à 70 % des foyers rouleront à l’électrique, au moins **32 %** des câbles de quartier pourraient devoir être renforcés. La recharge pilotée éviterait **2,2 Md£** de travaux d’ici 2050.',
    lesson: 'Recharger au bon moment coûte moins cher que changer les câbles.',
    src: 'Zapmap', url: 'https://www.zapmap.com/news/electric-nation-finds-smart-home-ev-charging-is-key-to-infrastructure-savings',
  },
]

const WHY = [
  { v: '2 à 3×', t: 'moins de CO₂ sur toute la vie d’une voiture électrique roulant en France', s: 'ADEME 2022, via Que Choisir', url: 'https://www.quechoisir.org/actualite-voitures-electriques-sont-elles-vraiment-ecologiques-n103891/' },
  { v: '≈ 3 €', t: 'les 100 km rechargés à la maison en heures creuses, contre ≈ 9 € en gazole', s: 'Selectra', url: 'https://selectra.info/energie/actualites/marche/voiture-electrique-recharge-3-fois-moins-gazole' },
  { v: '4 sur 6', t: 'utilitaires électriques moins chers que le diesel sur toute leur vie, quel que soit le kilométrage', s: 'Arval TCO Scope 2026', url: 'https://www.automobile-propre.com/articles/arval-tco-scope-2026-couts-vehicules-electriques-vs-thermiques/' },
]

/** `**gras**` → <b>. */
function B({ t }: { t: string }) {
  return <>{t.split(/\*\*(.+?)\*\*/g).map((s, i) => (i % 2 ? <b key={i}>{s}</b> : s))}</>
}

/** onDone : visite guidée. Mise en page sur un écran, flèches du clavier, et appel une fois le bilan affiché. */
export default function Fleet({ onDone }: { onDone?: (score: number) => void } = {}) {
  const [i, setI] = useState(0)
  const [picks, setPicks] = useState<boolean[]>([])
  const [phase, setPhase] = useState<'ask' | 'fly' | 'reveal' | 'end'>('ask')
  const [dx, setDx] = useState(0)
  const [dragging, setDragging] = useState(false)
  const stop = useRef<((cancel?: true) => void) | null>(null)
  const e = EXPS[i]
  const score = picks.filter((p, k) => p === EXPS[k].ok).length

  const phaseRef = useRef(phase); phaseRef.current = phase
  const decide = useCallback((yes: boolean) => {
    if (phaseRef.current !== 'ask') return
    phaseRef.current = 'fly'
    stop.current?.(true) // un glisser en cours s'arrête sans redécider
    setPicks((p) => { const n = p.slice(); n[i] = yes; return n })
    setDx(yes ? 520 : -520)
    setPhase('fly')
    window.setTimeout(() => { setDx(0); setPhase('reveal') }, 280)
  }, [i])
  const next = () => {
    if (i + 1 >= EXPS.length) { setPhase('end'); onDone?.(score); return }
    setI(i + 1); setPhase('ask')
  }
  const restart = () => { setI(0); setPicks([]); setPhase('ask') }

  // Glisser : la carte suit le pointeur tant qu'il est appuyé, n'importe où dans la page.
  // Lâchée au-delà de 90 px, elle part ; tirée trop loin, elle part d'elle-même.
  const down = (ev: RPointerEvent<HTMLDivElement>) => {
    if (phase !== 'ask' || ev.button > 0 || (ev.target as Element).closest('a, button')) return
    if (ev.pointerType === 'mouse') ev.preventDefault() // pas de sélection de texte ni de glisser natif
    const x0 = ev.clientX, id = ev.pointerId
    const far = Math.min(200, ev.currentTarget.offsetWidth * 0.45)
    let d = 0, done = false
    setDragging(true)
    const finish = (ev?: PointerEvent | true) => {
      if (done || (ev instanceof PointerEvent && ev.pointerId !== id)) return
      done = true
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('pointercancel', finish)
      stop.current = null
      setDragging(false)
      if (ev === true) return
      if (Math.abs(d) > 90) decide(d > 0)
      else setDx(0)
    }
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id) return
      if (m.pointerType === 'mouse' && m.buttons === 0) { finish(); return } // relâché hors de la fenêtre
      d = m.clientX - x0
      setDx(d)
      if (Math.abs(d) > far) finish()
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', finish)
    stop.current = finish
  }
  useEffect(() => () => stop.current?.(), [])

  // Visite guidée, sur ordinateur : ← ça coince, → ça marche.
  useEffect(() => {
    if (!onDone || phase !== 'ask') return
    const k = (ev: KeyboardEvent) => {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); decide(false) }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); decide(true) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onDone, phase, decide])

  const rank = score >= 5 ? 'Directeur de flotte' : score >= 4 ? 'Bon instinct terrain' : score >= 3 ? 'À moitié convaincu' : 'Encore sceptique'
  const cls = `demo tn${onDone ? ' tn--tour' : ''}${phase === 'reveal' ? ' is-reveal' : ''}`
  if (phase === 'end' && onDone) {
    return (
      <div className={cls}>
        <div className="tn__end">
          <p className="tn__score"><b>{score}</b>/{EXPS.length} <span>bien vus</span> <span className="tn__rank">{rank}</span></p>
          <ul className="tn__recap">
            {EXPS.map((x, k) => (
              <li key={x.where}>
                <Fluent name={x.icon} size={32} />
                <span className="tn__rw"><b>{x.where}</b><span>{x.lesson}</span></span>
                <span className={`tn__pill ${x.ok ? 'is-ok' : 'is-ko'}`}><span>{x.ok ? 'A marché' : 'A coincé'}</span>{picks[k] === x.ok && <Icon name="check" size={14} title="Bien vu" />}</span>
              </li>
            ))}
          </ul>
          <ul className="tn__why" aria-label="Pourquoi passer à l’électrique">
            {WHY.map((w) => <li key={w.v}><b>{w.v}</b><span>{w.t}</span><a href={w.url} target="_blank" rel="noreferrer" className="mono">{w.s} ↗</a></li>)}
          </ul>
        </div>
      </div>
    )
  }
  if (phase === 'end') {
    const won = EXPS.filter((x) => x.ok), lost = EXPS.filter((x) => !x.ok)
    return (
      <div className={cls}>
        <div className="tn__end">
          <p className="mono tn__k">Votre flair</p>
          <p className="tn__score"><b>{score}</b>/{EXPS.length} <span>bien vus</span></p>
          <p className="tn__rank">{rank}</p>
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
          <button type="button" className="tn__again" onClick={restart}>Rejouer les 5 expériences</button>
        </div>
      </div>
    )
  }

  const tilt = Math.max(-1, Math.min(1, dx / 140))
  const right = picks[i] === e.ok
  return (
    <div className={cls}>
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
            onPointerDown={down}>
            <span className="tn__stamp is-ok" style={{ opacity: Math.max(0, tilt) }}>Ça marche</span>
            <span className="tn__stamp is-ko" style={{ opacity: Math.max(0, -tilt) }}>Ça coince</span>
            <p className="mono tn__when">{e.when}</p>
            <h3 className="tn__where">{e.where}</h3>
            <p className="tn__idea">{e.idea}</p>
            <div className="tn__ico"><Fluent name={e.icon} size={128} /></div>
            <p className="tn__q">À votre avis, ça a marché ?</p>
            <p className="mono tn__swipe" aria-hidden="true">← Glissez la carte →</p>
          </div>
        ) : (
          <div key={`r${i}`} className={`tn__card is-reveal ${e.ok ? 'is-ok' : 'is-ko'}`}>
            <p className={`tn__you ${right ? 'is-right' : 'is-wrong'}`}>{right ? 'Bien vu !' : 'Raté !'}</p>
            <p className="tn__verdict">{e.verdict}</p>
            <h3 className="tn__where">{e.where}</h3>
            <p className="tn__fact"><B t={e.fact} /></p>
            <p className="tn__more"><B t={e.more} /></p>
            <p className="tn__lesson"><span className="mono">La leçon</span>{e.lesson}</p>
            <a className="mono tn__src" href={e.url} target="_blank" rel="noreferrer">Source : {e.src} ↗</a>
          </div>
        )}
      </div>

      {phase === 'reveal' ? (
        <button type="button" className="tn__next" data-enter onClick={next}>{i + 1 < EXPS.length ? 'Expérience suivante' : 'Voir le bilan'}</button>
      ) : (
        <div className="tn__btns">
          <button type="button" className="tn__btn is-ko" onClick={() => decide(false)}><span aria-hidden="true">✕</span> Ça coince</button>
          <button type="button" className="tn__btn is-ok" onClick={() => decide(true)}><span aria-hidden="true">✓</span> Ça marche</button>
        </div>
      )}
    </div>
  )
}
