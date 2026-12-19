import type { ReactNode } from 'react'
import { fmt, path, rng } from '../lib/util'

// ────────────────────────────────────────────────────────────────
//  DIX-HUIT CENTRALES, DIX-HUIT LEÇONS DE DATAVISUALISATION.
//  Chaque site porte une question de maintenance et un avant / après
//  qui applique une leçon de Storytelling with Data (C. Nussbaumer
//  Knaflic, M. Cisneros, A. Velez). Les sites sont réels ; les chiffres
//  de maintenance sont fictifs, construits pour reproduire la forme
//  des problèmes rencontrés, jamais les valeurs d'EDF.
// ────────────────────────────────────────────────────────────────

export type Case = {
  site: string
  lesson: string
  idea: string
  question: string
  audience: string
  chart: { before: string; after: string }
  before: { title?: string; node: () => ReactNode }
  after: { takeaway: ReactNode; sub: string; node: () => ReactNode }
  changes: string[]
}

const W = 560, H = 280
const lin = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0)
/** Palette « par défaut » d'un tableur : ce que l'on obtient sans rien décider. */
const OLD = ['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47']
const Bad = ({ children }: { children: ReactNode }) => <span className="is-bad">{children}</span>
const Blue = ({ children }: { children: ReactNode }) => <span className="is-blue">{children}</span>

