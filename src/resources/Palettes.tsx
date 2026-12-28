import { useState, type CSSProperties } from 'react'
import { Sources } from '../components/Back'
import { Solar } from '../components/Solar'
import { useT } from '../lib/i18n'
import { LIBRARY, colorName, contrast, deltaE, hex2oklch, inkOn, oklch, simulate, type Palette } from './color'

const NAMED = LIBRARY.filter((p) => p.ref)
const START = ['#2546d4', '#6f86e8', '#b9c5f6', '#1f9e8f', '#2b2c30']
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
type Col = { c: string; lock: boolean }

/** Un exemple complet : les couleurs de la palette y prennent leur vraie place. */
function Board({ cols }: { cols: string[] }) {
  const c = (i: number) => cols[i % cols.length]
  // La couleur principale est la première assez foncée pour se lire sur du blanc.
  const main = cols.find((x) => contrast(x, '#ffffff') >= 3) ?? '#2b2c30'
  const soft = (() => { const [, C, H] = hex2oklch(main); return oklch(0.955, Math.min(C, 0.025), H) })()
  const now = [42, 48, 45, 56, 61, 58, 66, 72, 69, 78, 84, 91], old = [38, 41, 44, 43, 49, 52, 51, 55, 59, 60, 63, 66]
  const line = (a: number[]) => a.map((v, i) => `${10 + i * 40},${150 - v * 1.4}`).join(' ')
  const shares = [34, 24, 18, 14, 10].slice(0, Math.max(2, Math.min(5, cols.length))), sum = shares.reduce((a, b) => a + b, 0)
  const names = ['Boutique en ligne', 'Magasins', 'Revendeurs', 'Salons', 'Export']
  let acc = 0
  return (
    <div className="dash" style={{ '--m': main, '--mi': inkOn(main), '--soft': soft } as CSSProperties}>
      <aside className="dash__nav" aria-hidden="true"><i /><span className="is-on"><Solar name="chart" size={20} /></span><span><Solar name="grid" size={20} /></span><span><Solar name="users" size={20} /></span><span><Solar name="tune" size={20} /></span></aside>
      <div className="dash__in">
        <header><b>Ventes 2026</b><span>Données fictives</span></header>
        <ul className="dash__kpi">
          {[['Chiffre d’affaires', '1,84 M€', '+6,2 %'], ['Commandes', '12 480', '+3,1 %'], ['Panier moyen', '147 €', '−1,4 %'], ['Clients fidèles', '38 %', '+2,0 %']].map(([l, v, d], i) => <li key={l} className={i ? '' : 'is-main'}><span>{l}</span><b data-no-tr>{v}</b><em data-no-tr>{d}</em></li>)}
        </ul>
        <section className="dash__line">
          <h3>Chiffre d’affaires par mois</h3>
          <svg viewBox="0 0 460 160" role="img" aria-label="Courbe du chiffre d’affaires">
            {[24, 66, 108, 150].map((y) => <line key={y} x1="10" x2="450" y1={y} y2={y} stroke="#e6e7ea" />)}
            <polygon points={`10,150 ${line(now)} 450,150`} fill={main} opacity=".1" />
            <polyline points={line(old)} fill="none" stroke="#b4b7bf" strokeWidth="2.4" strokeDasharray="5 5" />
            <polyline points={line(now)} fill="none" stroke={main} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx="450" cy={150 - 91 * 1.4} r="5.5" fill={main} stroke="#fff" strokeWidth="2" />
          </svg>
          <p className="dash__leg"><span><i style={{ background: main }} />2026</span><span><i style={{ background: '#b4b7bf' }} />2025</span></p>
        </section>
        <section className="dash__pie">
          <h3>D’où viennent les ventes</h3>
          <div>
            <svg viewBox="0 0 120 120" role="img" aria-label="Répartition par canal">
              {shares.map((s, i) => { const L = 2 * Math.PI * 44, len = s / sum * L, off = acc; acc += len; return <circle key={i} cx="60" cy="60" r="44" fill="none" stroke={c(i)} strokeWidth="22" strokeDasharray={`${len - 2} ${L - len + 2}`} strokeDashoffset={-off} transform="rotate(-90 60 60)" /> })}
            </svg>
            <ul>{shares.map((s, i) => <li key={i}><i style={{ background: c(i) }} /><span>{names[i]}</span><b data-no-tr>{Math.round(s / sum * 100)} %</b></li>)}</ul>
          </div>
        </section>
        <section className="dash__bars">
          <h3>Par région</h3>
          <ul>{[['Ouest', 92], ['Nord', 74], ['Sud', 61], ['Est', 47]].map(([n, v], i) => <li key={n}><span>{n}</span><i><u style={{ width: `${v}%`, background: i ? c(1) : main }} /></i><b data-no-tr>{v}</b></li>)}</ul>
        </section>
      </div>
    </div>
  )
}

