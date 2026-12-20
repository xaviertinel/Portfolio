import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { fmt, rng } from '../lib/util'
import { Icon } from '../components/Icon'
import { scrollToEl } from '../lib/motion'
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
      { n: 'Texte', c: '#2b2c30' }, { n: 'Texte secondaire', c: '#5b6770' }, { n: 'Grille', c: '#e3e5e8' },
      { n: 'Fond', c: '#ffffff' }, { n: 'Accent (le message)', c: accent }, { n: 'Principale', c: primary },
    ],
  }
}


/** Titre façon Coolors : chaque lettre survolée prend une couleur de la palette, puis revient. */
function Hero({ cols, onStart }: { cols: string[]; onStart: () => void }) {
  const text = 'Le générateur de palettes ultra-rapide !'
  const paint = (e: React.MouseEvent<HTMLSpanElement>) => {
    const el = e.currentTarget
    el.style.transition = 'color 0s'
    el.style.color = cols[Math.floor(Math.random() * cols.length)]
    window.clearTimeout(Number(el.dataset.t))
    el.dataset.t = String(window.setTimeout(() => { el.style.transition = 'color 1.2s ease'; el.style.color = '' }, 700))
  }
  return (
    <div className="cl-hero">
      <h3 className="cl-hero__t" aria-label={text}>
        {text.split(' ').map((w, i) => (
          <span key={i} className="cl-hero__w" aria-hidden="true">
            {[...w].map((ch, j) => <span key={j} className="cl-hero__l" onMouseEnter={paint}>{ch}</span>)}
          </span>
        ))}
      </h3>
      <p className="cl-hero__s">Créez une palette en un clin d’œil, vérifiez qu’elle reste lisible pour tous, puis déclinez-la en design system pour vos tableaux de bord.</p>
      <div className="cl-hero__cta">
        <button type="button" className="btn btn--ink" onClick={onStart}>Lancer le générateur</button>
        <button type="button" className="btn btn--line" onClick={() => scrollToEl('#pal-refs')}>Explorer les références</button>
      </div>
      <div className="cl-hero__mini" aria-hidden="true">{cols.map((c, i) => <i key={i} style={{ background: c }} />)}</div>
    </div>
  )
}

/** Teintes d'une couleur, du plus clair au plus foncé (OKLCH). */
const shadesOf = (h: string) => { const [, C, H] = hex2oklch(h); return Array.from({ length: 13 }, (_, i) => oklch(0.97 - i * 0.068, Math.min(C, 0.03 + Math.sin(((i + 1) / 14) * Math.PI) * C * 1.1), H)) }
const mid = (a: string, b: string) => { const [l1, c1, h1] = hex2oklch(a), [l2, c2, h2] = hex2oklch(b); let dh = h2 - h1; if (dh > 180) dh -= 360; if (dh < -180) dh += 360; return oklch((l1 + l2) / 2, (c1 + c2) / 2, h1 + dh / 2) }
type Snap = { cols: string[]; locks: boolean[] }

