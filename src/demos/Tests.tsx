import { useMemo, useState } from 'react'
import { PixelIcon } from '../components/PixelIcon'
import { clamp, fmt, gauss, rng } from '../lib/util'
import {
  anova, fmtP, kruskal, kurtosis, levene, mannWhitney, mean, pTxt, normCdf, normInv, normPdf, pairwiseBonferroni,
  pearson, sd, skewness, spearman, tInv, tTestInd, tTestPaired, wilcoxon,
} from '../lib/stats'
import { onTabsKeyDown, tabProps } from '../lib/a11y'
import { Range, Seg, Tile } from './ui'

// ────────────────────────────────────────────────────────────────
//  Tester une différence de rendement entre procédés de recyclage.
//  Rendements simulés (données fictives) : on choisit l'écart réel,
//  la taille des échantillons et la forme des distributions, puis
//  on regarde ce que les tests en concluent.
// ────────────────────────────────────────────────────────────────

type Tab = 'err' | 'means' | 'rel'

export default function Tests() {
  const [tab, setTab] = useState<Tab>('means')
  return (
    <div className="demo">
      <div className="st-tabs" role="tablist" aria-label="Volets de la démo tests statistiques" onKeyDown={onTabsKeyDown}>
        {([['err', '1 · Hypothèses, erreurs, puissance', 'target'], ['means', '2 · Comparer des moyennes', 'bars'], ['rel', '3 · Mesurer un lien', 'scatter']] as const).map(([id, l, ic]) => (
          <button key={id} type="button" {...tabProps(`ts-${id}`, tab === id, 'ts-panel')} className="st-tab pxi-host" onClick={() => setTab(id)}>
            <PixelIcon name={ic} size={16} /> {l}
          </button>
        ))}
      </div>
      <div className="tabpanel" role="tabpanel" id="ts-panel" aria-labelledby={`tab-ts-${tab}`}>
        {tab === 'err' && <Errors />}
        {tab === 'means' && <Means />}
        {tab === 'rel' && <Relation />}
      </div>
    </div>
  )
}

const effD = (d: number) => (Math.abs(d) < 0.2 ? 'négligeable' : Math.abs(d) < 0.5 ? 'petit' : Math.abs(d) < 0.8 ? 'moyen' : 'grand')
const effEta = (e: number) => (e < 0.01 ? 'négligeable' : e < 0.06 ? 'petit' : e < 0.14 ? 'moyen' : 'grand')
const effR = (r: number) => (Math.abs(r) < 0.1 ? 'négligeable' : Math.abs(r) < 0.3 ? 'faible' : Math.abs(r) < 0.5 ? 'moyen' : 'fort')

/* ─────────── 1 · H0, erreurs et puissance ─────────── */