export default function Palettes() {
  const { t } = useT()
  const [cols, setCols] = useState<Col[]>(() => START.map((c) => ({ c, lock: false })))
  const [adj, setAdj] = useState<{ base: Col[]; h: number; s: number; l: number } | null>(null)
  const [copied, setCopied] = useState('')
  const copy = (k: string, txt: string) => { navigator.clipboard?.writeText(txt).then(() => { setCopied(k); window.setTimeout(() => setCopied(''), 1300) }).catch(() => {}) }
  const put = (f: (a: Col[]) => Col[]) => { setAdj(null); setCols(f) }

  /** Remplace les couleurs libres, garde celles qui sont verrouillées. */
  const load = (p: Palette) => put((a) => {
    const n = Math.max(p.colors.length, a.length), src = [...p.colors]
    let k = 0
    return Array.from({ length: Math.min(6, a.some((x) => x.lock) ? n : p.colors.length) }, (_, i) => (a[i]?.lock ? a[i] : { c: src[k++ % src.length], lock: false }))
  })
  const roll = () => {
    const h = Math.random() * 360, step = [18, 30, 120, 150, 180][Math.floor(Math.random() * 5)], C = 0.09 + Math.random() * 0.11
    put((a) => a.map((x, i) => (x.lock ? x : { ...x, c: oklch([0.36, 0.52, 0.66, 0.79, 0.9, 0.45][i % 6], C * (i === 4 ? 0.45 : 1), (h + (i % 3) * step) % 360) })))
  }
  const tune = (k: 'h' | 's' | 'l', v: number) => {
    const a = { ...(adj ?? { base: cols, h: 0, s: 1, l: 0 }), [k]: v }
    setAdj(a)
    setCols(a.base.map((x) => { if (x.lock) return x; const [L, C, H] = hex2oklch(x.c); return { ...x, c: oklch(clamp(L + a.l, 0.1, 0.98), C * a.s, (H + a.h + 360) % 360) } }))
  }
  const hex = cols.map((x) => x.c)
  const near = (sim: (h: string) => string) => Math.min(...hex.flatMap((a, i) => hex.slice(i + 1).map((b) => deltaE(sim(a), sim(b)))))
  const all = near((h) => h) < 7 ? 'Deux couleurs se ressemblent trop' : near((h) => simulate(h, 'deutan')) < 5 ? 'Deux couleurs se confondent pour un daltonien' : 'Couleurs distinctes, même pour un daltonien'

  return (
    <div className="pal">
      <div className="pal__tool">
        <div className="pal__cols">
          {cols.map((x, i) => (
            <div key={i} style={{ background: x.c, color: inkOn(x.c) }}>
              <label title={t('Changer la couleur')}><b data-no-tr>{x.c.toUpperCase()}</b><small>{colorName(x.c)}</small><input type="color" value={x.c} aria-label={t('Changer la couleur')} onChange={(e) => { const c = e.target.value; put((a) => a.map((y, j) => (j === i ? { ...y, c } : y))) }} /></label>
              <button type="button" aria-label={t('Copier')} title={t('Copier')} onClick={() => copy(`c${i}`, x.c.toUpperCase())}><Solar name={copied === `c${i}` ? 'check' : 'copy'} size={20} /></button>
              <button type="button" aria-label={t(x.lock ? 'Déverrouiller' : 'Verrouiller')} title={t(x.lock ? 'Déverrouiller' : 'Verrouiller')} aria-pressed={x.lock} onClick={() => setCols((a) => a.map((y, j) => (j === i ? { ...y, lock: !y.lock } : y)))}><Solar name={x.lock ? 'lock' : 'unlock'} size={20} /></button>
              <button type="button" aria-label={t('Supprimer')} title={t('Supprimer')} disabled={cols.length < 3} onClick={() => put((a) => a.filter((_, j) => j !== i))}><Solar name="trash" size={20} /></button>
            </div>
          ))}
        </div>
        <div className="pal__act">
          <button type="button" className="btn btn--ink" onClick={roll}><Solar name="dice" size={22} />Au hasard</button>
          <button type="button" className="btn btn--line" onClick={() => copy('all', hex.map((c, i) => `--couleur-${i + 1}: ${c};`).join('\n'))}>{copied === 'all' ? 'Copié' : 'Tout copier'}</button>
        </div>
        <div className="pal__tune">
          {([['h', 'Teinte', -180, 180, 1, adj?.h ?? 0], ['s', 'Saturation', 0, 2, 0.02, adj?.s ?? 1], ['l', 'Luminosité', -0.3, 0.3, 0.01, adj?.l ?? 0]] as const).map(([k, l, a, b, st, v]) => (
            <label key={k}><span>{l}</span><input type="range" min={a} max={b} step={st} value={v} onChange={(e) => tune(k, +e.target.value)} /></label>
          ))}
        </div>
        <p className="pal__ok" role="status"><Solar name="eye" size={20} /><span>{all}</span></p>
      </div>
      <Board cols={hex} />
      <section className="pal__lib" aria-labelledby="pal-lib">
        <h2 id="pal-lib">Partir d’une palette connue</h2>
        <ul>
          {NAMED.map((p) => (
            <li key={p.name}><button type="button" onClick={() => { load(p); if (innerWidth < 900) window.scrollTo({ top: 0, behavior: 'smooth' }) }}><span aria-hidden="true">{p.colors.map((c, i) => <i key={i} style={{ background: c }} />)}</span><b>{p.name}</b><small>{p.ref}</small></button></li>
          ))}
        </ul>
      </section>
      <Sources>
        <p>Pour aller plus loin : <a href="https://jfly.uni-koeln.de/color/" target="_blank" rel="noreferrer">Color Universal Design, Okabe et Ito</a>, <a href="https://colorbrewer2.org" target="_blank" rel="noreferrer">ColorBrewer</a>, <a href="https://www.seigensha.com" target="_blank" rel="noreferrer">A Dictionary of Color Combinations, Sanzo Wada</a></p>
        <p>L’avertissement sur le daltonisme simule la deutéranopie, la forme qui touche surtout le vert.</p>
      </Sources>
    </div>
  )
}
