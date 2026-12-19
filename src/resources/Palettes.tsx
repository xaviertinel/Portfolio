import { useEffect, useMemo, useRef, useState } from 'react'
import { fmt, rng } from '../lib/util'
import { LIBRARY, VISIONS, colorName, contrast, deltaE, fakeAI, hex2oklch, inkOn, oklch, simulate, type Palette, type Vision } from './color'

const SEED0 = Date.now() // une graine différente à chaque chargement de page
const NAMED = LIBRARY.filter((p) => p.ref)

function useCopy() {
  const [c, setC] = useState('')
  return { copied: c, copy: (t: string) => { navigator.clipboard?.writeText(t); setC(t); window.setTimeout(() => setC(''), 1100) } }
}

/** Dérive un design system BI complet depuis une couleur principale. */
function system(primary: string, accent: string, safe: boolean) {
  const [, , h] = hex2oklch(primary)
  const seq = [0.96, 0.88, 0.78, 0.67, 0.56, 0.45, 0.34].map((L, i) => oklch(L, 0.03 + i * 0.022, h))
  const pos = safe ? 250 : 150, neg = safe ? 55 : 27
  const div = [
    oklch(0.42, 0.15, neg), oklch(0.58, 0.16, neg), oklch(0.78, 0.09, neg), oklch(0.95, 0.01, 90),
    oklch(0.78, 0.08, pos), oklch(0.6, 0.14, pos), oklch(0.44, 0.13, pos),
  ]
  return {
    seq, div,
    states: [
      { n: 'Positif, conforme', c: safe ? oklch(0.52, 0.14, 250) : '#1f8a4c' },
      { n: 'Vigilance', c: '#e8b21a' },
      { n: 'Négatif, alerte', c: safe ? oklch(0.6, 0.16, 55) : '#c8322b' },
      { n: 'Neutre, contexte', c: '#9aa0a6' },
    ],
    ui: [
      { n: 'Texte', c: '#14161a' }, { n: 'Texte secondaire', c: '#5b6770' }, { n: 'Grille', c: '#e3e5e8' },
      { n: 'Fond', c: '#ffffff' }, { n: 'Accent (le message)', c: accent }, { n: 'Principale', c: primary },
    ],
  }
}

