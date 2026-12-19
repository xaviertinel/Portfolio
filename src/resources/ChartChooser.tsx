import { useMemo, useState, type ReactNode } from 'react'
import { FR_H, FR_W, REGIONS } from '../data/franceRegions'
import { gauss, rng } from '../lib/util'

// ────────────────────────────────────────────────────────────────
//  « Quel visuel choisir ? » : inspiré des aide-mémoire de choix de
//  graphiques (A. Abela, Extreme Presentation) et complété des usages
//  BI : écart à une cible, cascade, géographie, flux, incertitude.
// ────────────────────────────────────────────────────────────────

type Goal = 'compare' | 'time' | 'part' | 'dist' | 'rel' | 'target' | 'geo' | 'flow'
type Ex = 'hbar' | 'group' | 'dot' | 'line' | 'small' | 'slope' | 'area' | 'stack100' | 'treemap' | 'waterfall' | 'hist' | 'box' | 'scatter' | 'bubble' | 'heat' | 'diverge' | 'bullet' | 'choro' | 'symbol' | 'sankey' | 'table' | 'kpi'

type Rec = { ex: Ex; name: string; why: string; avoid: string }
const GOALS: { id: Goal; label: string; hint: string }[] = [
  { id: 'compare', label: 'Comparer des éléments', hint: 'sites, produits, régions' },
  { id: 'time', label: 'Montrer une évolution', hint: 'dans le temps' },
  { id: 'part', label: 'Montrer une composition', hint: 'la part d’un tout' },
  { id: 'dist', label: 'Montrer une distribution', hint: 'comment les valeurs se répartissent' },
  { id: 'rel', label: 'Montrer une relation', hint: 'entre deux ou trois variables' },
  { id: 'target', label: 'Montrer un écart', hint: 'à une cible, un budget, une moyenne' },
  { id: 'geo', label: 'Montrer une géographie', hint: 'où se passe quoi' },
  { id: 'flow', label: 'Montrer un flux', hint: 'd’où ça vient, où ça va' },
]

type Q = { id: string; q: string; opts: { id: string; label: string }[] }
const FOLLOW: Record<Goal, Q[]> = {
  compare: [
    { id: 'n', q: 'Combien d’éléments ?', opts: [{ id: 'few', label: 'Moins de 7' }, { id: 'many', label: '7 à 30' }, { id: 'lots', label: 'Plus de 30' }] },
    { id: 's', q: 'Combien de mesures par élément ?', opts: [{ id: '1', label: 'Une' }, { id: '2', label: 'Deux ou trois' }, { id: 'exact', label: 'Il faut les valeurs exactes' }] },
  ],
  time: [
    { id: 'p', q: 'Combien de périodes ?', opts: [{ id: 'two', label: 'Deux (avant / après)' }, { id: 'many', label: 'Beaucoup' }] },
    { id: 's', q: 'Combien de séries ?', opts: [{ id: '1', label: 'Une à quatre' }, { id: 'many', label: 'Plus de quatre' }, { id: 'part', label: 'Des parts qui évoluent' }] },
  ],
  part: [
    { id: 'k', q: 'Qu’est-ce qui compte ?', opts: [{ id: 'simple', label: 'Une composition simple' }, { id: 'build', label: 'Ce qui s’ajoute et se retire' }, { id: 'hier', label: 'Une hiérarchie (sous-parts)' }, { id: 'compare', label: 'Comparer plusieurs compositions' }] },
  ],
  dist: [
    { id: 'g', q: 'Combien de groupes ?', opts: [{ id: '1', label: 'Un seul' }, { id: 'many', label: 'Plusieurs à comparer' }] },
  ],
  rel: [
    { id: 'v', q: 'Combien de variables ?', opts: [{ id: '2', label: 'Deux' }, { id: '3', label: 'Trois' }, { id: 'grid', label: 'Deux catégories croisées' }] },
  ],
  target: [
    { id: 't', q: 'Quel type d’écart ?', opts: [{ id: 'pm', label: 'Positif ou négatif selon l’élément' }, { id: 'kpi', label: 'Un indicateur face à sa cible' }, { id: 'one', label: 'Un seul chiffre à retenir' }] },
  ],
  geo: [
    { id: 'm', q: 'La valeur est…', opts: [{ id: 'rate', label: 'Un taux (par zone)' }, { id: 'abs', label: 'Une quantité (par lieu)' }] },
  ],
  flow: [],
}

