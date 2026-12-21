import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { fmt, gauss, rng } from '../lib/util'
import { reduced } from '../lib/motion'

// ────────────────────────────────────────────────────────────────
//  Chiffrer un parking équipé de bornes sans historique.
//  Six éléments de chantier. Pour chacun, on choisit comment son coût
//  peut varier (la « loi »), puis on tire 5 000 chantiers au hasard.
//  Ordres de grandeur publics du marché français, pas les lois
//  calibrées sur les données réelles (confidentielles).
// ────────────────────────────────────────────────────────────────

type Kind = 'norm' | 'unif' | 'tri' | 'logn' | 'bern' | 'zero'
type Opt = { kind: Kind; p: number[] }
type Part = { id: string; name: string; qty: string; what: string; art: ReactNode; range: [number, number]; opts: Opt[]; best: Kind; why: string }

const LAWS: Record<Kind, { name: string; short: string; plain: string }> = {
  norm: { name: 'Loi normale', short: 'Autour d’un prix', plain: 'Le coût tourne autour d’un prix habituel. Les écarts sont petits et aussi fréquents au-dessus qu’en dessous : une cloche symétrique.' },
  unif: { name: 'Loi uniforme', short: 'Entre min et max', plain: 'On ne connaît que le minimum et le maximum. Toutes les valeurs entre les deux ont autant de chances : un plateau.' },
  tri: { name: 'Loi triangulaire', short: 'Bas, probable, haut', plain: 'Trois chiffres qu’un expert donne sans hésiter : le moins cher, le plus courant, le pire. Le pic tombe sur le plus courant.' },
  logn: { name: 'Loi log-normale', short: 'Dérape vers le haut', plain: 'Jamais négatif, et les mauvaises surprises tirent vers le haut : souvent un peu plus que prévu, parfois beaucoup plus. Une longue traîne à droite.' },
  bern: { name: 'Loi de Bernoulli', short: 'Arrive ou pas', plain: 'Deux issues seulement : rien du tout, ou une grosse facture. Ici, environ 3 chances sur 10 que ça tombe.' },
  zero: { name: 'Ignorer le risque', short: 'On l’oublie', plain: 'On ne le compte pas : 0 € à chaque chantier. C’est ce que fait souvent un chiffrage rapide.' },
}

function draw(o: Opt, r: () => number): number {
  const p = o.p
  switch (o.kind) {
    case 'norm': return Math.max(0, p[0] + p[1] * gauss(r))
    case 'unif': return p[0] + (p[1] - p[0]) * r()
    case 'tri': {
      const [a, c, b] = p, u = r(), f = (c - a) / (b - a)
      return u < f ? a + Math.sqrt(u * (b - a) * (c - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - c))
    }
    case 'logn': return p[0] * Math.exp(p[1] * gauss(r) - (p[1] * p[1]) / 2)
    case 'bern': return r() < p[0] ? p[1] * Math.exp(0.35 * gauss(r) - 0.06) : 0
    case 'zero': return 0
  }
}
const mean = (o: Opt) => { const r = rng(3); let s = 0; for (let i = 0; i < 4000; i++) s += draw(o, r); return s / 4000 }

/* ─────────────── Les six éléments, dessinés ─────────────── */
const Defs = () => (
  <defs>
    <linearGradient id="pc-metal" x1="0" x2="1"><stop offset="0" stopColor="#f4f5f7" /><stop offset="0.55" stopColor="#d9dce2" /><stop offset="1" stopColor="#b9bdc6" /></linearGradient>
    <linearGradient id="pc-dark" x1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4c53" /><stop offset="1" stopColor="#2b2c30" /></linearGradient>
    <linearGradient id="pc-wood" x1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9a866" /><stop offset="1" stopColor="#a8743a" /></linearGradient>
    <linearGradient id="pc-soil" x1="0" x2="0" y2="1"><stop offset="0" stopColor="#9b7650" /><stop offset="1" stopColor="#6e5136" /></linearGradient>
    <linearGradient id="pc-paper" x1="0" x2="1" y2="1"><stop offset="0" stopColor="#2f6fd6" /><stop offset="1" stopColor="#1d4fa8" /></linearGradient>
    <radialGradient id="pc-glow"><stop offset="0" stopColor="#5ad1ff" /><stop offset="1" stopColor="#5ad1ff" stopOpacity="0" /></radialGradient>
    <filter id="pc-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#2b2c30" floodOpacity="0.22" /></filter>
  </defs>
)

