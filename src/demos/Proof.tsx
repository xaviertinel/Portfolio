import { useMemo, useState } from 'react'
import { fmt, gauss, rng } from '../lib/util'
import { mean, sd, tInv, tTestInd } from '../lib/stats'

// ────────────────────────────────────────────────────────────────
//  « Le nouveau procédé recycle-t-il vraiment mieux ? »
//  Quatre cas, des rendements fictifs. On regarde les mesures, on
//  parie, puis le test statistique tranche et explique pourquoi.
// ────────────────────────────────────────────────────────────────

type Case = { title: string; n: number; a: number; b: number; s: number; seed: number; lesson: string }
const CASES: Case[] = [
  { title: 'Peu de mesures, beaucoup de bruit', n: 5, a: 70, b: 75, s: 6, seed: 4, lesson: 'B a l’air meilleur, mais avec cinq mesures si dispersées, le hasard suffit à créer cet écart. Il faut plus de mesures avant d’investir.' },
  { title: 'Un écart net, des mesures régulières', n: 8, a: 68, b: 78, s: 2.5, seed: 9, lesson: 'Les deux nuages ne se chevauchent presque pas : même avec huit mesures, l’écart ne peut pas venir du hasard.' },
  { title: 'Petit écart, mais beaucoup de mesures', n: 60, a: 72, b: 74, s: 4, seed: 18, lesson: 'Deux points d’écart seulement, mais soixante mesures de chaque côté : la moyenne est connue avec précision, l’écart est réel. Reste à savoir s’il vaut le coût du changement.' },
  { title: 'Même procédé, deux équipes', n: 15, a: 73, b: 73, s: 5, seed: 13, lesson: 'Les moyennes diffèrent un peu, comme toujours avec des mesures réelles. Le test rappelle que ce petit écart est du bruit : rien ne distingue les deux.' },
]
const LO = 50, HI = 95

function sample(c: Case) {
  const r = rng(c.seed)
  const a = Array.from({ length: c.n }, () => c.a + c.s * gauss(r))
  const b = Array.from({ length: c.n }, () => c.b + c.s * gauss(r))
  return { a, b }
}
const ci = (v: number[]) => { const m = mean(v), h = (tInv(0.975, v.length - 1) * sd(v)) / Math.sqrt(v.length); return [m - h, m, m + h] as const }
const chance = (p: number) => (p < 0.001 ? 'moins d’une chance sur 1 000' : p < 0.01 ? `${fmt(p * 1000)} chances sur 1 000` : `${fmt(p * 100)} chances sur 100`)

export default function Proof() {
  const [k, setK] = useState(0)
  const [bet, setBet] = useState<null | boolean>(null)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const c = CASES[k]
  const { a, b } = useMemo(() => sample(c), [c])
  const t = useMemo(() => tTestInd(b, a), [a, b])
  const proven = t.p < 0.05 && t.diff > 0
  const shown = bet !== null
  const right = shown && bet === proven
  const X = (v: number) => ((Math.max(LO, Math.min(HI, v)) - LO) / (HI - LO)) * 100
  const ca = ci(a), cb = ci(b)

  const answer = (v: boolean) => { if (shown) return; setBet(v); setScore((s) => ({ ok: s.ok + (v === proven ? 1 : 0), n: s.n + 1 })) }
  const next = () => { setK((x) => (x + 1) % CASES.length); setBet(null) }

  const Row = ({ v, name, cls, c3 }: { v: number[]; name: string; cls: string; c3: readonly [number, number, number] }) => (
    <div className={`pf__row ${cls}`}>
      <span className="pf__name">{name}</span>
      <div className="pf__axis">
        {v.map((x, i) => <i key={i} className="pf__dot" style={{ left: `${X(x)}%`, animationDelay: `${(i % 20) * 35}ms`, top: `${50 + (((i * 37) % 9) - 4) * 4}%` }} />)}
        {shown && <span className="pf__ci" style={{ left: `${X(c3[0])}%`, width: `${X(c3[2]) - X(c3[0])}%` }} />}
        {shown && <span className="pf__mean" style={{ left: `${X(c3[1])}%` }}><b>{fmt(c3[1], 1)} %</b></span>}
      </div>
    </div>
  )

  return (
    <div className="demo pf">
      <p className="mono pf__k"><span>Cas {k + 1} / {CASES.length} · {c.n} mesures par procédé</span><span className="pf__score">{score.ok} / {score.n}</span></p>
      <h3 className="pf__q">Le procédé B recycle-t-il vraiment mieux que A ?</h3>
      <p className="pf__sub">{c.title}. Chaque point est un lot testé : son rendement, en % de plastique récupéré.</p>

      <div className={`pf__plot${shown ? (right ? ' is-right' : ' is-wrong') : ''}`} key={k}>
        <Row v={a} name="A" cls="is-a" c3={ca} />
        <Row v={b} name="B" cls="is-b" c3={cb} />
        <div className="pf__ticks mono">{[50, 60, 70, 80, 90].map((v) => <span key={v} style={{ left: `${X(v)}%` }}>{v} %</span>)}</div>
      </div>

      {!shown ? (
        <div className="pf__bets">
          <button type="button" className="pf__bet is-yes" onClick={() => answer(true)}><b>Oui, c’est prouvé</b><small>B est meilleur</small></button>
          <button type="button" className="pf__bet" onClick={() => answer(false)}><b>Impossible de conclure</b><small>ça peut être le hasard</small></button>
        </div>
      ) : (
        <div className={`pf__verdict${right ? ' is-right' : ' is-wrong'}`} aria-live="polite">
          <p className="pf__vt">{right ? '✓ Bien vu' : '✗ Raté'} · {proven ? 'l’écart est prouvé' : 'on ne peut pas conclure'}</p>
          <p className="pf__p">Si A et B étaient identiques, on verrait un écart au moins aussi grand <b>{chance(t.p)}</b>{proven ? ' : trop rare pour être du hasard.' : ' : c’est trop fréquent pour exclure le hasard.'}</p>
          <p className="pf__lesson">{c.lesson}</p>
          <p className="pf__how mono">Les barres : la moyenne et sa marge d’erreur à 95 %. Test t de Welch, p = {t.p < 0.001 ? '< 0,001' : fmt(t.p, 3)}</p>
          <button type="button" className="btn btn--ink pf__go" onClick={next}>{k < CASES.length - 1 ? 'Cas suivant →' : 'Recommencer'}</button>
        </div>
      )}
      <p className="pf__note mono">Rendements fictifs, tirés au hasard</p>
    </div>
  )
}