function Errors() {
  const [d, setD] = useState(0.5)
  const [n, setN] = useState(30)
  const [alpha, setAlpha] = useState<'0.01' | '0.05' | '0.10'>('0.05')
  const [seed, setSeed] = useState(1)
  const a = +alpha
  const zc = normInv(1 - a / 2)
  const shift = d * Math.sqrt(n / 2)
  const power = 1 - normCdf(zc - shift) + normCdf(-zc - shift)
  const nNeed = d > 0 ? Math.ceil(2 * ((zc + normInv(0.8)) / d) ** 2) : Infinity
  const W = 640, H = 220, lo = -4, hi = Math.max(6, shift + 4)
  const X = (z: number) => 20 + ((z - lo) / (hi - lo)) * (W - 40)
  const Y = (p: number) => H - 30 - p * 400
  const curve = (c: number, from = lo, to = hi) => {
    const pts: string[] = []
    for (let i = 0; i <= 120; i++) { const z = from + ((to - from) * i) / 120; pts.push(`${X(z).toFixed(1)},${Y(normPdf(z - c)).toFixed(1)}`) }
    return pts
  }
  const area = (c: number, from: number, to: number) => `M${X(from)},${Y(0)} L${curve(c, from, to).join(' L')} L${X(to)},${Y(0)} Z`
  // 100 expériences simulées, avec l'effet réel choisi
  const sims = useMemo(() => {
    const r = rng(seed * 101)
    return Array.from({ length: 100 }, () => {
      const g1 = Array.from({ length: n }, () => gauss(r))
      const g2 = Array.from({ length: n }, () => gauss(r) + d)
      return tTestInd(g2, g1).p < a
    })
  }, [seed, n, d, a])
  const hits = sims.filter(Boolean).length
  return (
    <div className="ts-err">
      <div className="st-split">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="plot" role="img" aria-label={`Distribution de la statistique de test sous H0 et sous H1 : puissance ${fmt(power * 100)} %`}>
            <path d={area(shift, lo, Math.min(zc, hi))} className="ts-beta" />
            <path d={area(0, zc, hi)} className="ts-alpha" />
            <path d={area(0, lo, -zc)} className="ts-alpha" />
            <path d={`M${curve(0).join(' L')}`} className="plot__line plot__line--dash" />
            <path d={`M${curve(shift).join(' L')}`} className="plot__line" />
            <line x1={X(zc)} x2={X(zc)} y1={20} y2={Y(0)} className="plot__mark" />
            <line x1={X(-zc)} x2={X(-zc)} y1={20} y2={Y(0)} className="plot__mark" />
            <line x1={20} x2={W - 20} y1={Y(0)} y2={Y(0)} className="plot__grid" />
            <text x={X(0)} y={Y(0.42)} className="plot__ax" textAnchor="middle">H₀ : pas d’écart</text>
            <text x={X(shift)} y={Y(0.42) - 14} className="plot__ax plot__ax--strong" textAnchor="middle">H₁ : écart réel d = {fmt(d, 2)}</text>
            <text x={X(zc) + 4} y={30} className="plot__ax">seuil ±{fmt(zc, 2)}</text>
          </svg>
          <p className="demo__legend"><span className="key ts-key-a" /> erreur de type I, α (faux positif) <span className="key ts-key-b" /> erreur de type II, β (faux négatif)</p>
        </div>
        <div className="ts-ctl">
          <Range label="Taille de l’effet réel (d de Cohen)" value={d} min={0} max={1.5} step={0.05} digits={2} onChange={setD} />
          <Range label="Lignes testées par procédé" value={n} min={5} max={200} onChange={setN} />
          <Seg label="Seuil α" value={alpha} onChange={setAlpha} options={[{ id: '0.01', label: 'α = 1 %' }, { id: '0.05', label: 'α = 5 %' }, { id: '0.10', label: 'α = 10 %' }]} />
          <div className="demo__kpis">
            <Tile tone={power >= 0.8 ? 'blue' : 'gold'} label="puissance (1 − β)" value={`${fmt(power * 100)} %`} />
            <Tile label="risque de rater l’effet (β)" value={`${fmt((1 - power) * 100)} %`} />
            <Tile label="n pour 80 % de puissance" value={Number.isFinite(nNeed) ? fmt(nNeed) : '∞'} />
          </div>
        </div>
      </div>
      <div className="ts-sim">
        <div>
          <p className="st-k">100 expériences simulées, effet réel d = {fmt(d, 2)}</p>
          <div className="ts-grid" aria-label={`${hits} expériences significatives sur 100`}>
            {sims.map((s, i) => <i key={i} className={s ? 'is-sig' : ''} />)}
          </div>
          <button type="button" className="qd__link" onClick={() => setSeed(seed + 1)}>Relancer 100 expériences</button>
        </div>
        <p className="st-note"><b>{hits} sur 100</b> concluent à un écart (p &lt; {fmt(a * 100)} %). {d === 0
          ? `Il n’y a aucun écart réel : ces ${hits} résultats sont des faux positifs, à peu près α × 100. C’est le prix d’un seuil à ${fmt(a * 100)} %.`
          : `L’écart existe, et pourtant ${100 - hits} expériences le ratent : ce sont des faux négatifs. La puissance théorique annonçait ${fmt(power * 100)} %.`}
          {' '}La valeur p dépend de la taille de l’échantillon : avec assez de données, un écart minuscule devient significatif. D’où la taille d’effet, qui dit si l’écart compte en pratique.</p>
      </div>
    </div>
  )
}

/* ─────────── 2 · Comparer des moyennes ─────────── */

type Design = 'ind' | 'pair' | 'anova'
const GROUPS: Record<Design, string[]> = {
  ind: ['Tri actuel', 'Tri optique'],
  pair: ['Avant réglage', 'Après réglage'],
  anova: ['Mécanique', 'Dissolution', 'Dépolymérisation'],
}