const ArtBorne = (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <Defs />
    <rect width="240" height="170" fill="#ebe7df" />
    {Array.from({ length: 8 }, (_, j) => Array.from({ length: 7 }, (_, i) => <rect key={`${i}-${j}`} x={i * 40 - (j % 2) * 20} y={j * 22} width="38" height="20" rx="2" fill="#e2ddd3" />))}
    <rect x="0" y="150" width="240" height="20" fill="#9a9a9a" />
    <g filter="url(#pc-sh)">
      <rect x="44" y="22" width="76" height="104" rx="14" fill="url(#pc-metal)" />
      <rect x="54" y="32" width="56" height="58" rx="8" fill="url(#pc-dark)" />
      <circle cx="82" cy="52" r="14" fill="url(#pc-glow)" opacity="0.7" />
      <circle cx="82" cy="52" r="8" fill="none" stroke="#5ad1ff" strokeWidth="2.5" />
      <rect x="64" y="74" width="36" height="7" rx="3.5" fill="#3d3f45" />
      <rect x="64" y="74" width="22" height="7" rx="3.5" fill="#3fd07a" />
      <circle cx="82" cy="108" r="11" fill="#2b2c30" />
      {[[-4, -3], [4, -3], [-6, 3], [0, 4], [6, 3], [-2, -7], [2, -7]].map(([x, y], i) => <circle key={i} cx={82 + x} cy={108 + y} r="1.3" fill="#9aa0aa" />)}
    </g>
    <path d="M120 84 C 160 84, 175 100, 170 120 C 165 140, 135 150, 150 160" fill="none" stroke="#2b2c30" strokeWidth="7" strokeLinecap="round" />
    <rect x="132" y="60" width="18" height="30" rx="5" fill="url(#pc-dark)" />
    <rect x="160" y="40" width="58" height="30" rx="6" fill="#fff" opacity="0.92" />
    <text x="189" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2b2c30">7,4 kW</text>
    <text x="189" y="65" textAnchor="middle" fontSize="7" fill="#6b6d74">TYPE 2</text>
  </svg>
)

const ArtCable = (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <Defs />
    <rect width="240" height="170" fill="#e9eef2" />
    <ellipse cx="120" cy="156" rx="100" ry="9" fill="#2b2c30" opacity="0.12" />
    <g filter="url(#pc-sh)">
      <circle cx="104" cy="86" r="64" fill="#8a5d2c" />
      <rect x="104" y="22" width="28" height="128" fill="#2b2c30" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1="104" x2="132" y1={30 + i * 14} y2={30 + i * 14} stroke="#4b4d54" strokeWidth="2" />)}
      <circle cx="132" cy="86" r="64" fill="url(#pc-wood)" />
      <circle cx="132" cy="86" r="50" fill="none" stroke="#8a5d2c" strokeWidth="1" opacity="0.5" />
      <circle cx="132" cy="86" r="34" fill="none" stroke="#8a5d2c" strokeWidth="1" opacity="0.5" />
      <circle cx="132" cy="86" r="11" fill="#6e4a22" />
      {[30, 100, 170, 240, 310].map((a) => <circle key={a} cx={132 + 24 * Math.cos((a * Math.PI) / 180)} cy={86 + 24 * Math.sin((a * Math.PI) / 180)} r="3" fill="#6e4a22" />)}
    </g>
    <path d="M196 120 C 210 140, 214 150, 228 150" fill="none" stroke="#2b2c30" strokeWidth="9" strokeLinecap="round" />
    <circle cx="214" cy="56" r="20" fill="#2b2c30" />
    <circle cx="207" cy="50" r="5.5" fill="#c77a2b" stroke="#8a4f17" strokeWidth="1.5" />
    <circle cx="221" cy="50" r="5.5" fill="#3a6fd8" stroke="#1d4fa8" strokeWidth="1.5" />
    <circle cx="207" cy="63" r="5.5" fill="#6b4a2a" stroke="#3d2a17" strokeWidth="1.5" />
    <circle cx="221" cy="63" r="5.5" fill="#d8c53a" stroke="#3fae55" strokeWidth="2.5" />
    <text x="214" y="96" textAnchor="middle" fontSize="7.5" fill="#6b6d74">coupe 5G10</text>
  </svg>
)