function recommend(goal: Goal, a: Record<string, string>): Rec[] {
  switch (goal) {
    case 'compare':
      if (a.s === 'exact') return [{ ex: 'table', name: 'Tableau mis en forme', why: 'Quand le lecteur doit retrouver une valeur précise, un tableau bien aligné bat tous les graphiques. Ajoutez des barres dans les cellules pour garder l’ordre de grandeur.', avoid: 'Un graphique avec des étiquettes partout.' }]
      if (a.s === '2') return [{ ex: 'group', name: 'Barres groupées', why: 'Deux ou trois mesures par élément restent comparables sur une même ligne de base.', avoid: 'Barres empilées : seule la première série a une base commune.' }, { ex: 'dot', name: 'Diagramme en points (dumbbell)', why: 'Plus léger que des barres, il montre l’écart entre deux valeurs.', avoid: '' }]
      if (a.n === 'lots') return [{ ex: 'dot', name: 'Points triés', why: 'Au-delà de 30 éléments, des points prennent moins d’encre que des barres et restent lisibles.', avoid: 'Un camembert, évidemment.' }]
      return [{ ex: 'hbar', name: 'Barres horizontales triées', why: 'L’œil compare très bien des longueurs alignées. À l’horizontale, les libellés restent lisibles ; triées, le classement se lit sans effort.', avoid: 'Camembert, jauges, barres 3D.' }]
    case 'time':
      if (a.p === 'two') return [{ ex: 'slope', name: 'Graphique de pente', why: 'Deux dates, une ligne par élément : la pente dit tout, et les croisements sautent aux yeux.', avoid: 'Des barres groupées avant / après, plus difficiles à suivre.' }]
      if (a.s === 'many') return [{ ex: 'small', name: 'Petits multiples', why: 'Au-delà de quatre courbes, on obtient un plat de spaghettis. Une petite courbe par série, sur la même échelle.', avoid: 'Dix courbes de couleurs différentes sur un seul graphique.' }]
      if (a.s === 'part') return [{ ex: 'area', name: 'Aires empilées', why: 'Elles montrent l’évolution du total et de ses composantes. Mettez la composante clé en bas, sur la base.', avoid: 'Trop de composantes : au-delà de cinq, regroupez.' }]
      return [{ ex: 'line', name: 'Courbes', why: 'La courbe est faite pour le temps : la pente se lit comme une vitesse. Mettez en couleur la série du message, le reste en gris.', avoid: 'Des barres pour 50 périodes, ou un axe qui ne part pas d’une valeur pertinente sans le signaler.' }]
    case 'part':
      if (a.k === 'build') return [{ ex: 'waterfall', name: 'Cascade', why: 'Elle décompose un passage d’une valeur à une autre : ce qui s’ajoute, ce qui se retire.', avoid: 'Des camemberts avant / après.' }]
      if (a.k === 'hier') return [{ ex: 'treemap', name: 'Carte proportionnelle (treemap)', why: 'Des rectangles imbriqués pour des parts et des sous-parts, avec beaucoup d’éléments.', avoid: 'Des camemberts imbriqués (sunburst) pour un public non initié.' }]
      if (a.k === 'compare') return [{ ex: 'stack100', name: 'Barres empilées à 100 %', why: 'Une barre par groupe, même longueur : on compare les compositions entre elles.', avoid: 'Plusieurs camemberts côte à côte.' }]
      return [{ ex: 'hbar', name: 'Barres triées (en %)', why: 'Plus précis qu’un camembert dès qu’il y a plus de trois parts. Le camembert reste acceptable pour deux ou trois parts très différentes.', avoid: 'Camembert à huit parts, donut 3D.' }]
    case 'dist':
      if (a.g === 'many') return [{ ex: 'box', name: 'Boîtes à moustaches', why: 'Médiane, quartiles et valeurs extrêmes de plusieurs groupes sur une même échelle.', avoid: 'Comparer des moyennes seules, qui cachent la dispersion.' }]
      return [{ ex: 'hist', name: 'Histogramme', why: 'La forme de la distribution : symétrique, étalée, bimodale, avec une queue. Testez la largeur des classes.', avoid: 'Une moyenne seule.' }]
    case 'rel':
      if (a.v === '3') return [{ ex: 'bubble', name: 'Nuage de bulles', why: 'Deux axes et la taille pour la troisième variable. À réserver aux lecteurs à l’aise.', avoid: 'Des bulles qui se chevauchent sans transparence.' }]
      if (a.v === 'grid') return [{ ex: 'heat', name: 'Carte de chaleur', why: 'Deux catégories croisées (jour × heure, site × mois) : la couleur révèle les motifs.', avoid: 'Une palette arc-en-ciel.' }]
      return [{ ex: 'scatter', name: 'Nuage de points', why: 'Chaque point est une observation : on voit la corrélation, les groupes et les exceptions.', avoid: 'Relier les points par une ligne s’ils ne sont pas ordonnés.' }]
    case 'target':
      if (a.t === 'kpi') return [{ ex: 'bullet', name: 'Graphique à puces (bullet chart)', why: 'Une barre, une cible, des zones de performance : compact et précis.', avoid: 'Les jauges en demi-cercle, qui gâchent la place.' }]
      if (a.t === 'one') return [{ ex: 'kpi', name: 'Tuile de chiffre clé', why: 'Un nombre en grand, son évolution et sa comparaison à la cible. Parfois, il ne faut pas de graphique.', avoid: 'Un graphique pour un seul chiffre.' }]
      return [{ ex: 'diverge', name: 'Barres divergentes', why: 'Au-dessus ou en dessous de la référence : la couleur ne sert qu’à dire de quel côté.', avoid: 'Des barres empilées négatives illisibles.' }]
    case 'geo':
      if (a.m === 'abs') return [{ ex: 'symbol', name: 'Carte à symboles proportionnels', why: 'Pour une quantité, un cercle par lieu : la surface est proportionnelle à la valeur.', avoid: 'Une carte colorée par quantité, qui donne trop de poids aux grandes régions.' }]
      return [{ ex: 'choro', name: 'Carte choroplèthe', why: 'Pour un taux (par habitant, facteur de charge…), une couleur par zone, en dégradé séquentiel.', avoid: 'Des valeurs absolues coloriées par zone.' }]
    case 'flow':
      return [{ ex: 'sankey', name: 'Diagramme de Sankey', why: 'L’épaisseur des flux est proportionnelle aux quantités : production, pertes, usages.', avoid: 'Trop de nœuds : au-delà de 15, regroupez.' }]
  }
}

