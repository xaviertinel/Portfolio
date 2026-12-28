import { cardSrc } from './CardAlbum'

// Vignettes des ressources : bleu, blanc et bleu clair, un seul dessin par carte.
const B = '#2546d4', D = '#1b33a8', L = '#dfe4f7', M = '#8fa2ee', W = '#fff', I = '#2b2c30'

const ART: Record<string, { bg: string; draw: JSX.Element }> = {
  'avant-apres': { bg: L, draw: (
    <><g><rect x="112" y="24" width="88" height="200" rx="4" fill={D} /><circle cx="146" cy="60" r="17" fill={M} />{[92, 106, 120, 134, 148, 162, 176, 190].map((y, i) => <rect key={y} x="124" y={y} width={[58, 44, 62, 38, 56, 64, 40, 52][i]} height="5" rx="2.5" fill={M} />)}</g>
      <rect x="200" y="24" width="88" height="200" rx="4" fill={W} /><rect x="212" y="42" width="60" height="10" rx="3" fill={I} /><rect x="212" y="60" width="38" height="6" rx="3" fill={B} />{[86, 98, 128, 140, 170, 182].map((y, i) => <rect key={y} x="212" y={y} width={[62, 48, 60, 54, 62, 40][i]} height="5" rx="2.5" fill="#c3c9dc" />)}
      <path d="M200 12v224" stroke={B} strokeWidth="5" /><circle cx="200" cy="130" r="19" fill={B} /><path d="m194 123-7 7 7 7M206 123l7 7-7 7" fill="none" stroke={W} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></>
  ) },
  palettes: { bg: W, draw: <>{['#101f66', D, B, '#5c74e6', M, L].map((c, i) => <rect key={c} x={i * 67} width="68" height="248" fill={c} />)}<g transform="translate(180 92)"><rect width="122" height="46" rx="8" fill={W} /><text x="61" y="31" textAnchor="middle" fontSize="22" fontWeight="600" fill={I}>#2546D4</text></g><path d="m288 124 34 14-15 5-6 15Z" fill={I} stroke={W} strokeWidth="4" strokeLinejoin="round" /></> },
  visuel: { bg: B, draw: <>{[62, 96, 78, 168, 112, 54].map((h, i) => <rect key={i} x={76 + i * 43} y={206 - h} width="32" height={h} rx="3" fill={i === 3 ? W : M} />)}<path d="M62 207h280" stroke={W} strokeWidth="4" strokeLinecap="round" /></> },
  modele: { bg: L, draw: <>{[[60, 180], [84, 158], [104, 168], [126, 132], [150, 128], [168, 100], [196, 92], [216, 108]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill={M} />)}<path d="M52 186C110 158 142 96 226 94" fill="none" stroke={B} strokeWidth="7" strokeLinecap="round" /><path d="M226 94 352 40v116Z" fill={M} opacity=".55" /><path d="M226 94c50 0 80 6 126 4" fill="none" stroke={B} strokeWidth="7" strokeLinecap="round" strokeDasharray="2 15" /><circle cx="226" cy="94" r="10" fill={W} stroke={B} strokeWidth="6" /></> },
  prompt: { bg: D, draw: <><rect x="58" y="36" width="210" height="46" rx="10" fill={M} opacity=".5" /><rect x="76" y="55" width="120" height="8" rx="4" fill={W} opacity=".75" /><rect x="112" y="104" width="230" height="112" rx="10" fill={W} />{[[74, 130], [58, 156], [92, 182]].map(([w, y]) => <g key={y}><rect x="132" y={y - 8} width={w} height="14" rx="7" fill={B} /><rect x={142 + w} y={y - 4} width={176 - w} height="6" rx="3" fill="#cbd1e4" /></g>)}</> },
  'open-data': { bg: L, draw: <>{[[92, 3], [200, 4], [308, 2]].map(([x, n], k) => <g key={x}>{Array.from({ length: n }, (_, i) => { const y = 196 - i * 38; return <g key={i}><path d={`M${x - 44} ${y - 22}v26c0 9 20 16 44 16s44-7 44-16v-26Z`} fill={[M, B, D][k]} /><ellipse cx={x} cy={y - 22} rx="44" ry="14" fill={['#b9c5f6', '#5c74e6', '#3a53c8'][k]} /><circle cx={x - 28} cy={y + 2} r="3.4" fill={W} /></g> })}</g>)}</> },
}

/** Vignette d'une ressource. Pour les cartes de visite, ce sont les vraies. */
export function ResArt({ id }: { id: string }) {
  if (id === 'cartes') return <span className="rart rart--cards" aria-hidden="true">{['121', '3', '133'].map((c) => <img key={c} src={cardSrc(c, 'r')} alt="" width={1360} height={880} loading="lazy" decoding="async" />)}</span>
  const a = ART[id]
  return <span className="rart" style={{ background: a.bg }} aria-hidden="true"><svg viewBox="0 0 400 248" preserveAspectRatio="xMidYMid slice">{a.draw}</svg></span>
}
