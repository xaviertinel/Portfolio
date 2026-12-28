import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Back, Sources } from '../components/Back'
import { Guide } from '../components/Guide'
import { Solar } from '../components/Solar'
import { scrollToEl } from '../lib/motion'
import { MFAMS, MODELS, type MFam, type MId } from '../data/mlModels'

// ────────────────────────────────────────────────────────────────
//  « Quel modèle pour prédire ma donnée ? »
//  Même principe que « Quel visuel choisir ? » : un parcours guidé
//  (cinq questions au plus) qui classe les modèles, et un catalogue
//  de fiches avec forces, faiblesses et un cas éolien où les voir.
// ────────────────────────────────────────────────────────────────

type Task = 'reg' | 'clf' | 'ts' | 'rare' | 'anom'
type A = { task?: Task; n?: 'small' | 'mid' | 'big'; exo?: 'yes' | 'no'; season?: 'yes' | 'no'; shape?: 'yes' | 'no'; prio?: 'explain' | 'acc' | 'fast'; extra?: 'yes' | 'no'; unc?: 'yes' | 'no' }

const TASKS: { id: Task; label: string; hint: string; art: MId }[] = [
  { id: 'ts', label: 'La suite d’une courbe', hint: 'les ventes du mois prochain', art: 'timestral' },
  { id: 'reg', label: 'Un nombre', hint: 'un prix, une puissance, une durée', art: 'linear' },
  { id: 'clf', label: 'Une catégorie', hint: 'en panne ou non, client qui part', art: 'logit' },
  { id: 'rare', label: 'Un extrême', hint: 'la crue du siècle, le pic de demande', art: 'evt' },
  { id: 'anom', label: 'Une anomalie', hint: 'un capteur qui dérive, une fraude', art: 'iforest' },
]

type Q = { id: keyof A; q: string; hint?: string; opts: { id: string; label: string }[]; when?: (a: A) => boolean }
const QS: Q[] = [
  { id: 'n', q: 'Combien de lignes de données ?', opts: [{ id: 'small', label: 'Quelques centaines' }, { id: 'mid', label: 'Des milliers' }, { id: 'big', label: 'Des centaines de milliers' }] },
  { id: 'exo', q: 'Connaissez-vous des éléments de l’avenir ?', hint: 'La météo prévue, les jours fériés, un prix déjà fixé', opts: [{ id: 'yes', label: 'Oui' }, { id: 'no', label: 'Non, seulement le passé' }], when: (a) => a.task === 'ts' },
  { id: 'season', q: 'Vos données suivent-elles un cycle ?', hint: 'La journée, la semaine, les saisons', opts: [{ id: 'yes', label: 'Oui, ça se voit' }, { id: 'no', label: 'Non, ou à peine' }], when: (a) => a.task === 'ts' },
  { id: 'shape', q: 'Connaissez-vous déjà la forme de la courbe ?', hint: 'Une loi physique, un plafond, une courbe en S', opts: [{ id: 'yes', label: 'Oui' }, { id: 'no', label: 'Non' }], when: (a) => a.task === 'reg' },
  { id: 'prio', q: 'Qu’est-ce qui compte le plus ?', opts: [{ id: 'explain', label: 'Pouvoir l’expliquer' }, { id: 'acc', label: 'Tomber juste' }, { id: 'fast', label: 'Aller vite' }], when: (a) => a.task !== 'rare' },
  { id: 'extra', q: 'Faudra-t-il prévoir du jamais vu ?', hint: 'Un été plus chaud, un record de ventes', opts: [{ id: 'yes', label: 'Oui, sans doute' }, { id: 'no', label: 'Non' }], when: (a) => a.task === 'reg' || a.task === 'ts' },
  { id: 'unc', q: 'Un seul chiffre vous suffit ?', hint: 'Une fourchette donne aussi le cas bas et le cas haut', opts: [{ id: 'no', label: 'Oui, un chiffre' }, { id: 'yes', label: 'Non, une fourchette' }], when: (a) => a.task !== 'clf' },
]