/* ─────────── Exemples interactifs ─────────── */
const VW = 520, VH = 240
const CATS = ['Nord', 'Est', 'Ouest', 'Sud', 'Centre', 'Alpes', 'Littoral']

function Example({ ex, seed }: { ex: Ex; seed: number }) {
  const [sorted, setSorted] = useState(true)
  const [hl, setHl] = useState(0)
  const [bins, setBins] = useState(14)
  const [trend, setTrend] = useState(true)
  const r = useMemo(() => rng(seed), [seed])
  const vals = useMemo(() => CATS.map((n) => ({ n, v: Math.round(20 + r() * 80), w: Math.round(20 + r() * 80) })), [r])
  const blue = 'var(--blue)', gold = 'var(--gold)', grey = '#b8bdc3', good = 'var(--good)', bad = 'var(--bad)'
  let body: ReactNode = null, ctl: ReactNode = null

  if (ex === 'hbar' || ex === 'dot' || ex === 'group') {
    const d = sorted ? [...vals].sort((a, b) => b.v - a.v) : vals
    body = d.map((x, i) => {
      const y = 14 + i * 31
      return (
        <g key={x.n}>
          <text x={70} y={y + 14} textAnchor="end" className="cc__lbl">{x.n}</text>
          {ex === 'hbar' && <rect x={80} y={y} height={20} width={x.v * 4} fill={i === 0 && sorted ? blue : grey} rx={2} />}
          {ex === 'group' && <><rect x={80} y={y} height={10} width={x.v * 4} fill={blue} /><rect x={80} y={y + 10} height={10} width={x.w * 4} fill={gold} /></>}
          {ex === 'dot' && <><line x1={80 + Math.min(x.v, x.w) * 4} x2={80 + Math.max(x.v, x.w) * 4} y1={y + 10} y2={y + 10} stroke={grey} strokeWidth={3} /><circle cx={80 + x.v * 4} cy={y + 10} r={6} fill={blue} /><circle cx={80 + x.w * 4} cy={y + 10} r={6} fill={gold} /></>}
          <text x={86 + Math.max(x.v, ex === 'hbar' ? 0 : x.w) * 4} y={y + 14} className="cc__val">{x.v}</text>
        </g>
      )
    })
    ctl = <button type="button" className="chip" aria-pressed={sorted} onClick={() => setSorted((s) => !s)}>Trier</button>
  } else if (ex === 'line' || ex === 'small' || ex === 'area') {
    const series = [0, 1, 2, 3].map((k) => Array.from({ length: 24 }, (_, i) => 40 + k * 12 + Math.sin(i / 3 + k) * 14 + i * (k === 0 ? 2 : 0.5) + gauss(r) * 3))
    if (ex === 'small') body = series.map((s, k) => (
      <g key={k} transform={`translate(${(k % 2) * 260} ${Math.floor(k / 2) * 120})`}>
        <text x={8} y={16} className="cc__lbl">{CATS[k]}</text>
        <polyline fill="none" stroke={k === hl ? blue : '#6b7280'} strokeWidth={2} points={s.map((v, i) => `${10 + i * 10},${110 - v}`).join(' ')} />
      </g>
    ))
    else if (ex === 'area') {
      let acc = Array(24).fill(0)
      body = series.slice(0, 3).map((s, k) => {
        const lo = acc, hi = acc.map((a, i) => a + s[i] / 3); acc = hi
        const pts = hi.map((v, i) => `${20 + i * 21},${VH - 20 - v * 1.7}`).concat(lo.map((v, i) => `${20 + i * 21},${VH - 20 - v * 1.7}`).reverse())
        return <polygon key={k} points={pts.join(' ')} fill={k === 0 ? blue : k === 1 ? gold : grey} opacity={0.85} />
      })
    } else body = series.map((s, k) => (
      <polyline key={k} fill="none" stroke={k === hl ? blue : grey} strokeWidth={k === hl ? 3 : 1.5} points={s.map((v, i) => `${20 + i * 21},${VH - 20 - v * 1.6}`).join(' ')} />
    ))
    if (ex !== 'area') ctl = <>{[0, 1, 2, 3].map((k) => <button key={k} type="button" className="chip" aria-pressed={hl === k} onClick={() => setHl(k)}>{CATS[k]}</button>)}</>
  } else if (ex === 'slope') {
    body = vals.map((x, i) => (
      <g key={x.n} onMouseEnter={() => setHl(i)}>
        <line x1={120} x2={400} y1={VH - 20 - x.v * 2} y2={VH - 20 - x.w * 2} stroke={i === hl ? (x.w > x.v ? good : bad) : grey} strokeWidth={i === hl ? 3 : 1.5} />
        <text x={112} y={VH - 16 - x.v * 2} textAnchor="end" className="cc__lbl">{x.n} {x.v}</text>
        <text x={408} y={VH - 16 - x.w * 2} className="cc__lbl">{x.w}</text>
      </g>
    ))
    ctl = <span className="mono cc__hint">Survolez une ligne</span>
  } else if (ex === 'stack100') {
    body = vals.slice(0, 5).map((x, i) => {
      const parts = [x.v, x.w, 60], tot = parts.reduce((a, b) => a + b, 0)
      let off = 80
      return <g key={x.n}><text x={72} y={30 + i * 42} textAnchor="end" className="cc__lbl">{x.n}</text>
        {parts.map((p, k) => { const w = (p / tot) * 400; const el = <rect key={k} x={off} y={16 + i * 42} width={w} height={24} fill={[blue, gold, grey][k]} />; off += w; return el })}</g>
    })
  } else if (ex === 'treemap') {
    const items = [{ n: 'Nucléaire', v: 67 }, { n: 'Hydraulique', v: 12 }, { n: 'Éolien', v: 9 }, { n: 'Solaire', v: 5 }, { n: 'Gaz', v: 4 }, { n: 'Bioénergies', v: 3 }]
    let x = 0
    body = items.map((it, i) => {
      const w = (it.v / 100) * VW
      const el = i < 2 ? <g key={it.n}><rect x={x} y={0} width={w - 2} height={VH} fill={i === 0 ? blue : gold} /><text x={x + 8} y={20} className="cc__in">{it.n} {it.v} %</text></g> : null
      x += i < 2 ? w : 0
      return el
    })
    const restW = VW - x, small = items.slice(2), tot = small.reduce((a, b) => a + b.v, 0)
    let y = 0
    body = [...(body as ReactNode[]), ...small.map((it) => { const h = (it.v / tot) * VH; const el = <g key={it.n}><rect x={x} y={y} width={restW} height={h - 2} fill={grey} /><text x={x + 6} y={y + 16} className="cc__in cc__in--dark">{it.n} {it.v} %</text></g>; y += h; return el })]
    ctl = <span className="mono cc__hint">Mix de production 2024, ordres de grandeur (RTE)</span>
  } else if (ex === 'waterfall') {
    const steps = [{ n: '2023', v: 320, t: 1 }, { n: 'Disponibilité', v: 35 }, { n: 'Fin des contrôles', v: 12 }, { n: 'Modulation', v: -6 }, { n: '2024', v: 361, t: 1 }]
    let acc = 0
    body = steps.map((s, i) => {
      const y0 = (v: number) => VH - 30 - ((v - 250) / 130) * (VH - 50)
      let top: number, bot: number
      if (s.t) { top = y0(s.v); bot = y0(250); acc = s.v } else { top = y0(Math.max(acc, acc + s.v)); bot = y0(Math.min(acc, acc + s.v)); acc += s.v }
      return <g key={s.n}><rect x={30 + i * 96} y={top} width={70} height={bot - top} fill={s.t ? '#6b7280' : s.v > 0 ? good : bad} /><text x={65 + i * 96} y={top - 5} textAnchor="middle" className="cc__val">{s.t ? s.v : (s.v > 0 ? '+' : '') + s.v}</text><text x={65 + i * 96} y={VH - 12} textAnchor="middle" className="cc__lbl">{s.n}</text></g>
    })
    ctl = <span className="mono cc__hint">Production nucléaire, TWh (illustratif)</span>
  } else if (ex === 'hist' || ex === 'box') {
    const groups = [0, 1, 2].map((g) => Array.from({ length: 400 }, () => 50 + g * 8 + gauss(r) * (10 + g * 4) + (g === 2 && r() < 0.15 ? 30 : 0)))
    if (ex === 'hist') {
      const xs = groups[0], b = Array(bins).fill(0), lo = 10, hi = 100
      xs.forEach((v) => { const k = Math.floor(((v - lo) / (hi - lo)) * bins); if (k >= 0 && k < bins) b[k]++ })
      const mx = Math.max(...b), w = (VW - 40) / bins
      body = b.map((c, i) => <rect key={i} x={20 + i * w} y={VH - 20 - (c / mx) * (VH - 40)} width={w - 1} height={(c / mx) * (VH - 40)} fill={blue} />)
      ctl = <label className="mono cc__hint">Classes <input type="range" min={5} max={40} value={bins} onChange={(e) => setBins(+e.target.value)} /></label>
    } else body = groups.map((g, k) => {
      const s = [...g].sort((a, b) => a - b), q = (p: number) => s[Math.floor(p * (s.length - 1))]
      const x = (v: number) => 40 + ((v - 0) / 140) * (VW - 60), y = 40 + k * 70
      return <g key={k}><text x={34} y={y + 5} textAnchor="end" className="cc__lbl">{CATS[k]}</text>
        <line x1={x(q(0.05))} x2={x(q(0.95))} y1={y} y2={y} stroke="#6b7280" />
        <rect x={x(q(0.25))} y={y - 14} width={x(q(0.75)) - x(q(0.25))} height={28} fill={k === 2 ? gold : 'var(--blue-tint)'} stroke={blue} />
        <line x1={x(q(0.5))} x2={x(q(0.5))} y1={y - 14} y2={y + 14} stroke={blue} strokeWidth={3} /></g>
    })
  } else if (ex === 'scatter' || ex === 'bubble') {
    const pts = Array.from({ length: 60 }, () => { const a = r() * 100; return { a, b: a * 0.7 + gauss(r) * 12 + 10, c: 3 + r() * 14 } })
    body = <>{pts.map((p, i) => <circle key={i} cx={30 + p.a * 4.6} cy={VH - 20 - p.b * 2} r={ex === 'bubble' ? p.c : 4} fill={blue} opacity={ex === 'bubble' ? 0.35 : 0.75} />)}
      {trend && <line x1={30} x2={490} y1={VH - 20 - 10 * 2} y2={VH - 20 - 80 * 2} stroke={gold} strokeWidth={2.5} strokeDasharray="6 4" />}</>
    ctl = <button type="button" className="chip" aria-pressed={trend} onClick={() => setTrend((t) => !t)}>Tendance</button>
  } else if (ex === 'heat') {
    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
    body = days.map((d, j) => <g key={d}><text x={28} y={20 + j * 30} textAnchor="end" className="cc__lbl">{d}</text>
      {Array.from({ length: 24 }, (_, h) => { const v = 0.3 + 0.35 * Math.sin(((h - 7) / 24) * Math.PI * 2) * (j < 5 ? 1 : 0.6) + 0.25 * (h === 19 ? 1 : 0) + r() * 0.1; return <rect key={h} x={34 + h * 20} y={6 + j * 30} width={19} height={28} fill={`color-mix(in oklab, var(--blue) ${Math.round(Math.max(5, Math.min(100, v * 100)))}%, #fff)`} /> })}</g>)
    ctl = <span className="mono cc__hint">Consommation par jour et par heure (illustratif)</span>
  } else if (ex === 'diverge') {
    body = vals.map((x, i) => { const d = x.v - 55; return <g key={x.n}><text x={160} y={24 + i * 31} textAnchor="end" className="cc__lbl">{x.n}</text>
      <rect x={d >= 0 ? 300 : 300 + d * 3} y={10 + i * 31} width={Math.abs(d) * 3} height={20} fill={d >= 0 ? good : bad} /><text x={d >= 0 ? 306 + d * 3 : 294 + d * 3} y={24 + i * 31} textAnchor={d >= 0 ? 'start' : 'end'} className="cc__val">{d > 0 ? '+' : ''}{d}</text></g> })
    body = <>{body}<line x1={300} x2={300} y1={4} y2={VH - 4} stroke="#14161a" /></>
  } else if (ex === 'bullet') {
    body = vals.slice(0, 4).map((x, i) => { const y = 20 + i * 52; return <g key={x.n}><text x={80} y={y + 18} textAnchor="end" className="cc__lbl">{x.n}</text>
      <rect x={90} y={y} width={400} height={28} fill="#eceef1" /><rect x={90} y={y} width={240} height={28} fill="#dfe2e6" />
      <rect x={90} y={y + 9} width={x.v * 4} height={10} fill={x.v >= 60 ? blue : bad} /><line x1={90 + 60 * 4} x2={90 + 60 * 4} y1={y + 3} y2={y + 25} stroke="#14161a" strokeWidth={3} /></g> })
  } else if (ex === 'kpi') {
    body = <g><text x={VW / 2} y={100} textAnchor="middle" className="cc__big">92,4 %</text><text x={VW / 2} y={140} textAnchor="middle" className="cc__lbl">Disponibilité du parc, novembre</text><text x={VW / 2} y={175} textAnchor="middle" className="cc__val" fill={good}>▲ +1,8 pt vs cible de 90,6 %</text></g>
  } else if (ex === 'choro' || ex === 'symbol') {
    const vs = Object.entries(REGIONS)
    const mx = Math.max(...vs.map(([, x]) => x.wind))
    return (
      <div className="cc__ex">
        <svg viewBox={`-10 -10 ${FR_W + 20} ${FR_H + 20}`} className="cc__map" role="img" aria-label="Exemple de carte">
          {vs.map(([n, x]) => <path key={n} d={x.d} fill={ex === 'choro' ? `color-mix(in oklab, var(--blue) ${Math.round(10 + (x.solar / 4500) * 90)}%, #fff)` : '#eceef1'} stroke="#fff" strokeWidth={1.5} />)}
          {ex === 'symbol' && vs.map(([n, x]) => { const bb = x.d.match(/M(-?\d+),(-?\d+)/); if (!bb) return null; return <circle key={n} cx={+bb[1] + 30} cy={+bb[2] + 30} r={4 + Math.sqrt(x.wind / mx) * 30} fill={blue} opacity={0.5} stroke={blue} /> })}
        </svg>
        <p className="mono cc__hint">{ex === 'choro' ? 'Solaire installé par région, fin 2024 (ODRÉ)' : 'Éolien installé par région, fin 2024 (ODRÉ) · position approximative'}</p>
      </div>
    )
  } else if (ex === 'sankey') {
    const src = [{ n: 'Nucléaire', v: 362, c: blue }, { n: 'Renouvelables', v: 150, c: good }, { n: 'Fossiles', v: 25, c: '#6b7280' }]
    const dst = [{ n: 'Consommation', v: 449 }, { n: 'Exportations', v: 89 }]
    const tot = 537, k = (VH - 30) / tot
    let ys = 10, yd = 10
    const yd0 = [10, 10 + dst[0].v * k + 10]
    const offs = [0, 0]
    body = <>{src.map((s) => {
      const h = s.v * k, y = ys; ys += h + 6
      const shareExp = s.v / tot * dst[1].v, shareCons = s.v - shareExp
      const parts = [shareCons, shareExp].map((pv, j) => { const hh = pv * k; const y1 = y + (j ? shareCons * k : 0); const y2 = yd0[j] + offs[j]; offs[j] += hh
        return <path key={j} d={`M110,${y1} C260,${y1} 260,${y2} 410,${y2} L410,${y2 + hh} C260,${y2 + hh} 260,${y1 + hh} 110,${y1 + hh} Z`} fill={s.c} opacity={0.35} /> })
      return <g key={s.n}><rect x={100} y={y} width={10} height={h} fill={s.c} /><text x={94} y={y + h / 2 + 4} textAnchor="end" className="cc__lbl">{s.n}</text>{parts}</g>
    })}{dst.map((d, j) => { const h = d.v * k; const y = j ? yd0[1] : yd; return <g key={d.n}><rect x={410} y={y} width={10} height={h} fill="#14161a" /><text x={426} y={y + h / 2 + 4} className="cc__lbl">{d.n}</text></g> })}</>
    ctl = <span className="mono cc__hint">Électricité française 2024, TWh, ordres de grandeur (RTE)</span>
  } else if (ex === 'table') {
    return (
      <div className="cc__ex">
        <table className="cc__table"><thead><tr><th>Site</th><th>Disponibilité</th><th>Écart à la cible</th></tr></thead>
          <tbody>{vals.map((x) => <tr key={x.n}><td>{x.n}</td><td><span className="cc__cellbar" style={{ width: `${x.v}%` }} />{x.v} %</td><td style={{ color: x.v >= 55 ? 'var(--good)' : 'var(--bad)' }}>{x.v >= 55 ? '▲' : '▼'} {Math.abs(x.v - 55)} pt</td></tr>)}</tbody></table>
      </div>
    )
  }
  return (
    <div className="cc__ex">
      <svg viewBox={`0 0 ${VW} ${VH}`} className="cc__svg" role="img" aria-label="Exemple interactif">{body}</svg>
      {ctl && <div className="cc__ctl">{ctl}</div>}
    </div>
  )
}