const ArtTrench = (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <Defs />
    <rect width="240" height="34" fill="#cfe3f3" />
    <rect y="34" width="240" height="136" fill="url(#pc-soil)" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 53) % 240} cy={52 + ((i * 37) % 110)} r={1 + (i % 3)} fill="#5b432c" opacity="0.5" />)}
    <rect y="34" width="240" height="12" fill="#3a3b40" />
    {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 31) % 240} cy={37 + (i % 4) * 2.5} r="0.9" fill="#77797f" />)}
    <path d="M86 46 L92 150 L148 150 L154 46 Z" fill="#e8d6a8" />
    <line x1="88" x2="152" y1="82" y2="82" stroke="#d23c3c" strokeWidth="2.5" strokeDasharray="5 3" />
    <circle cx="120" cy="128" r="14" fill="#d23c3c" />
    <circle cx="120" cy="128" r="9" fill="#2b2c30" />
    <circle cx="120" cy="128" r="4" fill="#c77a2b" />
    <circle cx="186" cy="110" r="16" fill="#8f949c" stroke="#6b6d74" strokeWidth="3" />
    <circle cx="186" cy="110" r="9" fill="#5b5e66" />
    <path d="M42 96 l12 -20 l12 20 z" fill="#f2b705" stroke="#2b2c30" strokeWidth="1.5" />
    <text x="54" y="93" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2b2c30">!</text>
    <text x="186" y="143" textAnchor="middle" fontSize="7.5" fill="#f4ede0">réseau imprévu</text>
    <text x="120" y="78" textAnchor="middle" fontSize="7" fill="#7a2020">grillage avertisseur</text>
  </svg>
)

const ArtBoard = (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <Defs />
    <rect width="240" height="170" fill="#e6e8ec" />
    <g filter="url(#pc-sh)">
      <rect x="40" y="14" width="160" height="146" rx="8" fill="url(#pc-metal)" />
      <rect x="50" y="24" width="140" height="126" rx="4" fill="#f7f8fa" stroke="#c9ccd3" />
    </g>
    {[0, 1, 2].map((row) => (
      <g key={row}>
        <rect x="56" y={40 + row * 38} width="128" height="5" fill="#b9bdc6" />
        {Array.from({ length: row === 0 ? 5 : 7 }, (_, i) => {
          const w = row === 0 && i === 0 ? 34 : 16, x = 58 + (row === 0 ? (i === 0 ? 0 : 36 + (i - 1) * 18) : i * 18)
          return (
            <g key={i}>
              <rect x={x} y={30 + row * 38} width={w} height="26" rx="2" fill="#fff" stroke="#c9ccd3" />
              <rect x={x + w / 2 - 3} y={35 + row * 38} width="6" height="9" rx="1.5" fill={row === 0 && i === 0 ? '#d23c3c' : '#2b2c30'} />
              {row === 0 && i === 0 && <circle cx={x + 26} cy={50} r="2.5" fill="#f2b705" />}
            </g>
          )
        })}
      </g>
    ))}
    {[70, 95, 120, 145, 170].map((x, i) => <path key={x} d={`M${x} 150 L${x} 166`} stroke={['#c77a2b', '#3a6fd8', '#6b4a2a', '#2b2c30', '#3fae55'][i]} strokeWidth="5" />)}
  </svg>
)

const ArtGrid = (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <Defs />
    <rect width="240" height="170" fill="#e3ecf4" />
    <rect y="140" width="240" height="30" fill="#b8b2a6" />
    <path d="M0 30 Q 60 44 120 30 T 240 30" fill="none" stroke="#2b2c30" strokeWidth="2" />
    <rect x="16" y="20" width="6" height="122" fill="#7d6a55" />
    <g filter="url(#pc-sh)">
      <rect x="70" y="40" width="100" height="104" rx="6" fill="#c9cfc6" />
      <rect x="70" y="40" width="100" height="14" rx="6" fill="#aab3a7" />
      <rect x="82" y="62" width="76" height="70" rx="4" fill="#dfe4dc" stroke="#9aa396" />
      <rect x="94" y="72" width="52" height="24" rx="3" fill="#2b2c30" />
      <text x="120" y="88" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#7cf0a0">36 kVA</text>
      <circle cx="104" cy="114" r="6" fill="#fff" stroke="#9aa396" />
      <circle cx="136" cy="114" r="6" fill="#fff" stroke="#9aa396" />
    </g>
    <path d="M190 52 l-14 26 h12 l-8 24 l22 -32 h-12 l10 -18 z" fill="#f2b705" stroke="#2b2c30" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M170 128 L240 128" stroke="#2b2c30" strokeWidth="4" strokeDasharray="8 5" />
    <text x="206" y="122" textAnchor="middle" fontSize="7.5" fill="#2b2c30">vers le réseau</text>
  </svg>
)