const POOL: Record<Task, MId[]> = {
  reg: ['linear', 'ridge', 'poly', 'sigmoid', 'knn', 'tree', 'forest', 'xgb', 'mlp', 'gp', 'svr', 'quantile'],
  clf: ['logit', 'knn', 'tree', 'forest', 'xgb', 'mlp', 'svr'],
  ts: ['naive', 'snaive', 'trend', 'holt', 'sarima', 'prophet', 'linear', 'forest', 'xgb', 'lstm', 'patchtst', 'timestral'],
  rare: ['evt', 'quantile', 'xgb', 'gp'],
  anom: ['iforest', 'xgb', 'linear', 'gp'],
}

type Rule = { when: (a: A) => boolean; m: MId[]; pts: number; why: string }
const RULES: Rule[] = [
  { when: (a) => a.task === 'rare', m: ['evt'], pts: 6, why: 'Les événements rares ont leurs propres lois, et ce modèle est fait pour eux.' },
  { when: (a) => a.task === 'rare', m: ['quantile'], pts: 3, why: 'Il vise directement le cas haut, à partir de vos autres variables.' },
  { when: (a) => a.task === 'anom', m: ['iforest'], pts: 5, why: 'Il isole ce qui sort de l’ordinaire sans avoir besoin d’exemples de pannes.' },
  { when: (a) => a.task === 'anom', m: ['xgb', 'linear'], pts: 3, why: 'On prédit le comportement normal, et l’écart à cette prévision devient l’alarme.' },
  { when: (a) => a.n === 'small', m: ['linear', 'ridge', 'sigmoid', 'gp', 'logit', 'holt', 'sarima', 'snaive', 'timestral', 'trend', 'evt'], pts: 2, why: 'Peu de données lui suffisent.' },
  { when: (a) => a.n === 'small', m: ['mlp', 'lstm', 'patchtst', 'xgb', 'forest', 'svr'], pts: -2, why: 'Il lui faut plus de données, sinon il apprend le hasard.' },
  { when: (a) => a.n === 'mid', m: ['xgb', 'forest'], pts: 2, why: 'Avec des milliers de lignes, il est à son aise.' },
  { when: (a) => a.n === 'mid', m: ['sarima', 'holt', 'logit', 'knn'], pts: 1, why: 'Assez de données pour bien l’estimer.' },
  { when: (a) => a.n === 'big', m: ['xgb', 'mlp', 'lstm', 'patchtst'], pts: 2, why: 'Plus il a de données, plus il progresse.' },
  { when: (a) => a.n === 'big', m: ['gp', 'svr', 'knn'], pts: -3, why: 'Le calcul devient trop long sur autant de lignes.' },
  { when: (a) => a.shape === 'yes', m: ['sigmoid'], pts: 4, why: 'Vous connaissez la forme : il ne reste que quelques réglages à trouver.' },
  { when: (a) => a.task === 'reg' && a.shape !== 'yes', m: ['sigmoid'], pts: -4, why: 'Il faut connaître la forme à l’avance.' },
  { when: (a) => a.exo === 'yes', m: ['xgb'], pts: 4, why: 'Il exploite très bien les variables connues à l’avance (météo prévue, calendrier).' },
  { when: (a) => a.exo === 'yes', m: ['linear', 'forest', 'prophet', 'sarima'], pts: 1, why: 'Il accepte des variables explicatives.' },
  { when: (a) => a.exo === 'yes', m: ['naive', 'snaive', 'holt', 'trend'], pts: -2, why: 'Il ne lit que l’historique et ignorerait vos variables explicatives.' },
  { when: (a) => a.exo === 'no', m: ['holt', 'sarima', 'timestral'], pts: 2, why: 'Le passé de la courbe lui suffit pour la prolonger.' },
  { when: (a) => a.exo === 'no', m: ['linear', 'forest', 'xgb'], pts: -2, why: 'Sans variables explicatives, il faut lui fabriquer des retards : il perd son avantage.' },
  { when: (a) => a.season === 'yes', m: ['holt', 'sarima', 'snaive', 'prophet', 'timestral'], pts: 2, why: 'Il connaît la saisonnalité et la prolonge.' },
  { when: (a) => a.season === 'yes', m: ['naive', 'trend'], pts: -2, why: 'Il ignore le cycle.' },
  { when: (a) => a.season === 'no', m: ['naive', 'sarima'], pts: 1, why: 'Sans cycle, les dernières valeurs disent presque tout.' },
  { when: (a) => a.season === 'no', m: ['snaive', 'prophet'], pts: -2, why: 'Il suppose un cycle qui n’existe pas.' },
  { when: (a) => a.prio === 'explain', m: ['linear', 'logit', 'tree', 'sigmoid', 'holt', 'ridge', 'quantile', 'trend', 'snaive', 'naive'], pts: 2, why: 'Chaque réglage s’explique en une phrase.' },
  { when: (a) => a.prio === 'explain', m: ['mlp', 'lstm', 'patchtst', 'timestral', 'svr', 'knn'], pts: -2, why: 'Difficile à expliquer à un comité ou à un régulateur.' },
  { when: (a) => a.prio === 'acc', m: ['xgb'], pts: 2, why: 'Sur des données en tableau, c’est souvent le plus juste.' },
  { when: (a) => a.prio === 'acc', m: ['forest', 'mlp', 'patchtst', 'sarima'], pts: 1, why: 'Parmi les plus précis dans ce cas.' },
  { when: (a) => a.prio === 'fast', m: ['timestral'], pts: 4, why: 'Rien à entraîner : il prévoit dès les premières données.' },
  { when: (a) => a.prio === 'fast', m: ['naive', 'snaive', 'holt', 'linear', 'logit', 'tree'], pts: 1, why: 'Rapide à mettre en place.' },
  { when: (a) => a.prio === 'fast', m: ['lstm', 'patchtst', 'mlp'], pts: -2, why: 'Long à entraîner et à régler.' },
  { when: (a) => a.extra === 'yes', m: ['linear', 'sigmoid', 'trend', 'holt', 'sarima', 'ridge'], pts: 2, why: 'Il prolonge la relation au-delà des valeurs connues.' },
  { when: (a) => a.extra === 'yes', m: ['tree', 'forest', 'xgb', 'knn'], pts: -3, why: 'Il ne dépasse jamais le maximum qu’il a déjà vu.' },
  { when: (a) => a.unc === 'yes', m: ['gp', 'quantile', 'timestral'], pts: 2, why: 'La fourchette est fournie avec la prévision.' },
  { when: (a) => a.unc === 'yes', m: ['sarima', 'holt', 'forest', 'evt'], pts: 1, why: 'Il donne aussi une fourchette, sans travail en plus.' },
  { when: (a) => a.unc === 'yes', m: ['svr', 'tree'], pts: -1, why: 'L’incertitude se construit difficilement.' },
]

