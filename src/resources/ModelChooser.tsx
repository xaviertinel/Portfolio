import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MFAMS, MODELS, type MFam, type MId } from '../data/mlModels'

// ────────────────────────────────────────────────────────────────
//  « Quel modèle pour prédire ma donnée ? »
//  Même principe que « Quel visuel choisir ? » : un parcours guidé
//  (cinq questions au plus) qui classe les modèles, et un catalogue
//  de fiches avec forces, faiblesses et un cas éolien où les voir.
// ────────────────────────────────────────────────────────────────

type Task = 'reg' | 'clf' | 'ts' | 'rare' | 'anom'
type A = { task?: Task; n?: 'small' | 'mid' | 'big'; exo?: 'yes' | 'no'; season?: 'yes' | 'no'; shape?: 'yes' | 'no'; prio?: 'explain' | 'acc' | 'fast'; extra?: 'yes' | 'no'; unc?: 'yes' | 'no' }

const TASKS: { id: Task; label: string; hint: string }[] = [
  { id: 'ts', label: 'La suite d’une série', hint: 'Production de demain, ventes du mois prochain, vent dans une heure' },
  { id: 'reg', label: 'Un nombre à partir d’autres', hint: 'Puissance selon le vent, prix selon la demande, température d’un composant' },
  { id: 'clf', label: 'Oui ou non, une catégorie', hint: 'Givre cette nuit ? Client qui part ? Panne dans le mois ?' },
  { id: 'rare', label: 'Une valeur extrême', hint: 'La rafale cinquantennale, la crue centennale, le pic de demande' },
  { id: 'anom', label: 'Repérer l’anormal', hint: 'Une dérive de capteur, un roulement qui chauffe, une fraude' },
]