const ArtStudy = (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <Defs />
    <rect width="240" height="170" fill="#ece6da" />
    <g filter="url(#pc-sh)" transform="rotate(-4 120 85)">
      <rect x="34" y="20" width="160" height="124" rx="3" fill="url(#pc-paper)" />
      {Array.from({ length: 12 }, (_, i) => <line key={`v${i}`} x1={34 + i * 14} x2={34 + i * 14} y1="20" y2="144" stroke="#fff" strokeOpacity="0.09" />)}
      {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1="34" x2="194" y1={20 + i * 14} y2={20 + i * 14} stroke="#fff" strokeOpacity="0.09" />)}
      <rect x="48" y="34" width="132" height="60" fill="none" stroke="#fff" strokeWidth="1.5" />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={68 + i * 20} x2={68 + i * 20} y1="34" y2="58" stroke="#fff" strokeWidth="1" />)}
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={74 + i * 20} y="40" width="8" height="5" fill="#f2b705" />)}
      <path d="M58 104 L58 86 L178 86" fill="none" stroke="#f2b705" strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="48" y="100" width="20" height="14" fill="none" stroke="#fff" />
      <text x="58" y="110" textAnchor="middle" fontSize="6" fill="#fff">TD</text>
      <rect x="132" y="112" width="58" height="26" fill="#fff" fillOpacity="0.12" stroke="#fff" />
      <text x="161" y="123" textAnchor="middle" fontSize="6" fill="#fff">IRVE · PLAN</text>
      <text x="161" y="132" textAnchor="middle" fontSize="5.5" fill="#fff" opacity="0.8">indice B</text>
    </g>
    <g transform="rotate(14 190 120)">
      <circle cx="190" cy="120" r="26" fill="none" stroke="#c0392b" strokeWidth="3" opacity="0.85" />
      <circle cx="190" cy="120" r="20" fill="none" stroke="#c0392b" strokeWidth="1" opacity="0.85" />
      <text x="190" y="123" textAnchor="middle" fontSize="8" fontWeight="800" fill="#c0392b" opacity="0.9">CONFORME</text>
    </g>
    <rect x="20" y="140" width="96" height="7" rx="3.5" transform="rotate(-18 20 140)" fill="#f2b705" />
    <path d="M20 140 l-8 5 l9 2 z" transform="rotate(-18 20 140)" fill="#2b2c30" />
  </svg>
)

