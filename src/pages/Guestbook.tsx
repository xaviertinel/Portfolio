import { useCallback, useEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import { COLS, COOLDOWN, PALETTE, ROWS, fetchPixels, putPixel, type Pixel } from '../lib/pixels'
import { Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'

// ────────────────────────────────────────────────────────────────
//  Livre d'or, version mur de pixels : un seul tableau, partagé par tous.
//  Chacun pose un pixel toutes les quelques secondes et laisse sa trace.
//  Souris : on survole, on clique. Doigt : on appuie, on glisse pour viser
//  (une loupe montre la case), on relâche pour poser.
// ────────────────────────────────────────────────────────────────

const EMPTY = -1
const POLL = 4000

export default function Guestbook() {
  const grid = useRef<Int8Array>(new Int8Array(COLS * ROWS).fill(EMPTY))
  const last = useRef<string | undefined>(undefined)
  const cv = useRef<HTMLCanvasElement>(null)
  const lens = useRef<HTMLCanvasElement>(null)
  const [color, setColor] = useState(4)
  const [count, setCount] = useState(0)
  const [aim, setAim] = useState<{ x: number; y: number; touch: boolean } | null>(null)
  const [ready, setReady] = useState(false)
  const [until, setUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const [mine, setMine] = useState(0)
  const [err, setErr] = useState('')
  const [mineAt, setMineAt] = useState<{ x: number; y: number } | null>(null)

  /** Dessine le tableau : un point gris pour une case vide, un carré pour une case peinte. */
  const draw = useCallback(() => {
    const c = cv.current
    if (!c) return
    const w = c.clientWidth
    if (!w) return
    const d = Math.min(2, window.devicePixelRatio || 1)
    const s = w / COLS, h = s * ROWS
    if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
    const ctx = c.getContext('2d')!
    ctx.setTransform(d, 0, 0, d, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const g = grid.current
    let n = 0
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const v = g[y * COLS + x]
      if (v === EMPTY) {
        ctx.fillStyle = 'rgba(43,44,48,.16)'
        ctx.beginPath(); ctx.arc((x + 0.5) * s, (y + 0.5) * s, Math.max(0.8, s * 0.07), 0, 6.283); ctx.fill()
      } else {
        n++
        ctx.fillStyle = PALETTE[v]
        ctx.fillRect(x * s, y * s, s + 0.5, s + 0.5)
      }
    }
    setCount(n)
    if (aim) {
      ctx.fillStyle = PALETTE[color]; ctx.globalAlpha = 0.55
      ctx.fillRect(aim.x * s, aim.y * s, s, s); ctx.globalAlpha = 1
      ctx.strokeStyle = '#2b2c30'; ctx.lineWidth = 1.5
      ctx.strokeRect(aim.x * s + 0.75, aim.y * s + 0.75, s - 1.5, s - 1.5)
    }
    if (mineAt && !aim) {
      ctx.strokeStyle = '#12a594'; ctx.lineWidth = 2
      ctx.strokeRect(mineAt.x * s - 1, mineAt.y * s - 1, s + 2, s + 2)
    }
    // Loupe tactile : 9 × 9 cases autour de la visée.
    const L = lens.current
    if (L && aim?.touch) {
      const R = 4, ls = L.clientWidth / (R * 2 + 1)
      if (L.width !== Math.round(L.clientWidth * d)) { L.width = Math.round(L.clientWidth * d); L.height = L.width }
      const lc = L.getContext('2d')!
      lc.setTransform(d, 0, 0, d, 0, 0)
      lc.fillStyle = '#f1efe9'; lc.fillRect(0, 0, L.clientWidth, L.clientWidth)
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const x = aim.x + i, y = aim.y + j
        if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue
        const v = g[y * COLS + x], px = (i + R) * ls, py = (j + R) * ls
        if (v === EMPTY) { lc.fillStyle = 'rgba(43,44,48,.22)'; lc.beginPath(); lc.arc(px + ls / 2, py + ls / 2, 1.6, 0, 6.283); lc.fill() }
        else { lc.fillStyle = PALETTE[v]; lc.fillRect(px, py, ls + 0.5, ls + 0.5) }
      }
      lc.fillStyle = PALETTE[color]; lc.fillRect(R * ls, R * ls, ls, ls)
      lc.strokeStyle = '#2b2c30'; lc.lineWidth = 2; lc.strokeRect(R * ls + 1, R * ls + 1, ls - 2, ls - 2)
    }
  }, [aim, color, mineAt])

  const apply = (rows: Pixel[]) => {
    for (const p of rows) {
      grid.current[p.y * COLS + p.x] = p.c
      if (!last.current || p.updated_at > last.current) last.current = p.updated_at
    }
  }

  // Chargement, puis nouvelles cases toutes les quelques secondes (onglet visible seulement).
  useEffect(() => {
    let live = true
    fetchPixels().then((r) => { if (!live) return; apply(r); setReady(true); draw() }).catch((e) => setErr((e as Error).message))
    const t = window.setInterval(() => {
      if (document.hidden || !live) return
      fetchPixels(last.current).then((r) => { if (r.length && live) { apply(r); draw() } }).catch(() => { /* on réessaiera */ })
    }, POLL)
    return () => { live = false; window.clearInterval(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { draw() }, [draw])
  useEffect(() => {
    const c = cv.current
    if (!c) return
    const ro = new ResizeObserver(() => { c.width = 0; draw() })
    ro.observe(c)
    return () => ro.disconnect()
  }, [draw])

  // Compte à rebours du prochain pixel.
  useEffect(() => {
    if (until <= Date.now()) return
    const t = window.setInterval(() => { setNow(Date.now()); if (Date.now() >= until) window.clearInterval(t) }, 100)
    return () => window.clearInterval(t)
  }, [until])
  const wait = Math.max(0, until - now)

  const cell = (e: RPE) => {
    const r = cv.current!.getBoundingClientRect()
    const x = Math.floor(((e.clientX - r.left) / r.width) * COLS), y = Math.floor(((e.clientY - r.top) / r.height) * ROWS)
    return x >= 0 && y >= 0 && x < COLS && y < ROWS ? { x, y } : null
  }

  const place = async (x: number, y: number) => {
    if (!ready) return
    if (Date.now() < until) { setErr(''); return }
    const i = y * COLS + x, before = grid.current[i]
    grid.current[i] = color; setMineAt({ x, y }); setUntil(Date.now() + COOLDOWN); setNow(Date.now()); setErr(''); draw()
    try {
      await putPixel(x, y, color)
      setMine((m) => m + 1)
    } catch (e) {
      grid.current[i] = before; setMineAt(null); draw()
      setErr((e as Error).message === 'trop rapide' ? 'Doucement : un pixel toutes les quatre secondes.' : (e as Error).message)
    }
  }

  const onDown = (e: RPE<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse') return
    const c = cell(e); if (!c) return
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* pointeur déjà relâché */ }
    setAim({ ...c, touch: true })
  }
  const onMove = (e: RPE<HTMLCanvasElement>) => {
    const c = cell(e)
    if (e.pointerType === 'mouse') { setAim(c ? { ...c, touch: false } : null); return }
    if (aim?.touch && c) setAim({ ...c, touch: true })
  }
  const onUp = (e: RPE<HTMLCanvasElement>) => {
    const c = cell(e)
    if (e.pointerType === 'mouse') { if (c) place(c.x, c.y); return }
    if (aim?.touch) { const t = c ?? aim; setAim(null); place(t.x, t.y) }
  }

  const pct = wait / COOLDOWN

  return (
    <div className="page guestbook">
      <section className="shell rel">
        <Kwh id="livre-d-or" style={{ top: 10, right: '8%' }} />
        <div className="page__head">
          <p className="mono label">Livre d’or · mur de pixels</p>
          <SplitTitle className="page__title" delay={0.5}>Laissez un pixel.</SplitTitle>
          <Reveal delay={0.8}><p className="page__lede">Un seul tableau, partagé par tous les visiteurs. Choisissez une couleur, posez un pixel, revenez dans quatre secondes. Ce que le mur devient ne dépend que de vous.</p></Reveal>
        </div>
      </section>

      <section className="shell px">
        <div className="px__card">
          <div className="px__bar">
            <p className="mono px__stat"><b>{count.toLocaleString('fr-FR')}</b> / {(COLS * ROWS).toLocaleString('fr-FR')} cases peintes{mine > 0 && <> · <b>{mine}</b> par vous</>}</p>
            <p className={`mono px__wait${wait > 0 ? ' is-on' : ''}`} aria-live="polite">
              <span className="px__ring" style={{ ['--p' as string]: pct }} aria-hidden="true" />
              {!ready ? 'Chargement…' : wait > 0 ? `Prochain pixel dans ${Math.ceil(wait / 1000)} s` : 'À vous de poser'}
            </p>
          </div>
          <div className="px__board">
            <canvas ref={cv} className="px__cv" role="img" aria-label={`Mur de pixels de ${COLS} cases sur ${ROWS}, ${count} cases peintes`}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setAim(null) }}
              onPointerCancel={() => setAim(null)} />
            {aim?.touch && (
              <canvas ref={lens} className="px__lens" aria-hidden="true"
                style={{ left: `${((aim.x + 0.5) / COLS) * 100}%`, top: `${(aim.y / ROWS) * 100}%` }} />
            )}
          </div>
          <div className="px__tools">
            <div className="px__pal" role="radiogroup" aria-label="Couleur">
              {PALETTE.map((p, i) => (
                <button key={p} type="button" role="radio" aria-checked={i === color} aria-label={`Couleur ${i + 1}`}
                  className={`px__sw${i === color ? ' is-on' : ''}`} style={{ ['--c' as string]: p }} onClick={() => setColor(i)} />
              ))}
            </div>
            <p className="px__hint">
              <span className="px__on-mouse">Survolez une case, cliquez pour poser.</span>
              <span className="px__on-touch">Appuyez, glissez pour viser, relâchez pour poser.</span>
            </p>
          </div>
        </div>
        {err && <p className="gb-err" role="alert">{err}</p>}
      </section>
    </div>
  )
}