export default function ChartChooser() {
  const [goal, setGoal] = useState<Goal | null>(null)
  const [ans, setAns] = useState<Record<string, string>>({})
  const qs = goal ? FOLLOW[goal] : []
  const done = goal && qs.every((q) => ans[q.id])
  const recs = done ? recommend(goal!, ans) : []

  return (
    <div className="cc">
      <ol className="cc__steps">
        <li>
          <p className="cc__q">Que voulez-vous montrer ?</p>
          <div className="cc__opts">
            {GOALS.map((g) => <button key={g.id} type="button" className="cc__opt" aria-pressed={goal === g.id} onClick={() => { setGoal(g.id); setAns({}) }}><b>{g.label}</b><small>{g.hint}</small></button>)}
          </div>
        </li>
        {qs.map((q, i) => (i === 0 || ans[qs[i - 1].id]) && (
          <li key={q.id}>
            <p className="cc__q">{q.q}</p>
            <div className="cc__opts cc__opts--sm">
              {q.opts.map((o) => <button key={o.id} type="button" className="chip" aria-pressed={ans[q.id] === o.id} onClick={() => setAns((a) => ({ ...a, [q.id]: o.id }))}>{o.label}</button>)}
            </div>
          </li>
        ))}
      </ol>
      {recs.map((rc, i) => (
        <div key={rc.ex} className={`cc__rec${i ? ' is-alt' : ''}`}>
          <div className="cc__txt">
            <p className="mono">{i ? 'Alternative' : 'Recommandation'}</p>
            <h4>{rc.name}</h4>
            <p>{rc.why}</p>
            {rc.avoid && <p className="cc__avoid"><span className="mono">À éviter</span> {rc.avoid}</p>}
          </div>
          <Example ex={rc.ex} seed={7 + i} />
        </div>
      ))}
      {!goal && <p className="cc__hint mono">Trois questions au plus, une recommandation argumentée et un exemple à manipuler.</p>}
      <p className="cc__src">D’après les aide-mémoire de choix de graphiques (Andrew Abela, <a href="https://extremepresentation.com" target="_blank" rel="noreferrer">Extreme Presentation</a>), complétés des usages BI et des principes de <a href="https://www.storytellingwithdata.com" target="_blank" rel="noreferrer">Storytelling with Data</a>.</p>
    </div>
  )
}