const PARTS: Part[] = [
  {
    id: 'bornes', name: 'Les bornes', qty: '10 bornes, posées et mises en service', art: ArtBorne,
    what: 'Le nombre est sur le plan. Le prix dépend du modèle et du fournisseur.',
    range: [10000, 32000], best: 'tri',
    opts: [{ kind: 'tri', p: [14000, 18000, 28000] }, { kind: 'unif', p: [14000, 28000] }, { kind: 'norm', p: [20000, 2000] }],
    why: 'Un acheteur donne sans peine un prix plancher, un prix courant et un prix haut : la triangulaire colle exactement à ce qu’on sait.',
  },
  {
    id: 'cable', name: 'Les câbles', qty: 'environ 140 m, du tableau aux bornes', art: ArtCable,
    what: 'La longueur réelle n’est connue qu’au tirage : un détour, un passage bouché, et elle s’allonge.',
    range: [0, 9000], best: 'logn',
    opts: [{ kind: 'norm', p: [3500, 500] }, { kind: 'logn', p: [3500, 0.32] }, { kind: 'unif', p: [2500, 5000] }],
    why: 'Une longueur ne raccourcit presque jamais, elle s’allonge. La log-normale reproduit cette asymétrie, la normale la rate.',
  },
  {
    id: 'tranchee', name: 'La tranchée', qty: 'environ 25 m sous la voie, enrobé refait', art: ArtTrench,
    what: 'Le poste le plus incertain : roche, réseau non repéré, reprise de l’enrobé.',
    range: [0, 10000], best: 'logn',
    opts: [{ kind: 'logn', p: [3200, 0.45] }, { kind: 'tri', p: [2000, 3000, 6000] }, { kind: 'norm', p: [3200, 400] }],
    why: 'Sous terre, les mauvaises surprises sont fréquentes et coûteuses. La log-normale garde une longue traîne à droite ; la normale fait croire que tout est maîtrisé.',
  },
  {
    id: 'tableau', name: 'Le tableau électrique', qty: '1 tableau, disjoncteurs et protections', art: ArtBoard,
    what: 'Son contenu dépend de la puissance et des protections exigées.',
    range: [2000, 10000], best: 'tri',
    opts: [{ kind: 'norm', p: [5300, 700] }, { kind: 'unif', p: [3500, 8000] }, { kind: 'tri', p: [3500, 5000, 8000] }],
    why: 'Un électricien chiffre facilement un bas, un courant et un haut de fourchette : triangulaire.',
  },
  {
    id: 'raccord', name: 'Le raccordement au réseau', qty: 'renforcement, si la puissance ne suffit pas', art: ArtGrid,
    what: 'Si le branchement existant ne suffit pas, le gestionnaire du réseau doit le renforcer.',
    range: [0, 20000], best: 'bern',
    opts: [{ kind: 'zero', p: [] }, { kind: 'norm', p: [2700, 500] }, { kind: 'bern', p: [0.3, 9000] }],
    why: 'C’est oui ou non, et quand c’est oui la facture est lourde. Le lisser en moyenne (normale) ou l’oublier fait disparaître le risque qui pèse le plus sur le budget.',
  },
  {
    id: 'etudes', name: 'Les études et la conformité', qty: 'note de calcul, plans, attestation de conformité', art: ArtStudy,
    what: 'Un forfait d’ingénierie bien rodé, répété de chantier en chantier.',
    range: [1000, 4000], best: 'norm',
    opts: [{ kind: 'norm', p: [2200, 250] }, { kind: 'unif', p: [1500, 3000] }, { kind: 'tri', p: [1800, 2200, 3200] }],
    why: 'Le prix est connu et les écarts sont petits, dans les deux sens : une normale serrée suffit.',
  },
]

/* ─────────────── Forme d'une loi ─────────────── */
const DB = 34
function Shape({ part, opt }: { part: Part; opt: Opt }) {
  const [lo, hi] = part.range
  const h = useMemo(() => {
    const r = rng(11), b = Array(DB).fill(0)
    for (let i = 0; i < 6000; i++) { const v = draw(opt, r); b[Math.max(0, Math.min(DB - 1, Math.floor(((v - lo) / (hi - lo)) * DB)))]++ }
    return b
  }, [opt, lo, hi])
  const top = Math.max(...h)
  const m = mean(opt)
  const X = (v: number) => ((v - lo) / (hi - lo)) * 300
  return (
    <figure className="pc__shape">
      <svg viewBox="0 0 300 92" preserveAspectRatio="none" aria-label={`Forme de la loi : ${LAWS[opt.kind].name}`}>
        {h.map((v, i) => <rect key={i} x={(i * 300) / DB + 0.6} width={300 / DB - 1.2} y={84 - (v / top) * 78} height={(v / top) * 78} rx="1.5" />)}
        <line x1={X(m)} x2={X(m)} y1="0" y2="86" className="pc__mean" />
        <line x1="0" x2="300" y1="85" y2="85" className="pc__axis" />
      </svg>
      <figcaption className="mono"><span>{fmt(lo / 1000)} k€</span><span>moyenne {fmt(m / 1000, 1)} k€</span><span>{fmt(hi / 1000)} k€</span></figcaption>
    </figure>
  )
}

/* ─────────────── Simulation ─────────────── */
const N = 5000, BINS = 40
function simulate(choice: Record<string, Opt>, seed: number) {
  const r = rng(seed), out: number[] = []
  for (let k = 0; k < N; k++) { let t = 0; for (const p of PARTS) t += draw(choice[p.id], r); out.push(t) }
  return out
}
const q = (s: number[], p: number) => s[Math.min(s.length - 1, Math.floor(p * s.length))]
const expert = Object.fromEntries(PARTS.map((p) => [p.id, p.opts.find((o) => o.kind === p.best)!])) as Record<string, Opt>
let EXPERT: number[] | null = null
const expertRuns = () => (EXPERT ??= simulate(expert, 99).sort((a, b) => a - b))

