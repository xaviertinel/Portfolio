import { useCallback, useEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import { addEntry, listEntries, removeEntry, shared, type Entry, type Op } from '../lib/guestbook'
import { Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { Icon, type IconName } from '../components/Icon'

const PW = 600, PH = 850
type Tool = 'pen' | 'marker' | 'glow' | 'rainbow' | 'eraser' | 'text' | 'sticker' | 'image'
const COLORS = ['#1a1a1a', '#2546d4', '#e8b21a', '#1f8a4c', '#c8322b', '#8e44ad', '#ff7aa2', '#ffffff']
const PAPERS = ['#f7f3e8', '#ffffff', '#e4e8f7', '#fdf1c7', '#e7f3ea', '#1d2233']
const STICKERS = ['⚡', '💡', '🔋', '🌱', '☀️', '🌬️', '🌊', '⚛️', '❤️', '⭐', '🎉', '🐢', '🦊', '🌍', '📈', '☕']
const FONTS = { hand: '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive', serif: 'Georgia, serif', mono: 'ui-monospace, Menlo, monospace' }
const TOOLS: { id: Tool; label: string; icon: IconName }[] = [
  { id: 'pen', label: 'Stylo', icon: 'pencil' }, { id: 'marker', label: 'Feutre', icon: 'pen' }, { id: 'glow', label: 'Surligneur', icon: 'marker' },
  { id: 'rainbow', label: 'Arc-en-ciel', icon: 'rainbow' }, { id: 'eraser', label: 'Gomme', icon: 'eraser' }, { id: 'text', label: 'Texte', icon: 'text' },
  { id: 'sticker', label: 'Tampons', icon: 'sticker' }, { id: 'image', label: 'Image', icon: 'photo' },
]

const imgCache = new Map<string, HTMLImageElement>()
function getImg(src: string, onload: () => void) {
  let im = imgCache.get(src)
  if (!im) { im = new Image(); im.onload = onload; im.src = src; imgCache.set(src, im) }
  return im
}

/** Dessine une liste d'opérations sur un contexte 2D (taille logique PW × PH). */
function render(ctx: CanvasRenderingContext2D, ops: Op[], paper: string, redraw: () => void) {
  ctx.save()
  ctx.clearRect(0, 0, PW, PH)
  // Calque d'encre séparé pour que la gomme n'efface pas le papier
  const ink = document.createElement('canvas'); ink.width = ctx.canvas.width; ink.height = ctx.canvas.height
  const ic = ink.getContext('2d')!
  const sc = ctx.canvas.width / PW
  ic.scale(sc, sc)
  for (const op of ops) {
    ic.save()
    if (op.k === 'stroke') {
      ic.lineCap = 'round'; ic.lineJoin = 'round'
      ic.globalCompositeOperation = op.tool === 'eraser' ? 'destination-out' : 'source-over'
      ic.globalAlpha = op.tool === 'glow' ? 0.35 : 1
      ic.lineWidth = op.tool === 'marker' ? op.size * 2.2 : op.tool === 'glow' ? op.size * 3 : op.tool === 'eraser' ? op.size * 3 : op.size
      for (let i = 2; i < op.pts.length; i += 2) {
        ic.strokeStyle = op.tool === 'rainbow' ? `hsl(${(i * 3) % 360} 85% 55%)` : op.color
        ic.beginPath(); ic.moveTo(op.pts[i - 2], op.pts[i - 1]); ic.lineTo(op.pts[i], op.pts[i + 1]); ic.stroke()
      }
      if (op.pts.length === 2) { ic.fillStyle = op.color; ic.beginPath(); ic.arc(op.pts[0], op.pts[1], ic.lineWidth / 2, 0, 7); ic.fill() }
    } else if (op.k === 'text') {
      ic.fillStyle = op.color; ic.font = `${op.size}px ${FONTS[op.font]}`; ic.fillText(op.text, op.x, op.y)
    } else if (op.k === 'sticker') {
      ic.translate(op.x, op.y); ic.rotate(op.rot); ic.font = `${op.size}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`
      ic.textAlign = 'center'; ic.textBaseline = 'middle'; ic.fillText(op.s, 0, 0)
    } else if (op.k === 'image') {
      const im = getImg(op.src, redraw)
      if (im.complete && im.naturalWidth) ic.drawImage(im, op.x, op.y, op.w, op.h)
    }
    ic.restore()
  }
  ctx.fillStyle = paper; ctx.fillRect(0, 0, PW, PH)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(ink, 0, 0)
  ctx.restore()
}

function PageView({ e, onDelete }: { e: Entry; onDelete?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const draw = useCallback(() => {
    const c = ref.current; if (!c) return
    const ctx = c.getContext('2d')!; ctx.setTransform(c.width / PW, 0, 0, c.width / PW, 0, 0)
    render(ctx, e.ops, e.paper, draw)
  }, [e])
  useEffect(draw, [draw])
  return (
    <figure className="gb-page">
      <canvas ref={ref} width={PW} height={PH} aria-label={`Page de ${e.name}`} />
      <figcaption className="mono">
        <span>{e.name} · {new Date(e.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        {e.mine && onDelete && <button type="button" className="gb-del" onClick={onDelete}>Effacer ma page</button>}
      </figcaption>
    </figure>
  )
}

/** Image importée, réduite à 600 px de large au maximum et compressée. */
function shrink(file: File): Promise<{ src: string; w: number; h: number }> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => {
      const im = new Image()
      im.onload = () => {
        const k = Math.min(1, 520 / im.width, 520 / im.height)
        const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k)
        c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height)
        res({ src: c.toDataURL('image/webp', 0.72), w: c.width, h: c.height })
      }
      im.onerror = rej; im.src = r.result as string
    }
    r.onerror = rej; r.readAsDataURL(file)
  })
}