export default function Palettes() {
  const lib = LIBRARY
  const [seed, setSeed] = useState(SEED0)
  const start = useMemo(() => lib[Math.floor(rng(SEED0)() * lib.length)], [lib])
  // Une palette partagée par lien (#hex-hex-…) est rechargée telle quelle.
  const shared = typeof location !== 'undefined' && /^#([0-9a-f]{6}-){1,9}[0-9a-f]{6}$/i.test(location.hash) ? location.hash.slice(1).split('-').map((h) => `#${h.toLowerCase()}`) : null
  const [cols, setCols] = useState<string[]>(shared ?? start.colors.slice(0, 5))
  const [locks, setLocks] = useState<boolean[]>(() => (shared ?? start.colors.slice(0, 5)).map(() => false))
  const [title, setTitle] = useState(start.name)
  const [vision, setVision] = useState<Vision>('normal')
  const [prompt, setPrompt] = useState('')
  const [thinking, setThinking] = useState<string[]>([])
  const [safe, setSafe] = useState(false)
  const { copied, copy } = useCopy()
  const box = useRef<HTMLDivElement>(null)
  const S = (h: string) => simulate(h, vision)
  const [past, setPast] = useState<Snap[]>([])
  const [future, setFuture] = useState<Snap[]>([])
  const [shades, setShades] = useState(-1)
  const [panel, setPanel] = useState<'' | 'adjust' | 'export' | 'vision'>('')
  const [adj, setAdj] = useState({ h: 0, c: 1, l: 0 })
  const [adjBase, setAdjBase] = useState<string[] | null>(null)
  const [dragI, setDragI] = useState(-1)

  /** Toute modification passe par commit : elle alimente l'historique (annuler, rétablir). */
  const commit = (nc: string[], nl: boolean[] = locks) => {
    setPast((p) => [...p.slice(-40), { cols, locks }]); setFuture([])
    setCols(nc); setLocks(nl); setShades(-1)
  }
  const undo = () => { const last = past[past.length - 1]; if (!last) return; setFuture((f) => [{ cols, locks }, ...f]); setPast((p) => p.slice(0, -1)); setCols(last.cols); setLocks(last.locks) }
  const redo = () => { const nx = future[0]; if (!nx) return; setPast((p) => [...p, { cols, locks }]); setFuture((f) => f.slice(1)); setCols(nx.cols); setLocks(nx.locks) }

  const apply = (p: Palette) => {
    const c = p.colors.slice()
    const r = rng(seed + 3)
    while (c.length < cols.length) { const [L, C, H] = hex2oklch(c[c.length % p.colors.length]); c.push(oklch(Math.min(0.95, Math.max(0.25, L + (r() - 0.5) * 0.35)), C, H + (r() - 0.5) * 30)) }
    commit(cols.map((o, i) => (locks[i] ? o : c[i])))
    setTitle(p.name)
  }
  const setAt = (i: number, c: string) => commit(cols.map((x, j) => (j === i ? c : x)))
  const remove = (i: number) => cols.length > 2 && commit(cols.filter((_, j) => j !== i), locks.filter((_, j) => j !== i))
  const addAt = (i: number) => cols.length < 10 && commit([...cols.slice(0, i), mid(cols[i - 1], cols[i]), ...cols.slice(i)], [...locks.slice(0, i), false, ...locks.slice(i)])
  const move = (from: number, to: number) => {
    if (from === to || from < 0) return
    const c = cols.slice(), l = locks.slice()
    const [x] = c.splice(from, 1), [y] = l.splice(from, 1)
    c.splice(to, 0, x); l.splice(to, 0, y); commit(c, l)
  }
  const adjust = (k: 'h' | 'c' | 'l', v: number) => {
    const base = adjBase ?? cols
    if (!adjBase) { setAdjBase(cols); setPast((p) => [...p.slice(-40), { cols, locks }]); setFuture([]) }
    const a = { ...adj, [k]: v }; setAdj(a)
    setCols(base.map((c, i) => { if (locks[i]) return c; const [L, C, H] = hex2oklch(c); return oklch(Math.min(0.98, Math.max(0.05, L + a.l)), C * a.c, H + a.h) }))
  }
  const closeAdjust = () => { setAdjBase(null); setAdj({ h: 0, c: 1, l: 0 }); setPanel('') }
  const url = `${location.origin}${location.pathname}#${cols.map((c) => c.slice(1)).join('-')}`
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
      if (e.code !== 'Space' || (e.target as HTMLElement).closest?.('input, textarea, button, select')) return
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
      <Hero cols={cols} onStart={() => scrollToEl('#pal-gen')} />

      <div className="cl" id="pal-gen">
        <div className="cl-bar">
          <p className="cl-bar__hint mono">Appuyez sur <kbd>espace</kbd> pour générer une palette</p>
          <div className="cl-bar__tools">
            <button type="button" className="cl-ib" onClick={undo} disabled={!past.length} aria-label="Annuler" title="Annuler"><Icon name="undo" size={18} weight="regular" /></button>
            <button type="button" className="cl-ib" onClick={redo} disabled={!future.length} aria-label="Rétablir" title="Rétablir"><Icon name="redo" size={18} weight="regular" /></button>
            <span className="cl-bar__sep" />
            <button type="button" className="cl-ib" aria-pressed={panel === 'vision'} onClick={() => setPanel(panel === 'vision' ? '' : 'vision')} title="Daltonisme"><Icon name="eye" size={18} weight="regular" /></button>
            <button type="button" className="cl-ib" aria-pressed={panel === 'adjust'} onClick={() => (panel === 'adjust' ? closeAdjust() : setPanel('adjust'))} title="Ajuster la palette"><Icon name="layers" size={18} weight="regular" /></button>
            <span className="cl-bar__sep" />
            <button type="button" className="cl-tb" aria-pressed={panel === 'export'} onClick={() => setPanel(panel === 'export' ? '' : 'export')}><Icon name="share" size={18} weight="regular" /> Exporter</button>
            <button type="button" className="cl-tb cl-tb--go" onClick={shuffle}><Icon name="spark" size={18} weight="regular" /> Générer</button>
          </div>
        </div>
        {panel === 'vision' && (
          <div className="cl-panel">
            <p className="mono">Simuler la vision</p>
            <div className="seg" role="group" aria-label="Simulation de la vision">
              {VISIONS.map((v) => <button key={v.id} type="button" className="seg__btn" aria-pressed={vision === v.id} onClick={() => setVision(v.id)} title={v.note}>{v.label}</button>)}
            </div>
          </div>
        )}
        {panel === 'adjust' && (
          <div className="cl-panel cl-panel--adj">
            <label className="ctl"><span className="ctl__row"><span>Teinte</span><output className="ctl__val">{adj.h > 0 ? '+' : ''}{adj.h}°</output></span><input type="range" min={-180} max={180} value={adj.h} onChange={(e) => adjust('h', +e.target.value)} /></label>
            <label className="ctl"><span className="ctl__row"><span>Saturation</span><output className="ctl__val">×{fmt(adj.c, 2)}</output></span><input type="range" min={0} max={2} step={0.05} value={adj.c} onChange={(e) => adjust('c', +e.target.value)} /></label>
            <label className="ctl"><span className="ctl__row"><span>Luminosité</span><output className="ctl__val">{adj.l > 0 ? '+' : ''}{fmt(adj.l * 100)}</output></span><input type="range" min={-0.3} max={0.3} step={0.01} value={adj.l} onChange={(e) => adjust('l', +e.target.value)} /></label>
            <button type="button" className="btn btn--ink btn--sm" onClick={closeAdjust}>Appliquer</button>
          </div>
        )}
        {panel === 'export' && (
          <div className="cl-panel cl-panel--exp">
            <button type="button" className="cl-tb" onClick={() => copy(url)}><Icon name="link" size={18} weight="regular" /> {copied === url ? 'Lien copié' : 'Copier le lien'}</button>
            <button type="button" className="cl-tb" onClick={() => copy(css)}><Icon name="copy" size={18} weight="regular" /> {copied === css ? 'CSS copié' : 'Variables CSS'}</button>
            <button type="button" className="cl-tb" onClick={() => { const j = JSON.stringify(cols); copy(j) }}><Icon name="db" size={18} weight="regular" /> JSON</button>
            <button type="button" className="cl-tb" onClick={() => { const t = cols.map((c) => c.slice(1).toUpperCase()).join(', '); copy(t) }}><Icon name="doc" size={18} weight="regular" /> Liste hexa</button>
          </div>
        )}

        <div className="cl-gen" role="group" aria-label={`Palette : ${title}`}>
          {cols.map((c, i) => {
            const v = S(c), ink = inkOn(v)
            return (
              <div key={i} className={`cl-col${dragI === i ? ' is-drag' : ''}${shades === i ? ' is-shades' : ''}`} style={{ background: v, color: ink } as CSSProperties}
                onDragOver={(e) => { e.preventDefault() }} onDrop={() => { move(dragI, i); setDragI(-1) }}>
                {i > 0 && cols.length < 10 && <button type="button" className="cl-add" onClick={() => addAt(i)} title="Ajouter une couleur ici"><Icon name="plus" size={18} weight="regular" /></button>}
                {shades === i ? (
                  <div className="cl-shades">
                    {shadesOf(c).map((sh) => (
                      <button key={sh} type="button" style={{ background: S(sh), color: inkOn(S(sh)) }} onClick={() => setAt(i, sh)} className={sh === c ? 'is-cur' : ''}>
                        <span className="mono">{sh.slice(1).toUpperCase()}</span>
                      </button>
                    ))}
                    <button type="button" className="cl-shades__x mono" onClick={() => setShades(-1)}>Fermer</button>
                  </div>
                ) : (
                  <>
                    <div className="cl-tools">
                      {cols.length > 2 && <button type="button" onClick={() => remove(i)} title="Retirer"><Icon name="close" size={18} weight="regular" /></button>}
                      <button type="button" onClick={() => setShades(i)} title="Voir les teintes"><Icon name="shades" size={18} weight="regular" /></button>
                      <span className="cl-drag" draggable onDragStart={() => setDragI(i)} onDragEnd={() => setDragI(-1)} title="Glisser pour déplacer"><Icon name="drag" size={18} weight="regular" /></span>
                      <button type="button" onClick={() => copy(c.toUpperCase())} title="Copier le code"><Icon name={copied === c.toUpperCase() ? 'check' : 'copy'} size={18} weight="regular" /></button>
                      <span className="cl-info" title={`Contraste : ${fmt(contrast(c, '#ffffff'), 1)} sur blanc, ${fmt(contrast(c, '#111111'), 1)} sur noir`}><Icon name="info" size={18} weight="regular" /></span>
                      <button type="button" className={locks[i] ? 'is-on' : undefined} aria-pressed={locks[i]} onClick={() => setLocks((l) => l.map((x, j) => (j === i ? !x : x)))} title={locks[i] ? 'Déverrouiller' : 'Verrouiller'}>
                        <Icon name={locks[i] ? 'lock' : 'unlock'} size={18} weight="regular" />
                      </button>
                    </div>
                    <label className="cl-hex" title="Modifier la couleur">
                      <span>{c.toUpperCase().slice(1)}</span>
                      <input type="color" value={c} onChange={(e) => setAt(i, e.target.value)} aria-label="Modifier la couleur" />
                    </label>
                    <span className="cl-name">{colorName(c)}</span>
                  </>
                )}
              </div>
            )
          })}
        </div>
        <p className="pals__meta mono">
          <span>{title} · {cols.length} couleurs</span>
          <span>{minPair < 8 ? `Attention : deux couleurs se confondent (écart ${fmt(minPair, 0)})` : `Couleurs bien distinctes (écart min. ${fmt(minPair, 0)})`}</span>
          <span>Survolez une colonne pour ses outils, glissez la poignée pour réordonner.</span>
        </p>
      </div>

      <div className="ai-box">
        <label className="ai-box__in">
          <span className="mono">Générateur · décrivez une ambiance</span>
          <input value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask()} placeholder="ex. : énergie élégante, mer calme, tableau de bord accessible…" />
        </label>
        <button type="button" className="btn btn--ink" onClick={ask}><Icon name="spark" size={18} weight="regular" /> Générer</button>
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
          <div className="ds__states" style={{ ['--n' as string]: 3 }}>{sys.ui.map((s) => <span key={s.n}><i style={{ background: S(s.c) }} />{s.n} <small className="mono">{s.c}</small></span>)}</div>
        </div>

        <div className="ds__preview" style={{ ['--p' as string]: S(cols[2] ?? cols[0]), ['--a' as string]: S(cols[1]) }}>
          <div className="dsp__kpi"><span className="mono">Disponibilité du parc</span><b>92,4 %</b><em style={{ color: S(sys.states[0].c) }}>▲ +1,8 pt vs cible</em></div>
          <div className="dsp__kpi"><span className="mono">Stock critique</span><b>78 %</b><em style={{ color: S(sys.states[2].c) }}>▼ −7 pt vs cible</em></div>
          <svg viewBox="0 0 300 120" className="dsp__chart" aria-label="Exemple de barres divergentes">
            {[18, -12, 9, -24, 14, 6, -5].map((v, i) => (
              <rect key={i} x={20 + i * 38} width={26} y={v > 0 ? 60 - v * 2 : 60} height={Math.abs(v) * 2} rx={2}
                fill={S(v > 0 ? sys.div[5] : sys.div[1])} />
            ))}
            <line x1={10} x2={290} y1={60} y2={60} stroke="#2b2c30" strokeWidth={1} />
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

      <h4 className="pals__h" id="pal-refs">Références nommées</h4>
      <div className="refs" style={{ ['--n' as string]: Math.ceil(NAMED.length / Math.ceil(NAMED.length / 7)) }}>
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