function Result({ choice, onEdit, quick }: { choice: Record<string, Opt>; onEdit: () => void; quick: boolean }) {
  const [seed, setSeed] = useState(7)
  const totals = useMemo(() => simulate(choice, seed), [choice, seed])
  const [shown, setShown] = useState(reduced() ? N : 1)
  const raf = useRef(0)
  useEffect(() => {
    if (reduced()) return
    const t0 = performance.now()
    const tick = () => { const p = Math.min(1, (performance.now() - t0) / 2400); setShown(Math.max(1, Math.round(N * p * p))); if (p < 1) raf.current = requestAnimationFrame(tick) }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [totals])
  const E = expertRuns()
  const all = useMemo(() => [...totals].sort((a, b) => a - b), [totals])
  const lo = Math.min(all[0], E[0]) * 0.97, hi = Math.max(q(all, 0.995), q(E, 0.995)) * 1.02
  const hist = Array(BINS).fill(0)
  totals.slice(0, shown).forEach((v) => { hist[Math.max(0, Math.min(BINS - 1, Math.floor(((v - lo) / (hi - lo)) * BINS)))]++ })
  const top = Math.max(...hist, 1)
  const P10 = q(all, 0.1), P50 = q(all, 0.5), P90 = q(all, 0.9)
  const E90 = q(E, 0.9)
  const same = PARTS.every((p) => choice[p.id].kind === p.best)
  const X = (v: number) => ((v - lo) / (hi - lo)) * 600
  const k = (v: number) => `${fmt(v / 1000, 1)} k€`
  const gap = E90 - P90
  return (
    <div className="pc__res">
      <div className="pc__rtop">
        <p className="mono pc__count">{fmt(shown)} chantiers tirés au hasard{quick ? ' · lois de l’expert' : ''}</p>
        <button type="button" className="pc__dice" onClick={() => setSeed((v) => v + 101)} disabled={shown < N}><span aria-hidden="true">🎲</span> Relancer les dés</button>
      </div>
      <svg viewBox="0 0 600 190" className="pc__hist" role="img" aria-label="Répartition du coût total des chantiers simulés">
        <rect x={X(P10)} width={X(P90) - X(P10)} y="18" height="150" className="pc__band" />
        {hist.map((v, i) => <rect key={i} x={(i * 600) / BINS + 1} width={600 / BINS - 2} y={168 - (v / top) * 140} height={(v / top) * 140} rx="2" className="pc__bar" />)}
        {!same && <g><line x1={X(E90)} x2={X(E90)} y1="14" y2="170" className="pc__exp" /><text x={X(E90) + (X(E90) > 480 ? -5 : 5)} y="26" textAnchor={X(E90) > 480 ? 'end' : 'start'} className="pc__expt">P90 de l’expert</text></g>}
        <line x1={X(P50)} x2={X(P50)} y1="10" y2="170" className="pc__p50" />
        <text x={X(P50)} y="8" textAnchor="middle" className="pc__p50t">médiane</text>
        <line x1="0" x2="600" y1="169" y2="169" className="pc__axis" />
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <text key={f} x={Math.min(580, Math.max(20, f * 600))} y="186" textAnchor="middle" className="pc__ax">{fmt((lo + f * (hi - lo)) / 1000)} k€</text>)}
      </svg>
      <div className="pc__kpis">
        <div className="pc__kpi is-main"><span>Budget médian</span><b>{k(P50)}</b><small>une chance sur deux de faire mieux</small></div>
        <div className="pc__kpi"><span>Budget prudent (P90)</span><b>{k(P90)}</b><small>dépassé une fois sur dix</small></div>
        <div className="pc__kpi"><span>Fourchette</span><b>{fmt(P10 / 1000)} à {fmt(P90 / 1000)} k€</b><small>8 chantiers sur 10</small></div>
      </div>
      <p className={`pc__verdict${same ? ' is-ok' : ''}`}>
        {same
          ? '✓ Vos choix sont ceux de l’expert. Annoncer le budget prudent plutôt que la médiane évite de revenir demander une rallonge.'
          : gap > 300
            ? `Avec vos lois, le budget prudent est sous-estimé de ${k(gap)} par rapport aux lois de l’expert. Les risques lissés ou oubliés réapparaissent sur le chantier.`
            : gap < -300
              ? `Avec vos lois, le budget prudent est surestimé de ${k(-gap)} : trop de marge immobilise de l’argent pour rien.`
              : 'Résultat proche de celui de l’expert, même si certaines lois diffèrent.'}
      </p>
      <button type="button" className="btn btn--line pc__edit" onClick={onEdit}>{quick ? 'Choisir moi-même les lois →' : '← Changer mes lois'}</button>
    </div>
  )
}

