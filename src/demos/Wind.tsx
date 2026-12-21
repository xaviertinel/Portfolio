import { useEffect, useMemo, useRef, useState } from 'react'
import { Views } from './ui'
import { useSearchParams } from 'react-router-dom'
import { MODELS, MFAMS, type MId } from '../data/mlModels'
import { rmse } from '../lib/ml'
import { forecast as tForecast, onStatus, type TStatus } from '../lib/timestral'
import { scrollToEl } from '../lib/motion'
import { fmt, path } from '../lib/util'
import { windCases, type Out, type WCase } from './windCases'

// ────────────────────────────────────────────────────────────────
//  Neuf questions sur le vent. Pour chacune, les modèles candidats
//  sont entraînés ici même, dans le navigateur, puis notés sur des
//  données de test qu'ils n'ont pas vues. Le modèle recommandé est
//  mis en avant ; on peut basculer vers les autres pour comparer.
// ────────────────────────────────────────────────────────────────

const memo = new Map<string, Out>()
const K = (c: WCase, m: MId) => `${c.id}|${m}`

function nice(lo: number, hi: number, n = 5) {
  const raw = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= raw) ?? raw
  const out: number[] = []
  for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) out.push(+v.toFixed(6))
  return out
}

const CW = 720, CH = 340, PAD = { l: 52, r: 14, t: 14, b: 40 }

function Chart({ c, out, m }: { c: WCase; out: Out | undefined; m: MId }) {
  const a = c.axes
  const x = (v: number) => PAD.l + ((v - a.x0) / (a.x1 - a.x0)) * (CW - PAD.l - PAD.r)
  const y = (v: number) => CH - PAD.b - ((Math.max(a.y0, Math.min(a.y1, v)) - a.y0) / (a.y1 - a.y0)) * (CH - PAD.t - PAD.b)
  const xt = nice(a.x0, a.x1, 6), yt = nice(a.y0, a.y1, 5)
  const unitLabel = (v: number) => (Math.abs(v) >= 1000 ? fmt(v) : fmt(v, Math.abs(v) < 10 && v % 1 ? 1 : 0))

  let band = '', line = ''
  if (out?.line) {
    const L = out.line
    band = path([...L.map((p) => [x(p.x), y(p.hi)] as [number, number]), ...[...L].reverse().map((p) => [x(p.x), y(p.lo)] as [number, number])]) + 'Z'
    line = path(L.map((p) => [x(p.x), y(p.y)]))
  }
  if (out?.fc && c.split != null) {
    const F = out.fc, s = c.split, last = c.pts.find((p) => p.x === s - 1)
    const head: [number, number][] = last ? [[x(s - 1), y(last.y)]] : []
    band = path([...head, ...F.map((b, i) => [x(s + i), y(b.hi)] as [number, number]), ...[...F].reverse().map((b, i) => [x(s + F.length - 1 - i), y(b.lo)] as [number, number]), ...head]) + 'Z'
    line = path([...head, ...F.map((b, i) => [x(s + i), y(b.y)] as [number, number])])
  }
  const GX = out?.grid?.[0]?.length ?? 0, GY = out?.grid?.length ?? 0

  return (
    <svg viewBox={`0 0 ${CW} ${CH}`} className="plot wd__svg" role="img" aria-label={`${c.q} Modèle : ${MODELS[m].name}`}>
      {yt.map((v) => (
        <g key={`y${v}`}><line className="plot__grid" x1={PAD.l} x2={CW - PAD.r} y1={y(v)} y2={y(v)} /><text className="plot__ax" x={PAD.l - 8} y={y(v) + 3} textAnchor="end">{unitLabel(v)}</text></g>
      ))}
      {xt.map((v) => <text key={`x${v}`} className="plot__ax" x={x(v)} y={CH - PAD.b + 16} textAnchor="middle">{unitLabel(v)}</text>)}
      <text className="plot__ax wd__axl" x={CW - PAD.r} y={CH - 4} textAnchor="end">{a.x}</text>
      <text className="plot__ax wd__axl" x={PAD.l} y={PAD.t - 2} textAnchor="start" dy="-2">{a.y}</text>

      {out?.grid && out.grid.map((row, j) => row.map((p, i) => (
        <rect key={`${i}-${j}`} x={x(a.x0 + (i * (a.x1 - a.x0)) / GX)} y={y(a.y0 + ((j + 1) * (a.y1 - a.y0)) / GY)}
          width={(CW - PAD.l - PAD.r) / GX + 0.5} height={(CH - PAD.t - PAD.b) / GY + 0.5}
          style={{ fill: `color-mix(in oklab, var(--blue) ${Math.round(p * 80)}%, var(--bg))` }} />
      )))}

      {c.zone && <g><rect className="wd__zone" x={x(c.zone.x0)} y={PAD.t} width={x(c.zone.x1) - x(c.zone.x0)} height={CH - PAD.t - PAD.b} /><text className="plot__ax wd__zonet" x={x(c.zone.x1) - 4} y={PAD.t + 12} textAnchor="end">{c.zone.label}</text></g>}
      {c.split != null && <g><line className="plot__mark" x1={x(c.split - 0.5)} x2={x(c.split - 0.5)} y1={PAD.t} y2={CH - PAD.b} /><text className="plot__ax" x={x(c.split - 0.5) + 6} y={CH - PAD.b - 6}>prévision →</text></g>}

      {c.kind === 'time' ? (
        <>
          <path className="wd__hist" d={path(c.pts.filter((p) => !p.test).map((p) => [x(p.x), y(p.y)]))} />
          <path className="wd__truth" d={path(c.pts.filter((p) => p.test || p.x === c.split! - 1).map((p) => [x(p.x), y(p.y)]))} />
        </>
      ) : c.kind === 'clf' ? (
        c.pts.map((p, i) => <circle key={i} cx={x(p.x)} cy={y(p.y)} r={p.c ? 3.2 : 2} className={p.c ? 'wd__pos' : 'wd__neg'} />)
      ) : (
        c.pts.map((p, i) => <circle key={i} cx={x(p.x)} cy={y(p.y)} r={p.test ? 2.8 : 2.2} className={p.test ? 'plot__pt plot__pt--test' : 'plot__pt'} />)
      )}

      {band && <path className="wd__band" d={band} />}
      {line && <path className="wd__fit" d={line} />}
    </svg>
  )
}