export default function Palettes() {
  const lib = LIBRARY
  const [seed, setSeed] = useState(SEED0)
  const start = useMemo(() => lib[Math.floor(rng(SEED0)() * lib.length)], [lib])
  const [cols, setCols] = useState<string[]>(start.colors.slice(0, 5))
  const [locks, setLocks] = useState<boolean[]>([false, false, false, false, false])
  const [title, setTitle] = useState(start.name)
  const [vision, setVision] = useState<Vision>('normal')
  const [prompt, setPrompt] = useState('')
  const [thinking, setThinking] = useState<string[]>([])
  const [safe, setSafe] = useState(false)
  const { copied, copy } = useCopy()
  const box = useRef<HTMLDivElement>(null)
  const S = (h: string) => simulate(h, vision)

  const apply = (p: Palette) => {
    const c = p.colors.slice(0, 5)
    while (c.length < 5) c.push(p.colors[c.length % p.colors.length])
    setCols((old) => old.map((o, i) => (locks[i] ? o : c[i])))
    setTitle(p.name)
  }
  const shuffle = () => {
    const ns = seed + 1; setSeed(ns)
    apply(lib[Math.floor(rng(ns)() * lib.length)])
  }
  const ask = () => {
    const ns = seed + 7; setSeed(ns)
    const res = fakeAI(prompt, ns)
    const steps = [
      `Lecture de l’intention : ${res.tags.length ? res.tags.join(', ') : 'libre'}`,
      `${fmt(res.considered)} palettes candidates sur ${fmt(lib.length)}`,
      'Vérification des contrastes et de la lisibilité pour les daltoniens',
      `Choix : ${res.palette.name}`,
    ]
    setThinking([])
    steps.forEach((s, i) => window.setTimeout(() => {
      setThinking((t) => [...t, s])
      if (i === steps.length - 1) apply(res.palette)
    }, 280 * (i + 1)))
  }

  // Barre d'espace : nouvelle palette (comme Coolors), sauf dans un champ de saisie
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || (e.target as HTMLElement).closest('input, textarea, button, select')) return
      const r = box.current?.getBoundingClientRect()
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return
      e.preventDefault(); shuffle()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const sys = system(cols[2] ?? cols[0], cols[1], safe)
  const css = cols.map((c, i) => `--c${i + 1}: ${c};`).join('\n')
  const minPair = Math.min(...cols.flatMap((a, i) => cols.slice(i + 1).map((b) => deltaE(S(a), S(b)))))
  const gr = deltaE(S('#1f8a4c'), S('#c8322b'))

  return (
    <div className="pals" ref={box}>
      <div className="pals__bar">
        <div className="seg" role="group" aria-label="Simulation de la vision">
          {VISIONS.map((v) => <button key={v.id} type="button" className="seg__btn" aria-pressed={vision === v.id} onClick={() => setVision(v.id)} title={v.note}>{v.label}</button>)}
        </div>
        <button type="button" className="btn btn--line btn--sm" onClick={shuffle}>Nouvelle palette <kbd>espace</kbd></button>
      </div>

      <div className="gen" role="group" aria-label={`Palette : ${title}`}>
        {cols.map((c, i) => {
          const v = S(c)
          return (
            <div key={i} className="gen__col" style={{ background: v, color: inkOn(v) }}>
              <button type="button" className="gen__hex mono" onClick={() => copy(c)} data-cursor="Copier">{copied === c ? 'Copié' : c.toUpperCase().slice(1)}</button>
              <span className="gen__name">{colorName(c)}</span>
              <div className="gen__tools">
                <button type="button" aria-pressed={locks[i]} onClick={() => setLocks((l) => l.map((x, j) => (j === i ? !x : x)))} aria-label={locks[i] ? 'Déverrouiller' : 'Verrouiller'}>{locks[i] ? '🔒' : '🔓'}</button>
                <input type="color" value={c} onChange={(e) => setCols((cs) => cs.map((x, j) => (j === i ? e.target.value : x)))} aria-label="Ajuster la couleur" />
              </div>
            </div>
          )
        })}
      </div>
      <p className="pals__meta mono">
        <span>{title}</span>
        <span>{minPair < 8 ? `⚠ deux couleurs se confondent (écart ${fmt(minPair, 0)})` : `✓ couleurs bien distinctes (écart min. ${fmt(minPair, 0)})`}</span>
        <button type="button" className="link-arrow" onClick={() => copy(css)}>{copied === css ? 'Variables copiées' : 'Copier en variables CSS'}</button>
      </p>

      <div className="ai-box">
        <label className="ai-box__in">
          <span className="mono">Générateur · décrivez une ambiance</span>
          <input value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask()} placeholder="ex. : énergie élégante, mer calme, tableau de bord accessible…" />
        </label>
        <button type="button" className="btn btn--ink" onClick={ask}>Générer ✦</button>
        {thinking.length > 0 && <ol className="ai-box__log mono">{thinking.map((t, i) => <li key={i}>{t}</li>)}</ol>}
        <p className="ai-box__note">Pas de vraie IA ici : un tirage, différent à chaque visite, parmi {fmt(lib.length)} palettes réfléchies (harmonies OKLCH et références nommées).</p>
      </div>

      <h4 className="pals__h">Design system BI, dérivé de votre palette</h4>
      <div className="ds">
        <div className="ds__block">
          <p className="mono">Catégorielle · une couleur par série, 5 au maximum</p>
          <div className="ds__row">{cols.map((c, i) => <span key={i} style={{ background: S(c) }} />)}</div>
          <p className="mono">Séquentielle · une grandeur qui monte</p>
          <div className="ds__row">{sys.seq.map((c) => <span key={c} style={{ background: S(c) }} title={c} />)}</div>
          <p className="mono">Divergente · un écart à une référence</p>
          <div className="ds__row">{sys.div.map((c, i) => <span key={i} style={{ background: S(c) }} title={c} />)}</div>
          <p className="mono">États</p>
          <div className="ds__states">{sys.states.map((s) => <span key={s.n}><i style={{ background: S(s.c) }} />{s.n}</span>)}</div>
          <p className="mono">Interface</p>
          <div className="ds__states">{sys.ui.map((s) => <span key={s.n}><i style={{ background: S(s.c) }} />{s.n} <small className="mono">{s.c}</small></span>)}</div>
        </div>

        <div className="ds__preview" style={{ ['--p' as string]: S(cols[2] ?? cols[0]), ['--a' as string]: S(cols[1]) }}>
          <div className="dsp__kpi"><span className="mono">Disponibilité du parc</span><b>92,4 %</b><em style={{ color: S(sys.states[0].c) }}>▲ +1,8 pt vs cible</em></div>
          <div className="dsp__kpi"><span className="mono">Stock critique</span><b>78 %</b><em style={{ color: S(sys.states[2].c) }}>▼ −7 pt vs cible</em></div>
          <svg viewBox="0 0 300 120" className="dsp__chart" aria-label="Exemple de barres divergentes">
            {[18, -12, 9, -24, 14, 6, -5].map((v, i) => (
              <rect key={i} x={20 + i * 38} width={26} y={v > 0 ? 60 - v * 2 : 60} height={Math.abs(v) * 2} rx={2}
                fill={S(v > 0 ? sys.div[5] : sys.div[1])} />
            ))}
            <line x1={10} x2={290} y1={60} y2={60} stroke="#14161a" strokeWidth={1} />
          </svg>
          <svg viewBox="0 0 300 90" className="dsp__chart" aria-label="Exemple de courbes">
            {[0, 1, 2].map((k) => (
              <polyline key={k} fill="none" strokeWidth={k === 0 ? 3 : 1.5} stroke={k === 0 ? S(cols[1]) : '#b8bdc3'}
                points={Array.from({ length: 12 }, (_, i) => `${10 + i * 25},${70 - (20 + k * 10) - Math.sin(i / 2 + k) * 14 - i * (k === 0 ? 2.2 : 0.6)}`).join(' ')} />
            ))}
            <text x={290} y={14} textAnchor="end" fontSize={10} fill={S(cols[1])}>votre série, mise en avant</text>
          </svg>
        </div>
      </div>

      <div className="div-rules">
        <div>
          <h4 className="pals__h">Divergent : vert positif, rouge négatif ?</h4>
          <p>C’est la convention la plus lue (finance, performance, énergie), et elle fonctionne si l’on ajoute toujours un deuxième indice : signe, flèche ▲▼, position par rapport à l’axe. Pour un public large, préférez bleu et orange, lisibles par les daltoniens.</p>
          <label className="check"><input type="checkbox" checked={safe} onChange={() => setSafe((s) => !s)} /><span>Version sûre pour les daltoniens (bleu / orange)</span></label>
          <p className="mono div-rules__test">Écart vert / rouge en {VISIONS.find((v) => v.id === vision)!.label.toLowerCase()} : {fmt(gr, 0)} {gr < 12 ? '· indiscernables' : '· distincts'}</p>
        </div>
        <ul className="div-rules__list">
          <li>Un point neutre clair au centre, qui correspond à une vraie référence (zéro, cible, moyenne).</li>
          <li>La même intensité de part et d’autre, sinon un côté paraît plus grave.</li>
          <li>Jamais d’arc-en-ciel pour une grandeur continue : il crée des frontières qui n’existent pas.</li>
          <li>La couleur vive est réservée au message ; le reste en gris.</li>
        </ul>
      </div>

      <h4 className="pals__h">Références nommées</h4>
      <div className="refs">
        {NAMED.map((p) => (
          <button key={p.name} type="button" className="ref" onClick={() => apply(p)} data-cursor="Charger">
            <span className="ref__sw">{p.colors.map((c, i) => <i key={i} style={{ background: S(c) }} />)}</span>
            <b>{p.name}</b>
            <small>{p.ref}</small>
          </button>
        ))}
      </div>

      <Contrast vision={vision} />

      <p className="pals__links">
        Pour aller plus loin : <a href="https://www.seigensha.com" target="_blank" rel="noreferrer">A Dictionary of Color Combinations, Sanzo Wada (Seigensha)</a> · <a href="https://jfly.uni-koeln.de/color/" target="_blank" rel="noreferrer">Color Universal Design, Okabe et Ito</a> · <a href="https://colorbrewer2.org" target="_blank" rel="noreferrer">ColorBrewer</a> · <a href="https://coolors.co" target="_blank" rel="noreferrer">Coolors</a>
      </p>
    </div>
  )
}