function recommend(a: A) {
  const pool = POOL[a.task!]
  const sc = pool.map((m) => {
    let s = 0
    const hits: { t: string; pts: number }[] = []
    for (const r of RULES) if (r.m.includes(m) && r.when(a)) { s += r.pts; hits.push({ t: r.why, pts: r.pts }) }
    const plus = hits.filter((h) => h.pts > 0).sort((x, y) => y.pts - x.pts).map((h) => h.t)
    const minus = hits.filter((h) => h.pts < 0).sort((x, y) => x.pts - y.pts).map((h) => h.t)
    // à égalité, les modèles les plus simples d'abord
    return { m, s: s - MODELS[m].explain * 0.05, plus, minus }
  })
  return sc.sort((x, y) => y.s - x.s)
}

/** Cas de la démo éolienne où le modèle est à l'œuvre. */
const SEE: Partial<Record<MId, { cas: string; label: string }>> = {
  sigmoid: { cas: 'courbe', label: 'Courbe de puissance' }, gp: { cas: 'courbe', label: 'Courbe de puissance' }, poly: { cas: 'courbe', label: 'Courbe de puissance' },
  xgb: { cas: 'lendemain', label: 'Production du lendemain' }, forest: { cas: 'sillage', label: 'Effet de sillage' }, knn: { cas: 'sillage', label: 'Effet de sillage' },
  sarima: { cas: 'court', label: 'Vent dans l’heure' }, naive: { cas: 'court', label: 'Vent dans l’heure' }, timestral: { cas: 'lendemain', label: 'Production du lendemain' },
  holt: { cas: 'mensuel', label: 'Productible mensuel' }, snaive: { cas: 'mensuel', label: 'Productible mensuel' }, trend: { cas: 'mensuel', label: 'Productible mensuel' },
  linear: { cas: 'roulement', label: 'Roulement de génératrice' }, tree: { cas: 'givre', label: 'Risque de givre' }, logit: { cas: 'givre', label: 'Risque de givre' },
  mlp: { cas: 'prix', label: 'Prix et cannibalisation' }, iforest: { cas: 'roulement', label: 'Roulement de génératrice' },
}