function Legend({ c }: { c: WCase }) {
  if (c.kind === 'clf') return <p className="demo__legend"><span className="key wd-k wd-k--pos" /> nuit avec givre <span className="key wd-k wd-k--neg" /> sans givre <span className="key wd-k wd-k--heat" /> probabilité prédite (plus foncé = plus probable)</p>
  if (c.kind === 'time') return <p className="demo__legend"><span className="key wd-k wd-k--hist" /> historique (entraînement) <span className="key wd-k wd-k--truth" /> réalité sur la période de test <span className="key wd-k wd-k--fit" /> prévision <span className="key wd-k wd-k--band" /> bande à 80 %</p>
  return <p className="demo__legend"><span className="key key--dot" /> entraînement <span className="key key--gold" /> test (jamais vu) <span className="key wd-k wd-k--fit" /> modèle <span className="key wd-k wd-k--band" /> bande à 80 %</p>
}

const fmtScore = (c: WCase, v: number) => (c.kind === 'clf' ? fmt(v, 3) : `${fmt(v, v < 10 ? 2 : v < 100 ? 1 : 0)} ${c.unit}`)

function WindLab() {
  const cases = useMemo(windCases, [])
  const [params] = useSearchParams()
  const root = useRef<HTMLDivElement>(null)
  const [ci, setCi] = useState(() => Math.max(0, cases.findIndex((k) => k.id === params.get('cas'))))
  useEffect(() => {
    if (params.get('cas')) setTimeout(() => { if (root.current) scrollToEl(root.current) }, 1500)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const c = cases[ci]
  const [m, setM] = useState<MId>(c.pick)
  const [tab, setTab] = useState<'test' | 'board'>('test')
  const [, bump] = useState(0)
  const [ts, setTs] = useState<TStatus>({ state: 'idle', backend: '', ms: null })
  useEffect(() => onStatus(setTs), [])

  // Le modèle sélectionné est calculé tout de suite ; les autres, un par un, sans bloquer la page.
  if (m !== 'timestral' && !memo.has(K(c, m))) memo.set(K(c, m), c.run(m))
  useEffect(() => {
    let alive = true
    const todo = c.models.filter((k) => k !== 'timestral' && !memo.has(K(c, k)))
    const step = () => {
      const k = todo.shift()
      if (!alive || !k) return
      if (!memo.has(K(c, k))) memo.set(K(c, k), c.run(k))
      bump((v) => v + 1)
      setTimeout(step, 16)
    }
    const t = setTimeout(step, 60)
    return () => { alive = false; clearTimeout(t) }
  }, [c])

  // Timestral : prévision zero-shot du vrai modèle, dans un worker.
  useEffect(() => {
    if (m !== 'timestral' || !c.ts || memo.has(K(c, m))) return
    let alive = true
    const { y, h } = c.ts
    tForecast(y.map((v) => Math.round(v * 1e4) / 1e4), h).then((r) => {
      if (!alive || !r) return
      const truth = c.pts.filter((p) => p.test).map((p) => p.y)
      const fc = Array.from({ length: h }, (_, i) => ({ y: r.q[10][i], lo: r.q[2][i], hi: r.q[18][i] }))
      memo.set(K(c, 'timestral'), {
        score: rmse(fc.map((b) => b.y), truth),
        cover: fc.filter((b, i) => truth[i] >= b.lo && truth[i] <= b.hi).length / h,
        fc,
      })
      bump((v) => v + 1)
    })
    return () => { alive = false }
  }, [c, m])

  const pick = (i: number) => { setCi(i); setM(cases[i].pick) }
  const out = memo.get(K(c, m))
  const best = memo.get(K(c, c.pick))
  const info = MODELS[m]
  const rows = c.models.map((k) => ({ k, o: memo.get(K(c, k)) }))
  const known = rows.filter((r) => r.o).map((r) => r.o!.score)
  const max = Math.max(...known, 1e-9)
  const sorted = [...rows].sort((a, b) => (a.o ? a.o.score : Infinity) - (b.o ? b.o.score : Infinity))
  const champion = sorted[0]?.o ? sorted[0].k : null
  const ratio = out && best && m !== c.pick ? out.score / best.score : null

  return (
    <div className="demo wd" ref={root}>
      <nav className="wd__cases" aria-label="Choisir un cas">
        {cases.map((k, i) => (
          <button key={k.id} type="button" className={`wd__case${i === ci ? ' is-on' : ''}`} onClick={() => pick(i)} aria-pressed={i === ci}>
            <span className="mono">{String(i + 1).padStart(2, '0')}</span>
            <b>{k.label}</b>
            <small>{MODELS[k.pick].short}</small>
          </button>
        ))}
      </nav>

      <header className="wd__head">
        <p className="mono">Cas {ci + 1} sur {cases.length} · {c.kind === 'time' ? 'série temporelle' : c.kind === 'clf' ? 'classification' : 'régression'}</p>
        <h3 className="wd__q">{c.q}</h3>
        <p className="wd__lesson">{c.lesson}.</p>
      </header>

      <Views value={tab} onChange={setTab} options={[{ id: 'test', label: 'Essayer un modèle' }, { id: 'board', label: 'Classement et fiche du modèle' }]} />
      <div className="wd__models" role="group" aria-label="Modèle affiché">
        {c.models.map((k) => (
          <button key={k} type="button" className={`wd__chip${k === m ? ' is-on' : ''}${k === c.pick ? ' is-pick' : ''}`} onClick={() => setM(k)} aria-pressed={k === m}>
            {k === c.pick && <span aria-hidden="true">★ </span>}{MODELS[k].short}
            {k === 'timestral' && <small> · IA, 21 Mo</small>}
          </button>
        ))}
      </div>

      {tab === 'test' && <div className="wd__body">
        <figure className="wd__fig">
          {out ? <Chart c={c} out={out} m={m} /> : (
            <div className="wd__wait">
              <Chart c={c} out={undefined} m={m} />
              <p className="mono">{ts.state === 'error' ? 'Le modèle n’a pas pu être chargé dans ce navigateur.' : ts.state === 'ready' ? 'Prévision en cours…' : 'Chargement de Timestral-5M (21 Mo, une seule fois)…'}</p>
            </div>
          )}
          <Legend c={c} />
        </figure>

        <aside className="wd__side">
          <p className="mono wd__fam">{MFAMS[info.fam]}{m === c.pick ? ' · recommandé ici' : ''}</p>
          <h4 className="wd__name">{info.name}</h4>
          <div className="wd__score">
            <div><span className="mono">{c.kind === 'clf' ? 'Score de Brier' : 'Erreur sur le test'}</span><b>{out ? fmtScore(c, out.score) : '…'}</b><small>{c.kind === 'clf' ? '0 = parfait' : 'plus bas = mieux'}</small></div>
            {c.kind === 'clf'
              ? <div><span className="mono">AUC</span><b>{out?.sub ? out.sub.replace('AUC ', '').replace('.', ',') : '…'}</b><small>1 = classement parfait</small></div>
              : <div><span className="mono">Bande à 80 %</span><b>{out?.cover != null ? `${Math.round(out.cover * 100)} %` : '…'}</b><small>des points de test dedans</small></div>}
          </div>
          {ratio != null && <p className={`wd__ratio${ratio > 1.03 ? ' is-worse' : ratio < 0.97 ? ' is-better' : ''}`}>{ratio > 1.03 ? `${fmt(ratio, 1)} × l’erreur du modèle recommandé` : ratio < 0.97 ? `${fmt((1 - ratio) * 100)} % d’erreur en moins que le recommandé, mais lisez pourquoi on ne le retient pas` : 'Au niveau du modèle recommandé'}</p>}
          <p className="wd__note">{c.notes[m]}</p>
        </aside>
      </div>}

      {tab === 'board' && <div className="wd__boardview">
      <div className="wd__board">
        <p className="mono wd__bt">Tous les modèles, même jeu de test · {c.metric}</p>
        <ol className="lb__list">
          {sorted.map(({ k, o }) => (
            <li key={k} className={`lb__row wd__row${k === c.pick ? ' is-win' : ''}${k === m ? ' is-cur' : ''}`}>
              <button type="button" className="lb__n wd__rn" onClick={() => setM(k)}>{MODELS[k].short}{k === champion && k !== c.pick && <small> · meilleur score brut</small>}</button>
              <span className="lb__track"><span className="lb__fill" style={{ width: o ? `${(o.score / max) * 100}%` : '0%' }} /></span>
              <b className="lb__v">{o ? fmt(o.score, o.score < 10 ? 2 : o.score < 100 ? 1 : 0) : k === 'timestral' ? <button type="button" className="wd__load" onClick={() => setM(k)}>charger</button> : '…'}</b>
            </li>
          ))}
        </ol>
        <p className="wd__foot">Données simulées pour l’illustration, formes réalistes. Chaque modèle est réellement entraîné dans votre navigateur ; le score se lit à la décimale près, l’ordre peut varier d’un cas réel à l’autre. Le meilleur score brut n’est pas toujours le bon choix : lisibilité, extrapolation et coût de maintenance comptent aussi.</p>
      </div>
      <aside className="wd__fiche">
        <div className="wd__why">
          <p className="mono">★ Pourquoi {MODELS[c.pick].name} ici</p>
          <p>{c.pickWhy}</p>
        </div>
        <p className="mono wd__fam">Fiche · {info.name}</p>
        <p className="wd__idea"><span className="mono">Principe</span> {info.idea}</p>
        <div className="wd__pc">
          <div><span className="mono">Forces</span><ul>{info.pros.map((t) => <li key={t}>{t}</li>)}</ul></div>
          <div><span className="mono">Faiblesses</span><ul>{info.cons.map((t) => <li key={t}>{t}</li>)}</ul></div>
        </div>
        <p className="wd__unc"><span className="mono">Incertitude</span> {m === 'timestral' ? 'Native : le modèle sort 21 quantiles, la bande va du 10e au 90e centile.' : c.kind === 'clf' ? 'Le modèle donne une probabilité, notée par le score de Brier (0 = parfait).' : c.kind === 'time' ? 'Bande tirée d’un test rétrospectif : on rejoue la prévision une période plus tôt et on mesure l’erreur, pas à pas.' : m === 'gp' ? 'Native : chaque point a son écart type, qui grandit loin des données.' : 'Bande conforme : 80 % des erreurs sur un jeu de calibration mis de côté tiennent dedans.'}</p>
      </aside>
      </div>}
    </div>
  )
}


// ────────────────────────────────────────────────────────────────
//  Le jeu : devinez le bon modèle. On voit d'abord les données seules,
//  on essaie un modèle (sa prévision s'affiche), on valide, et on
//  apprend pourquoi c'était, ou non, le bon choix.
// ────────────────────────────────────────────────────────────────
const ROUNDS = 5

/** Fin de partie : le score, puis chaque modèle gagnant, à faire défiler au doigt. */
function WindEnd({ cases, score, onAgain }: { cases: WCase[]; score: { ok: number; n: number }; onAgain: () => void }) {
  const slides = useMemo(() => {
    const seen = new Set<MId>()
    return cases.filter((k) => (seen.has(k.pick) ? false : (seen.add(k.pick), true)))
  }, [cases])
  const [cur, setCur] = useState(0)
  const [, bump] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const t = setTimeout(() => {
      let changed = false
      for (const j of [cur, cur + 1]) { const k = slides[j]; if (k && !memo.has(K(k, k.pick))) { memo.set(K(k, k.pick), k.run(k.pick)); changed = true } }
      if (changed) bump((v) => v + 1)
    }, 60)
    return () => clearTimeout(t)
  }, [cur, slides])
  const onScroll = () => { const t = track.current; if (t) setCur(Math.round(t.scrollLeft / Math.max(1, t.clientWidth))) }
  const go = (j: number) => { const t = track.current; t?.scrollTo({ left: j * t.clientWidth, behavior: 'smooth' }) }
  return (
    <div className="demo wg we">
      <div className="we__score">
        <p className="mono wg__k">Partie terminée</p>
        <p className="we__big"><b>{score.ok}</b>/{score.n} <span>bons modèles</span></p>
        <p className="we__sub">{score.ok >= 4 ? 'Vous avez l’œil d’un data scientist.' : score.ok >= 2 ? 'Pas mal : le bon modèle dépend surtout de la question posée.' : 'Le piège classique : le modèle le plus complexe n’est pas toujours le meilleur.'}</p>
      </div>
      <div className="we__bar">
        <p className="mono wg__k">Les {slides.length} modèles gagnants · {cur + 1} / {slides.length}</p>
        <div className="we__nav">
          <button type="button" onClick={() => go(Math.max(0, cur - 1))} disabled={cur === 0} aria-label="Modèle précédent">←</button>
          <button type="button" onClick={() => go(Math.min(slides.length - 1, cur + 1))} disabled={cur === slides.length - 1} aria-label="Modèle suivant">→</button>
        </div>
      </div>
      <div className="we__track" ref={track} onScroll={onScroll} data-noswipe>
        {slides.map((k, j) => {
          const info = MODELS[k.pick]
          const o = memo.get(K(k, k.pick))
          return (
            <article key={k.id} className="we__slide" aria-hidden={j !== cur}>
              <p className="mono we__fam">{MFAMS[info.fam]}</p>
              <h3 className="we__name">{info.name}</h3>
              <p className="we__case"><span className="mono">Gagne sur</span>{k.q}</p>
              <figure className="wg__fig">{o ? <Chart c={k} out={o} m={k.pick} /> : <div className="we__wait mono">Entraînement du modèle…</div>}</figure>
              <p className="we__idea"><b>L’idée :</b> {info.idea}</p>
              <p className="we__why"><b>Pourquoi ici :</b> {k.pickWhy}</p>
              <div className="we__pc">
                <p><span className="mono">Atout</span>{info.pros[0]}</p>
                <p><span className="mono">Limite</span>{info.cons[0]}</p>
              </div>
            </article>
          )
        })}
      </div>
      <div className="we__dots" aria-hidden="true">{slides.map((k, j) => <i key={k.id} className={j === cur ? 'is-on' : ''} />)}</div>
      <button type="button" className="btn btn--ink wg__go" onClick={onAgain}>Rejouer 5 cas</button>
    </div>
  )
}