function Contrast({ vision }: { vision: Vision }) {
  const [fg, setFg] = useState('#2546d4')
  const [bg, setBg] = useState('#f1efe9')
  const ok = /^#[0-9a-f]{6}$/i
  const r = ok.test(fg) && ok.test(bg) ? contrast(fg, bg) : NaN
  return (
    <div className="contrast">
      <h4 className="pals__h">Vérificateur de contraste (WCAG)</h4>
      <div className="contrast__grid">
        <label className="ctl"><span>Texte</span><span className="contrast__in"><input type="color" value={ok.test(fg) ? fg : '#000000'} onChange={(e) => setFg(e.target.value)} aria-label="Couleur du texte" /><input className="field mono" value={fg} onChange={(e) => setFg(e.target.value)} /></span></label>
        <label className="ctl"><span>Fond</span><span className="contrast__in"><input type="color" value={ok.test(bg) ? bg : '#ffffff'} onChange={(e) => setBg(e.target.value)} aria-label="Couleur du fond" /><input className="field mono" value={bg} onChange={(e) => setBg(e.target.value)} /></span></label>
        <div className="contrast__demo" style={{ color: simulate(fg, vision), background: simulate(bg, vision) }}>Aa · 12,4 GW</div>
        <ul className="contrast__res mono">
          <li><b>{isNaN(r) ? '·' : `${fmt(r, 2)} : 1`}</b></li>
          <li className={r >= 4.5 ? 'is-ok' : 'is-ko'}>Texte courant (AA, 4,5) : {r >= 4.5 ? 'conforme' : 'insuffisant'}</li>
          <li className={r >= 7 ? 'is-ok' : 'is-ko'}>Renforcé (AAA, 7) : {r >= 7 ? 'conforme' : 'insuffisant'}</li>
          <li className={r >= 3 ? 'is-ok' : 'is-ko'}>Grand texte, graphiques (3) : {r >= 3 ? 'conforme' : 'insuffisant'}</li>
        </ul>
      </div>
    </div>
  )
}
