import { useMemo, useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { clamp, fmt, gauss, rng } from '../lib/util'
import { boxStats, cronbach, mean, median, pearson, sd, skewness } from '../lib/stats'
import { Seg, Tile } from './ui'

// ────────────────────────────────────────────────────────────────
//  Mise en qualité d'une base de projets de rénovation de voies,
//  en 9 étapes. Données fictives générées dans le navigateur : on
//  connaît donc la « vraie » valeur de chaque cellule et on peut
//  mesurer le biais de chaque choix de nettoyage.
// ────────────────────────────────────────────────────────────────

type V = string | number | null
type Row = Record<string, V>

const TYPES = ['Voie', 'Ballast', 'Aiguillage', 'Ouvrage'] as const
const TYPE_MED: Record<string, number> = { Voie: 1800, Ballast: 600, Aiguillage: 900, Ouvrage: 4500 }
const SOURCES = ['Banque travaux', 'Patrimoine voie', 'Circulations', 'Chiffrage', 'Bilan carbone']
const ITEMS = ['etat_voie', 'usure_rail', 'securite', 'confort'] as const
const N = 1600

type Col = { k: string; raw: string; label: string; kind: string; lo?: number; hi?: number; strict?: boolean; rules: string[] }
const COLS: Col[] = [
  { k: 'id', raw: 'ID Projet', label: 'Identifiant du projet', kind: 'Identifiant', rules: ['minuscules', 'mot court'] },
  { k: 'source', raw: 'Outil source', label: 'Outil d’où vient la ligne', kind: 'Qualitative nominale', rules: ['minuscules', 'espace → _'] },
  { k: 'type', raw: 'Type de projet', label: 'Voie, ballast, aiguillage ou ouvrage d’art', kind: 'Qualitative nominale', rules: ['minuscules', 'mot court'] },
  { k: 'etat_voie', raw: 'Etat Voie (1-5)', label: 'État de la voie, de 1 (bon) à 5 (dégradé)', kind: 'Qualitative ordinale', lo: 1, hi: 5, rules: ['plage → codebook', 'espace → _'] },
  { k: 'usure_rail', raw: 'Usure rail (1-5)', label: 'Usure du rail, de 1 (faible) à 5 (forte)', kind: 'Qualitative ordinale', lo: 1, hi: 5, rules: ['plage → codebook', 'espace → _'] },
  { k: 'securite', raw: 'Niveau sécurité (1-5)', label: 'Risque sécurité, de 1 (faible) à 5 (élevé)', kind: 'Qualitative ordinale', lo: 1, hi: 5, rules: ['sans accent', 'mot court'] },
  { k: 'confort', raw: 'Confort de roulement (1-5)', label: 'Confort de roulement, de 1 (mauvais) à 5 (bon)', kind: 'Qualitative ordinale', lo: 1, hi: 5, rules: ['mot court', 'plage → codebook'] },
  { k: 'trafic_j', raw: 'Sollicitation (trains/jour)', label: 'Trains par jour sur la section', kind: 'Quantitative discrète', lo: 0, rules: ['unité dans le nom', 'mot court'] },
  { k: 'cout_keur', raw: 'Coût estimé (k€ HT)', label: 'Coût de rénovation, en k€ hors taxes', kind: 'Quantitative continue', lo: 0, strict: true, rules: ['sans accent', 'unité dans le nom'] },
  { k: 'co2_evite_t', raw: 'CO2 évité (t/an)', label: 'Émissions évitées par report modal, tCO₂e par an', kind: 'Quantitative continue', lo: 0, rules: ['minuscules', 'unité dans le nom'] },
  { k: 'annee_pose', raw: 'Année de pose', label: 'Année de pose de la voie', kind: 'Quantitative discrète', lo: 1930, hi: 2024, rules: ['sans accent', 'espace → _'] },
]
const NUM = COLS.filter((c) => c.lo !== undefined)
const colOf = (k: string) => COLS.find((c) => c.k === k)
const inRange = (c: Col, v: number) => (c.strict ? v > c.lo! : v >= c.lo!) && (c.hi === undefined || v <= c.hi)
const rangeText = (c: Col) => (c.hi !== undefined ? `${c.lo} à ${c.hi}` : `${c.strict ? '>' : '≥'} ${c.lo}`)

/* ─────────── Données ─────────── */

function build() {
  const r = rng(1600)
  const truth: Row[] = []
  for (let i = 0; i < N; i++) {
    const x = r()
    const type = x < 0.55 ? 'Voie' : x < 0.75 ? 'Ballast' : x < 0.9 ? 'Aiguillage' : 'Ouvrage'
    const u = gauss(r)
    const lik = (w: number) => clamp(Math.round(3 + w * u + 0.8 * gauss(r)), 1, 5)
    const trafic = Math.max(2, Math.round(Math.exp(Math.log(55) + 0.75 * gauss(r))))
    truth.push({
      id: `T-${String(i + 1).padStart(4, '0')}`, source: SOURCES[Math.floor(r() * 5)], type,
      etat_voie: lik(1), usure_rail: lik(0.9), securite: lik(0.8), confort: clamp(Math.round(3 - 0.9 * u + 0.8 * gauss(r)), 1, 5),
      trafic_j: trafic,
      cout_keur: Math.round(Math.exp(Math.log(TYPE_MED[type]) + 0.5 * gauss(r))),
      co2_evite_t: Math.round(trafic * (type === 'Aiguillage' ? 0.9 : 2.4) * Math.exp(0.35 * gauss(r))),
      annee_pose: clamp(Math.round(1990 - 10 * u + 7 * gauss(r)), 1950, 2022),
    })
  }
  const raw = truth.map((t) => ({ ...t }))
  const r2 = rng(77)
  const pick = () => raw[Math.floor(r2() * raw.length)]
  for (const row of raw) {
    if (r2() < 0.04) row.trafic_j = null
    if (r2() < 0.05) row.annee_pose = null
    if (r2() < 0.03) row.confort = null
    if (r2() < (row.type === 'Aiguillage' ? 0.7 : 0.04)) row.co2_evite_t = null
  }
  const times = (n: number, f: (row: Row) => void) => { for (let i = 0; i < n; i++) f(pick()) }
  times(6, (x) => (x.etat_voie = 7))
  times(3, (x) => (x.etat_voie = 0))
  times(3, (x) => (x.securite = 6))
  times(4, (x) => (x.confort = 9))
  times(3, (x) => (x.trafic_j = -Math.abs(Number(x.trafic_j ?? 40))))
  times(3, (x) => (x.cout_keur = 0))
  for (let k = 0; k < 5;) { const x = pick(); const a = Number(x.annee_pose); if (a >= 1950 && a < 2000) { x.annee_pose = 2000 + (a % 100); k++ } }
  const unit = new Set<string>()
  for (let k = 0; k < 4;) { const x = pick(); if (Number(x.cout_keur) > 0 && !unit.has(String(x.id))) { x.cout_keur = Number(x.cout_keur) * 1000; unit.add(String(x.id)); k++ } }
  // Doublons : le même projet exporté par un deuxième outil, parfois avec un ID mal saisi.
  for (let i = 0; i < 48; i++) {
    const o = pick()
    const d: Row = { ...o, source: SOURCES[(SOURCES.indexOf(String(o.source)) + 1 + Math.floor(r2() * 4)) % 5] }
    if (i % 3 === 1) d.id = String(o.id).toLowerCase()
    if (i % 3 === 2) d.id = `${o.id} `
    if (i % 4 === 0) d.co2_evite_t = null
    raw.splice(Math.floor(r2() * raw.length), 0, d)
  }
  return { truth: new Map(truth.map((t) => [String(t.id), t])), raw, unit }
}

const nulls = (x: Row, keys = COLS.map((c) => c.k)) => keys.filter((k) => x[k] === null).length
const normId = (v: V) => String(v).trim().toUpperCase()
const num = (rows: Row[], k: string) => rows.map((x) => x[k]).filter((v): v is number => typeof v === 'number')

type Miss = 'drop' | 'median' | 'group'

function pipeline(raw: Row[], unit: Set<string>, miss: Miss) {
  const st: Row[][] = [raw, raw, raw]
  const groups = new Map<string, Row[]>()
  for (const x of raw) { const k = normId(x.id); if (!groups.has(k)) groups.set(k, []); groups.get(k)!.push(x) }
  st[3] = [...groups.entries()].map(([k, g]) => ({ ...g.reduce((a, b) => (nulls(b) < nulls(a) ? b : a)), id: k }))
  st[4] = st[3].map((x) => {
    const y = { ...x }
    for (const c of NUM) { const v = y[c.k]; if (typeof v === 'number' && !inRange(c, v)) y[c.k] = null }
    return y
  })
  const keys = NUM.map((c) => c.k)
  if (miss === 'drop') st[5] = st[4].filter((x) => nulls(x, keys) === 0)
  else {
    const med = (rows: Row[], k: string) => median(num(rows, k))
    const glob = Object.fromEntries(keys.map((k) => [k, med(st[4], k)]))
    const byType = Object.fromEntries(TYPES.map((t) => [t, Object.fromEntries(keys.map((k) => [k, med(st[4].filter((x) => x.type === t), k)]))]))
    st[5] = st[4].map((x) => {
      const y = { ...x }
      for (const k of keys) if (y[k] === null) {
        const m = miss === 'group' ? byType[String(x.type)][k] : glob[k]
        y[k] = Math.round(m)
      }
      return y
    })
  }
  st[6] = st[5].map((x) => (unit.has(String(x.id)) ? { ...x, cout_keur: Math.round(Number(x.cout_keur) / 1000) } : x))
  st[7] = st[6].map(({ confort, ...x }) => ({ ...x, confort_inv: confort === null ? null : 6 - Number(confort) }))
  st[8] = st[7].map((x) => ({
    ...x,
    type_ballast: x.type === 'Ballast' ? 1 : 0, type_aiguillage: x.type === 'Aiguillage' ? 1 : 0, type_ouvrage: x.type === 'Ouvrage' ? 1 : 0,
    log_trafic: +Math.log(Number(x.trafic_j) + 1).toFixed(2), log_cout: +Math.log(Number(x.cout_keur)).toFixed(2),
  }))
  st[9] = st[8].map((x) => ({ ...x, urgence: +mean([x.etat_voie, x.usure_rail, x.securite, x.confort_inv].map(Number)).toFixed(2) }))
  return st
}

function colsAt(stage: number) {
  const base = COLS.map((c) => c.k)
  if (stage < 7) return base
  const c = base.map((k) => (k === 'confort' ? 'confort_inv' : k))
  if (stage < 8) return c
  const d = [...c, 'type_ballast', 'type_aiguillage', 'type_ouvrage', 'log_trafic', 'log_cout']
  return stage < 9 ? d : [...d, 'urgence']
}

/** Empreinte FNV-1a : deux fichiers identiques ont la même. */
function fingerprint(rows: Row[]) {
  let h = 0x811c9dc5
  const s = JSON.stringify(rows)
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
  return (h >>> 0).toString(16).padStart(8, '0').toUpperCase()
}

function health(rows: Row[], stage: number) {
  const cols = colsAt(stage)
  const ids = rows.map((x) => normId(x.id))
  const out = rows.reduce((s, x) => s + NUM.filter((c) => typeof x[c.k] === 'number' && !inRange(c, x[c.k] as number)).length, 0)
  return { n: rows.length, cols: cols.length, dup: ids.length - new Set(ids).size, out, empty: rows.reduce((s, x) => s + nulls(x, cols), 0) }
}

/* ─────────── Étapes ─────────── */

const STEPS: { id: string; icon: IconName; t: string; why: string; act: string }[] = [
  { id: 'backup', icon: 'lock', t: 'Sauvegarder le brut', why: 'On ne touche jamais au fichier reçu. Tout se fait sur une copie, et chaque étape s’écrit dans un journal : on peut tout rejouer depuis le brut.', act: 'Créer la copie de travail' },
  { id: 'rename', icon: 'pen', t: 'Renommer les variables', why: 'Cinq outils, cinq façons de nommer. Des noms courts, sans accents ni espaces, évitent les erreurs de code. Le détail (libellé, unité, plage) part dans un codebook.', act: 'Renommer les 11 colonnes' },
  { id: 'dup', icon: 'copy', t: 'Supprimer les doublons', why: 'Un projet saisi deux fois compte double dans les effectifs et les moyennes. On compare les identifiants après avoir retiré espaces et majuscules.', act: 'Dédoublonner par identifiant' },
  { id: 'range', icon: 'warn', t: 'Valeurs hors plage', why: 'Un 7 sur une échelle de 1 à 5 est une erreur de saisie. On commence par le minimum et le maximum de chaque colonne.', act: 'Remplacer les valeurs impossibles par des vides' },
  { id: 'miss', icon: 'search', t: 'Traiter les manquants', why: 'Combien, et selon quel motif ? Supprimer ou imputer ne donne pas le même résultat quand les vides ne tombent pas au hasard.', act: 'Appliquer la stratégie choisie' },
  { id: 'out', icon: 'scatter', t: 'Valeurs extrêmes', why: 'Boîte à moustaches ou score z repèrent les valeurs éloignées. Une valeur extrême n’est pas forcément fausse : on corrige les erreurs, on garde le reste.', act: 'Corriger les erreurs d’unité' },
  { id: 'rev', icon: 'undo', t: 'Inverser les items', why: 'Sur une échelle de 1 à 5, un item formulé à l’envers se retourne avec 6 − x. Sinon il annule les autres dans le score.', act: 'Inverser le confort (6 − x)' },
  { id: 'dummy', icon: 'layers', t: 'Indicatrices et transformations', why: 'Un modèle ne lit pas « Ballast » : chaque catégorie devient une colonne 0/1. Les variables très asymétriques passent au logarithme.', act: 'Créer les indicatrices et les logarithmes' },
  { id: 'score', icon: 'target', t: 'Calculer les scores', why: 'On agrège les items en un score, après avoir vérifié qu’ils mesurent la même chose : alpha de Cronbach de 0,70 ou plus.', act: 'Calculer le score d’urgence' },
]

const SCEN = {
  equi: { label: 'Équilibré', w: { u: 0.35, t: 0.25, c: 0.2, k: 0.2 } },
  secu: { label: 'Priorité à l’état', w: { u: 0.55, t: 0.2, c: 0.1, k: 0.15 } },
  carb: { label: 'Priorité au carbone', w: { u: 0.25, t: 0.2, c: 0.4, k: 0.15 } },
}
type Scen = keyof typeof SCEN

export default function Qdd() {
  const data = useMemo(build, [])
  const [miss, setMiss] = useState<Miss>('group')
  const [done, setDone] = useState(0)
  const [cur, setCur] = useState(0)
  const st = useMemo(() => pipeline(data.raw, data.unit, miss), [data, miss])
  const applied = done > cur
  const shown = applied ? cur + 1 : cur
  const h = health(st[shown], shown)
  const step = STEPS[cur]

  const apply = () => { const d = Math.max(done, cur + 1); setDone(d); if (cur < 8) setTimeout(() => setCur(cur + 1), 900) }
  const all = () => { setDone(9); setCur(8) }
  const reset = () => { setDone(0); setCur(0) }

  return (
    <div className="demo qd">
      <ol className="qd__steps" aria-label="Les 9 étapes du protocole">
        {STEPS.map((s, i) => (
          <li key={s.id}>
            <button type="button" className={`qd__step${i === cur ? ' is-cur' : ''}${i < done ? ' is-done' : ''}`}
              aria-current={i === cur ? 'step' : undefined} disabled={i > done} onClick={() => setCur(i)}>
              <span className="qd__n mono">{i < done ? <Icon name="check" size={14} weight="bold" /> : i + 1}</span>
              <Icon name={s.icon} size={18} weight="regular" />
              <span className="qd__st">{s.t}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className={`qd__main${['rename', 'miss', 'out', 'rev', 'dummy', 'score'].includes(step.id) ? ' is-wide' : ''}`}>
        <header className="qd__head">
          <p className="mono qd__k">Étape {cur + 1} sur 9 {applied && <b>· appliquée</b>}</p>
          <h3 className="qd__t">{step.t}</h3>
          <p className="qd__why">{step.why}</p>
        </header>

        <div className="demo__kpis qd__kpis">
          <Tile tone="blue" label="lignes" value={fmt(h.n)} />
          <Tile label="colonnes" value={h.cols} />
          <Tile tone={h.dup ? 'gold' : undefined} label="doublons d’ID" value={fmt(h.dup)} />
          <Tile tone={h.out ? 'gold' : undefined} label="valeurs hors plage" value={fmt(h.out)} />
          <Tile tone={h.empty ? 'gold' : undefined} label="cellules vides" value={fmt(h.empty)} />
        </div>

        <div className="qd__body" key={step.id}>
          {step.id === 'backup' && <Backup raw={data.raw} applied={applied} />}
          {step.id === 'rename' && <Rename applied={applied} />}
          {step.id === 'dup' && <Dups raw={data.raw} applied={applied} />}
          {step.id === 'range' && <Ranges rows={st[3]} applied={applied} />}
          {step.id === 'miss' && <Missing rows={st[4]} after={st[5]} truth={data.truth} miss={miss} setMiss={setMiss} />}
          {step.id === 'out' && <Outliers rows={st[5]} unit={data.unit} applied={applied} />}
          {step.id === 'rev' && <Reverse before={st[6]} />}
          {step.id === 'dummy' && <Dummies rows={st[7]} />}
          {step.id === 'score' && <Scores rows={st[8]} applied={applied} />}
        </div>

        <Preview step={step.id} rows={st[shown]} stage={shown} renamed={shown >= 2} unit={data.unit} />

        <div className="qd__bar">
          {!applied
            ? <button type="button" className="btn btn--ink" onClick={apply}>{step.act} →</button>
            : cur < 8 && <button type="button" className="btn" onClick={() => setCur(cur + 1)}>Étape suivante →</button>}
          {done < 9 && <button type="button" className="qd__link" onClick={all}>Tout appliquer</button>}
          {done > 0 && <button type="button" className="qd__link" onClick={reset}>Repartir du fichier brut</button>}
        </div>
      </div>

      <Journal st={st} done={done} miss={miss} unit={data.unit} raw={data.raw} />
    </div>
  )
}

/* ─────────── 1 · Sauvegarde ─────────── */

function Backup({ raw, applied }: { raw: Row[]; applied: boolean }) {
  const fp = useMemo(() => fingerprint(raw), [raw])
  const File = ({ name, lock, ghost }: { name: string; lock?: boolean; ghost?: boolean }) => (
    <div className={`qd__file${ghost ? ' is-ghost' : ''}`}>
      <p className="mono qd__fname"><Icon name={lock ? 'lock' : 'doc'} size={18} weight="regular" /> {name}</p>
      <dl>
        <div><dt>Statut</dt><dd>{ghost ? 'à créer' : lock ? 'lecture seule' : 'modifiable'}</dd></div>
        <div><dt>Lignes</dt><dd>{ghost ? '·' : fmt(raw.length)}</dd></div>
        <div><dt>Colonnes</dt><dd>{ghost ? '·' : COLS.length}</dd></div>
        <div><dt>Empreinte</dt><dd className="mono">{ghost ? '·' : fp}</dd></div>
      </dl>
    </div>
  )
  return (
    <div className="qd__files">
      <File name="projets_voie_BRUT.xlsx" lock />
      <span className="qd__arrow" aria-hidden="true">→</span>
      <File name="projets_voie_travail.csv" ghost={!applied} />
      <p className="qd__note">{applied
        ? 'Même empreinte : la copie est fidèle au bit près. Le brut passe en lecture seule et ne bougera plus.'
        : 'Le fichier consolidé vient de cinq outils. Avant toute correction, on fige une copie de référence.'}</p>
    </div>
  )
}

/* ─────────── 2 · Renommage ─────────── */

function Rename({ applied }: { applied: boolean }) {
  return (
    <div className={`qd__rn${applied ? ' is-done' : ''}`}>
      <div className="qd__rnh mono" aria-hidden="true"><span>Nom d’origine</span><span>Nouveau nom</span><span>Codebook : libellé et unité</span><span>Type de variable</span></div>
      <ul>
        {COLS.map((c, i) => (
          <li key={c.k} style={{ ['--i' as string]: i }}>
            <span className="qd__old mono">{c.raw}</span>
            <span className="qd__new mono">{applied ? c.k : '·'}</span>
            <span className="qd__lab">{c.label}{c.lo !== undefined && <em className="mono"> · plage {rangeText(c)}</em>}</span>
            <span className="qd__kind">{c.kind}</span>
          </li>
        ))}
      </ul>
      <p className="qd__note">Règles appliquées : minuscules, sans accent, « _ » au lieu des espaces, unité et plage retirées du nom et notées dans le codebook. Les noms des colonnes changent, les valeurs restent les mêmes.</p>
    </div>
  )
}

/* ─────────── 3 · Doublons ─────────── */

function Dups({ raw, applied }: { raw: Row[]; applied: boolean }) {
  const { exact, loose, groups } = useMemo(() => {
    const ex = raw.length - new Set(raw.map((x) => String(x.id))).size
    const g = new Map<string, Row[]>()
    for (const x of raw) { const k = normId(x.id); if (!g.has(k)) g.set(k, []); g.get(k)!.push(x) }
    const multi = [...g.values()].filter((v) => v.length > 1)
    const shownG = [multi.find((v) => v.every((x) => x.id === v[0].id)), multi.find((v) => v.some((x) => x.id !== v[0].id && String(x.id).endsWith(' '))), multi.find((v) => v.some((x) => /[a-z]/.test(String(x.id))))].filter(Boolean) as Row[][]
    return { exact: ex, loose: raw.length - g.size, groups: shownG }
  }, [raw])
  const show = (v: V) => String(v).replace(/ /g, '␣')
  return (
    <div className="qd__dup">
      <div className="demo__kpis">
        <Tile label="ID strictement identiques" value={fmt(exact)} />
        <Tile tone="gold" label="après nettoyage espaces et casse" value={fmt(loose)} />
      </div>
      <div className="qd__scroll">
        <table className="qd__tbl">
          <thead><tr><th>ID brut</th><th>Outil</th><th>Type</th><th>état</th><th>coût k€</th><th>CO₂ évité</th><th>vides</th><th>Décision</th></tr></thead>
          {groups.map((g, gi) => {
            const keep = g.reduce((a, b) => (nulls(b) < nulls(a) ? b : a))
            return (
              <tbody key={gi} className="qd__grp">
                {g.map((x, i) => (
                  <tr key={i} className={applied && x !== keep ? 'is-drop' : ''}>
                    <td className="mono">{show(x.id)}</td><td>{x.source}</td><td>{x.type}</td><td>{cell(x.etat_voie)}</td><td>{cell(x.cout_keur)}</td>
                    <td className={x.co2_evite_t === null ? 'is-na' : ''}>{cell(x.co2_evite_t)}</td><td>{nulls(x)}</td>
                    <td className="mono">{x === keep ? 'gardée' : 'supprimée'}</td>
                  </tr>
                ))}
              </tbody>
            )
          })}
        </table>
      </div>
      <p className="qd__note">Le même projet, exporté par deux outils. Un espace en fin d’ID (␣) ou une minuscule suffisent à le faire passer pour un autre : une comparaison stricte n’en trouve que {fmt(exact)} sur {fmt(loose)}. Dans chaque groupe, on garde la ligne la plus complète.</p>
    </div>
  )
}

/* ─────────── 4 · Hors plage ─────────── */

function Ranges({ rows, applied }: { rows: Row[]; applied: boolean }) {
  const stats = NUM.map((c) => {
    const v = num(rows, c.k)
    const bad = v.filter((x) => !inRange(c, x))
    const ok = v.filter((x) => inRange(c, x))
    return { c, min: Math.min(...v), max: Math.max(...v), bad: bad.length, okMin: Math.min(...ok), okMax: Math.max(...ok) }
  })
  return (
    <div className="qd__range">
      <div className="qd__scroll">
        <table className="qd__tbl">
          <thead><tr><th>Variable</th><th>Plage attendue</th><th>Minimum</th><th>Maximum</th><th>Hors plage</th></tr></thead>
          <tbody>
            {stats.map(({ c, min, max, bad, okMin, okMax }) => {
              const lo = applied ? okMin : min, hi = applied ? okMax : max
              return (
                <tr key={c.k}>
                  <td className="mono">{c.k}</td><td>{rangeText(c)}</td>
                  <td className={!applied && !inRange(c, min) ? 'is-bad' : ''}>{fmt(lo)}</td>
                  <td className={!applied && !inRange(c, max) ? 'is-bad' : ''}>{fmt(hi)}</td>
                  <td className={bad ? (applied ? 'is-fix' : 'is-bad') : ''}>{bad ? (applied ? `${bad} → vides` : bad) : '0'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="qd__note">Une année de pose en 2091 est sans doute 1991 mal tapée, mais rien ne permet de le vérifier. Règle : on corrige quand la source le confirme, sinon la valeur devient manquante et sera traitée à l’étape suivante. On ne devine pas.</p>
    </div>
  )
}

/* ─────────── 5 · Manquants ─────────── */

function Missing({ rows, after, truth, miss, setMiss }: { rows: Row[]; after: Row[]; truth: Map<string, Row>; miss: Miss; setMiss: (m: Miss) => void }) {
  const keys = NUM.map((c) => c.k)
  const pct = keys.map((k) => rows.filter((x) => x[k] === null).length / rows.length)
  const sample = rows.filter((_, i) => i % 13 === 0).slice(0, 110)
  const byType = TYPES.map((t) => { const g = rows.filter((x) => x.type === t); return g.filter((x) => x.co2_evite_t === null).length / g.length })
  const trueMean = mean(rows.map((x) => Number(truth.get(String(x.id))!.co2_evite_t)))
  const est = mean(num(after, 'co2_evite_t'))
  const bias = (est - trueMean) / trueMean
  const cw = 560 / keys.length, rh = 2.2
  const MOTIF: Record<string, string> = { co2_evite_t: 'Dépend du type (MAR)', trafic_j: 'Au hasard (MCAR)', annee_pose: 'Au hasard (MCAR)', confort: 'Au hasard (MCAR)' }
  return (
    <div className="qd__miss">
      <div className="qd__mx">
        <svg viewBox={`0 0 600 ${sample.length * rh + 110}`} className="qd__mxsvg" role="img" aria-label={`Carte des valeurs manquantes sur ${sample.length} lignes`}>
          {keys.map((k, j) => (
            <g key={k}>
              <text x={40 + j * cw + cw / 2} y={70} className="qd__mxl" transform={`rotate(-40 ${40 + j * cw + cw / 2} 70)`}>{k}</text>
              {sample.map((x, i) => <rect key={i} x={40 + j * cw + 1} y={78 + i * rh} width={cw - 2} height={rh} className={x[k] === null ? 'qd__na' : 'qd__ok'} />)}
              <text x={40 + j * cw + cw / 2} y={78 + sample.length * rh + 18} className="qd__mxp" textAnchor="middle">{fmt(pct[j] * 100, 1)} %</text>
            </g>
          ))}
        </svg>
        <p className="demo__legend"><span className="key key--gold" /> cellule vide (y compris les valeurs hors plage effacées) · une ligne sur 13</p>
      </div>
      <div className="qd__mside">
        <p className="mono qd__k">Le motif compte</p>
        <ul className="qd__motif">
          {keys.filter((k, j) => pct[j] > 0.005 && MOTIF[k]).map((k) => <li key={k}><span className="mono">{k}</span><span>{MOTIF[k]}</span></li>)}
        </ul>
        <p className="qd__note">CO₂ évité manque surtout pour les aiguillages :</p>
        <ul className="qd__bytype">
          {TYPES.map((t, i) => <li key={t}><span>{t}</span><span className="qd__bt"><i style={{ width: `${byType[i] * 100}%` }} /></span><b className="mono">{fmt(byType[i] * 100)} %</b></li>)}
        </ul>
        </div>
        <div className="qd__mside">
        <Seg label="Stratégie pour les manquants" value={miss} onChange={setMiss} options={[{ id: 'drop', label: 'Supprimer les lignes' }, { id: 'median', label: 'Médiane globale' }, { id: 'group', label: 'Médiane par type' }]} />
        <div className="demo__kpis">
          <Tile label="lignes gardées" value={fmt(after.length)} />
          <Tile tone={Math.abs(bias) > 0.03 ? 'gold' : 'blue'} label="biais sur le CO₂ évité moyen" value={`${bias > 0 ? '+' : ''}${fmt(bias * 100, 1)} %`} />
        </div>
        <p className="qd__note">{miss === 'drop' ? 'Supprimer les lignes incomplètes fait perdre des projets, et surtout des aiguillages : la moyenne monte, car leurs gains CO₂ sont faibles.'
          : miss === 'median' ? 'La médiane globale donne aux aiguillages le gain CO₂ d’une voie classique : le biais vient de là.'
            : 'Les vides dépendent du type : imputer par la médiane du type corrige l’essentiel du biais. C’est le choix retenu, écrit dans le journal comme une hypothèse.'}
          {' '}Le biais est mesurable ici parce que les données sont simulées : on connaît la vraie valeur.</p>
      </div>
    </div>
  )
}

/* ─────────── 6 · Valeurs extrêmes ─────────── */

const LX = (v: number) => 40 + ((Math.log10(Math.max(v, 50)) - Math.log10(50)) / (Math.log10(2e7) - Math.log10(50))) * 580

function Outliers({ rows, unit, applied }: { rows: Row[]; unit: Set<string>; applied: boolean }) {
  const [method, setMethod] = useState<'iqr' | 'z'>('iqr')
  const [split, setSplit] = useState<'all' | 'type'>('all')
  const data = applied ? rows.map((x) => (unit.has(String(x.id)) ? { ...x, cout_keur: Number(x.cout_keur) / 1000 } : x)) : rows
  const groups = split === 'all' ? [{ name: 'Tous', rows: data }] : TYPES.map((t) => ({ name: t, rows: data.filter((x) => x.type === t) }))
  const flagged = new Set<Row>()
  const boxes = groups.map((g) => {
    const v = num(g.rows, 'cout_keur')
    const b = boxStats(v)
    const m = mean(v), s = sd(v)
    for (const x of g.rows) {
      const c = Number(x.cout_keur)
      if (method === 'iqr' ? c < b.lo || c > b.hi : Math.abs((c - m) / s) > 3) flagged.add(x)
    }
    return { ...g, b }
  })
  const errs = [...flagged].filter((x) => unit.has(String(x.id)))
  const r = rng(5)
  const rowH = 54
  return (
    <div className="qd__out">
      <div className="qd__ctl">
        <Seg label="Méthode de détection" value={method} onChange={setMethod} options={[{ id: 'iqr', label: 'Boîte à moustaches (1,5 × IQR)' }, { id: 'z', label: 'Score z (|z| > 3)' }]} />
        <Seg label="Regroupement" value={split} onChange={setSplit} options={[{ id: 'all', label: 'Tous les projets' }, { id: 'type', label: 'Par type' }]} />
      </div>
      <svg viewBox={`0 0 640 ${groups.length * rowH + 40}`} className="plot qd__box" role="img" aria-label="Boîtes à moustaches du coût de rénovation, échelle logarithmique">
        {[100, 1e3, 1e4, 1e5, 1e6, 1e7].map((v) => (
          <g key={v}><line className="plot__grid" x1={LX(v)} x2={LX(v)} y1={8} y2={groups.length * rowH + 14} />
            <text className="plot__ax" x={LX(v)} y={groups.length * rowH + 30} textAnchor="middle">{v >= 1e6 ? `${fmt(v / 1e6)} Md€` : v >= 1e3 ? `${fmt(v / 1e3)} M€` : `${v} k€`}</text></g>
        ))}
        {boxes.map((g, gi) => {
          const y0 = 14 + gi * rowH
          return (
            <g key={g.name}>
              <text className="plot__ax" x={36} y={y0 + 18} textAnchor="end">{g.name}</text>
              <line className="qd__wh" x1={LX(g.b.wLo)} x2={LX(g.b.q1)} y1={y0 + 14} y2={y0 + 14} />
              <line className="qd__wh" x1={LX(g.b.q3)} x2={LX(g.b.wHi)} y1={y0 + 14} y2={y0 + 14} />
              <line className="qd__wh" x1={LX(g.b.wLo)} x2={LX(g.b.wLo)} y1={y0 + 8} y2={y0 + 20} />
              <line className="qd__wh" x1={LX(g.b.wHi)} x2={LX(g.b.wHi)} y1={y0 + 8} y2={y0 + 20} />
              <rect className="qd__bx" x={LX(g.b.q1)} y={y0 + 4} width={LX(g.b.q3) - LX(g.b.q1)} height={20} />
              <line className="qd__md" x1={LX(g.b.q2)} x2={LX(g.b.q2)} y1={y0 + 4} y2={y0 + 24} />
              {g.rows.map((x, i) => {
                const c = Number(x.cout_keur), f = flagged.has(x), e = unit.has(String(x.id))
                return <circle key={i} cx={LX(c)} cy={y0 + 32 + r() * 14} r={f ? 2.6 : 1.3} className={f ? (e && !applied ? 'qd__pt--err' : 'qd__pt--hi') : 'qd__pt'} />
              })}
            </g>
          )
        })}
      </svg>
      <p className="demo__legend"><span className="key key--dot" /> projet <span className="key key--gold" /> repéré comme extrême {!applied && <><span className="key qd__keyerr" /> erreur d’unité (saisi en euros)</>} · échelle logarithmique</p>
      <div className="demo__kpis">
        <Tile label="valeurs repérées" value={fmt(flagged.size)} />
        <Tile tone={errs.length ? 'gold' : undefined} label="dont erreurs avérées" value={fmt(applied ? 0 : errs.length)} />
        <Tile tone="blue" label="valeurs plausibles gardées" value={fmt(flagged.size - errs.length)} />
      </div>
      <p className="qd__note">{method === 'z' && !applied
        ? 'Le score z suppose une distribution symétrique. Ici, les quatre erreurs d’unité gonflent tellement l’écart-type qu’elles masquent tout le reste.'
        : split === 'all'
          ? 'Sur tous les projets, la moustache repère surtout des ouvrages d’art : ils sont chers par nature. Regroupez par type pour le voir.'
          : `Par type, il en reste ${flagged.size} : des projets chers pour leur catégorie, à vérifier avec le métier plutôt qu’à supprimer.`} Quatre coûts sont mille fois trop grands, exactement : saisis en euros au lieu de k€. Ceux-là sont corrigés (÷ 1 000). Les autres valeurs extrêmes sont gardées.</p>
    </div>
  )
}

/* ─────────── 7 · Inversion ─────────── */

function corrMatrix(rows: Row[], keys: string[]) {
  return keys.map((a) => keys.map((b) => pearson(rows.map((x) => Number(x[a])), rows.map((x) => Number(x[b]))).r))
}
const items = (rows: Row[], last: string) => rows.map((x) => [x.etat_voie, x.usure_rail, x.securite, x[last]].map(Number))

function Matrix({ m, labels, title }: { m: number[][]; labels: string[]; title: string }) {
  return (
    <figure className="qd__cm">
      <figcaption className="mono">{title}</figcaption>
      <div className="qd__cmg" style={{ ['--n' as string]: labels.length }}>
        <span />
        {labels.map((l) => <span key={l} className="qd__cml mono">{l}</span>)}
        {m.map((row, i) => [<span key={`l${i}`} className="qd__cml mono">{labels[i]}</span>, ...row.map((v, j) => (
          <span key={j} className="qd__cmc" style={{ background: i === j ? 'var(--paper-2)' : v >= 0 ? `color-mix(in srgb, var(--blue) ${Math.round(Math.abs(v) * 90)}%, transparent)` : `color-mix(in srgb, var(--gold) ${Math.round(Math.abs(v) * 100)}%, transparent)`, color: Math.abs(v) > 0.5 && v > 0 && i !== j ? '#fff' : undefined }}>
            {i === j ? '' : fmt(v, 2)}
          </span>
        ))])}
      </div>
    </figure>
  )
}

function Reverse({ before }: { before: Row[] }) {
  const after = before.map((x) => ({ ...x, confort_inv: 6 - Number(x.confort) }))
  const lab = ['état', 'usure', 'sécu.', 'confort']
  const a0 = cronbach(items(before, 'confort')), a1 = cronbach(items(after, 'confort_inv'))
  return (
    <div className="qd__rev">
      <div className="qd__map" aria-label="Correspondance 6 moins x">
        {[1, 2, 3, 4, 5].map((v) => <span key={v} className="mono"><b>{v}</b> → {6 - v}</span>)}
      </div>
      <div className="qd__cms">
        <Matrix m={corrMatrix(before, [...ITEMS])} labels={lab} title={`Avant · α = ${fmt(a0, 2)}`} />
        <Matrix m={corrMatrix(after, ['etat_voie', 'usure_rail', 'securite', 'confort_inv'])} labels={[...lab.slice(0, 3), 'conf. inv.']} title={`Après · α = ${fmt(a1, 2)}`} />
      </div>
      <p className="qd__note">Trois items montent quand la voie se dégrade. Le confort, lui, baisse : il est formulé à l’envers, d’où ses corrélations négatives (en jaune). Tant qu’il n’est pas inversé, la moyenne des quatre items mélange deux sens et l’alpha s’effondre.</p>
    </div>
  )
}

/* ─────────── 8 · Indicatrices et log ─────────── */

function Hist({ v, title, bins = 26 }: { v: number[]; title: string; bins?: number }) {
  const lo = Math.min(...v), hi = Math.max(...v)
  const h = Array(bins).fill(0)
  for (const x of v) h[Math.min(bins - 1, Math.floor(((x - lo) / (hi - lo || 1)) * bins))]++
  const top = Math.max(...h)
  return (
    <figure className="qd__hist">
      <figcaption className="mono">{title} · asymétrie {fmt(skewness(v), 2)}</figcaption>
      <svg viewBox="0 0 300 110" role="img" aria-label={`Histogramme : ${title}`}>
        {h.map((c, i) => <rect key={i} x={i * (300 / bins) + 1} y={104 - (c / top) * 96} width={300 / bins - 2} height={(c / top) * 96} className="qd__hb" />)}
        <line x1={0} x2={300} y1={104.5} y2={104.5} className="plot__grid" />
      </svg>
    </figure>
  )
}

function Dummies({ rows }: { rows: Row[] }) {
  const ex = TYPES.map((t) => rows.find((x) => x.type === t)!)
  return (
    <div className="qd__dum">
      <div className="qd__scroll">
        <table className="qd__tbl">
          <thead><tr><th>type</th><th className="is-new">type_ballast</th><th className="is-new">type_aiguillage</th><th className="is-new">type_ouvrage</th></tr></thead>
          <tbody>{ex.map((x) => <tr key={String(x.type)}><td>{x.type}</td><td>{x.type === 'Ballast' ? 1 : 0}</td><td>{x.type === 'Aiguillage' ? 1 : 0}</td><td>{x.type === 'Ouvrage' ? 1 : 0}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="qd__note">Quatre catégories, trois colonnes : « Voie » sert de référence (que des 0). Avec une quatrième colonne, elles s’additionneraient toujours à 1 et le modèle ne pourrait pas les séparer de la constante.</p>
      <div className="qd__hists">
        <Hist v={num(rows, 'trafic_j')} title="trafic_j" />
        <Hist v={num(rows, 'trafic_j').map((x) => Math.log(x + 1))} title="log(trafic_j + 1)" />
      </div>
      <p className="qd__note">Quelques lignes très chargées étirent la distribution vers la droite. Au logarithme, elle redevient presque symétrique, et un écart de 10 à 20 trains compte autant que de 100 à 200. Même traitement pour le coût.</p>
    </div>
  )
}

/* ─────────── 9 · Scores ─────────── */

function Scores({ rows, applied }: { rows: Row[]; applied: boolean }) {
  const [scen, setScen] = useState<Scen>('equi')
  const it = items(rows, 'confort_inv')
  const a = cronbach(it)
  const del = ['état de la voie', 'usure du rail', 'risque sécurité', 'confort inversé'].map((l, j) => ({ l, a: cronbach(it.map((r) => r.filter((_, k) => k !== j))) }))
  const ranked = useMemo(() => {
    const u = rows.map((x) => mean([x.etat_voie, x.usure_rail, x.securite, x.confort_inv].map(Number)))
    const z = (v: number[]) => { const m = mean(v), s = sd(v); return v.map((x) => (x - m) / s) }
    const zu = z(u), zt = z(num(rows, 'log_trafic')), zc = z(rows.map((x) => Number(x.co2_evite_t))), zk = z(num(rows, 'log_cout'))
    const w = SCEN[scen].w
    return rows.map((x, i) => ({ x, u: u[i], s: w.u * zu[i] + w.t * zt[i] + w.c * zc[i] - w.k * zk[i] })).sort((p, q) => q.s - p.s).slice(0, 8)
  }, [rows, scen])
  const top = ranked[0]?.s ?? 1
  return (
    <div className="qd__score">
      <div>
        <p className="mono qd__k">Cohérence interne des 4 items</p>
        <div className="qd__gauge" aria-label={`Alpha de Cronbach : ${fmt(a, 2)}`}>
          <i style={{ width: `${clamp(a, 0, 1) * 100}%` }} /><span className="qd__thr" style={{ left: '70%' }}>0,70</span>
        </div>
        <p className="qd__alpha"><b>α = {fmt(a, 2)}</b> {a >= 0.7 ? 'les items vont dans le même sens : on peut en faire la moyenne.' : 'trop faible pour agréger.'}</p>
        <table className="qd__tbl qd__del">
          <thead><tr><th>Si on retire…</th><th>α</th></tr></thead>
          <tbody>{del.map((d) => <tr key={d.l}><td>{d.l}</td><td className={d.a > a ? 'is-bad' : ''}>{fmt(d.a, 2)}</td></tr>)}</tbody>
        </table>
        <p className="qd__note">Aucun retrait n’améliore l’alpha : chaque item apporte quelque chose. Score d’urgence = moyenne des quatre, de 1 à 5.</p>
      </div>
      <div>
        <p className="mono qd__k">{applied ? 'Classement des projets' : 'Aperçu du classement'}</p>
        <Seg label="Scénario de pondération" value={scen} onChange={setScen} options={(Object.keys(SCEN) as Scen[]).map((id) => ({ id, label: SCEN[id].label }))} />
        <ol className="qd__rank">
          {ranked.map(({ x, u, s }) => (
            <li key={String(x.id)}>
              <span className="mono">{x.id}</span><span>{x.type}</span>
              <span className="qd__rb"><i style={{ width: `${(s / top) * 100}%` }} /></span>
              <span className="mono">urgence {fmt(u, 1)}</span>
            </li>
          ))}
        </ol>
        <p className="qd__note">Score de priorité = urgence, trafic et CO₂ évité (en plus), coût (en moins), centrés et réduits puis pondérés. Changer de scénario change le haut du classement : c’est ce qu’on présente au métier avant de figer les poids.</p>
      </div>
    </div>
  )
}

/* ─────────── Aperçu du fichier ─────────── */

const cell = (v: V, k = '') => (v === null ? 'vide' : typeof v === 'number' ? fmt(v, k.startsWith('log') || k === 'urgence' ? 2 : 0) : String(v))

function Preview({ step, rows, stage, renamed, unit }: { step: string; rows: Row[]; stage: number; renamed: boolean; unit: Set<string> }) {
  const cols = colsAt(stage)
  const pick = useMemo(() => {
    const bad = (x: Row) => NUM.some((c) => typeof x[c.k] === 'number' && !inRange(c, x[c.k] as number))
    const f = step === 'range' ? (x: Row) => bad(x) || x.annee_pose === null
      : step === 'miss' ? (x: Row) => nulls(x) > 0 || x.type === 'Aiguillage'
        : step === 'out' ? (x: Row) => unit.has(normId(x.id))
          : step === 'dup' ? (x: Row) => String(x.id) !== normId(x.id)
            : () => true
    const hit = rows.filter(f)
    return (hit.length ? hit : rows).slice(0, 6)
  }, [rows, step, unit])
  const isNew = (k: string) => (stage === 7 && k === 'confort_inv') || (stage === 8 && (k.startsWith('type_') || k.startsWith('log_'))) || (stage === 9 && k === 'urgence')
  const head = (k: string) => (renamed ? k : colOf(k)?.raw ?? k)
  const cls = (x: Row, k: string) => {
    const v = x[k], c = colOf(k)
    if (v === null) return 'is-na'
    if (c && typeof v === 'number' && c.lo !== undefined && !inRange(c, v)) return 'is-bad'
    if (k === 'cout_keur' && unit.has(normId(x.id))) return stage >= 6 ? 'is-fix' : 'is-bad'
    if (k === 'id' && String(v) !== normId(v)) return 'is-bad'
    return isNew(k) ? 'is-new' : ''
  }
  return (
    <figure className="qd__prev">
      <figcaption className="mono">Aperçu du fichier · 6 lignes sur {fmt(rows.length)}</figcaption>
      <div className="qd__scroll">
        <table className="qd__tbl qd__tbl--data">
          <thead><tr>{cols.map((k) => <th key={k} className={`mono${isNew(k) ? ' is-new' : ''}`}>{head(k)}</th>)}</tr></thead>
          <tbody>{pick.map((x, i) => <tr key={i}>{cols.map((k) => <td key={k} className={cls(x, k)}>{k === 'id' ? String(x[k]).replace(/ /g, '␣') : cell(x[k], k)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}

/* ─────────── Journal ─────────── */

function Journal({ st, done, miss, unit, raw }: { st: Row[][]; done: number; miss: Miss; unit: Set<string>; raw: Row[] }) {
  const outN = st[3].reduce((s, x) => s + NUM.filter((c) => typeof x[c.k] === 'number' && !inRange(c, x[c.k] as number)).length, 0)
  const filled = st[4].reduce((s, x) => s + nulls(x, NUM.map((c) => c.k)), 0)
  const lines = [
    `Copie de travail créée, brut en lecture seule (empreinte ${fingerprint(raw)})`,
    `${COLS.length} colonnes renommées, codebook créé`,
    `${raw.length - st[3].length} doublons supprimés : ${fmt(raw.length)} → ${fmt(st[3].length)} lignes`,
    `${outN} valeurs hors plage remplacées par des vides`,
    miss === 'drop' ? `${st[4].length - st[5].length} lignes incomplètes supprimées` : `${fmt(filled)} cellules imputées (${miss === 'group' ? 'médiane par type' : 'médiane globale'})`,
    `${unit.size} coûts saisis en euros divisés par 1 000, valeurs extrêmes plausibles gardées`,
    'confort inversé (6 − x), renommé confort_inv',
    '3 indicatrices de type (référence : Voie), log du trafic et du coût',
    `Score d’urgence calculé, α = ${fmt(cronbach(items(st[8], 'confort_inv')), 2)}`,
  ]
  return (
    <aside className="qd__log" aria-label="Journal de nettoyage">
      <p className="mono qd__k"><Icon name="doc" size={18} weight="regular" /> journal_nettoyage.log</p>
      {done === 0 ? <p className="qd__note">Vide pour l’instant. Chaque étape appliquée y laisse une ligne.</p>
        : <ol>{lines.slice(0, done).map((l, i) => <li key={i}><span className="mono">{String(i + 1).padStart(2, '0')}</span> {l}</li>)}</ol>}
      {done === 9 && <p className="qd__fin">Fichier prêt : {fmt(st[9].length)} projets, aucune valeur hors plage, aucune cellule vide, {colsAt(9).length} colonnes.</p>}
    </aside>
  )
}