const PREF: MId[] = ['xgb', 'mlp', 'linear', 'naive', 'holt', 'forest', 'poly', 'knn', 'tree', 'logit', 'sarima', 'snaive', 'gp', 'trend' as MId]
function options(c: WCase, i: number): MId[] {
  const pool = c.models.filter((k) => k !== c.pick && k !== 'timestral')
  const others = PREF.filter((k) => pool.includes(k)).slice(0, 3)
  const four = [c.pick, ...others]
  // Ordre mélangé, mais stable pour un cas donné.
  return four.map((k, j) => ({ k, o: (j * 7 + i * 3) % 4 })).sort((a, b) => a.o - b.o).map((x) => x.k)
}

export default function Wind() {
  const cases = useMemo(windCases, [])
  const [lab, setLab] = useState(false)
  const [ci, setCi] = useState(0)
  const [m, setM] = useState<MId | null>(null)
  const [done, setDone] = useState(false)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const [over, setOver] = useState(false)
  const [, bump] = useState(0)
  const c = cases[ci]
  const opts = useMemo(() => options(c, ci), [c, ci])

  if (m && !memo.has(K(c, m))) memo.set(K(c, m), c.run(m))
  // Le modèle recommandé est calculé en fond, pour la comparaison finale.
  useEffect(() => { const t = setTimeout(() => { if (!memo.has(K(c, c.pick))) { memo.set(K(c, c.pick), c.run(c.pick)); bump((v) => v + 1) } }, 120); return () => clearTimeout(t) }, [c])

  if (lab) return <div><WindLab /><button type="button" className="wg__lab" onClick={() => setLab(false)}>← Revenir au jeu</button></div>
  if (over) return <WindEnd cases={cases} score={score} onAgain={() => { setOver(false); setCi(0); setM(null); setDone(false); setScore({ ok: 0, n: 0 }) }} />

  const out = m ? memo.get(K(c, m)) : undefined
  const best = memo.get(K(c, c.pick))
  const right = done && m === c.pick
  const validate = () => { if (!m) return; setDone(true); setScore((s) => ({ ok: s.ok + (m === c.pick ? 1 : 0), n: s.n + 1 })) }
  const last = ci + 1 >= ROUNDS
  const next = () => { if (last) { setOver(true); return } setCi((i) => i + 1); setM(null); setDone(false) }
  const ratio = done && out && best && m !== c.pick ? out.score / best.score : null

  return (
    <div className="demo wg">
      <header className="wg__head">
        <p className="mono wg__k"><span>Cas {ci + 1} / {ROUNDS}</span><span className="wg__score">{score.ok} bon{score.ok > 1 ? 's' : ''} sur {score.n}</span></p>
        <h3 className="wg__q">{c.q}</h3>
      </header>

      <figure className={`wg__fig${done ? (right ? ' is-right' : ' is-wrong') : ''}`}>
        <Chart c={c} out={out} m={m ?? c.pick} />
        {!m && <p className="wg__tip mono">Les points, sans modèle. À vous de choisir lequel les prédit le mieux.</p>}
        <Legend c={c} />
      </figure>

      <div className="wg__opts" role="group" aria-label="Choisir un modèle">
        {opts.map((k) => (
          <button key={k} type="button" disabled={done} aria-pressed={k === m}
            className={`wg__opt${k === m ? ' is-on' : ''}${done && k === c.pick ? ' is-pick' : ''}${done && k === m && k !== c.pick ? ' is-bad' : ''}`}
            onClick={() => setM(k)}>
            <b>{MODELS[k].short}</b><small>{MFAMS[MODELS[k].fam]}</small>
          </button>
        ))}
      </div>

      {!done ? (
        <button type="button" className="btn btn--ink wg__go" disabled={!m} onClick={validate}>{m ? `Valider : ${MODELS[m].short}` : 'Touchez un modèle pour voir sa prévision'}</button>
      ) : (
        <div className={`wg__verdict${right ? ' is-right' : ' is-wrong'}`} aria-live="polite">
          <p className="wg__vt">{right ? '✓ Bien vu !' : `✗ Raté : c’était ${MODELS[c.pick].name}`}</p>
          {ratio != null && <p className="wg__ratio mono">{ratio > 1.03 ? `Votre modèle fait ${fmt(ratio, 1)} × l’erreur du bon choix` : ratio < 0.97 ? 'Score brut meilleur, mais pas le bon choix ici' : 'Score proche, mais pas le bon choix ici'}</p>}
          <p className="wg__why"><b>Pourquoi {MODELS[c.pick].short} :</b> {c.pickWhy}</p>
          {m && m !== c.pick && c.notes[m] && <p className="wg__note"><b>{MODELS[m].short} :</b> {c.notes[m]}</p>}
          <p className="wg__lesson">{c.lesson}.</p>
          <button type="button" className="btn btn--ink wg__go" onClick={next}>{last ? 'Voir le bilan →' : 'Cas suivant →'}</button>
        </div>
      )}
      <button type="button" className="wg__lab" onClick={() => setLab(true)}>Comparer tous les modèles de ce cas →</button>
    </div>
  )
}