/* ─────────── Vignettes ─────────── */
export function MThumb({ id }: { id: MId }) {
  const P = 'mct__p', A = 'mct__a', L = 'mct__l', B = 'mct__b'
  const dots = [[8, 34], [14, 30], [20, 31], [26, 24], [32, 22], [38, 17], [44, 15], [50, 9]]
  const D = dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} className={P} />)
  let b: ReactNode
  switch (id) {
    case 'linear': case 'ridge': b = <>{D}<line x1={4} y1={36} x2={56} y2={8} className={A} /></>; break
    case 'poly': b = <>{D}<path d="M4,40 C14,20 22,36 32,22 S48,6 56,16" className={A} /></>; break
    case 'sigmoid': b = <><path d="M4,36 C24,36 22,8 56,8" className={A} />{[[8, 35], [16, 33], [24, 24], [30, 16], [40, 9], [50, 8]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} className={P} />)}</>; break
    case 'knn': b = <>{D}<polyline points="4,34 12,31 18,33 24,25 30,24 36,16 42,17 48,11 56,9" className={A} /></>; break
    case 'tree': b = <>{D}<polyline points="4,32 20,32 20,23 38,23 38,13 56,13" className={A} /></>; break
    case 'forest': b = <>{D}<polyline points="4,33 14,31 20,28 28,24 36,19 44,15 56,11" className={A} /></>; break
    case 'xgb': b = <>{D}<polyline points="4,34 12,31 18,31 24,25 30,22 36,18 42,16 48,11 56,9" className={A} /><polyline points="4,32 20,32 20,23 38,23 38,13 56,13" className={L} /></>; break
    case 'mlp': b = <>{[[10, 12], [10, 30]].flatMap(([x, y]) => [[30, 8], [30, 21], [30, 34]].map(([u, v]) => <line key={`${x}${y}${u}${v}`} x1={x} y1={y} x2={u} y2={v} className={L} />))}{[[30, 8], [30, 21], [30, 34]].map(([u, v]) => <line key={`o${v}`} x1={u} y1={v} x2={50} y2={21} className={L} />)}{[[10, 12], [10, 30], [30, 8], [30, 21], [30, 34], [50, 21]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.2} className={i === 5 ? 'mct__fa' : 'mct__f'} />)}</>; break
    case 'gp': b = <><path d="M4,30 C14,22 20,28 30,20 S44,14 56,12 L56,0 C44,6 40,8 30,14 S14,18 4,26 Z" className={B} /><path d="M4,30 C14,22 20,28 30,20 S44,14 56,12" className={A} />{[[8, 28], [18, 25], [28, 21]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} className={P} />)}</>; break
    case 'svr': b = <>{D}<path d="M4,40 L56,12 L56,4 L4,32 Z" className={B} /><line x1={4} y1={36} x2={56} y2={8} className={A} /></>; break
    case 'quantile': case 'evt': b = id === 'evt'
      ? <><path d="M4,38 C14,38 16,8 24,8 C32,8 36,30 56,36" className={L} /><path d="M40,33 C46,35 50,36 56,36 L56,38 L40,38 Z" className="mct__fa" /><line x1={40} y1={10} x2={40} y2={38} className={A} /></>
      : <>{D}<line x1={4} y1={40} x2={56} y2={16} className={L} /><line x1={4} y1={36} x2={56} y2={8} className={A} /><line x1={4} y1={30} x2={56} y2={2} className={L} /></>; break
    case 'logit': b = <>{[[8, 10], [14, 16], [12, 26], [20, 12]].map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r={2} className={P} />)}{[[40, 30], [46, 22], [50, 34], [36, 36]].map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r={2} className="mct__fa" />)}<line x1={18} y1={40} x2={42} y2={2} className={A} /></>; break
    case 'naive': b = <><polyline points="4,26 10,20 16,24 22,16 28,22" className={L} /><line x1={28} y1={22} x2={56} y2={22} className={A} /></>; break
    case 'snaive': b = <><path d="M4,24 C8,12 12,12 16,24 S24,36 28,24" className={L} /><path d="M28,24 C32,12 36,12 40,24 S48,36 52,24" className={A} /></>; break
    case 'trend': b = <><polyline points="4,34 10,30 16,31 22,24 28,22" className={L} /><line x1={28} y1={22} x2={56} y2={8} className={A} /></>; break
    case 'holt': case 'sarima': case 'prophet': b = <><path d="M4,32 C8,22 12,22 16,30 S24,32 28,22" className={L} /><path d="M28,22 C32,12 36,12 40,20 S48,20 52,10" className={A} />{id !== 'holt' && <path d="M28,16 C32,4 36,4 40,12 S48,10 54,0 L54,22 C48,30 44,30 40,28 S32,22 28,28 Z" className={B} />}</>; break
    case 'lstm': b = <>{[8, 22, 36, 50].map((x, i) => <g key={i}><rect x={x - 5} y={16} width={10} height={10} className="mct__f" />{i < 3 && <line x1={x + 5} y1={21} x2={x + 9} y2={21} className={A} />}</g>)}<path d="M50,16 C50,6 8,6 8,16" className={L} /></>; break
    case 'patchtst': b = <>{[4, 16, 28, 40].map((x, i) => <rect key={i} x={x} y={26} width={10} height={10} className={i === 3 ? 'mct__fa' : 'mct__f'} />)}{[9, 21, 33].map((x) => <path key={x} d={`M${x},26 Q${(x + 45) / 2},6 45,26`} className={L} />)}</>; break
    case 'timestral': b = <><polyline points="4,26 10,20 16,24 22,16 28,22" className={L} /><path d="M28,22 L56,6 L56,38 Z" className="mct__o" /><path d="M28,22 L56,14 L56,30 Z" className="mct__o" /><line x1={28} y1={22} x2={56} y2={22} className="mct__om" /></>; break
    case 'iforest': b = <>{[[10, 28], [14, 24], [18, 30], [12, 20], [20, 26], [16, 34]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} className={P} />)}<circle cx={46} cy={10} r={3} className="mct__fa" /><line x1={32} y1={2} x2={32} y2={40} className={L} /><line x1={32} y1={20} x2={56} y2={20} className={L} /></>; break
    default: b = D
  }
  return <svg viewBox="0 0 60 42" className="mct" aria-hidden="true">{b}</svg>
}