function Editor({ onSaved }: { onSaved: (e: Entry) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [ops, setOps] = useState<Op[]>([])
  const [redo, setRedo] = useState<Op[]>([])
  const [tool, setTool] = useState<Tool>('pen')
  const [color, setColor] = useState(COLORS[1])
  const [size, setSize] = useState(5)
  const [paper, setPaper] = useState(PAPERS[0])
  const [text, setText] = useState('Bravo pour le site !')
  const [font, setFont] = useState<'hand' | 'serif' | 'mono'>('hand')
  const [sticker, setSticker] = useState(STICKERS[0])
  const [pending, setPending] = useState<{ src: string; w: number; h: number } | null>(null)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const live = useRef<Op | null>(null)

  const draw = useCallback(() => {
    const c = ref.current; if (!c) return
    const ctx = c.getContext('2d')!
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    if (c.width !== PW * dpr) { c.width = PW * dpr; c.height = PH * dpr }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    render(ctx, live.current ? [...ops, live.current] : ops, paper, draw)
  }, [ops, paper])
  useEffect(draw, [draw])

  const pos = (e: RPE<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * PW, ((e.clientY - r.top) / r.height) * PH]
  }
  const push = (op: Op) => { setOps((o) => [...o, op]); setRedo([]) }

  const down = (e: RPE<HTMLCanvasElement>) => {
    const [x, y] = pos(e)
    if (tool === 'text') { if (text.trim()) push({ k: 'text', x, y, text: text.slice(0, 80), color, size: 12 + size * 3, font }); return }
    if (tool === 'sticker') { push({ k: 'sticker', x, y, s: sticker, size: 24 + size * 5, rot: (Math.random() - 0.5) * 0.5 }); return }
    if (tool === 'image') { if (pending) { push({ k: 'image', x: x - pending.w / 2, y: y - pending.h / 2, ...pending }); setPending(null); setTool('pen') } return }
    e.currentTarget.setPointerCapture(e.pointerId)
    live.current = { k: 'stroke', tool, color, size, pts: [Math.round(x), Math.round(y)] }
    draw()
  }
  const move = (e: RPE<HTMLCanvasElement>) => {
    const l = live.current
    if (!l || l.k !== 'stroke') return
    const [x, y] = pos(e)
    const n = l.pts.length
    if (Math.hypot(x - l.pts[n - 2], y - l.pts[n - 1]) < 2) return
    l.pts.push(Math.round(x), Math.round(y))
    draw()
  }
  const up = () => { if (live.current) { push(live.current); live.current = null } }

  const undo = () => setOps((o) => { if (!o.length) return o; setRedo((r) => [...r, o[o.length - 1]]); return o.slice(0, -1) })
  const redoFn = () => setRedo((r) => { if (!r.length) return r; setOps((o) => [...o, r[r.length - 1]]); return r.slice(0, -1) })

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); e.shiftKey ? redoFn() : undo() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const save = async () => {
    if (!ops.length) { setErr('La page est encore blanche.'); return }
    if (!name.trim()) { setErr('Signez votre page avant de l’enregistrer.'); return }
    setBusy(true); setErr('')
    try {
      const e = await addEntry({ name: name.trim().slice(0, 40), ops, paper })
      onSaved(e); setOps([]); setRedo([])
    } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }

  return (
    <div className="gb-editor">
      <div className="gb-tools" role="toolbar" aria-label="Outils de dessin">
        <div className="gb-row">
          {TOOLS.map((t) => (
            <button key={t.id} type="button" className="gb-tool" aria-pressed={tool === t.id} title={t.label} onClick={() => setTool(t.id)}>
              <Icon name={t.icon} size={20} weight="regular" /><small>{t.label}</small>
            </button>
          ))}
        </div>
        <div className="gb-row">
          {COLORS.map((c) => <button key={c} type="button" className="gb-swatch" style={{ background: c }} aria-label={`Couleur ${c}`} aria-pressed={color === c} onClick={() => setColor(c)} />)}
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Autre couleur" className="gb-picker" />
          <label className="gb-size mono">Taille <input type="range" min={1} max={14} value={size} onChange={(e) => setSize(+e.target.value)} /></label>
        </div>
        {tool === 'text' && (
          <div className="gb-row">
            <input className="gb-input" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} placeholder="Votre texte, puis cliquez sur la page" />
            {(['hand', 'serif', 'mono'] as const).map((f) => <button key={f} type="button" className="chip" aria-pressed={font === f} onClick={() => setFont(f)} style={{ fontFamily: FONTS[f] }}>Aa</button>)}
          </div>
        )}
        {tool === 'sticker' && (
          <div className="gb-row gb-stickers">
            {STICKERS.map((s) => <button key={s} type="button" aria-pressed={sticker === s} onClick={() => setSticker(s)}>{s}</button>)}
          </div>
        )}
        {tool === 'image' && (
          <div className="gb-row">
            <label className="btn btn--line btn--sm">Choisir une image
              <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPending(await shrink(f)) }} />
            </label>
            <span className="mono gb-hint">{pending ? 'Cliquez sur la page pour la coller.' : 'PNG, JPG ou GIF. Pas de photo de personne sans son accord.'}</span>
          </div>
        )}
        <div className="gb-row">
          <span className="mono gb-hint">Papier</span>
          {PAPERS.map((p) => <button key={p} type="button" className="gb-swatch gb-swatch--paper" style={{ background: p }} aria-label={`Papier ${p}`} aria-pressed={paper === p} onClick={() => setPaper(p)} />)}
          <span className="gb-sep" />
          <button type="button" className="chip" onClick={undo} disabled={!ops.length}>↶ Annuler</button>
          <button type="button" className="chip" onClick={redoFn} disabled={!redo.length}>↷ Rétablir</button>
          <button type="button" className="chip" onClick={() => { setOps([]); setRedo([]) }} disabled={!ops.length}>Page blanche</button>
        </div>
      </div>

      <div className="gb-canvaswrap" data-lenis-prevent>
        <canvas ref={ref} className={`gb-canvas is-${tool}`} style={{ aspectRatio: `${PW} / ${PH}` }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Votre page : dessinez ici" />
      </div>

      <div className="gb-save">
        <input className="gb-input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Signature (prénom, pseudo…)" aria-label="Signature" />
        <button type="button" className="btn btn--ink" onClick={save} disabled={busy}>{busy ? 'Enregistrement…' : 'Coller ma page dans le livre'}</button>
        {err && <p className="gb-err" role="alert">{err}</p>}
      </div>
    </div>
  )
}