type Q = { id: keyof A; q: string; opts: { id: string; label: string }[]; when?: (a: A) => boolean }
const QS: Q[] = [
  { id: 'n', q: 'Combien d’observations avez-vous ?', opts: [{ id: 'small', label: 'Moins de quelques centaines' }, { id: 'mid', label: 'Des milliers' }, { id: 'big', label: 'Des centaines de milliers et plus' }] },
  { id: 'exo', q: 'Connaissez-vous à l’avance des variables qui l’influencent (météo prévue, calendrier, prix) ?', opts: [{ id: 'yes', label: 'Oui' }, { id: 'no', label: 'Non, seulement l’historique' }], when: (a) => a.task === 'ts' },
  { id: 'season', q: 'Voit-on un cycle qui se répète (jour, semaine, année) ?', opts: [{ id: 'yes', label: 'Oui, net' }, { id: 'no', label: 'Non ou à peine' }], when: (a) => a.task === 'ts' },
  { id: 'shape', q: 'La physique ou le métier donne-t-il la forme de la relation (courbe en S, saturation, loi connue) ?', opts: [{ id: 'yes', label: 'Oui' }, { id: 'no', label: 'Non, à découvrir' }], when: (a) => a.task === 'reg' },
  { id: 'prio', q: 'Qu’est-ce qui compte le plus ?', opts: [{ id: 'explain', label: 'Pouvoir l’expliquer' }, { id: 'acc', label: 'La précision maximale' }, { id: 'fast', label: 'Démarrer vite, sans entraîner' }], when: (a) => a.task !== 'rare' },
  { id: 'extra', q: 'Faudra-t-il prédire hors de ce que vous avez déjà vu (valeurs plus fortes, été plus chaud) ?', opts: [{ id: 'yes', label: 'Oui, probablement' }, { id: 'no', label: 'Non, même plage' }], when: (a) => a.task === 'reg' || a.task === 'ts' },
  { id: 'unc', q: 'Avez-vous besoin d’une fourchette (P10, P90) et pas seulement d’un chiffre ?', opts: [{ id: 'yes', label: 'Oui' }, { id: 'no', label: 'Un chiffre suffit' }], when: (a) => a.task !== 'clf' },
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
  { when: (a) => a.task === 'rare', m: ['evt'], pts: 6, why: 'Les extrêmes suivent leurs propres lois : seule la théorie des valeurs extrêmes en estime la queue.' },
  { when: (a) => a.task === 'rare', m: ['quantile'], pts: 3, why: 'Un quantile élevé (P99) se modélise directement, avec des variables explicatives.' },
  { when: (a) => a.task === 'anom', m: ['iforest'], pts: 5, why: 'Il isole ce qui sort de l’ordinaire sans avoir besoin d’exemples de pannes.' },
  { when: (a) => a.task === 'anom', m: ['xgb', 'linear'], pts: 3, why: 'On prédit le comportement normal, et l’écart à cette prévision devient l’alarme.' },
  { when: (a) => a.n === 'small', m: ['linear', 'ridge', 'sigmoid', 'gp', 'logit', 'holt', 'sarima', 'snaive', 'timestral', 'trend', 'evt'], pts: 2, why: 'Peu de données : un modèle sobre, qui s’en contente.' },
  { when: (a) => a.n === 'small', m: ['mlp', 'lstm', 'patchtst', 'xgb', 'forest', 'svr'], pts: -2, why: 'Trop gourmand pour si peu de données : il apprendrait le bruit.' },
  { when: (a) => a.n === 'mid', m: ['xgb', 'forest'], pts: 2, why: 'Des milliers de lignes : le terrain de jeu idéal des arbres.' },
  { when: (a) => a.n === 'mid', m: ['sarima', 'holt', 'logit', 'knn'], pts: 1, why: 'Assez de données pour bien l’estimer.' },
  { when: (a) => a.n === 'big', m: ['xgb', 'mlp', 'lstm', 'patchtst'], pts: 2, why: 'Gros volume : il en tire parti, là où les modèles simples plafonnent.' },
  { when: (a) => a.n === 'big', m: ['gp', 'svr', 'knn'], pts: -3, why: 'Son coût de calcul explose avec le nombre de points.' },
  { when: (a) => a.shape === 'yes', m: ['sigmoid'], pts: 4, why: 'La forme est connue : on l’impose et on n’ajuste que quelques paramètres qui ont un sens.' },
  { when: (a) => a.task === 'reg' && a.shape !== 'yes', m: ['sigmoid'], pts: -4, why: 'Il faut connaître la forme à l’avance.' },
  { when: (a) => a.exo === 'yes', m: ['xgb'], pts: 4, why: 'Il exploite très bien les variables connues à l’avance (météo prévue, calendrier).' },
  { when: (a) => a.exo === 'yes', m: ['linear', 'forest', 'prophet', 'sarima'], pts: 1, why: 'Il accepte des variables explicatives.' },
  { when: (a) => a.exo === 'yes', m: ['naive', 'snaive', 'holt', 'trend'], pts: -2, why: 'Il ne lit que l’historique et ignorerait vos variables explicatives.' },
  { when: (a) => a.exo === 'no', m: ['holt', 'sarima', 'timestral'], pts: 2, why: 'Fait pour prolonger une série à partir de son seul passé.' },
  { when: (a) => a.exo === 'no', m: ['linear', 'forest', 'xgb'], pts: -2, why: 'Sans variables explicatives, il faut lui fabriquer des retards : il perd son avantage.' },
  { when: (a) => a.season === 'yes', m: ['holt', 'sarima', 'snaive', 'prophet', 'timestral'], pts: 2, why: 'Il connaît la saisonnalité et la prolonge.' },
  { when: (a) => a.season === 'yes', m: ['naive', 'trend'], pts: -2, why: 'Il ignore le cycle.' },
  { when: (a) => a.season === 'no', m: ['naive', 'sarima'], pts: 1, why: 'Sans cycle, l’inertie de la série domine : la dernière valeur et ses retards portent l’information.' },
  { when: (a) => a.season === 'no', m: ['snaive', 'prophet'], pts: -2, why: 'Il suppose un cycle qui n’existe pas.' },
  { when: (a) => a.prio === 'explain', m: ['linear', 'logit', 'tree', 'sigmoid', 'holt', 'ridge', 'quantile', 'trend', 'snaive', 'naive'], pts: 2, why: 'Lisible : chaque paramètre ou chaque règle se commente.' },
  { when: (a) => a.prio === 'explain', m: ['mlp', 'lstm', 'patchtst', 'timestral', 'svr', 'knn'], pts: -2, why: 'Difficile à expliquer à un comité ou à un régulateur.' },
  { when: (a) => a.prio === 'acc', m: ['xgb'], pts: 2, why: 'Souvent le plus précis sur données tabulaires.' },
  { when: (a) => a.prio === 'acc', m: ['forest', 'mlp', 'patchtst', 'sarima'], pts: 1, why: 'Parmi les plus précis dans ce cas.' },
  { when: (a) => a.prio === 'fast', m: ['timestral'], pts: 4, why: 'Zero-shot : aucune phase d’entraînement, une prévision dès les premières données.' },
  { when: (a) => a.prio === 'fast', m: ['naive', 'snaive', 'holt', 'linear', 'logit', 'tree'], pts: 1, why: 'Rapide à mettre en place.' },
  { when: (a) => a.prio === 'fast', m: ['lstm', 'patchtst', 'mlp'], pts: -2, why: 'Long à entraîner et à régler.' },
  { when: (a) => a.extra === 'yes', m: ['linear', 'sigmoid', 'trend', 'holt', 'sarima', 'ridge'], pts: 2, why: 'Il prolonge la relation au-delà des valeurs connues.' },
  { when: (a) => a.extra === 'yes', m: ['tree', 'forest', 'xgb', 'knn'], pts: -3, why: 'N’extrapole pas : il plafonne au maximum vu en entraînement.' },
  { when: (a) => a.unc === 'yes', m: ['gp', 'quantile', 'timestral'], pts: 2, why: 'Donne nativement une fourchette.' },
  { when: (a) => a.unc === 'yes', m: ['sarima', 'holt', 'forest', 'evt'], pts: 1, why: 'Fournit des intervalles sans effort.' },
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

function Meter({ label, v, of = 3 }: { label: string; v: number; of?: number }) {
  return <span className="mc-meter"><span className="mono">{label}</span>{Array.from({ length: of }, (_, i) => <i key={i} className={i < v ? 'is-on' : ''} />)}</span>
}

function Fiche({ id, label, plus, minus }: { id: MId; label?: string; plus?: string[]; minus?: string[] }) {
  const m = MODELS[id], see = SEE[id]
  return (
    <article className="cc-fiche mc-fiche">
      <header className="cc-fiche__head">
        <div>
          <p className="mono cc-fiche__k">{label ?? MFAMS[m.fam]}</p>
          <h4 className="cc-fiche__name">{m.name}</h4>
        </div>
        <div className="mc-meters">
          <Meter label="Lisibilité" v={4 - m.explain} />
          <Meter label="Données" v={m.data === 'peu' ? 1 : m.data === 'moyen' ? 2 : 3} />
        </div>
      </header>
      <div className="mc-fiche__body">
        <div className="mc-fiche__vis"><MThumb id={id} /><p>{m.idea}</p></div>
        <div className="cc-fiche__cols">
          {plus && plus.length > 0 && <section className="mc-why"><h5 className="mono">Pourquoi pour vous</h5><ul>{plus.map((t) => <li key={t}>{t}</li>)}</ul>{minus && minus.length > 0 && <p className="mc-warn">Attention : {minus[0].charAt(0).toLowerCase() + minus[0].slice(1)}</p>}</section>}
          <section><h5 className="mono">Forces</h5><ul className="mc-pros">{m.pros.map((t) => <li key={t}>{t}</li>)}</ul></section>
          <section><h5 className="mono is-bad">Faiblesses</h5><ul className="mc-cons">{m.cons.map((t) => <li key={t}>{t}</li>)}</ul></section>
          <section><h5 className="mono">Quand le choisir</h5><p>{m.when}</p><p className="mc-unc"><span className="mono">Incertitude</span> {m.uncertainty}</p></section>
        </div>
        {(see || id === 'timestral') && (
          <p className="mc-see">
            {see && <Link to={`/projets/edf-ps-prediction-eolien?cas=${see.cas}`}>Le voir à l’œuvre : {see.label} →</Link>}
            {m.live && <span className="mono"> · entraîné en direct dans votre navigateur</span>}
          </p>
        )}
      </div>
    </article>
  )
}

export default function ModelChooser() {
  const [mode, setMode] = useState<'guide' | 'cat'>('guide')
  const [a, setA] = useState<A>({})
  const [fam, setFam] = useState<MFam | 'all'>('all')
  const [sel, setSel] = useState<MId>('xgb')
  const qs = a.task ? QS.filter((q) => !q.when || q.when(a)) : []
  const done = a.task && qs.every((q) => a[q.id])
  const recs = done ? recommend(a) : []
  const ids = Object.keys(MODELS) as MId[]
  const list = fam === 'all' ? ids : ids.filter((k) => MODELS[k].fam === fam)
  const open = (id: MId) => { setSel(id); setMode('cat'); setFam('all') }

  return (
    <div className="cc mc">
      <div className="cc-tabs" role="tablist" aria-label="Mode">
        {([['guide', 'Guidez-moi'], ['cat', `Catalogue · ${ids.length} modèles`]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)}>{l}</button>
        ))}
      </div>

      {mode === 'guide' && (
        <>
          <ol className="cc__steps">
            <li>
              <p className="cc__q">Que voulez-vous prédire ?</p>
              <div className="cc__opts" style={{ ['--n' as string]: TASKS.length }}>
                {TASKS.map((t) => <button key={t.id} type="button" className="cc__opt" aria-pressed={a.task === t.id} onClick={() => setA({ task: t.id })}><b>{t.label}</b><small>{t.hint}</small></button>)}
              </div>
            </li>
            {qs.map((q, i) => (i === 0 || a[qs[i - 1].id]) && (
              <li key={q.id}>
                <p className="cc__q">{q.q}</p>
                <div className="cc__opts cc__opts--sm" style={{ ['--n' as string]: q.opts.length }}>
                  {q.opts.map((o) => <button key={o.id} type="button" className="chip" aria-pressed={a[q.id] === o.id} onClick={() => setA((x) => ({ ...x, [q.id]: o.id }))}>{o.label}</button>)}
                </div>
              </li>
            ))}
          </ol>
          {recs[0] && <Fiche id={recs[0].m} label="Recommandation" plus={recs[0].plus} minus={recs[0].minus} />}
          {recs.length > 1 && (
            <div className="mc-rank">
              <p className="mono">Le classement complet pour votre cas</p>
              <ol>
                {recs.slice(1).map((r, i) => (
                  <li key={r.m} className={r.s < -0.5 && r.minus.length ? 'is-low' : ''}>
                    <button type="button" onClick={() => open(r.m)}>
                      <span className="mono">{i + 2}</span><MThumb id={r.m} /><b>{MODELS[r.m].short}</b>
                      <small>{r.s < -0.5 && r.minus.length ? `À éviter : ${r.minus[0].charAt(0).toLowerCase()}${r.minus[0].slice(1)}` : r.plus[0] ?? MODELS[r.m].when}</small>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {!a.task && <p className="cc__hint mono">Cinq questions au plus, une fiche complète, et un cas éolien où voir le modèle tourner.</p>}
          <p className="mc-rule">Dans tous les cas : comparez toujours à une référence naïve (persistance, naïf saisonnier), validez dans l’ordre du temps (jamais de mélange passé futur), et donnez une fourchette, pas un chiffre seul.</p>
        </>
      )}

      {mode === 'cat' && (
        <>
          <Fiche id={sel} />
          <div className="cc-cat__bar">
            <div className="cc-cat__fams">
              <button type="button" className="chip" aria-pressed={fam === 'all'} onClick={() => setFam('all')}>Tous</button>
              {(Object.keys(MFAMS) as MFam[]).map((f) => <button key={f} type="button" className="chip" aria-pressed={fam === f} onClick={() => setFam(f)}>{MFAMS[f]}</button>)}
            </div>
          </div>
          <div className="cc-cat">
            {list.map((k) => (
              <button key={k} type="button" className="cc-card" aria-pressed={sel === k} onClick={() => setSel(k)}>
                <MThumb id={k} />
                <b>{MODELS[k].short}</b>
                <small className="mono">{MFAMS[MODELS[k].fam]}</small>
              </button>
            ))}
          </div>
        </>
      )}

      <p className="cc__src">Fiches rédigées avec mes mots, d’après ma pratique de data scientist (EDF Renouvelables, BearingPoint). Pour aller plus loin : le manuel libre <a href="https://otexts.com/fpp3/" target="_blank" rel="noreferrer">Forecasting: Principles and Practice</a> (Hyndman et Athanasopoulos) et l’<a href="https://mistral.ai/fr/news/timestral/" target="_blank" rel="noreferrer">annonce de Timestral</a> par Mistral AI pour les modèles de fondation.</p>
    </div>
  )
}
