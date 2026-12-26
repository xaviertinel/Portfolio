import { useCallback, useEffect, useRef, useState, type KeyboardEvent as RKE, type PointerEvent as RPE } from 'react'
import { COLS, PALETTE, REGEN, ROWS, STOCK, fetchBoard, fetchSince, fetchStock, putPixel, type Pixel } from '../lib/pixels'
import { lockScroll } from '../lib/motion'
import { Kwh } from '../game/Game'

// ────────────────────────────────────────────────────────────────
//  Livre d'or, version mur de pixels : un seul tableau de 256 × 160 cases,
//  partagé par tous, qui occupe tout l'écran. On zoome (molette, pincement,
//  boutons), on se déplace en glissant, on choisit une case puis « Poser ».
//  Chaque visiteur a une réserve de 10 pixels, qui se recharge d'un pixel
//  toutes les 30 secondes : la base le vérifie, pas seulement la page.
// ────────────────────────────────────────────────────────────────

const EMPTY = 255
const POLL = 4000
const MAX_S = 64
const BG = '#e7e5df'
const PAPER = [251, 250, 247]

type View = { s: number; ox: number; oy: number }
type Cell = { x: number; y: number }

const rgb = PALETTE.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)])

export default function Guestbook() {
  const cv = useRef<HTMLCanvasElement>(null)
  const grid = useRef(new Uint8Array(COLS * ROWS).fill(EMPTY))
  const off = useRef<HTMLCanvasElement | null>(null)
  const img = useRef<ImageData | null>(null)
  const view = useRef<View>({ s: 4, ox: 0, oy: 0 })
  const size = useRef({ w: 0, h: 0, fit: 1 })
  const hover = useRef<Cell | null>(null)
  const coords = useRef<HTMLSpanElement>(null)
  const since = useRef('1970-01-01T00:00:00Z')
  const frame = useRef(0)
  const painted = useRef(0)

  const [sel, setSel] = useState<Cell | null>(null)
  const [color, setColor] = useState(4)
  const [count, setCount] = useState(0)
  const [ready, setReady] = useState(false)
  const [stock, setStock] = useState({ left: STOCK, at: Date.now() })
  const [now, setNow] = useState(() => Date.now())
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const selR = useRef(sel); selR.current = sel
  const colorR = useRef(color); colorR.current = color

  // Toute la page : pas de pied de page, pas de défilement.
  useEffect(() => {
    document.documentElement.classList.add('is-wall')
    lockScroll(true)
    return () => { document.documentElement.classList.remove('is-wall'); lockScroll(false) }
  }, [])

  /** Écrit une case dans l'image du mur (1 pixel d'image par case). */
  const setCell = (i: number, c: number) => {
    const g = grid.current
    if (g[i] === EMPTY && c !== EMPTY) painted.current++
    else if (g[i] !== EMPTY && c === EMPTY) painted.current--
    g[i] = c
    const d = img.current!.data, k = i * 4, v = c === EMPTY ? PAPER : rgb[c]
    d[k] = v[0]; d[k + 1] = v[1]; d[k + 2] = v[2]; d[k + 3] = 255
  }

  const draw = useCallback(() => {
    frame.current = 0
    const c = cv.current, o = off.current
    if (!c || !o || !img.current) return
    const { w, h } = size.current
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr) }
    o.getContext('2d')!.putImageData(img.current, 0, 0)
    const ctx = c.getContext('2d')!
    const { s, ox, oy } = view.current
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = BG; ctx.fillRect(0, 0, w, h)
    // Le mur, avec une ombre douce pour le détacher du fond.
    ctx.save()
    ctx.shadowColor = 'rgba(43,44,48,.16)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6
    ctx.fillStyle = '#fbfaf7'; ctx.fillRect(ox, oy, COLS * s, ROWS * s)
    ctx.restore()
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(o, ox, oy, COLS * s, ROWS * s)
    // Quadrillage quand on est assez près.
    if (s >= 8) {
      const x0 = Math.max(0, Math.floor(-ox / s)), x1 = Math.min(COLS, Math.ceil((w - ox) / s))
      const y0 = Math.max(0, Math.floor(-oy / s)), y1 = Math.min(ROWS, Math.ceil((h - oy) / s))
      ctx.strokeStyle = `rgba(43,44,48,${Math.min(0.1, (s - 8) / 80 + 0.04)})`; ctx.lineWidth = 1 / dpr
      ctx.beginPath()
      for (let x = x0; x <= x1; x++) { const X = Math.round((ox + x * s) * dpr) / dpr; ctx.moveTo(X, oy + y0 * s); ctx.lineTo(X, oy + y1 * s) }
      for (let y = y0; y <= y1; y++) { const Y = Math.round((oy + y * s) * dpr) / dpr; ctx.moveTo(ox + x0 * s, Y); ctx.lineTo(ox + x1 * s, Y) }
      ctx.stroke()
    }
    const hv = hover.current
    if (hv && s >= 3) {
      ctx.strokeStyle = 'rgba(43,44,48,.5)'; ctx.lineWidth = 1
      ctx.strokeRect(ox + hv.x * s + 0.5, oy + hv.y * s + 0.5, s - 1, s - 1)
    }
    // Case choisie : aperçu de la couleur et viseur en coins.
    const se = selR.current
    if (se) {
      const X = ox + se.x * s, Y = oy + se.y * s, z = Math.max(s, 10), cx = X + s / 2, cy = Y + s / 2
      ctx.fillStyle = PALETTE[colorR.current]; ctx.globalAlpha = 0.85
      ctx.fillRect(X, Y, s, s); ctx.globalAlpha = 1
      const a = z / 2 + 3, l = Math.max(4, z * 0.3)
      ctx.strokeStyle = '#2b2c30'; ctx.lineWidth = 2; ctx.lineCap = 'round'
      ctx.beginPath()
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.moveTo(cx + sx * a, cy + sy * (a - l)); ctx.lineTo(cx + sx * a, cy + sy * a); ctx.lineTo(cx + sx * (a - l), cy + sy * a)
      }
      ctx.stroke()
    }
  }, [])

  const paint = useCallback(() => { if (!frame.current) frame.current = requestAnimationFrame(draw) }, [draw])
  useEffect(() => { paint() }, [sel, color, paint])

  /** Garde le centre de l'écran sur le mur, et le zoom dans ses bornes. */
  const clamp = (v: View): View => {
    const { w, h, fit } = size.current
    const s = Math.min(MAX_S, Math.max(fit * 0.6, v.s))
    const ox = Math.min(w / 2, Math.max(w / 2 - COLS * s, v.ox))
    const oy = Math.min(h / 2, Math.max(h / 2 - ROWS * s, v.oy))
    return { s, ox, oy }
  }
  const zoomAt = (px: number, py: number, k: number) => {
    const v = view.current
    const s = Math.min(MAX_S, Math.max(size.current.fit * 0.6, v.s * k))
    const r = s / v.s
    view.current = clamp({ s, ox: px - (px - v.ox) * r, oy: py - (py - v.oy) * r })
    paint()
  }
  const overview = () => {
    const { w, h, fit } = size.current
    const s = w < 700 ? Math.max(fit, (h / ROWS) * 0.62) : fit * 0.9
    view.current = clamp({ s, ox: (w - COLS * s) / 2, oy: (h - ROWS * s) / 2 + (w < 700 ? 0 : 10) })
    paint()
  }

  // Taille de l'écran, image hors écran, premier cadrage.
  useEffect(() => {
    const c = cv.current!
    off.current = document.createElement('canvas')
    off.current.width = COLS; off.current.height = ROWS
    img.current = new ImageData(COLS, ROWS)
    for (let i = 0; i < COLS * ROWS; i++) setCell(i, EMPTY)
    painted.current = 0
    let first = true
    const ro = new ResizeObserver(() => {
      const w = c.clientWidth, h = c.clientHeight
      size.current = { w, h, fit: Math.min(w / COLS, h / ROWS) }
      if (first) { first = false; overview() } else view.current = clamp(view.current)
      c.width = 0; paint()
    })
    ro.observe(c)
    return () => { ro.disconnect(); cancelAnimationFrame(frame.current); frame.current = 0 }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const apply = (rows: Pixel[]) => {
    for (const p of rows) {
      setCell(p.y * COLS + p.x, p.c)
      if (p.updated_at > since.current) since.current = p.updated_at
    }
    setCount(painted.current); paint()
  }

  // Chargement du mur entier, puis nouvelles cases toutes les 4 s (onglet visible seulement).
  useEffect(() => {
    let live = true
    fetchBoard().then(({ b, t }) => {
      if (!live) return
      for (let i = 0; i < b.length && i < COLS * ROWS; i++) { const ch = b[i]; if (ch !== '.') setCell(i, parseInt(ch, 16)) }
      if (t) since.current = t
      setCount(painted.current); setReady(true); paint()
    }).catch((e) => setErr((e as Error).message))
    fetchStock().then((left) => { if (live) setStock({ left, at: Date.now() }) }).catch(() => { /* réserve pleine par défaut */ })
    const t = window.setInterval(() => {
      if (document.hidden || !live) return
      fetchSince(since.current).then((r) => { if (r.length && live) apply(r) }).catch(() => { /* on réessaiera */ })
    }, POLL)
    return () => { live = false; window.clearInterval(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Recharge de la réserve.
  const left = Math.min(STOCK, stock.left + (now - stock.at) / REGEN)
  const full = left >= STOCK
  useEffect(() => {
    if (full) return
    const t = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(t)
  }, [full])
  const whole = Math.floor(left + 1e-6)
  const nextIn = full ? 0 : Math.ceil((1 - (left - whole)) * REGEN / 1000)

  const place = async () => {
    const se = selR.current
    if (!ready || !se || busy) return
    if (whole < 1) { setErr(`Réserve vide : un pixel revient dans ${nextIn} s.`); return }
    const i = se.y * COLS + se.x, before = grid.current[i], c = colorR.current
    setCell(i, c); setCount(painted.current); paint()
    setStock({ left: left - 1, at: Date.now() }); setNow(Date.now()); setErr(''); setBusy(true)
    try {
      const r = await putPixel(se.x, se.y, c)
      setStock({ left: r.left, at: Date.now() }); setNow(Date.now())
    } catch (e) {
      setCell(i, before); setCount(painted.current); paint()
      const m = (e as Error).message
      setErr(m === 'plus de pixels' ? 'Réserve vide : attendez qu’un pixel revienne.' : m)
      fetchStock().then((l) => setStock({ left: l, at: Date.now() })).catch(() => {})
    } finally { setBusy(false) }
  }

  // ── Pointeurs : glisser pour bouger, pincer pour zoomer, toucher pour choisir.
  const ptrs = useRef(new Map<number, { x: number; y: number }>())
  const gest = useRef<{ moved: boolean; sx: number; sy: number; pinch?: { d: number; mx: number; my: number; v: View } } | null>(null)

  const local = (e: { clientX: number; clientY: number }) => {
    const r = cv.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const cellAt = (x: number, y: number): Cell | null => {
    const { s, ox, oy } = view.current
    const cx = Math.floor((x - ox) / s), cy = Math.floor((y - oy) / s)
    return cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS ? { x: cx, y: cy } : null
  }
  const showCoords = (c: Cell | null) => { if (coords.current) coords.current.textContent = c ? `x ${c.x} · y ${c.y}` : '' }

  const onDown = (e: RPE<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* déjà relâché */ }
    const p = local(e)
    ptrs.current.set(e.pointerId, p)
    if (ptrs.current.size === 1) gest.current = { moved: false, sx: p.x, sy: p.y }
    else if (ptrs.current.size === 2 && gest.current) {
      const [a, b] = [...ptrs.current.values()]
      gest.current.moved = true
      gest.current.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, v: { ...view.current } }
    }
  }
  const onMove = (e: RPE<HTMLCanvasElement>) => {
    const p = local(e)
    if (e.pointerType === 'mouse') {
      const c = cellAt(p.x, p.y)
      if (c?.x !== hover.current?.x || c?.y !== hover.current?.y) { hover.current = c; showCoords(c); paint() }
    }
    const prev = ptrs.current.get(e.pointerId), g = gest.current
    if (!prev || !g) return
    ptrs.current.set(e.pointerId, p)
    if (g.pinch && ptrs.current.size >= 2) {
      const [a, b] = [...ptrs.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
      const v0 = g.pinch.v, s = Math.min(MAX_S, Math.max(size.current.fit * 0.6, v0.s * (d / g.pinch.d))), r = s / v0.s
      view.current = clamp({ s, ox: mx - (g.pinch.mx - v0.ox) * r, oy: my - (g.pinch.my - v0.oy) * r })
      paint(); return
    }
    if (!g.moved && Math.hypot(p.x - g.sx, p.y - g.sy) > 5) g.moved = true
    if (g.moved) {
      view.current = clamp({ ...view.current, ox: view.current.ox + p.x - prev.x, oy: view.current.oy + p.y - prev.y })
      paint()
    }
  }
  const onUp = (e: RPE<HTMLCanvasElement>) => {
    const g = gest.current
    ptrs.current.delete(e.pointerId)
    if (ptrs.current.size > 0) return
    gest.current = null
    if (!g || g.moved || e.type === 'pointercancel') return
    const p = local(e), c = cellAt(p.x, p.y)
    if (!c) return
    const se = selR.current
    // Souris : recliquer la case choisie la pose directement.
    if (e.pointerType === 'mouse' && se && se.x === c.x && se.y === c.y) { place(); return }
    setSel(c); showCoords(c); setErr('')
  }

  // Molette et pincement du pavé tactile : zoom vers le pointeur.
  useEffect(() => {
    const c = cv.current!
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const p = local(e), unit = e.deltaMode === 1 ? 16 : 1
      zoomAt(p.x, p.y, Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.012 : 0.0018)))
    }
    c.addEventListener('wheel', onWheel, { passive: false })
    return () => c.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Clavier : flèches pour déplacer la case, Entrée pour poser, + et − pour zoomer.
  const onKey = (e: RKE) => {
    const { w, h } = size.current
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    if (d[e.key]) {
      e.preventDefault()
      const { s, ox, oy } = view.current
      const base = selR.current ?? { x: Math.floor((w / 2 - ox) / s), y: Math.floor((h / 2 - oy) / s) }
      const n = { x: Math.min(COLS - 1, Math.max(0, base.x + d[e.key][0])), y: Math.min(ROWS - 1, Math.max(0, base.y + d[e.key][1])) }
      setSel(n); showCoords(n)
      const X = ox + (n.x + 0.5) * s, Y = oy + (n.y + 0.5) * s
      if (X < 40 || Y < 80 || X > w - 40 || Y > h - 140) { view.current = clamp({ s, ox: w / 2 - (n.x + 0.5) * s, oy: h / 2 - (n.y + 0.5) * s }); paint() }
    } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place() }
    else if (e.key === '+' || e.key === '=') zoomAt(w / 2, h / 2, 1.5)
    else if (e.key === '-') zoomAt(w / 2, h / 2, 1 / 1.5)
  }

  return (
    <div className="wall">
      <canvas ref={cv} className="wall__cv" tabIndex={0}
        role="application" aria-label={`Mur de pixels partagé, ${COLS} cases sur ${ROWS}. Flèches pour choisir une case, Entrée pour poser, plus et moins pour zoomer.`}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') { hover.current = null; showCoords(selR.current); paint() } }}
        onKeyDown={onKey} />

      <div className="wall__head">
        <p className="mono wall__label">Livre d’or</p>
        <h1 className="wall__title">Laissez un pixel.</h1>
        <p className="mono wall__stat">
          <b>{count.toLocaleString('fr-FR')}</b> {count > 1 ? 'cases peintes' : 'case peinte'} sur {(COLS * ROWS).toLocaleString('fr-FR')}
          <span className="wall__xy" ref={coords} />
        </p>
        <p className="wall__hint">
          <span className="wall__on-mouse">Molette pour zoomer, glissez pour vous déplacer, cliquez une case puis Poser.</span>
          <span className="wall__on-touch">Pincez pour zoomer, glissez pour vous déplacer, touchez une case puis Poser.</span>
        </p>
      </div>

      <div className="wall__zoom" role="group" aria-label="Zoom">
        <button type="button" onClick={() => zoomAt(size.current.w / 2, size.current.h / 2, 1.6)} aria-label="Zoomer">+</button>
        <button type="button" onClick={() => zoomAt(size.current.w / 2, size.current.h / 2, 1 / 1.6)} aria-label="Dézoomer">−</button>
        <button type="button" onClick={overview} aria-label="Voir tout le mur">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" /></svg>
        </button>
      </div>
      <Kwh id="livre-d-or" style={{ position: 'fixed', top: 'calc(var(--header-h) + 150px)', right: 18 }} />

      {err && <p className="wall__err" role="alert">{err}</p>}

      <div className="wall__dock">
        <div className="wall__pal" role="radiogroup" aria-label="Couleur">
          {PALETTE.map((p, i) => (
            <button key={p} type="button" role="radio" aria-checked={i === color} aria-label={`Couleur ${i + 1}`}
              className={`wall__sw${i === color ? ' is-on' : ''}`} style={{ ['--c' as string]: p }} onClick={() => setColor(i)} />
          ))}
        </div>
        <div className="wall__act">
          <div className="wall__stock" aria-live="polite">
            <p className="mono"><b>{whole}</b>/{STOCK} pixels<span>{full ? 'pleine' : `+1 dans ${nextIn} s`}</span></p>
            <div className="wall__bars" aria-hidden="true">
              {Array.from({ length: STOCK }, (_, i) => (
                <i key={i} style={{ ['--f' as string]: Math.max(0, Math.min(1, left - i)) }} />
              ))}
            </div>
          </div>
          <button type="button" className="wall__go" onClick={place} disabled={!ready || !sel || whole < 1 || busy}>
            <i style={{ background: PALETTE[color] }} aria-hidden="true" />
            {ready ? 'Poser' : 'Chargement…'}
          </button>
        </div>
      </div>
    </div>
  )
}