export default function Guestbook() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [i, setI] = useState(0)
  const [err, setErr] = useState('')
  useEffect(() => { listEntries().then(setEntries).catch((e) => setErr(e.message)) }, [])
  const cur = entries[i]

  const del = async (id: string) => {
    if (!window.confirm('Effacer définitivement votre page ?')) return
    try { await removeEntry(id); setEntries((x) => x.filter((e) => e.id !== id)); setI(0) } catch (e) { setErr((e as Error).message) }
  }

  return (
    <div className="page guestbook">
      <section className="shell rel">
        <Kwh id="livre-d-or" style={{ top: 10, right: '8%' }} />
        <div className="page__head">
          <p className="mono label">Livre d’or · {entries.length} page{entries.length > 1 ? 's' : ''}</p>
          <SplitTitle className="page__title" delay={0.5}>Laissez une trace.</SplitTitle>
          <Reveal delay={0.8}><p className="page__lede">Un mot, un dessin, une image, des tampons : la page de droite est à vous. Une fois collée, elle vous appartient : vous seul pouvez l’effacer, et personne d’autre ne peut toucher aux vôtres.</p></Reveal>
        </div>
      </section>

      <div className="shell gb-book">
        <div className="gb-left">
          {cur ? <PageView key={cur.id} e={cur} onDelete={() => del(cur.id)} /> : <div className="gb-page gb-page--empty" />}
          <div className="gb-nav mono">
            <button type="button" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0}>← Plus récente</button>
            <span>{entries.length ? `${i + 1} / ${entries.length}` : '…'}</span>
            <button type="button" onClick={() => setI((x) => Math.min(entries.length - 1, x + 1))} disabled={i >= entries.length - 1}>Plus ancienne →</button>
          </div>
        </div>
        <div className="gb-spine" aria-hidden="true" />
        <Editor onSaved={(e) => { setEntries((x) => [e, ...x]); setI(0) }} />
      </div>
      {err && <p className="shell gb-err" role="alert">{err}</p>}
      {!shared && <p className="shell gb-note mono">Les pages sont enregistrées dans ce navigateur. Le livre partagé entre visiteurs arrive bientôt.</p>}
    </div>
  )
}