export default function Parking() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<Record<string, number>>({})
  const [res, setRes] = useState(false)
  const [quick, setQuick] = useState(false)
  const part = PARTS[i]
  const cur = pick[part.id] ?? -1
  const opt = cur >= 0 ? part.opts[cur] : null
  const done = PARTS.every((p) => pick[p.id] != null)
  const choice = useMemo(() => Object.fromEntries(PARTS.map((p) => [p.id, p.opts[pick[p.id] ?? 0]])) as Record<string, Opt>, [pick])

  if (res) return <div className="demo pc"><Result choice={quick ? expert : choice} quick={quick} onEdit={() => { setRes(false); setQuick(false) }} /></div>

  return (
    <div className="demo pc">
      {i === 0 && Object.keys(pick).length === 0 && (
        <button type="button" className="pc__quick" onClick={() => { setQuick(true); setRes(true) }}>
          <span aria-hidden="true">🎲</span>
          <span><b>Lancer directement 5 000 chantiers</b><small>avec les lois de l’expert, ou composez les vôtres ci-dessous</small></span>
        </button>
      )}
      <ol className="pc__dots" aria-label="Éléments du chantier">
        {PARTS.map((p, j) => (
          <li key={p.id}>
            <button type="button" aria-current={j === i ? 'step' : undefined} className={`${pick[p.id] != null ? 'is-done' : ''}${j === i ? ' is-on' : ''}`} onClick={() => setI(j)} aria-label={p.name}>{j + 1}</button>
          </li>
        ))}
      </ol>

      <div className="pc__card" key={part.id}>
        <div className="pc__art">{part.art}</div>
        <div className="pc__body">
          <p className="mono pc__k">Élément {i + 1} sur {PARTS.length}</p>
          <h3 className="pc__name">{part.name}</h3>
          <p className="pc__qty">{part.qty}</p>
          <p className="pc__what">{part.what}</p>
          <p className="pc__ask">Comment son coût peut-il varier ?</p>
          <div className="pc__opts" role="radiogroup" aria-label="Choisir la loi">
            {part.opts.map((o, j) => (
              <button key={o.kind} type="button" role="radio" aria-checked={cur === j} className={`pc__opt${cur === j ? ' is-on' : ''}`} onClick={() => setPick((s) => ({ ...s, [part.id]: j }))}>
                <b>{LAWS[o.kind].short}</b><small>{LAWS[o.kind].name}</small>
              </button>
            ))}
          </div>
        </div>
      </div>

      {opt ? (
        <div className="pc__law" key={`${part.id}-${cur}`}>
          <Shape part={part} opt={opt} />
          <p className="pc__plain"><b>{LAWS[opt.kind].name} :</b> {LAWS[opt.kind].plain}</p>
          <p className={`pc__tip${opt.kind === part.best ? ' is-ok' : ''}`}>{opt.kind === part.best ? '✓ C’est aussi le choix de l’expert. ' : `L’expert prendrait plutôt « ${LAWS[part.best].short} ». `}{part.why}</p>
        </div>
      ) : <p className="pc__hint mono">Touchez une option pour voir la forme de la loi</p>}

      <div className="pc__nav">
        {i > 0 && <button type="button" className="btn btn--line" onClick={() => setI(i - 1)} aria-label="Élément précédent">←</button>}
        {i < PARTS.length - 1
          ? <button type="button" className="btn btn--ink pc__next" disabled={!opt} onClick={() => setI(i + 1)}>Suivant · {PARTS[i + 1].name} →</button>
          : <button type="button" className="btn btn--ink pc__next" disabled={!done} onClick={() => setRes(true)}>Simuler 5 000 chantiers →</button>}
      </div>
    </div>
  )
}