/** Cadre « avant » : fond gris, titre centré, légende, comme un graphique sorti du logiciel. */
function OldFrame({ title, legend, children, h = H }: { title?: string; legend?: { c: string; n: string }[]; children: ReactNode; h?: number }) {
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="lc__svg xo" role="img" aria-label={`Version avant${title ? ` : ${title}` : ''}`}>
      <rect x={0} y={0} width={W} height={h} className="xo__bg" />
      {title && <text x={W / 2} y={20} textAnchor="middle" className="xo__title">{title}</text>}
      {children}
      {legend && (
        <g transform={`translate(${W - 118} 40)`}>
          <rect x={-8} y={-12} width={120} height={legend.length * 16 + 10} className="xo__legend" />
          {legend.map((l, i) => (
            <g key={l.n} transform={`translate(0 ${i * 16})`}>
              <rect width={9} height={9} y={-8} fill={l.c} />
              <text x={14} className="xo__ax">{l.n}</text>
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}
const OldGrid = ({ ticks, y, x0 = 44, x1 = W - 140 }: { ticks: number[]; y: (v: number) => number; x0?: number; x1?: number }) => (
  <g>{ticks.map((t) => <g key={t}><line x1={x0} x2={x1} y1={y(t)} y2={y(t)} className="xo__grid" /><text x={x0 - 6} y={y(t) + 3} textAnchor="end" className="xo__ax">{t}</text></g>)}</g>
)

/* ════════ 1. Gravelines · concevoir pour l'action ════════ */
const KIT = [
  { n: 'Sans kit', d1: 41, curve: [100, 92, 80, 71, 64, 59, 57, 55] },
  { n: 'Kit standard', d1: 24, curve: [100, 96, 88, 81, 76, 72, 70, 69] },
  { n: 'Kit + revue à J−30', d1: 15, curve: [100, 98, 94, 90, 87, 85, 84, 84] },
]
function Waffle({ k, x, label, sub }: { k: number; x: number; label: string; sub: string }) {
  const s = 10, g = 2
  return (
    <g transform={`translate(${x} 52)`}>
      <text y={-20} className="xn__lbl xn__lbl--b">{label}</text>
      {Array.from({ length: 100 }, (_, i) => {
        const col = i % 10, row = Math.floor(i / 10)
        return <rect key={i} x={col * (s + g)} y={row * (s + g)} width={s} height={s} rx={1.5} className={i >= 100 - k ? 'xn__cell is-bad' : 'xn__cell'} />
      })}
      <text y={10 * (s + g) + 22} className="xn__big is-bad">{k}</text>
      <text x={34} y={10 * (s + g) + 22} className="xn__lbl">{sub}</text>
    </g>
  )
}

/* ════════ 2. Paluel · des graphiques simples ════════ */
const PONCT = [
  { n: 'Arrêt pour rechargement', a: 71, b: 66 },
  { n: 'Visite partielle', a: 64, b: 52 },
  { n: 'Visite décennale', a: 58, b: 31 },
  { n: 'Arrêt fortuit', a: 45, b: 43 },
  { n: 'Arrêt programmé court', a: 82, b: 79 },
]

/* ════════ 3. Cattenom · le dire avec des mots ════════ */
const DT = [
  { q: 'T1', s: [62, 22, 12, 4] }, { q: 'T2', s: [55, 23, 18, 4] }, { q: 'T3', s: [48, 23, 25, 4] },
]
const DT_N = ['Soldées', 'En cours', 'En attente de pièce', 'Bloquées (sûreté)']

/* ════════ 4. Flamanville · montrer où regarder ════════ */
const KPI4 = [
  { n: 'Ordres de travail ouverts', v: [412, 405, 398, 401, 390, 384, 379, 371, 366, 360, 355, 351], fmt: (v: number) => fmt(v) },
  { n: 'OT par réacteur', v: [137, 135, 133, 134, 130, 128, 126, 124, 122, 120, 118, 117], fmt: (v: number) => fmt(v) },
  { n: 'Backlog (OT > 90 jours)', v: [88, 86, 87, 85, 86, 84, 85, 87, 92, 96, 99, 101], fmt: (v: number) => fmt(v) },
  { n: 'Satisfaction des équipes /5', v: [3.9, 3.9, 3.8, 3.9, 3.8, 3.8, 3.7, 3.8, 3.7, 3.7, 3.6, 3.6], fmt: (v: number) => fmt(v, 1) },
]
function Spark({ v, x, y, w, h, hot, label, f }: { v: number[]; x: number; y: number; w: number; h: number; hot?: boolean; label: string; f: (v: number) => string }) {
  const lo = Math.min(...v), hi = Math.max(...v)
  const xs = lin(0, v.length - 1, 0, w), ys = lin(lo - (hi - lo) * 0.2, hi + (hi - lo) * 0.2, h, 0)
  const last = v[v.length - 1]
  return (
    <g transform={`translate(${x} ${y})`}>
      <text y={-10} className={hot ? 'xn__lbl xn__lbl--b is-blue' : 'xn__lbl'}>{label}</text>
      <path d={path(v.map((d, i) => [xs(i), ys(d)]))} className={hot ? 'xn__line is-hot' : 'xn__line'} />
      <circle cx={xs(v.length - 1)} cy={ys(last)} r={3} className={hot ? 'xn__dot is-hot' : 'xn__dot'} />
      <text x={xs(v.length - 1) + 8} y={ys(last) + 4} className={hot ? 'xn__val is-blue' : 'xn__val'}>{f(last)}</text>
    </g>
  )
}

/* ════════ 5. Tricastin · gagner de la place ════════ */
const HRS = [
  { n: 'Robinetterie', p: 1840, r: 1790 },
  { n: 'Machines tournantes', p: 1520, r: 1250 },
  { n: 'Électricité', p: 1260, r: 1220 },
  { n: 'Automatismes', p: 980, r: 960 },
  { n: 'Chaudronnerie', p: 870, r: 690 },
  { n: 'Logistique', p: 640, r: 630 },
]

/* ════════ 6. Bugey · trouver l'histoire ════════ */
const CAUSES = [
  { n: 'Pièce indisponible', v: 31 }, { n: 'Aléa technique', v: 24 }, { n: 'Contrôles réglementaires', v: 18 },
  { n: 'Coactivité sur le chantier', v: 11 }, { n: 'Débit ou température du Rhône', v: 9 }, { n: 'Autres', v: 7 },
]

/* ════════ 7. Chinon · justifier ses hypothèses ════════ */
const OBSO = [0, 38, 92, 151, 214, 268, 312, 347] // cumul de références traitées, par semestre
const OBSO_T = ['S1 23', 'S2 23', 'S1 24', 'S2 24', 'S1 25', 'S2 25', 'S1 26', 'S2 26', 'S1 27']

/* ════════ 8. Blayais · connaître son public ════════ */
const FORM = [
  { n: 'Ensemble', a: 82, b: 100, all: true },
  { n: 'Agents EDF', a: 91, b: 104 },
  { n: 'Prestataires', a: 80, b: 98 },
  { n: 'Alternants', a: 64, b: 95 },
]

/* ════════ 9. Civaux · planifier ════════ */
const VD = [
  { n: 'Études et dossiers', s: 0, e: 4, late: 0 },
  { n: 'Commande des pièces', s: 2, e: 7, late: 0 },
  { n: 'Réception et contrôle', s: 6, e: 9, late: 0 },
  { n: 'Formation des équipes', s: 7, e: 10, late: 1.5 },
  { n: 'Répétitions sur maquette', s: 9.5, e: 11, late: 0 },
]
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

/* ════════ 10. Cruas · du « quoi ? » au « et maintenant ? » ════════ */
const DELAI = [
  { n: 'Golfech', v: 2.1 }, { n: 'Saint-Alban', v: 2.4 }, { n: 'Tricastin', v: 2.9 }, { n: 'Cruas', v: 3.3 },
  { n: 'Bugey', v: 3.8 }, { n: 'Civaux', v: 4.1 }, { n: 'Chinon', v: 4.6 }, { n: 'Blayais', v: 5.2 },
]

/* ════════ 11. Dampierre · éviter les erreurs courantes ════════ */
const ORIG = [
  { y: 2021, s: [48, 30, 17, 5], tot: 9100 }, { y: 2022, s: [45, 29, 21, 5], tot: 9800 }, { y: 2023, s: [42, 28, 25, 5], tot: 10400 },
  { y: 2024, s: [38, 27, 30, 5], tot: 10200 }, { y: 2025, s: [36, 25, 34, 5], tot: 10900 },
]
const ORIG_N = ['Magasin du site', 'Magasin national', 'Fournisseur direct', 'Dépannage inter-sites']

/* ════════ 12. Saint-Laurent · optimiser sous contraintes ════════ */
const LIK = [
  { n: 'Je retrouve l’historique d’une pièce', v: [3, 5, 12, 45, 35] },
  { n: 'Les réservations sont fiables', v: [8, 12, 20, 40, 20] },
  { n: 'L’outil est simple à prendre en main', v: [10, 18, 22, 35, 15] },
  { n: 'Je gagne du temps chaque semaine', v: [22, 25, 23, 22, 8] },
]
const LIK_N = ['Pas du tout d’accord', 'Plutôt pas', 'Neutre', 'Plutôt d’accord', 'Tout à fait']

/* ════════ 14. Nogent · rapporter avec un but ════════ */
function weekly(seed: number, base: number, drift: number) {
  const r = rng(seed)
  let v = base
  return Array.from({ length: 22 }, (_, i) => { v = Math.max(0.6, v + (r() - 0.5) * 0.28 + drift * (i > 14 ? 1 : 0.15)); return +v.toFixed(2) })
}
const NC = { y23: weekly(3, 1.7, 0.01), y24: weekly(7, 1.45, 0.0), y25: weekly(12, 1.2, 0.07) }

/* ════════ 15. Penly · donner un visage aux données qualitatives ════════ */
const THEMES = [
  { n: 'Étiquetage et repérage', v: 23 }, { n: 'Délais de mise à disposition', v: 18 },
  { n: 'Accès au magasin en arrêt', v: 11 }, { n: 'Outils informatiques', v: 9 }, { n: 'Emballages', v: 6 },
]
const QUOTES = [
  'L’étiquette est sous le carton : on ouvre trois caisses avant de trouver la bonne.',
  'En arrêt, on fait la queue au guichet pendant que le chantier attend.',
  'Le code article SAP ne dit rien au monteur : il faut le libellé en clair.',
  'Les délais sont corrects, c’est l’information qui manque.',
  'Quand la pièce arrive, personne n’est prévenu.',
  'Un QR code sur chaque bac, ce serait déjà énorme.',
]

/* ════════ 16. Saint-Alban · le bon niveau de détail ════════ */
const TEMP = (() => {
  const r = rng(21)
  const pts: number[] = []
  for (let d = 0; d < 31; d++) {
    const base = 23.2 + 3.6 * Math.sin(((d - 4) / 31) * Math.PI) + (d > 17 && d < 25 ? 1.6 : 0)
    for (let k = 0; k < 144; k++) pts.push(base + 0.9 * Math.sin((k / 144) * Math.PI * 2 - 1.6) + (r() - 0.5) * 1.4)
  }
  return pts
})()
const TEMP_DAY = Array.from({ length: 31 }, (_, d) => {
  const s = TEMP.slice(d * 144, d * 144 + 144)
  return { m: s.reduce((a, v) => a + v, 0) / s.length, lo: Math.min(...s), hi: Math.max(...s) }
})
const SEUIL = 26

/* ════════ 17. Belleville · expliquer plutôt qu'un tableau de bord ════════ */
const FLOW = [
  { n: 'Début d’année', v: 64, k: 'total' }, { n: 'Embauches', v: 9, k: 'add' }, { n: 'Mobilités entrantes', v: 6, k: 'add' },
  { n: 'Départs en retraite', v: -11, k: 'sub' }, { n: 'Mutations', v: -7, k: 'sub' }, { n: 'Fin d’année', v: 61, k: 'total' },
]

/* ════════ 18. Chooz · valoriser son temps ════════ */
const AUDIT = {
  crit: ['Rangement', 'Étiquetage', 'Traçabilité', 'Sécurité', 'Propreté'],
  rows: [
    { n: 'Magasin général', v: [78, 71, 82, 88, 74] },
    { n: 'Magasin chaud', v: [52, 48, 66, 81, 57] },
    { n: 'Atelier robinetterie', v: [69, 63, 58, 77, 70] },
    { n: 'Zone de transit', v: [61, 55, 73, 84, 62] },
  ],
  target: 60,
}

export const CASES: Case[] = [
  {
    site: 'Gravelines',
    lesson: 'Explorer pour soi, expliquer pour les autres',
    idea: 'Les graphiques qui servent à trouver ne sont pas ceux qui servent à convaincre. Une courbe de survie aide l’analyste ; la direction a besoin de trois chiffres qu’elle peut répéter.',
    question: 'Le kit de préparation des arrêts réduit-il les dépassements de durée ?',
    audience: 'Comité de direction du site, cinq minutes en début de réunion',
    chart: { before: 'Courbes de survie', after: 'Gaufres (100 carrés)' },
    before: {
      title: 'P(non-dépassement) vs t',
      node: () => {
        const x = lin(0, 7, 50, W - 150), y = lin(50, 100, H - 40, 40)
        return (
          <OldFrame title="P(non-dépassement) vs t (sem.)" legend={KIT.map((k, i) => ({ c: OLD[i], n: k.n.replace('Kit + revue à J−30', 'Kit+J-30') }))}>
            <OldGrid ticks={[50, 60, 70, 80, 90, 100]} y={y} x0={50} x1={W - 150} />
            {KIT.map((k, i) => (
              <g key={k.n}>
                <path d={path(k.curve.map((v, j) => [x(j), y(v)]))} fill="none" stroke={OLD[i]} strokeWidth={2} />
                {k.curve.map((v, j) => <line key={j} x1={x(j)} x2={x(j)} y1={y(v) - 5} y2={y(v) + 5} stroke={OLD[(i + 3) % 6]} />)}
              </g>
            ))}
            {Array.from({ length: 8 }, (_, j) => <text key={j} x={x(j)} y={H - 24} textAnchor="middle" className="xo__ax">{j}</text>)}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <>La revue à J−30 <Blue>divise presque par trois</Blue> les arrêts qui dépassent leur durée prévue</>,
      sub: 'Sur 100 arrêts de chaque groupe, nombre de dépassements dès la première semaine',
      node: () => (
        <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Trois grilles de cent carrés">
          <Waffle k={41} x={20} label="Sans kit" sub="dépassent" />
          <Waffle k={24} x={205} label="Kit standard" sub="dépassent" />
          <Waffle k={15} x={390} label="Kit + revue à J−30" sub="dépassent" />
        </svg>
      ),
    },
    changes: [
      'Les courbes de survie et leurs barres d’erreur restent dans l’analyse : elles ont servi à trouver le résultat, pas à le dire.',
      'On ne garde que le moment qui compte pour la décision : la première semaine d’arrêt.',
      'La gaufre se lit sans formation : « sur 100 arrêts, 41 dépassent ».',
      'Des noms parlants à la place de « Traitement 1 » et « Traitement 2 ».',
    ],
  },
  {
    site: 'Paluel',
    lesson: 'Les graphiques simples d’abord',
    idea: 'Barres, lignes, pentes : une poignée de formes couvre l’essentiel des besoins. Le bon choix dépend de la comparaison à faire voir, ici deux dates.',
    question: 'Quels types d’arrêt ont perdu le plus de ponctualité depuis 2019 ?',
    audience: 'Direction de la maintenance, revue annuelle',
    chart: { before: 'Colonnes groupées avec légende', after: 'Graphique de pente' },
    before: {
      node: () => {
        const y = lin(0, 100, H - 70, 40), bw = 26
        return (
          <OldFrame title="Ponctualité des arrêts 2019 / 2024" legend={[{ c: OLD[0], n: '2019' }, { c: OLD[1], n: '2024' }]}>
            <OldGrid ticks={[0, 20, 40, 60, 80, 100]} y={y} />
            {PONCT.map((p, i) => {
              const x0 = 60 + i * 72
              return (
                <g key={p.n}>
                  <rect x={x0} y={y(p.a)} width={bw} height={y(0) - y(p.a)} fill={OLD[0]} />
                  <rect x={x0 + bw} y={y(p.b)} width={bw} height={y(0) - y(p.b)} fill={OLD[1]} />
                  <text x={x0 + bw / 2} y={y(p.a) - 3} textAnchor="middle" className="xo__ax">{p.a}%</text>
                  <text x={x0 + bw * 1.5} y={y(p.b) - 3} textAnchor="middle" className="xo__ax">{p.b}%</text>
                  <text x={x0 + bw} y={H - 52} className="xo__ax" textAnchor="end" transform={`rotate(-35 ${x0 + bw} ${H - 52})`}>{p.n}</text>
                </g>
              )
            })}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <>Les <Bad>visites décennales</Bad> ont perdu 27 points de ponctualité, bien plus que tous les autres arrêts</>,
      sub: 'Part des arrêts terminés à la date prévue, 2019 et 2024',
      node: () => {
        const y = lin(25, 90, H - 20, 20), xa = 190, xb = 370
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Graphique de pente 2019-2024">
            <text x={xa} y={12} textAnchor="middle" className="xn__ax">2019</text>
            <text x={xb} y={12} textAnchor="middle" className="xn__ax">2024</text>
            {PONCT.map((p) => {
              const hot = p.n === 'Visite décennale'
              return (
                <g key={p.n} className={hot ? 'is-hot' : ''}>
                  <line x1={xa} x2={xb} y1={y(p.a)} y2={y(p.b)} className={hot ? 'xn__line is-bad' : 'xn__line'} />
                  <circle cx={xa} cy={y(p.a)} r={3} className={hot ? 'xn__dot is-bad' : 'xn__dot'} />
                  <circle cx={xb} cy={y(p.b)} r={3} className={hot ? 'xn__dot is-bad' : 'xn__dot'} />
                  <text x={xa - 10} y={y(p.a) + 4} textAnchor="end" className={hot ? 'xn__lbl is-bad' : 'xn__lbl'}>{p.n} · {p.a} %</text>
                  <text x={xb + 10} y={y(p.b) + 4} className={hot ? 'xn__lbl xn__lbl--b is-bad' : 'xn__lbl'}>{p.b} %</text>
                </g>
              )
            })}
          </svg>
        )
      },
    },
    changes: [
      'Deux dates seulement : la pente montre l’évolution d’un seul coup d’œil, sans aller-retour vers une légende.',
      'Étiquettes posées au bout des lignes, légende supprimée.',
      'Tout en gris sauf la série qui porte le message.',
      'Le titre dit la conclusion au lieu de décrire les axes.',
    ],
  },
  {
    site: 'Cattenom',
    lesson: 'Le dire avec des mots',
    idea: 'Un graphique sans titre d’action laisse chacun choisir sa conclusion. Les mots disent quoi regarder ; le visuel le prouve.',
    question: 'Pourquoi les demandes de travaux s’accumulent-elles ?',
    audience: 'Réunion hebdomadaire des chefs de chantier',
    chart: { before: 'Colonnes empilées et légende', after: 'Colonnes empilées, une seule série en couleur' },
    before: {
      node: () => {
        const y = lin(0, 100, H - 50, 34), bw = 70
        return (
          <OldFrame title="DT par statut" legend={DT_N.map((n, i) => ({ c: OLD[i], n: n.replace(' (sûreté)', '') }))}>
            <OldGrid ticks={[0, 25, 50, 75, 100]} y={y} />
            {DT.map((d, i) => {
              let acc = 0
              return (
                <g key={d.q}>
                  {d.s.map((v, j) => { const y0 = acc; acc += v; return <rect key={j} x={80 + i * 110} y={y(acc)} width={bw} height={y(y0) - y(acc)} fill={OLD[j]} /> })}
                  <text x={80 + i * 110 + bw / 2} y={H - 34} textAnchor="middle" className="xo__ax">{d.q}</text>
                </g>
              )
            })}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <>Au T3, <Blue>une demande sur quatre attend une pièce</Blue> : deux fois plus qu’au T1</>,
      sub: 'Répartition des demandes de travaux par statut, en % du total du trimestre',
      node: () => {
        const y = lin(0, 100, H - 30, 14), bw = 78
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Colonnes empilées, attente de pièce en bleu">
            {DT.map((d, i) => {
              let acc = 0
              return (
                <g key={d.q}>
                  {d.s.map((v, j) => {
                    const y0 = acc; acc += v
                    const hot = j === 2
                    return (
                      <g key={j}>
                        <rect x={60 + i * 120} y={y(acc) + 1} width={bw} height={y(y0) - y(acc) - 1} className={hot ? 'xn__bar is-hot' : 'xn__bar'} style={{ opacity: hot ? 1 : 0.35 + j * 0.12 }} />
                        {hot && <text x={60 + i * 120 + bw / 2} y={(y(acc) + y(y0)) / 2 + 4} textAnchor="middle" className="xn__in">{v} %</text>}
                      </g>
                    )
                  })}
                  <text x={60 + i * 120 + bw / 2} y={H - 12} textAnchor="middle" className="xn__ax">{d.q}</text>
                </g>
              )
            })}
            {(() => {
              let acc = 0
              return DT[2].s.map((v, j) => { const y0 = acc; acc += v; return <text key={j} x={60 + 2 * 120 + bw + 12} y={(y(acc) + y(y0)) / 2 + 4} className={j === 2 ? 'xn__lbl xn__lbl--b is-blue' : 'xn__lbl'}>{DT_N[j]}</text> })
            })()}
          </svg>
        )
      },
    },
    changes: [
      'Un titre qui répond à « et alors ? » à la place de « DT par statut ».',
      'Les statuts sont nommés à droite des colonnes : plus de légende à déchiffrer.',
      'La couleur est réservée au statut qui demande une action, les autres passent en dégradé de gris.',
      'Seules les valeurs utiles sont écrites.',
    ],
  },
  {
    site: 'Flamanville',
    lesson: 'Montrer où regarder',
    idea: 'Quand tout est mis en valeur, rien ne l’est. La couleur, la taille et la position guident l’œil vers le seul indicateur qui bouge.',
    question: 'Le mois de septembre a-t-il été normal ?',
    audience: 'Revue mensuelle de performance',
    chart: { before: 'Quatre courbes de même poids', after: 'Petits multiples, un seul indicateur en couleur' },
    before: {
      node: () => (
        <OldFrame title="Indicateurs clés maintenance">
          {KPI4.map((k, i) => {
            const cx = (i % 2) * 270 + 30, cy = Math.floor(i / 2) * 120 + 50
            const lo = Math.min(...k.v), hi = Math.max(...k.v)
            const xs = lin(0, 11, cx, cx + 230), ys = lin(lo, hi, cy + 80, cy + 10)
            return (
              <g key={k.n}>
                <rect x={cx - 6} y={cy - 6} width={242} height={100} className="xo__legend" />
                <text x={cx} y={cy + 6} className="xo__title" style={{ fontSize: 10 }}>{k.n}</text>
                <path d={path(k.v.map((v, j) => [xs(j), ys(v)]))} fill="none" stroke={OLD[i]} strokeWidth={2} />
                {k.v.map((v, j) => <circle key={j} cx={xs(j)} cy={ys(v)} r={2.5} fill={OLD[i]} />)}
              </g>
            )
          })}
        </OldFrame>
      ),
    },
    after: {
      takeaway: <>Un mois normal, sauf <Blue>le backlog : +16 % depuis mai</Blue>, à surveiller</>,
      sub: 'Indicateurs de maintenance, octobre 2025 à septembre 2026',
      node: () => (
        <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Quatre petites courbes">
          {KPI4.map((k, i) => <Spark key={k.n} v={k.v} x={(i % 2) * 280 + 10} y={Math.floor(i / 2) * 130 + 40} w={200} h={70} hot={i === 2} label={k.n} f={k.fmt} />)}
        </svg>
      ),
    },
    changes: [
      'Les quatre indicateurs restent, mais trois passent en gris : ils sont dans la norme.',
      'Le seul indicateur qui dérive prend la couleur et la place du haut du titre.',
      'Les cadres, les marqueurs à chaque point et les couleurs arbitraires disparaissent.',
      'La dernière valeur est écrite au bout de chaque courbe.',
    ],
  },
  {
    site: 'Tricastin',
    lesson: 'Gagner de la place, garder le sens',
    idea: 'Deux barres côte à côte doublent la hauteur et la lecture. Superposer le réalisé sur le prévu dit la même chose en moitié moins d’espace.',
    question: 'Quelles spécialités ont tenu leurs heures de maintenance prévues ?',
    audience: 'Chefs de service, préparation du prochain arrêt',
    chart: { before: 'Barres groupées prévu / réalisé', after: 'Barres superposées (type bullet)' },
    before: {
      node: () => {
        const x = lin(0, 2000, 130, W - 140), bh = 13
        return (
          <OldFrame title="Heures prévues vs réalisées" legend={[{ c: OLD[0], n: 'Prévu' }, { c: OLD[1], n: 'Réalisé' }]}>
            {[0, 500, 1000, 1500, 2000].map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1={34} y2={H - 26} className="xo__grid" /><text x={x(t)} y={H - 12} textAnchor="middle" className="xo__ax">{t}</text></g>)}
            {HRS.map((h, i) => (
              <g key={h.n} transform={`translate(0 ${40 + i * 37})`}>
                <text x={124} y={bh + 4} textAnchor="end" className="xo__ax">{h.n}</text>
                <rect x={x(0)} width={x(h.p) - x(0)} height={bh} fill={OLD[0]} />
                <rect x={x(0)} y={bh} width={x(h.r) - x(0)} height={bh} fill={OLD[1]} />
              </g>
            ))}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <><Bad>Deux spécialités sur six</Bad> ont réalisé moins de 90 % de leurs heures prévues</>,
      sub: 'Heures de maintenance prévues (gris clair) et réalisées (barre fine), dernier arrêt',
      node: () => {
        const x = lin(0, 2000, 150, W - 60)
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Barres réalisé sur prévu">
            {HRS.map((h, i) => {
              const ok = h.r / h.p >= 0.9
              return (
                <g key={h.n} transform={`translate(0 ${16 + i * 42})`}>
                  <text x={140} y={15} textAnchor="end" className={ok ? 'xn__lbl' : 'xn__lbl xn__lbl--b is-bad'}>{h.n}</text>
                  <rect x={x(0)} width={x(h.p) - x(0)} height={22} className="xn__ghost" />
                  <rect x={x(0)} y={7} width={x(h.r) - x(0)} height={8} className={ok ? 'xn__bar' : 'xn__bar is-bad'} />
                  <text x={x(h.p) + 6} y={15} className={ok ? 'xn__val' : 'xn__val is-bad'}>{Math.round((h.r / h.p) * 100)} %</text>
                </g>
              )
            })}
          </svg>
        )
      },
    },
    changes: [
      'Le prévu devient un fond clair, le réalisé une barre fine posée dessus : l’écart se voit sans comparer deux barres.',
      'Plus de légende : la forme suffit, expliquée dans le sous-titre.',
      'Le rouge ne marque que les spécialités sous le seuil de 90 %.',
      'Le taux de réalisation remplace l’axe gradué.',
    ],
  },
  {
    site: 'Bugey',
    lesson: 'Trouver l’histoire avant le graphique',
    idea: 'Un camembert à six parts montre qu’il y a des causes. Une barre triée montre laquelle traiter en premier, et le titre dit pourquoi elle compte.',
    question: 'Qu’est-ce qui prolonge les arrêts de tranche ?',
    audience: 'Comité de pilotage logistique',
    chart: { before: 'Camembert à six parts', after: 'Barres horizontales triées' },
    before: {
      node: () => {
        let a0 = -Math.PI / 2
        const cx = 190, cy = 150, r = 100
        return (
          <OldFrame title="Causes de prolongation des arrêts" legend={CAUSES.map((c, i) => ({ c: OLD[i], n: c.n.length > 16 ? c.n.slice(0, 15) + '…' : c.n }))}>
            {CAUSES.map((c, i) => {
              const a1 = a0 + (c.v / 100) * Math.PI * 2
              const d = `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`
              const am = (a0 + a1) / 2
              a0 = a1
              return <g key={c.n}><path d={d} fill={OLD[i]} stroke="#fff" /><text x={cx + r * 0.68 * Math.cos(am)} y={cy + r * 0.68 * Math.sin(am) + 4} textAnchor="middle" className="xo__ax" fill="#fff">{c.v}%</text></g>
            })}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <><Blue>Un jour d’arrêt perdu sur trois</Blue> attend une pièce : la première cause est logistique, pas technique</>,
      sub: 'Jours de prolongation des arrêts par cause, en % du total, 2023 à 2025',
      node: () => {
        const x = lin(0, 35, 200, W - 50)
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Barres triées des causes">
            {CAUSES.map((c, i) => (
              <g key={c.n} transform={`translate(0 ${14 + i * 43})`}>
                <text x={190} y={18} textAnchor="end" className={i === 0 ? 'xn__lbl xn__lbl--b is-blue' : 'xn__lbl'}>{c.n}</text>
                <rect x={x(0)} width={x(c.v) - x(0)} height={26} className={i === 0 ? 'xn__bar is-hot' : 'xn__bar'} />
                <text x={x(c.v) - 8} y={18} textAnchor="end" className="xn__in">{c.v} %</text>
              </g>
            ))}
          </svg>
        )
      },
    },
    changes: [
      'Le camembert oblige à comparer des angles ; les barres alignées comparent des longueurs, ce que l’œil fait bien.',
      'Tri décroissant : le rang se lit sans effort.',
      'Les étiquettes sont à côté des barres, les valeurs dedans.',
      'L’histoire tient en une phrase et nomme l’action possible : sécuriser les pièces critiques.',
    ],
  },
  {
    site: 'Chinon',
    lesson: 'Justifier ses hypothèses',
    idea: 'Un pourcentage d’avancement rassure. Une projection au rythme actuel, face au rythme nécessaire, montre si la cible est encore réaliste.',
    question: 'Le programme de traitement de l’obsolescence tiendra-t-il sa cible de 450 références ?',
    audience: 'Direction du site, arbitrage de moyens',
    chart: { before: 'Colonnes cumulées « 77 % atteint »', after: 'Courbe réalisée, projection et rythme nécessaire' },
    before: {
      node: () => {
        const y = lin(0, 450, H - 46, 40), bw = 40
        return (
          <OldFrame title="Avancement programme obsolescence : 77 % !">
            <OldGrid ticks={[0, 100, 200, 300, 400]} y={y} x1={W - 30} />
            {OBSO.slice(1).map((v, i) => (
              <g key={i}>
                <rect x={70 + i * 64} y={y(v)} width={bw} height={y(0) - y(v)} fill={i === 6 ? OLD[5] : OLD[0]} />
                <text x={70 + i * 64 + bw / 2} y={y(v) - 4} textAnchor="middle" className="xo__ax">{v}</text>
                <text x={70 + i * 64 + bw / 2} y={H - 30} textAnchor="middle" className="xo__ax">{OBSO_T[i + 1]}</text>
              </g>
            ))}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <>Au rythme actuel, <Bad>il manquera une soixantaine de références</Bad> fin 2026 : revoir la cible ou renforcer l’équipe</>,
      sub: 'Références obsolètes traitées, cumul par semestre, cible 450 fin 2026',
      node: () => {
        const x = lin(0, 8, 40, W - 190), y = lin(0, 480, H - 30, 10)
        const pace = (OBSO[7] - OBSO[5]) / 2
        const proj = OBSO[7] + pace
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Courbe d'avancement et projection">
            <line x1={x(0)} x2={x(8)} y1={y(450)} y2={y(450)} className="xn__target" />
            <text x={x(8) + 6} y={y(450) + 4} className="xn__val xn__lbl--b">cible 450</text>
            <path d={path(OBSO.map((v, i) => [x(i), y(v)]))} className="xn__line is-hot" />
            <path d={path([[x(7), y(OBSO[7])], [x(8), y(proj)]])} className="xn__line is-hot is-dash" />
            <path d={path([[x(7), y(OBSO[7])], [x(8), y(450)]])} className="xn__line is-dash" />
            <circle cx={x(8)} cy={y(proj)} r={3.5} className="xn__dot is-bad" />
            <text x={x(8) + 6} y={y(proj) + 4} className="xn__val is-bad">≈ {Math.round(proj)} au rythme actuel</text>
            <text x={x(7) - 6} y={y(OBSO[7]) - 10} textAnchor="end" className="xn__lbl xn__lbl--b is-blue">aujourd’hui : {OBSO[7]}</text>
            <text x={x(8) + 6} y={y(450) + 18} className="xn__val">rythme nécessaire : ×2,6</text>
            {OBSO_T.map((t, i) => i % 2 === 0 && <text key={t} x={x(i)} y={H - 10} textAnchor="middle" className="xn__ax">{t}</text>)}
          </svg>
        )
      },
    },
    changes: [
      'Le « 77 % » ne dit pas si l’objectif est encore atteignable : on trace le rythme réel et le rythme nécessaire.',
      'L’hypothèse est écrite : le rythme des deux derniers semestres se maintient.',
      'Les pointillés distinguent clairement le réalisé du projeté.',
      'Le titre propose deux options à arbitrer, au lieu d’un satisfecit.',
    ],
  },
  {
    site: 'Blayais',
    lesson: 'Connaître son public',
    idea: 'Les 27 courbes individuelles intéressent le formateur. Le directeur veut savoir si la formation marche, et pour qui.',
    question: 'La formation à l’habilitation améliore-t-elle les connaissances des intervenants ?',
    audience: 'Directeur du site, décision de généraliser',
    chart: { before: 'Lignes individuelles et marqueurs', after: 'Graphique en haltères (dot plot connecté)' },
    before: {
      node: () => {
        const r = rng(9)
        const y = lin(40, 120, H - 40, 34)
        return (
          <OldFrame title="Score avant / après par participant" legend={['Agent', 'Prestataire', 'Alternant'].map((n, i) => ({ c: OLD[i], n }))}>
            <OldGrid ticks={[40, 60, 80, 100, 120]} y={y} />
            {Array.from({ length: 27 }, (_, i) => {
              const g = i % 3, a = [91, 80, 64][g] + (r() - 0.5) * 30, b = [104, 98, 95][g] + (r() - 0.5) * 20
              return <g key={i}><line x1={120} x2={300} y1={y(a)} y2={y(b)} stroke={OLD[g]} /><circle cx={120} cy={y(a)} r={3} fill={OLD[g]} /><rect x={297} y={y(b) - 3} width={6} height={6} fill={OLD[g]} /></g>
            })}
            <text x={120} y={H - 22} textAnchor="middle" className="xo__ax">Avant</text>
            <text x={300} y={H - 22} textAnchor="middle" className="xo__ax">Après</text>
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <>La formation fait gagner <Blue>18 points</Blue> en moyenne, et <Blue>31 aux alternants</Blue> : à généraliser</>,
      sub: 'Score moyen au test d’habilitation (sur 120), avant et après la formation',
      node: () => {
        const x = lin(55, 110, 150, W - 40)
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Haltères avant après">
            <text x={x(FORM[0].a)} y={20} textAnchor="middle" className="xn__ax">avant</text>
            <text x={x(FORM[0].b)} y={20} textAnchor="middle" className="xn__ax is-blue">après</text>
            {FORM.map((f, i) => (
              <g key={f.n} transform={`translate(0 ${54 + i * 54})`}>
                <text x={140} y={4} textAnchor="end" className={f.all ? 'xn__lbl xn__lbl--b' : 'xn__lbl'}>{f.n}</text>
                <line x1={x(f.a)} x2={x(f.b)} className="xn__dumb" />
                <circle cx={x(f.a)} r={6} className="xn__dot" />
                <circle cx={x(f.b)} r={6} className="xn__dot is-hot" />
                <text x={x(f.a)} y={-11} textAnchor="middle" className="xn__val">{f.a}</text>
                <text x={x(f.b)} y={-11} textAnchor="middle" className="xn__val is-blue">{f.b}</text>
                <text x={(x(f.a) + x(f.b)) / 2} y={18} textAnchor="middle" className="xn__val">+{f.b - f.a}</text>
              </g>
            ))}
          </svg>
        )
      },
    },
    changes: [
      'On agrège : la moyenne d’ensemble, puis par population, au lieu de 27 trajectoires.',
      'L’haltère montre en même temps le niveau et le gain.',
      'La légende devient l’en-tête des colonnes « avant / après ».',
      'Le titre porte la recommandation : généraliser.',
    ],
  },
  {
    site: 'Civaux',
    lesson: 'Planifier pour réussir',
    idea: 'Un plan se raconte mieux qu’il ne se liste. Une ligne « aujourd’hui » et une seule barre en rouge suffisent à poser la bonne question.',
    question: 'Sommes-nous prêts pour la visite décennale de novembre ?',
    audience: 'Comité de préparation de l’arrêt',
    chart: { before: 'Tableau de tâches par mois', after: 'Diagramme de Gantt avec repère du jour' },
    before: {
      node: () => (
        <div className="xo-table" role="img" aria-label="Version avant : tableau de planning">
          <p className="xo-table__t">Planning préparation VD3 – V4.2</p>
          <table>
            <thead><tr><th>Tâche</th>{MONTHS.map((m) => <th key={m}>{m.slice(0, 3)}</th>)}</tr></thead>
            <tbody>{VD.map((t) => <tr key={t.n}><td>{t.n}</td>{MONTHS.map((m, i) => <td key={m} className={i >= Math.floor(t.s) && i < Math.ceil(t.e + t.late) ? 'is-x' : ''}>{i >= Math.floor(t.s) && i < Math.ceil(t.e + t.late) ? 'X' : ''}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ),
    },
    after: {
      takeaway: <>La formation des équipes a <Bad>six semaines de retard</Bad> : faut-il décaler le démarrage de l’arrêt ?</>,
      sub: 'Préparation de la visite décennale, 2026',
      node: () => {
        const x = lin(0, 12, 170, W - 20), today = 8.3
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Diagramme de Gantt">
            {MONTHS.map((m, i) => <text key={m} x={x(i + 0.5)} y={16} textAnchor="middle" className="xn__ax">{m.charAt(0).toUpperCase()}</text>)}
            {VD.map((t, i) => (
              <g key={t.n} transform={`translate(0 ${34 + i * 42})`}>
                <text x={160} y={17} textAnchor="end" className={t.late ? 'xn__lbl xn__lbl--b is-bad' : 'xn__lbl'}>{t.n}</text>
                <rect x={x(t.s)} width={x(t.e) - x(t.s)} height={24} rx={3} className={t.e < today ? 'xn__bar' : 'xn__bar is-hot'} style={{ opacity: t.e < today ? 0.45 : 1 }} />
                {t.late > 0 && <rect x={x(t.e)} width={x(t.e + t.late) - x(t.e)} height={24} rx={3} className="xn__bar is-bad is-hatch" />}
              </g>
            ))}
            <line x1={x(today)} x2={x(today)} y1={24} y2={H - 14} className="xn__today" />
            <text x={x(today)} y={H - 2} textAnchor="middle" className="xn__val">aujourd’hui</text>
            <line x1={x(10.5)} x2={x(10.5)} y1={24} y2={H - 14} className="xn__target" />
            <text x={x(10.5) + 4} y={H - 2} className="xn__val">arrêt</text>
          </svg>
        )
      },
    },
    changes: [
      'Les croix du tableau deviennent des barres : la durée et le chevauchement se voient.',
      'Une ligne « aujourd’hui » sépare le fait du reste à faire ; le passé passe en clair.',
      'Le retard est la seule zone rouge, collée à la tâche concernée.',
      'Le titre pose la question à trancher en réunion.',
    ],
  },
  {
    site: 'Cruas',
    lesson: 'Passer du « quoi ? » au « et maintenant ? »',
    idea: 'Constater un rang ne suffit pas. Montrer l’écart à la place du dessus transforme un classement en objectif atteignable.',
    question: 'Comment Cruas peut-il progresser au classement des délais de mise à disposition ?',
    audience: 'Équipe logistique du site',
    chart: { before: 'Classement en tableau', after: 'Barres triées et écart au rang suivant' },
    before: {
      node: () => (
        <div className="xo-table" role="img" aria-label="Version avant : classement">
          <p className="xo-table__t">Classement délai moyen MAD pièces (j)</p>
          <table><thead><tr><th>Rang</th><th>Site</th><th>Délai (j)</th></tr></thead>
            <tbody>{DELAI.map((d, i) => <tr key={d.n}><td>{i + 1}</td><td>{d.n}</td><td>{fmt(d.v, 1)}</td></tr>)}</tbody></table>
        </div>
      ),
    },
    after: {
      takeaway: <>Cruas est 4e, à <Blue>0,4 jour</Blue> de la 3e place : quelles actions pour passer devant Tricastin d’ici l’été ?</>,
      sub: 'Délai moyen de mise à disposition d’une pièce, en jours (plus court = mieux), sites du Sud-Est et de l’Ouest',
      node: () => {
        const x = lin(0, 5.6, 110, W - 60)
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Barres des délais">
            {DELAI.map((d, i) => {
              const hot = d.n === 'Cruas'
              return (
                <g key={d.n} transform={`translate(0 ${10 + i * 33})`}>
                  <text x={100} y={16} textAnchor="end" className={hot ? 'xn__lbl xn__lbl--b is-blue' : 'xn__lbl'}>{d.n}</text>
                  <rect x={x(0)} width={x(d.v) - x(0)} height={22} className={hot ? 'xn__bar is-hot' : 'xn__bar'} />
                  <text x={x(d.v) + 6} y={16} className={hot ? 'xn__val is-blue' : 'xn__val'}>{fmt(d.v, 1)} j</text>
                  {hot && <path d={`M${x(DELAI[i - 1].v)},-6 L${x(DELAI[i - 1].v)},4 M${x(DELAI[i - 1].v)},-1 L${x(d.v)},-1 M${x(d.v)},-6 L${x(d.v)},4`} className="xn__gap" />}
                </g>
              )
            })}
          </svg>
        )
      },
    },
    changes: [
      'Le classement devient visuel : les écarts entre sites se voient, pas seulement l’ordre.',
      'Cruas est le seul site en couleur ; le reste du parc sert de contexte.',
      'L’écart à la place du dessus est dessiné : c’est l’objectif.',
      'Le titre se termine par une question qui lance la discussion.',
    ],
  },
  {
    site: 'Dampierre',
    lesson: 'Éviter les pièges courants',
    idea: 'Deux axes verticaux laissent croire à des croisements qui n’existent pas. Deux graphiques alignés disent chacun une seule chose.',
    question: 'D’où viennent les pièces livrées sur le site ?',
    audience: 'Responsable approvisionnement, revue annuelle',
    chart: { before: 'Colonnes empilées et courbe sur double axe', after: 'Deux graphiques alignés, une part mise en avant' },
    before: {
      node: () => {
        const y = lin(0, 12000, H - 46, 40), y2 = lin(0, 100, H - 46, 40), bw = 46
        return (
          <OldFrame title="Pièces livrées par origine et volume" legend={[...ORIG_N.map((n, i) => ({ c: OLD[i], n: n.length > 16 ? n.slice(0, 15) + '…' : n })), { c: '#000', n: 'Total (axe sec.)' }]}>
            <OldGrid ticks={[0, 4000, 8000, 12000]} y={y} x0={54} />
            {[0, 50, 100].map((t) => <text key={t} x={W - 132} y={y2(t) + 3} className="xo__ax">{t}%</text>)}
            {ORIG.map((o, i) => {
              let acc = 0
              return <g key={o.y}>{o.s.map((v, j) => { const a0 = acc; acc += v; return <rect key={j} x={70 + i * 66} y={y2(acc)} width={bw} height={y2(a0) - y2(acc)} fill={OLD[j]} /> })}<text x={70 + i * 66 + bw / 2} y={H - 30} textAnchor="middle" className="xo__ax">{o.y}</text></g>
            })}
            <path d={path(ORIG.map((o, i) => [70 + i * 66 + bw / 2, y(o.tot)]))} fill="none" stroke="#000" strokeWidth={2.5} />
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <>Les commandes en direct au fournisseur ont <Blue>doublé leur part en cinq ans</Blue> : 34 % des pièces livrées</>,
      sub: 'À gauche : pièces livrées par an. À droite : part de chaque origine, en %',
      node: () => {
        const x1 = lin(2021, 2025, 30, 200), y1 = lin(8000, 11500, H - 40, 50)
        const x2 = lin(2021, 2025, 270, 380), y2 = lin(0, 50, H - 40, 50)
        const ly = ORIG_N.map((_, j) => ({ j, y: y2(ORIG[4].s[j]) + 4 })).sort((a, b) => a.y - b.y)
        ly.forEach((l, k) => { if (k && l.y - ly[k - 1].y < 15) l.y = ly[k - 1].y + 15 })
        const lyOf = (j: number) => ly.find((l) => l.j === j)!.y
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Deux graphiques alignés">
            <text x={30} y={24} className="xn__lbl xn__lbl--b">Volume total</text>
            <path d={path(ORIG.map((o) => [x1(o.y), y1(o.tot)]))} className="xn__line" />
            {ORIG.map((o) => <text key={o.y} x={x1(o.y)} y={H - 18} textAnchor="middle" className="xn__ax">{String(o.y).slice(2)}</text>)}
            <text x={x1(2021)} y={y1(ORIG[0].tot) + 18} className="xn__val">{fmt(ORIG[0].tot)}</text>
            <text x={x1(2025)} y={y1(ORIG[4].tot) - 10} textAnchor="end" className="xn__val">{fmt(ORIG[4].tot)}</text>
            <text x={270} y={24} className="xn__lbl xn__lbl--b">Part par origine</text>
            {ORIG_N.map((n, j) => {
              const hot = j === 2
              const pts = ORIG.map((o) => [x2(o.y), y2(o.s[j])] as [number, number])
              return (
                <g key={n}>
                  <path d={path(pts)} className={hot ? 'xn__line is-hot' : 'xn__line'} />
                  <text x={x2(2025) + 8} y={lyOf(j)} className={hot ? 'xn__lbl xn__lbl--b is-blue' : 'xn__lbl'}>{n} {ORIG[4].s[j]} %</text>
                </g>
              )
            })}
            {ORIG.map((o) => <text key={o.y + 'b'} x={x2(o.y)} y={H - 18} textAnchor="middle" className="xn__ax">{String(o.y).slice(2)}</text>)}
          </svg>
        )
      },
    },
    changes: [
      'Plus de double axe : chaque grandeur a son propre graphique, sur sa propre échelle.',
      'Les parts deviennent des lignes : l’évolution de chaque origine se suit sans empiler.',
      'Une seule ligne en couleur, celle qui change la stratégie d’approvisionnement.',
      'Étiquettes directes à droite, légende supprimée.',
    ],
  },
  {
    site: 'Saint-Laurent',
    lesson: 'Faire mieux avec les contraintes',
    idea: 'Le modèle de diapositive impose ses couleurs ? On garde le cadre et on joue sur l’ordre, le centrage et l’intensité.',
    question: 'Le nouvel outil de réservation des pièces convainc-il les préparateurs ?',
    audience: 'Équipe projet SI, bilan à six mois',
    chart: { before: 'Barres 100 % à cinq couleurs', after: 'Barres divergentes centrées sur le neutre' },
    before: {
      node: () => {
        const x = lin(0, 100, 210, W - 140)
        const C = ['#c00000', '#ff0000', '#ffc000', '#92d050', '#00b050']
        return (
          <OldFrame title="Enquête outil réservation (N=40)" legend={LIK_N.map((n, i) => ({ c: C[i], n: n.length > 16 ? n.slice(0, 15) + '…' : n }))}>
            {LIK.map((l, i) => {
              let acc = 0
              return (
                <g key={l.n} transform={`translate(0 ${50 + i * 52})`}>
                  <text x={204} y={16} textAnchor="end" className="xo__ax">{l.n.length > 34 ? l.n.slice(0, 33) + '…' : l.n}</text>
                  {l.v.map((v, j) => { const a0 = acc; acc += v; return <g key={j}><rect x={x(a0)} width={x(acc) - x(a0)} height={24} fill={C[j]} /><text x={(x(a0) + x(acc)) / 2} y={16} textAnchor="middle" className="xo__ax">{v}%</text></g> })}
                </g>
              )
            })}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <>L’outil convainc sur <Blue>la traçabilité</Blue>, pas encore sur <Bad>le temps gagné</Bad></>,
      sub: 'Réponses de 40 préparateurs, en % : désaccord à gauche, accord à droite, neutre au centre',
      node: () => {
        const x = lin(-60, 100, 220, W - 20), c = x(0)
        const tone = ['xn__lk is-n2', 'xn__lk is-n1', 'xn__lk is-0', 'xn__lk is-p1', 'xn__lk is-p2']
        const sorted = [...LIK].sort((a, b) => (b.v[3] + b.v[4]) - (a.v[3] + a.v[4]))
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Barres divergentes">
            <text x={x(-30)} y={22} textAnchor="middle" className="xn__ax is-bad">désaccord</text>
            <text x={x(45)} y={22} textAnchor="middle" className="xn__ax is-blue">accord</text>
            {sorted.map((l, i) => {
              const neg = l.v[0] + l.v[1] + l.v[2] / 2
              let acc = -neg
              return (
                <g key={l.n} transform={`translate(0 ${40 + i * 56})`}>
                  <text x={210} y={18} textAnchor="end" className="xn__lbl">{l.n}</text>
                  {l.v.map((v, j) => { const a0 = acc; acc += v; return <rect key={j} x={x(a0)} width={x(acc) - x(a0)} height={28} className={tone[j]} /> })}
                  <text x={x(acc) + 6} y={18} className="xn__val is-blue">{l.v[3] + l.v[4]} %</text>
                </g>
              )
            })}
            <line x1={c} x2={c} y1={30} y2={H - 10} className="xn__axis" />
          </svg>
        )
      },
    },
    changes: [
      'Les barres divergent autour du neutre : on lit d’un coup le solde favorable ou défavorable.',
      'Deux familles de teintes seulement, plus intenses aux extrêmes, au lieu de cinq couleurs vives.',
      'Les questions sont triées par adhésion.',
      'Un seul chiffre écrit par ligne : le total d’accord.',
    ],
  },
  {
    site: 'Golfech',
    lesson: 'Le fond avant la forme',
    idea: 'Une infographie décorée impressionne et ne se retient pas. Un grand chiffre et une phrase restent dans les têtes.',
    question: 'Quelle part du stock de pièces peut être revue ?',
    audience: 'Direction financière, revue du stock',
    chart: { before: 'Entonnoir décoratif', after: 'Grand chiffre et entonnoir sobre' },
    before: {
      node: () => {
        const steps = [['Références en stock', '12 400'], ['Sans mouvement > 3 ans', '7 900'], ['Sans mouvement > 5 ans', '5 300'], ['Non critiques', '3 700']]
        return (
          <OldFrame title="ANALYSE STOCK DORMANT">
            <defs><linearGradient id="xo-grad" x1="0" x2="1"><stop offset="0" stopColor="#7030a0" /><stop offset="1" stopColor="#00b0f0" /></linearGradient></defs>
            {steps.map(([n, v], i) => {
              const w0 = 400 - i * 80, w1 = 400 - (i + 1) * 80, y0 = 40 + i * 56
              return <g key={n}><path d={`M${(W - w0) / 2},${y0} L${(W + w0) / 2},${y0} L${(W + w1) / 2},${y0 + 50} L${(W - w1) / 2},${y0 + 50} Z`} fill="url(#xo-grad)" opacity={0.85 - i * 0.12} stroke="#fff" strokeWidth={2} /><text x={W / 2} y={y0 + 22} textAnchor="middle" className="xo__ax" fill="#fff" style={{ fontWeight: 700 }}>{v}</text><text x={W / 2} y={y0 + 36} textAnchor="middle" className="xo__ax" fill="#fff">{n}</text></g>
            })}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: <><Blue>3 700 références</Blue> dorment depuis cinq ans et ne sont pas critiques : 30 % du stock peut être revu</>,
      sub: 'Nombre de références en stock, filtres successifs',
      node: () => {
        const rows = [['Références en stock', 12400], ['Sans mouvement depuis 3 ans', 7900], ['Sans mouvement depuis 5 ans', 5300], ['… et non critiques pour la sûreté', 3700]] as const
        const x = lin(0, 12400, 230, W - 70)
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Entonnoir en barres">
            <text x={20} y={66} className="xn__huge is-blue">30 %</text>
            <text x={20} y={90} className="xn__lbl">du stock à revoir</text>
            {rows.map(([n, v], i) => (
              <g key={n} transform={`translate(0 ${120 + i * 38})`}>
                <text x={220} y={17} textAnchor="end" className={i === 3 ? 'xn__lbl xn__lbl--b is-blue' : 'xn__lbl'}>{n}</text>
                <rect x={x(0)} width={x(v) - x(0)} height={24} className={i === 3 ? 'xn__bar is-hot' : 'xn__bar'} style={{ opacity: i === 3 ? 1 : 0.3 + i * 0.12 }} />
                <text x={x(v) + 6} y={17} className={i === 3 ? 'xn__val is-blue' : 'xn__val'}>{fmt(v)}</text>
              </g>
            ))}
          </svg>
        )
      },
    },
    changes: [
      'Les dégradés, les trapèzes et les capitales disparaissent : ils prenaient la place du message.',
      'Le chiffre qui compte est écrit en grand, avec sa phrase.',
      'L’entonnoir devient une suite de barres à l’échelle : les volumes sont vrais.',
      'Les libellés sont complets et lisibles, à gauche.',
    ],
  },
  {
    site: 'Nogent',
    lesson: 'Rapporter avec un but',
    idea: 'Un rapport hebdomadaire doit dire en une seconde si cette semaine est normale. Le contexte des années passées passe derrière, l’objectif devant.',
    question: 'Les non-conformités à la réception des pièces sont-elles sous contrôle ?',
    audience: 'Rapport hebdomadaire qualité, lu seul par e-mail',
    chart: { before: 'Trois courbes de même poids', after: 'Année en cours mise en avant, objectif visible' },
    before: {
      node: () => {
        const x = lin(0, 21, 50, W - 140), y = lin(0.5, 2.6, H - 40, 36)
        return (
          <OldFrame title="Taux NC réception hebdo" legend={[{ c: OLD[0], n: '2023' }, { c: OLD[1], n: '2024' }, { c: OLD[2], n: '2025' }]}>
            <OldGrid ticks={[0.5, 1, 1.5, 2, 2.5]} y={y} x0={50} />
            {[NC.y23, NC.y24, NC.y25].map((s, k) => (
              <g key={k}><path d={path(s.map((v, i) => [x(i), y(v)]))} fill="none" stroke={OLD[k]} strokeWidth={1.6} />{s.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={2.4} fill={OLD[k]} />)}</g>
            ))}
            {[0, 5, 10, 15, 21].map((i) => <text key={i} x={x(i)} y={H - 24} textAnchor="middle" className="xo__ax">S{i + 1}</text>)}
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: (() => { const l = NC.y25[21]; return <>Semaine 22 : <Bad>{fmt(l, 2)} % de non-conformités</Bad>, au plus haut de l’année et {fmt(l - 1.5, 1)} point au-dessus de l’objectif</> })(),
      sub: 'Pièces non conformes à la réception, en % des lignes reçues, par semaine',
      node: () => {
        const x = lin(0, 21, 30, W - 110), y = lin(0.5, 2.6, H - 24, 14)
        const l = NC.y25[21]
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Courbes hebdomadaires">
            <rect x={x(0)} y={y(1.5)} width={x(21) - x(0)} height={y(0.5) - y(1.5)} className="xn__okband" />
            <text x={x(0) + 6} y={y(1.5) + 14} className="xn__val is-good">objectif : 1,5 % ou moins</text>
            <path d={path(NC.y23.map((v, i) => [x(i), y(v)]))} className="xn__line is-ghost" />
            <path d={path(NC.y24.map((v, i) => [x(i), y(v)]))} className="xn__line is-ghost" />
            <text x={x(21) + 6} y={y(NC.y23[21]) + 4} className="xn__val">2023</text>
            <text x={x(21) + 6} y={y(NC.y24[21]) + 4} className="xn__val">2024</text>
            <path d={path(NC.y25.map((v, i) => [x(i), y(v)]))} className="xn__line is-hot is-thick" />
            <circle cx={x(21)} cy={y(l)} r={4} className="xn__dot is-bad" />
            <text x={x(21) + 8} y={y(l) + 4} className="xn__lbl xn__lbl--b is-bad">2025 · {fmt(l, 2)} %</text>
            {[0, 5, 10, 15, 21].map((i) => <text key={i} x={x(i)} y={H - 6} textAnchor="middle" className="xn__ax">S{i + 1}</text>)}
          </svg>
        )
      },
    },
    changes: [
      'Les années passées restent, en gris fin : c’est le contexte.',
      'L’année en cours est épaisse et colorée ; la dernière semaine est marquée et écrite.',
      'L’objectif devient une zone verte : on voit tout de suite si l’on en sort.',
      'Lu seul par e-mail, le titre fait tout le travail.',
    ],
  },
  {
    site: 'Penly',
    lesson: 'Donner un visage aux données qualitatives',
    idea: 'Les verbatims ont un pouvoir que les chiffres n’ont pas, à condition de les compter, puis d’en choisir deux.',
    question: 'Que disent les magasiniers du fonctionnement du magasin pendant les arrêts ?',
    audience: 'Projet de nouveau magasin (futur site EPR2)',
    chart: { before: 'Mur de verbatims', after: 'Thèmes comptés et deux citations' },
    before: {
      node: () => (
        <div className="xo-wall" role="img" aria-label="Version avant : texte des verbatims">
          <p className="xo-table__t">Retours magasiniers (enquête)</p>
          <p>{QUOTES.concat(QUOTES.slice(0, 4)).map((q) => `« ${q} »`).join(' ')}</p>
        </div>
      ),
    },
    after: {
      takeaway: <><Blue>L’étiquetage</Blue> revient dans un commentaire sur trois : c’est la priorité du futur magasin</>,
      sub: 'Thèmes cités dans 67 commentaires libres (une même réponse peut en citer plusieurs)',
      node: () => {
        const x = lin(0, 25, 210, 360)
        return (
          <div className="lc__qual">
            <svg viewBox={`0 0 380 ${THEMES.length * 34 + 10}`} className="lc__svg" role="img" aria-label="Thèmes comptés">
              {THEMES.map((t, i) => (
                <g key={t.n} transform={`translate(0 ${6 + i * 34})`}>
                  <text x={200} y={16} textAnchor="end" className={i === 0 ? 'xn__lbl xn__lbl--b is-blue' : 'xn__lbl'}>{t.n}</text>
                  <rect x={x(0)} width={x(t.v) - x(0)} height={22} className={i === 0 ? 'xn__bar is-hot' : 'xn__bar'} />
                  <text x={x(t.v) + 5} y={16} className="xn__val">{t.v}</text>
                </g>
              ))}
            </svg>
            <div className="lc__quotes">
              <blockquote>« {QUOTES[0]} »</blockquote>
              <blockquote>« {QUOTES[5]} »</blockquote>
            </div>
          </div>
        )
      },
    },
    changes: [
      'Les commentaires sont codés par thème et comptés : on sait ce qui revient le plus.',
      'Deux citations seulement, choisies parce qu’elles illustrent le premier thème et proposent une solution.',
      'Les citations sont grandes, au même niveau que le graphique.',
      'Le titre relie la donnée à la décision : le futur magasin.',
    ],
  },
  {
    site: 'Saint-Alban',
    lesson: 'Le bon niveau de détail',
    idea: 'Quatre mille points toutes les dix minutes, c’est du bruit. La moyenne du jour et sa plage suffisent, et une annotation explique mieux qu’un point de plus.',
    question: 'Combien de jours le Rhône a-t-il dépassé le seuil d’alerte cet été ?',
    audience: 'Direction du site, retour d’expérience de l’été',
    chart: { before: 'Mesure brute toutes les 10 minutes', after: 'Moyenne et plage par jour, seuil annoté' },
    before: {
      node: () => {
        const x = lin(0, TEMP.length - 1, 50, W - 20), y = lin(19, 31, H - 30, 34)
        return (
          <OldFrame title="T° Rhône aval (pas 10 min) - juillet">
            <OldGrid ticks={[20, 22, 24, 26, 28, 30]} y={y} x0={50} x1={W - 20} />
            <path d={path(TEMP.filter((_, i) => i % 2 === 0).map((v, i) => [x(i * 2), y(v)]))} fill="none" stroke={OLD[0]} strokeWidth={0.6} />
          </OldFrame>
        )
      },
    },
    after: {
      takeaway: (() => { const n = TEMP_DAY.filter((d) => d.m > SEUIL).length; return <>Le Rhône a dépassé le seuil d’alerte <Bad>{n} jours</Bad> en juillet : la puissance a dû être modulée</> })(),
      sub: 'Température de l’eau en aval du site, moyenne et plage de chaque jour, juillet (°C, seuil illustratif)',
      node: () => {
        const x = lin(0, 30, 40, W - 90), y = lin(19, 31, H - 24, 14)
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Moyenne quotidienne et plage">
            <path d={`${path(TEMP_DAY.map((d, i) => [x(i), y(d.hi)]))} L${TEMP_DAY.map((_, i) => `${x(30 - i)},${y(TEMP_DAY[30 - i].lo)}`).join(' L')} Z`} className="xn__range" />
            <line x1={x(0)} x2={x(30)} y1={y(SEUIL)} y2={y(SEUIL)} className="xn__target is-bad" />
            <text x={x(30) + 6} y={y(SEUIL) + 4} className="xn__val is-bad">seuil {SEUIL} °C</text>
            <path d={path(TEMP_DAY.map((d, i) => [x(i), y(d.m)]))} className="xn__line is-hot is-thick" />
            {TEMP_DAY.map((d, i) => d.m > SEUIL && <circle key={i} cx={x(i)} cy={y(d.m)} r={3.5} className="xn__dot is-bad" />)}
            <text x={x(21)} y={y(29.8)} textAnchor="middle" className="xn__lbl">canicule du 18 au 25</text>
            {[0, 9, 19, 30].map((i) => <text key={i} x={x(i)} y={H - 6} textAnchor="middle" className="xn__ax">{i + 1} juil.</text>)}
          </svg>
        )
      },
    },
    changes: [
      'On agrège au jour : la tendance apparaît, le bruit de mesure disparaît.',
      'La plage minimum-maximum reste en fond, pour ne pas cacher les pointes.',
      'Le seuil est tracé ; les jours au-dessus sont marqués un par un.',
      'Une annotation nomme l’épisode au lieu d’ajouter des données.',
    ],
  },
  {
    site: 'Belleville',
    lesson: 'Expliquer avec une histoire, pas un tableau de bord',
    idea: 'Le tableau de bord sert à explorer. Pour expliquer, on part du total, on ajoute, on retire, et on arrive à la conclusion.',
    question: 'Pourquoi l’équipe de préparation se réduit-elle ?',
    audience: 'Direction des ressources humaines du site',
    chart: { before: 'Tableau de bord à quatre graphiques', after: 'Cascade (waterfall)' },
    before: {
      node: () => (
        <OldFrame title="Dashboard RH préparation">
          {['Effectif', 'Embauches', 'Départs', 'Mobilités'].map((n, i) => {
            const cx = (i % 2) * 270 + 30, cy = Math.floor(i / 2) * 118 + 40
            const r = rng(30 + i)
            return (
              <g key={n}>
                <rect x={cx - 6} y={cy - 4} width={244} height={104} className="xo__legend" />
                <text x={cx} y={cy + 10} className="xo__title" style={{ fontSize: 10 }}>{n}</text>
                {Array.from({ length: 12 }, (_, j) => { const h = 10 + r() * 60; return <rect key={j} x={cx + j * 19} y={cy + 92 - h} width={13} height={h} fill={OLD[i]} /> })}
              </g>
            )
          })}
        </OldFrame>
      ),
    },
    after: {
      takeaway: <>Les <Bad>départs en retraite</Bad> ne sont plus compensés : l’équipe perd trois préparateurs en un an</>,
      sub: 'Effectif des préparateurs maintenance, du 1er janvier au 31 décembre',
      node: () => {
        const y = lin(0, 80, H - 40, 20), bw = 60
        let run = 0
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="lc__svg" role="img" aria-label="Cascade de l'effectif">
            {FLOW.map((f, i) => {
              let y0: number, y1: number
              if (f.k === 'total') { y0 = 0; y1 = f.v; run = f.v } else { y0 = run; y1 = run + f.v; run = y1 }
              const top = Math.max(y0, y1), bot = Math.min(y0, y1)
              const cls = f.k === 'total' ? 'xn__bar' : f.k === 'add' ? 'xn__bar is-hot' : 'xn__bar is-bad'
              return (
                <g key={f.n}>
                  <rect x={30 + i * 86} y={y(top)} width={bw} height={y(bot) - y(top)} className={cls} style={{ opacity: f.k === 'total' ? 0.55 : 1 }} />
                  <text x={30 + i * 86 + bw / 2} y={y(top) - 6} textAnchor="middle" className={f.k === 'sub' ? 'xn__val is-bad' : f.k === 'add' ? 'xn__val is-blue' : 'xn__val'}>{f.k === 'add' ? '+' : ''}{f.v}</text>
                  <text x={30 + i * 86 + bw / 2} y={H - 18} textAnchor="middle" className="xn__ax">{(() => { const w = f.n.split(' '); const k = Math.ceil(w.length / 2); return [w.slice(0, k).join(' '), w.slice(k).join(' ')].filter(Boolean).map((t, j) => <tspan key={j} x={30 + i * 86 + bw / 2} dy={j ? 12 : 0}>{t}</tspan>) })()}</text>
                </g>
              )
            })}
          </svg>
        )
      },
    },
    changes: [
      'Quatre graphiques sans lien deviennent un seul raisonnement : début, entrées, sorties, fin.',
      'Bleu pour ce qui s’ajoute, rouge pour ce qui part.',
      'Chaque mouvement est chiffré sur sa barre.',
      'En réunion, la cascade se construit barre par barre, au rythme du récit.',
    ],
  },
  {
    site: 'Chooz',
    lesson: 'Valoriser son temps',
    idea: 'Pas le temps de refaire un graphique ? Nettoyer le tableau et colorer les seules cellules hors cible prend dix minutes et change tout.',
    question: 'Quels magasins ont réussi leur audit qualité ?',
    audience: 'Revue trimestrielle, préparée en une heure',
    chart: { before: 'Tableau brut', after: 'Tableau épuré, écarts en couleur' },
    before: {
      node: () => (
        <div className="xo-table" role="img" aria-label="Version avant : tableau d'audit">
          <p className="xo-table__t">Résultats audit magasins T1</p>
          <table><thead><tr><th>Zone</th>{AUDIT.crit.map((c) => <th key={c}>{c}</th>)}<th>Moyenne</th></tr></thead>
            <tbody>{AUDIT.rows.map((r) => <tr key={r.n}><td>{r.n}</td>{r.v.map((v, i) => <td key={i}>{fmt(v, 2)}</td>)}<td>{fmt(r.v.reduce((a, b) => a + b, 0) / r.v.length, 2)}</td></tr>)}</tbody></table>
        </div>
      ),
    },
    after: {
      takeaway: <>Le <Bad>magasin chaud</Bad> passe sous la cible sur trois critères sur cinq : un plan d’action est nécessaire</>,
      sub: `Score d’audit par zone et par critère, sur 100, cible ${AUDIT.target}`,
      node: () => (
        <table className="xn-table">
          <thead><tr><th />{AUDIT.crit.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{AUDIT.rows.map((r) => {
            const fails = r.v.filter((v) => v < AUDIT.target).length
            return (
              <tr key={r.n} className={fails >= 2 ? 'is-focus' : ''}>
                <th>{r.n}</th>
                {r.v.map((v, i) => <td key={i} className={v < AUDIT.target ? 'is-bad' : ''}>{v}</td>)}
              </tr>
            )
          })}</tbody>
        </table>
      ),
    },
    changes: [
      'Les décimales et la colonne « moyenne » partent : elles n’aident pas à décider.',
      'Bordures et quadrillage supprimés, chiffres alignés.',
      'Seules les cellules sous la cible sont colorées, et la ligne qui pose problème est mise en avant.',
      'Quand le temps manque, ce nettoyage rapide vaut mieux qu’un graphique bâclé.',
    ],
  },
]