function draw(design: Design, n: number, delta: number, shape: 'norm' | 'skew', seed: number) {
  const r = rng(seed * 1000 + n)
  const noise = () => (shape === 'norm' ? gauss(r) * 6 : (Math.exp(gauss(r) * 0.8) - Math.exp(0.32)) * 6.5)
  const cap = (v: number) => +clamp(v, 30, 99).toFixed(1)
  if (design === 'pair') {
    const before = Array.from({ length: n }, () => cap(70 + noise()))
    return [before, before.map((b) => cap(b + delta + gauss(r) * 2.5))]
  }
  const k = design === 'ind' ? 2 : 3
  return Array.from({ length: k }, (_, g) => Array.from({ length: n }, () => cap(70 + (delta * g) / (k - 1) + noise())))
}

function Means() {
  const [design, setDesign] = useState<Design>('ind')
  const [n, setN] = useState(15)
  const [delta, setDelta] = useState(4)
  const [shape, setShape] = useState<'norm' | 'skew'>('norm')
  const [seed, setSeed] = useState(4)
  const g = useMemo(() => draw(design, n, delta, shape, seed), [design, n, delta, shape, seed])
  const names = GROUPS[design]

  const sk = g.map(skewness), ku = g.map(kurtosis)
  const normalOk = g.every((_, i) => Math.abs(sk[i]) < 1 && Math.abs(ku[i]) < 2) || n >= 30
  const diffs = design === 'pair' ? g[1].map((v, i) => v - g[0][i]) : []
  const lev = design !== 'pair' ? levene(g) : null
  const varOk = !lev || lev.p >= 0.05

  let main: { name: string; stat: string; p: number; eff: string; effTxt: string }
  let alt: { name: string; stat: string; p: number }
  let post: ReturnType<typeof pairwiseBonferroni> | null = null
  let naive: number | null = null
  if (design === 'ind') {
    const t = tTestInd(g[1], g[0], varOk)
    const mw = mannWhitney(g[1], g[0])
    main = { name: varOk ? 'Test t de Student (variances égales)' : 'Test t de Welch (variances inégales)', stat: `t(${fmt(t.df, 1)}) = ${fmt(t.t, 2)}`, p: t.p, eff: `d = ${fmt(t.d, 2)}`, effTxt: effD(t.d) }
    alt = { name: 'Mann-Whitney', stat: `z = ${fmt(mw.z, 2)}`, p: mw.p }
  } else if (design === 'pair') {
    const t = tTestPaired(g[0], g[1])
    const w = wilcoxon(g[0], g[1])
    main = { name: 'Test t pour échantillons appariés', stat: `t(${t.df}) = ${fmt(t.t, 2)}`, p: t.p, eff: `d = ${fmt(t.d, 2)}`, effTxt: effD(t.d) }
    alt = { name: 'Wilcoxon des rangs signés', stat: `z = ${fmt(w.z, 2)}`, p: w.p }
    naive = tTestInd(g[1], g[0]).p
  } else {
    const a = anova(g)
    const kw = kruskal(g)
    main = { name: 'ANOVA à un facteur', stat: `F(${a.dfb}, ${a.dfw}) = ${fmt(a.f, 2)}`, p: a.p, eff: `η² = ${fmt(a.eta2, 3)}`, effTxt: effEta(a.eta2) }
    alt = { name: 'Kruskal-Wallis', stat: `H(${kw.df}) = ${fmt(kw.h, 2)}`, p: kw.p }
    post = pairwiseBonferroni(g, names)
  }
  const useAlt = !normalOk
  const pUsed = useAlt ? alt.p : main.p
  const sig = pUsed < 0.05

  // graphique : points, moyenne et IC à 95 %
  const W = 640, H = 260, all = g.flat()
  const lo = Math.floor(Math.min(...all) - 2), hi = Math.ceil(Math.max(...all) + 2)
  const Y = (v: number) => H - 28 - ((v - lo) / (hi - lo)) * (H - 48)
  const X = (i: number) => 90 + (i * (W - 160)) / Math.max(1, g.length - 1)
  const r = rng(11)
  const jit = g.map((v) => v.map(() => (r() - 0.5) * 40))
  return (
    <div className="ts-means">
      <div className="ts-ctl ts-ctl--row">
        <Seg label="Plan d’expérience" value={design} onChange={setDesign} options={[{ id: 'ind', label: '2 procédés' }, { id: 'pair', label: 'Avant / après, mêmes lignes' }, { id: 'anova', label: '3 procédés' }]} />
        <Seg label="Forme des données" value={shape} onChange={setShape} options={[{ id: 'norm', label: 'Distribution normale' }, { id: 'skew', label: 'Distribution asymétrique' }]} />
      </div>
      <div className="st-split">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="plot" role="img" aria-label="Rendement matière par groupe, moyennes et intervalles de confiance à 95 %">
            {[0, 1, 2, 3, 4].map((i) => { const v = lo + ((hi - lo) * i) / 4; return <g key={i}><line className="plot__grid" x1={50} x2={W - 10} y1={Y(v)} y2={Y(v)} /><text className="plot__ax" x={44} y={Y(v) + 4} textAnchor="end">{fmt(v)} %</text></g> })}
            {design === 'pair' && g[0].map((b, i) => <line key={i} x1={X(0) + jit[0][i]} y1={Y(b)} x2={X(1) + jit[1][i]} y2={Y(g[1][i])} className={`ts-pair${g[1][i] > b ? ' is-up' : ''}`} />)}
            {g.map((v, gi) => {
              const m = mean(v), half = tInv(0.975, v.length - 1) * sd(v) / Math.sqrt(v.length)
              return (
                <g key={gi}>
                  {v.map((x, i) => <circle key={i} cx={X(gi) + jit[gi][i]} cy={Y(x)} r={3} className="ts-pt" />)}
                  <line x1={X(gi) + 34} x2={X(gi) + 34} y1={Y(m - half)} y2={Y(m + half)} className="ts-ci" />
                  <circle cx={X(gi) + 34} cy={Y(m)} r={5} className="ts-mean" />
                  <text x={X(gi)} y={H - 6} className="plot__ax" textAnchor="middle">{names[gi]} · {fmt(m, 1)} %</text>
                </g>
              )
            })}
          </svg>
          <p className="demo__legend"><span className="key key--dot" /> une ligne de recyclage <span className="key key--a" /> moyenne et intervalle de confiance à 95 %</p>
        </div>
        <div className="ts-ctl">
          <Range label={design === 'anova' ? 'Écart réel entre le premier et le dernier procédé' : 'Écart réel de rendement'} value={delta} min={0} max={10} step={0.5} digits={1} unit=" pt" onChange={setDelta} />
          <Range label={design === 'pair' ? 'Lignes mesurées deux fois' : 'Lignes par procédé'} value={n} min={5} max={60} onChange={setN} />
          <button type="button" className="qd__link" onClick={() => setSeed(seed + 1)}>Nouvel échantillon</button>
          <p className="st-k">Conditions d’application</p>
          <div className="st-chips">
            <span className={`st-chip ${normalOk ? 'is-ok' : 'is-ko'}`}>Normalité {normalOk ? (n >= 30 ? 'non requise (n ≥ 30)' : 'plausible') : 'douteuse'}</span>
            {lev && <span className={`st-chip ${varOk ? 'is-ok' : 'is-ko'}`}>Variances {varOk ? 'homogènes' : 'inégales'} (Levene, {pTxt(lev.p)})</span>}
            {design === 'pair' && <span className="st-chip is-ok">Écarts : asymétrie {fmt(skewness(diffs), 2)}</span>}
            <span className="st-chip">Asymétrie max {fmt(Math.max(...sk.map(Math.abs)), 2)}</span>
          </div>
        </div>
      </div>
      <div className="qd__scroll">
        <table className="st-tbl">
          <thead><tr><th>Test</th><th>Statistique</th><th>p</th><th>Taille d’effet</th><th>Statut</th></tr></thead>
          <tbody>
            <tr><td>{main.name}</td><td className="mono">{main.stat}</td><td className={`mono${main.p < 0.05 ? ' is-sig' : ''}`}>{fmtP(main.p)}</td><td className="mono">{main.eff} ({main.effTxt})</td><td>{useAlt ? 'conditions non remplies' : 'retenu'}</td></tr>
            <tr><td>{alt.name} (non paramétrique)</td><td className="mono">{alt.stat}</td><td className={`mono${alt.p < 0.05 ? ' is-sig' : ''}`}>{fmtP(alt.p)}</td><td>·</td><td>{useAlt ? 'retenu' : 'contrôle'}</td></tr>
            {post?.map((c) => <tr key={c.a + c.b}><td>Post-hoc {c.a} / {c.b}</td><td className="mono">écart {fmt(c.diff, 1)} pt</td><td className={`mono${c.pAdj < 0.05 ? ' is-sig' : ''}`}>{fmtP(c.pAdj)}</td><td>Bonferroni</td><td>{c.pAdj < 0.05 ? 'différent' : 'non distingué'}</td></tr>)}
          </tbody>
        </table>
      </div>
      <p className={`st-verdict${sig ? '' : ' is-no'}`}>
        {sig ? <><b>On rejette H₀</b> ({pTxt(pUsed)}) : </> : <><b>On ne rejette pas H₀</b> ({pTxt(pUsed)}) : </>}
        {design === 'anova'
          ? (sig ? 'au moins un procédé se distingue. Les comparaisons deux à deux disent lesquels.' : 'les données ne permettent pas de distinguer les procédés. Ce n’est pas la preuve qu’ils se valent.')
          : sig ? `l’écart de rendement est trop grand pour venir du seul hasard, et l’effet est ${main.effTxt}.` : 'l’écart observé peut venir du hasard. Absence de preuve n’est pas preuve d’absence : regardez la puissance.'}
        {naive !== null && <> Avec un test indépendant sur les mêmes chiffres, on obtiendrait {pTxt(naive)} : l’appariement retire la variabilité entre lignes.</>}
      </p>
    </div>
  )
}