/** La fiche : l'essentiel d'abord, le détail à la demande. */
function Fiche({ id, plus, minus, label }: { id: MId; label?: string; plus?: string[]; minus?: string[] }) {
  const m = MODELS[id], see = SEE[id]
  return (
    <article className="mf" key={id}>
      <div className="mf__v"><MThumb id={id} /></div>
      <div className="mf__t">
        <p className="mf__k">{label ?? MFAMS[m.fam]}</p>
        <h2>{m.name}</h2>
        <p className="mf__i">{m.idea}</p>
        {!!plus?.length && <ul className="mf__why">{plus.slice(0, 3).map((x) => <li key={x}><Solar name="check" size={22} /><span>{x}</span></li>)}</ul>}
        {!!minus?.length && <p className="mf__no"><b>À surveiller</b> <span>{minus[0]}</span></p>}
        {see && <Link className="btn btn--ink" to={`/projets/prediction-eolienne?cas=${see.cas}`}>Le voir tourner</Link>}
      </div>
      <details className="mf__more" open={!plus}>
        <summary>Forces et limites</summary>
        <div><section><h3>Forces</h3><ul>{m.pros.map((x) => <li key={x}>{x}</li>)}</ul></section><section><h3>Limites</h3><ul>{m.cons.map((x) => <li key={x}>{x}</li>)}</ul></section><section><h3>Quand le choisir</h3><p>{m.when}</p></section></div>
      </details>
    </article>
  )
}

export default function ModelChooser() {
  const [a, setA] = useState<A>({})
  const [step, setStep] = useState(0)
  const [cat, setCat] = useState(false)
  const [fam, setFam] = useState<MFam | 'all'>('all')
  const [sel, setSel] = useState<MId | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const qs = a.task ? QS.filter((q) => !q.when || q.when(a)) : []
  const done = !!a.task && step > qs.length
  const recs = done ? recommend(a) : []
  const r = recs.find((x) => x.m === sel) ?? recs[0]
  const ids = Object.keys(MODELS) as MId[]
  const top = () => window.requestAnimationFrame(() => { const el = root.current; if (el && el.getBoundingClientRect().top < 64) scrollToEl(el, -76) })
  const go = (n: number) => { setSel(null); setStep(n); top() }
  const q = step > 0 && !done ? qs[step - 1] : null

  return (
    <div className="gdw" ref={root}>
      {!cat && !done && (q
        ? <Guide q={q.q} hint={q.hint} opts={q.opts} step={step} total={1 + qs.length} onBack={() => go(step - 1)} onPick={(id) => { setA((x) => ({ ...x, [q.id]: id })); go(step + 1) }} />
        : <Guide big q="Que voulez-vous prédire ?" step={0} total={6} onBack={() => {}} onPick={(id) => { setA({ task: id as Task }); go(1) }} opts={TASKS.map((x) => ({ id: x.id, label: x.label, hint: x.hint, art: <MThumb id={x.art} /> }))} />
      )}
      {!cat && done && r && (
        <>
          <div className="gd__bar"><Back onClick={() => (sel && sel !== recs[0].m ? setSel(null) : go(qs.length))}>Retour</Back><button type="button" className="gd__re" onClick={() => { setA({}); go(0) }}>Recommencer</button></div>
          <Fiche id={r.m} label={r === recs[0] ? 'Votre modèle' : 'Autre option'} plus={r.plus} minus={r.minus} />
          <h3 className="gdw__h">Les suivants dans la liste</h3>
          <div className="gdw__cat">{recs.filter((x) => x !== r).slice(0, 4).map((x) => <button key={x.m} type="button" onClick={() => { setSel(x.m); top() }}><MThumb id={x.m} /><b>{MODELS[x.m].short}</b></button>)}</div>
        </>
      )}
      {cat && (
        <>
          <Back onClick={() => { setCat(false); setSel(null); top() }}>Le guide</Back>
          <Fiche id={sel ?? 'xgb'} />
          <div className="gdw__fams">
            <button type="button" className="chip" aria-pressed={fam === 'all'} onClick={() => setFam('all')}>Tous</button>
            {(Object.keys(MFAMS) as MFam[]).map((f) => <button key={f} type="button" className="chip" aria-pressed={fam === f} onClick={() => setFam(f)}>{MFAMS[f]}</button>)}
          </div>
          <div className="gdw__cat">{ids.filter((k) => fam === 'all' || MODELS[k].fam === fam).map((k) => <button key={k} type="button" aria-pressed={(sel ?? 'xgb') === k} onClick={() => { setSel(k); top() }}><MThumb id={k} /><b>{MODELS[k].short}</b></button>)}</div>
        </>
      )}
      {!cat && <p className="gdw__more"><button type="button" onClick={() => { setCat(true); setSel(r?.m ?? null); top() }}>Voir tous les modèles</button></p>}
      <Sources>
        <p>À savoir : comparez toujours votre modèle à une prévision toute simple, comme « demain sera comme aujourd’hui ». S’il ne fait pas mieux, gardez la simple. Et testez-le sur des dates qu’il n’a jamais vues.</p>
        <p>Fiches écrites d’après ma pratique de data scientist. Pour aller plus loin : le manuel libre <a href="https://otexts.com/fpp3/" target="_blank" rel="noreferrer">Forecasting: Principles and Practice</a>, de Hyndman et Athanasopoulos, et <a href="https://mistral.ai/fr/news/timestral/" target="_blank" rel="noreferrer">l’annonce de Timestral</a> par Mistral AI.</p>
      </Sources>
    </div>
  )
}