/* ─────────── 3 · Corrélation ─────────── */

function Relation() {
  const [rho, setRho] = useState(-0.5)
  const [outlier, setOutlier] = useState(false)
  const [seed, setSeed] = useState(2)
  const pts = useMemo(() => {
    const r = rng(seed * 13)
    const p = Array.from({ length: 40 }, () => {
      const a = gauss(r), b = rho * a + Math.sqrt(1 - rho * rho) * gauss(r)
      return [+(4 + a * 1.5).toFixed(2), +(72 + b * 6).toFixed(1)] as [number, number]
    }).filter(([x]) => x > 0.2)
    if (outlier) p.push([14, 96])
    return p
  }, [rho, outlier, seed])
  const x = pts.map((p) => p[0]), y = pts.map((p) => p[1])
  const pe = pearson(x, y), sp = spearman(x, y)
  const mx = mean(x), my = mean(y), b = pe.r * sd(y) / sd(x)
  const W = 640, H = 260
  const X = (v: number) => 50 + (v / 15) * (W - 70)
  const Y = (v: number) => H - 30 - ((v - 45) / 55) * (H - 50)
  return (
    <div className="ts-rel">
      <div className="st-split">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="plot" role="img" aria-label={`Rendement selon le taux d’impuretés : r de Pearson ${fmt(pe.r, 2)}`}>
            {[50, 60, 70, 80, 90, 100].map((v) => <g key={v}><line className="plot__grid" x1={50} x2={W - 20} y1={Y(v)} y2={Y(v)} /><text className="plot__ax" x={44} y={Y(v) + 4} textAnchor="end">{v} %</text></g>)}
            {[0, 3, 6, 9, 12, 15].map((v) => <text key={v} className="plot__ax" x={X(v)} y={H - 8} textAnchor="middle">{v} %</text>)}
            <line x1={X(0.3)} x2={X(14.5)} y1={Y(my + b * (0.3 - mx))} y2={Y(my + b * (14.5 - mx))} className="plot__line" />
            {pts.map(([a, c], i) => <circle key={i} cx={X(a)} cy={Y(c)} r={outlier && i === pts.length - 1 ? 6 : 3.5} className={outlier && i === pts.length - 1 ? 'ts-out' : 'ts-pt'} />)}
          </svg>
          <p className="demo__legend">Taux d’impuretés du gisement en abscisse, rendement matière en ordonnée · 40 lots fictifs</p>
        </div>
        <div className="ts-ctl">
          <Range label="Force du lien dans la population" value={rho} min={-0.95} max={0.95} step={0.05} digits={2} onChange={setRho} />
          <label className="check"><input type="checkbox" checked={outlier} onChange={(e) => setOutlier(e.target.checked)} /> Ajouter un lot aberrant</label>
          <button type="button" className="qd__link" onClick={() => setSeed(seed + 1)}>Nouvel échantillon</button>
          <div className="demo__kpis">
            <Tile tone="blue" label={`r de Pearson · ${pTxt(pe.p)}`} value={fmt(pe.r, 2)} />
            <Tile label={`ρ de Spearman · ${pTxt(sp.p)}`} value={fmt(sp.r, 2)} />
          </div>
          <p className="st-note">Lien {effR(pe.r)} selon Pearson. {outlier ? 'Un seul lot aberrant suffit à déplacer r : Pearson travaille sur les valeurs, Spearman sur les rangs et résiste mieux.' : 'Pearson mesure un lien linéaire, Spearman un lien monotone, même courbe.'} Une corrélation ne dit pas qui cause quoi : un gisement plus sale et un rendement plus bas peuvent venir tous deux d’un même fournisseur.</p>
        </div>
      </div>
    </div>
  )
}
