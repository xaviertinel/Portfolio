import { useEffect, useRef, useState } from 'react'
import { MODELS, type MId } from '../data/mlModels'
import { rmse } from '../lib/ml'
import { analyze, classical, cut, KIND_TEXT, type Cand, type Pattern } from '../lib/pattern'
import { forecast as tForecast, onStatus, type TStatus } from '../lib/timestral'
import { fmt } from '../lib/util'

// ────────────────────────────────────────────────────────────────
//  « Dessinez, il prédit » : portage React de Sketch-a-Series WebGPU
//  (mrfakename, d'après townbox, Apache 2.0). Même mécanique : le
//  tableau compte 300 pas de temps, le trait devient une valeur par
//  pas, et Timestral-5M (Mistral AI) prévoit jusqu'au bord droit à
//  chaque fois que le trait avance. Ajout : la lecture du motif et
//  la comparaison avec les modèles classiques.
// ────────────────────────────────────────────────────────────────

const STEPS = 300
const MIN_LEN = 16
const MAX_CONTEXT = 1024
const SMOOTH_R = 3
const BAND_LO = 2, BAND_HI = 18
const ORANGE = [242, 107, 29]
const INK = '#121418', MISS = '#e5383b', BLUE = '#2546d4'
const TEXT_DRAW = 'Tracez une ligne de gauche à droite. Timestral la prolonge pendant que vous dessinez.'
const TEXT_FOOL = 'Dessinez le début d’une ligne et levez le doigt. Puis tracez la suite, hors de la zone ombrée si vous y arrivez.'

type Line = { id: number; pts: [number, number][]; vals: number[]; start: number; prev: { k: number; v: number } | null; done: boolean }
type Fan = { lineId: number; tip: number; q: Float64Array[]; prev: number[][]; at: number }
type Analysis = { lineId: number; p: Pattern; cands: Cand[]; tBt: number | null; tMed: number[]; h: number }

export default function Sketch() {
  const boardRef = useRef<HTMLCanvasElement>(null)
  const [hint, setHint] = useState<{ text: string; scored?: boolean; pct?: number; best?: number; dim?: boolean }>({ text: TEXT_DRAW })
  const [mode, setModeS] = useState<'draw' | 'fool'>('draw')
  const [ts, setTs] = useState<TStatus>({ state: 'idle', backend: '', ms: null })
  const [an, setAn] = useState<Analysis | null>(null)
  const [overlay, setOverlay] = useState<MId | null>(null)
  const api = useRef<{ setMode: (m: 'draw' | 'fool') => void; setOverlay: (c: Cand | null) => void } | null>(null)

  useEffect(() => onStatus(setTs), [])

  useEffect(() => {
    const board = boardRef.current!
    const g = board.getContext('2d')!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const FADE_MS = reduce ? 0 : 180
    let cw = 0, ch = 0, step = 1, nextId = 0, raf = 0, firstTouch = false, alive = true
    let ov: Cand | null = null, ovTip = 0
    const state = {
      mode: 'draw' as 'draw' | 'fool',
      phase: 'idle' as 'idle' | 'context' | 'frozen' | 'scored',
      line: null as Line | null,
      reply: null as Line | null,
      fan: null as Fan | null,
      demo: null as { line: Line; fan: Fan | null } | null,
      pointer: null as number | null,
    }
    let best = 0
    try { best = Number(localStorage.getItem('sketch-portfolio-best')) || 0 } catch { /* stockage coupé */ }

    /* ─────────── traits ─────────── */
    function fit() {
      const r = board.getBoundingClientRect(), dpr = window.devicePixelRatio || 1
      const ow = cw, oh = ch
      cw = r.width; ch = r.height
      board.width = Math.round(cw * dpr); board.height = Math.round(ch * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      step = cw / STEPS
      return [ow, oh]
    }
    const px = (k: number) => k * step
    const py = (v: number) => (1 - v) * ch
    const newLine = (): Line => ({ id: ++nextId, pts: [], vals: [], start: 0, prev: null, done: false })
    const tipOf = (s: Line) => s.start + s.vals.length - 1

    // Aller vers la droite remplit chaque pas franchi par interpolation ; aller vers la gauche est ignoré.
    function extend(s: Line, x: number, y: number) {
      const k = x / step, v = 1 - y / ch
      if (!s.prev) { s.start = Math.max(0, Math.round(k)); s.vals.push(v); s.prev = { k, v }; s.pts.push([x, y]); return }
      if (k <= s.prev.k) return
      const { k: k1, v: v1 } = s.prev
      for (let j = s.start + s.vals.length; j <= k; j++) s.vals.push(v1 + ((v - v1) * (j - k1)) / (k - k1))
      s.prev = { k, v }; s.pts.push([x, y])
    }

    /* ─────────── prévisions ─────────── */
    function smoothed(q: Float32Array[]) {
      return q.map((row) => {
        const out = new Float64Array(row.length)
        for (let i = 0; i < row.length; i++) {
          const r = Math.min(SMOOTH_R, i), a = Math.max(0, i - r), b = Math.min(row.length - 1, i + r)
          let s = 0
          for (let j = a; j <= b; j++) s += row[j]
          out[i] = s / (b - a + 1)
        }
        return out
      })
    }
    const easeOut = (t: number) => 1 - (1 - t) ** 3
    function valueAt(fan: Fan, lv: number, i: number, now: number) {
      const t = FADE_MS ? Math.min(1, (now - fan.at) / FADE_MS) : 1
      return fan.prev[lv][i] + (fan.q[lv][i] - fan.prev[lv][i]) * easeOut(t)
    }
    function showFan(lineId: number, tip: number, raw: Float32Array[]) {
      const q = smoothed(raw), now = performance.now(), old = state.fan
      const prev = q.map((row, lv) => Array.from(row, (v, i) => {
        if (!old || old.lineId !== lineId) return v
        const j = tip + i - old.tip
        return j >= 0 && j < old.q[lv].length ? valueAt(old, lv, j, now) : v
      }))
      state.fan = { lineId, tip, q, prev, at: now }
      redraw()
    }

    let sentFor = { id: 0, len: 0 }, busyLine = false
    async function forecastLine(final = false) {
      const s = state.line
      if (!s || busyLine || s.vals.length < MIN_LEN) return
      if (!final && sentFor.id === s.id && sentFor.len === s.vals.length) return
      sentFor = { id: s.id, len: s.vals.length }
      const len = s.vals.length
      const tip = tipOf(s), h = Math.max(16, STEPS - 1 - tip)
      const y = s.vals.slice(-MAX_CONTEXT).map((v) => Math.round(v * 1e5) / 1e5)
      busyLine = true
      const res = await tForecast(y, h)
      busyLine = false
      if (!alive) return
      const live = state.line && state.line.id === s.id && !(state.mode === 'fool' && state.phase !== 'context')
      if (res && live) {
        showFan(s.id, tip, res.q)
        if (s.done && s.vals.length === len) study(s, h)
      }
      const cur = state.line
      if (cur && (cur.id !== s.id || cur.vals.length !== sentFor.len)) forecastLine(cur.done)
      else if (state.mode === 'fool' && state.phase === 'context' && cur && cur.done && state.fan && state.fan.lineId === cur.id) freeze()
    }

    /* ─────────── lecture du motif et modèles classiques ─────────── */
    async function study(s: Line, h: number) {
      const y = s.vals.slice(-MAX_CONTEXT)
      if (y.length < 24 || !state.fan) return
      const p = analyze(y, STEPS)
      const cands = classical(y, h, p)
      const tMed = Array.from(state.fan.q[10])
      setAn({ lineId: s.id, p, cands, tBt: null, tMed, h })
      const { head, tail, L } = cut(y, h)
      if (head.length < 16) return
      const r = await tForecast(head.map((v) => Math.round(v * 1e5) / 1e5), L)
      if (!alive || !r || state.line?.id !== s.id) return
      const bt = rmse(Array.from(r.q[10]), tail)
      setAn((a) => (a && a.lineId === s.id ? { ...a, tBt: bt } : a))
    }

    /* ─────────── mode « piégez-le » ─────────── */
    function freeze() {
      state.phase = 'frozen'
      setHint({ text: 'Tracez maintenant la suite, en partant du bout de votre ligne.' })
    }
    function missShare(reply: Line, fan: Fan) {
      let n = 0, out = 0
      reply.vals.forEach((v, j) => {
        const i = reply.start + j - fan.tip - 1
        if (i < 0 || i >= fan.q[0].length) return
        n++
        if (v < fan.q[BAND_LO][i] || v > fan.q[BAND_HI][i]) out++
      })
      return n >= 10 ? out / n : null
    }
    function score() {
      const share = missShare(state.reply!, state.fan!)
      if (share == null) { setHint({ text: 'Trop court pour être noté. Tracez une suite plus longue.', scored: true }); return }
      state.phase = 'scored'
      const pct = Math.round(share * 100)
      if (pct > best) { best = pct; try { localStorage.setItem('sketch-portfolio-best', String(best)) } catch { /* stockage coupé */ } }
      setHint({ text: '', scored: true, pct, best })
      redraw()
    }
    function reset() {
      state.line = state.reply = state.fan = null; state.phase = 'idle'
      ov = null; setOverlay(null); setAn(null)
      setHint({ text: state.mode === 'fool' ? TEXT_FOOL : TEXT_DRAW })
      redraw()
    }
    api.current = {
      setMode: (m) => { state.mode = m; setModeS(m); reset() },
      setOverlay: (c) => { ov = c; ovTip = state.line ? tipOf(state.line) : 0; redraw() },
    }

    /* ─────────── pointeur (souris, stylet, doigt) ─────────── */
    const local = (e: PointerEvent): [number, number] => { const r = board.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    function down(e: PointerEvent) {
      if (state.pointer !== null || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
      state.pointer = e.pointerId; board.setPointerCapture(e.pointerId)
      state.demo = null; firstTouch = true
      const [x, y] = local(e)
      if (state.mode === 'fool' && state.phase === 'frozen' && state.fan && state.line && x >= px(tipOf(state.line)) - 40) {
        state.reply = newLine(); extend(state.reply, x, y); redraw()
        return
      }
      state.line = newLine(); state.reply = null; state.fan = null
      ov = null; setOverlay(null); setAn(null)
      if (state.mode === 'fool') { state.phase = 'context'; setHint({ text: TEXT_FOOL }) }
      else setHint({ text: TEXT_DRAW, dim: true })
      extend(state.line, x, y)
      redraw()
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== state.pointer) return
      const target = state.reply || state.line
      if (!target) return
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : []
      for (const p of list.length ? list : [e]) { const [x, y] = local(p); extend(target, x, y) }
      if (!state.reply) forecastLine()
      redraw()
    }
    function lift(e: PointerEvent) {
      if (e.pointerId !== state.pointer) return
      state.pointer = null
      if (state.reply) { score(); return }
      if (!state.line) return
      state.line.done = true
      if (state.mode === 'fool' && state.line.vals.length < MIN_LEN) setHint({ text: 'Trop court pour prévoir. Tracez un début plus long.', scored: true })
      forecastLine(true)
    }
    board.addEventListener('pointerdown', down)
    board.addEventListener('pointermove', move)
    board.addEventListener('pointerup', lift)
    board.addEventListener('pointercancel', lift)
    board.addEventListener('lostpointercapture', lift)

    /* ─────────── dessin ─────────── */
    const rgba = (a: number) => `rgba(${ORANGE.join(',')},${a})`
    function drawFan(fan: Fan, line: Line, alpha: number, now: number) {
      const n = fan.q[0].length, anchor = line.vals[Math.min(line.vals.length - 1, fan.tip - line.start)]
      const x0 = px(fan.tip), y0 = py(anchor), x = (i: number) => px(fan.tip + 1 + i)
      for (let b = 1; b <= 9; b++) { // 5-95 %, 10-90 %, … 45-55 %
        g.beginPath(); g.moveTo(x0, y0)
        for (let i = 0; i < n; i++) g.lineTo(x(i), py(valueAt(fan, 20 - b, i, now)))
        for (let i = n - 1; i >= 0; i--) g.lineTo(x(i), py(valueAt(fan, b, i, now)))
        g.closePath(); g.fillStyle = rgba(0.075 * alpha); g.fill()
      }
      g.beginPath(); g.moveTo(x0, y0)
      for (let i = 0; i < n; i++) g.lineTo(x(i), py(valueAt(fan, 10, i, now)))
      g.strokeStyle = rgba(alpha); g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke()
    }
    function drawOverlay(c: Cand, line: Line) {
      const tip = ovTip, anchor = line.vals[line.vals.length - 1]
      const x = (i: number) => px(tip + 1 + i)
      g.beginPath(); g.moveTo(px(tip), py(anchor))
      c.hi.forEach((v, i) => g.lineTo(x(i), py(v)))
      for (let i = c.lo.length - 1; i >= 0; i--) g.lineTo(x(i), py(c.lo[i]))
      g.closePath(); g.fillStyle = 'rgba(37,70,212,0.08)'; g.fill()
      g.beginPath(); g.moveTo(px(tip), py(anchor))
      c.fc.forEach((v, i) => g.lineTo(x(i), py(v)))
      g.setLineDash([6, 5]); g.strokeStyle = BLUE; g.lineWidth = 2; g.stroke(); g.setLineDash([])
    }
    function drawLine(s: Line, color: string) {
      const p = s.pts
      if (!p.length) return
      g.beginPath(); g.moveTo(p[0][0], p[0][1])
      if (p.length === 1) g.lineTo(p[0][0] + 0.1, p[0][1])
      for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2)
      if (p.length > 1) g.lineTo(p[p.length - 1][0], p[p.length - 1][1])
      g.strokeStyle = color; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke()
    }
    function drawReply(s: Line, fan: Fan) {
      g.lineWidth = 3; g.lineCap = 'round'
      for (let j = 1; j < s.vals.length; j++) {
        const i = s.start + j - fan.tip - 1
        const miss = i >= 0 && i < fan.q[0].length && (s.vals[j] < fan.q[BAND_LO][i] || s.vals[j] > fan.q[BAND_HI][i])
        g.beginPath(); g.moveTo(px(s.start + j - 1), py(s.vals[j - 1])); g.lineTo(px(s.start + j), py(s.vals[j]))
        g.strokeStyle = miss ? MISS : INK; g.stroke()
      }
    }
    function redraw() { if (!raf) raf = requestAnimationFrame(paint) }
    function paint() {
      raf = 0
      const now = performance.now()
      g.clearRect(0, 0, cw, ch)
      const d = state.demo
      if (d && d.fan) {
        drawFan(d.fan, d.line, 0.55, now)
        drawLine(d.line, 'rgba(18,20,24,0.35)')
        g.font = `500 13px ${getComputedStyle(board).fontFamily}`; g.fillStyle = '#8a919c'
        g.fillText('exemple', d.line.pts[0][0], Math.min(...d.line.pts.map((p) => p[1])) - 18)
      }
      if (state.line && state.fan && state.fan.lineId === state.line.id) drawFan(state.fan, state.line, 1, now)
      if (state.line && ov) drawOverlay(ov, state.line)
      if (state.line) drawLine(state.line, INK)
      if (state.reply && state.fan) drawReply(state.reply, state.fan)
      if ((state.fan && now - state.fan.at < FADE_MS) || (d && d.fan && now - d.fan.at < FADE_MS)) redraw()
    }

    /* ─────────── exemple et redimensionnement ─────────── */
    function demoLine() {
      const s = newLine(), k0 = Math.round(STEPS * 0.06), k1 = Math.round(STEPS * 0.5)
      for (let k = k0; k <= k1; k++) extend(s, px(k), ch * (0.56 - 0.1 * Math.sin((((k - k0) / 34) * 2 * Math.PI) / 2.2) - 0.0006 * (k - k0)))
      return s
    }
    async function showDemo() {
      if (!cw || !ch || firstTouch) return
      const d: { line: Line; fan: Fan | null } = { line: demoLine(), fan: null }
      state.demo = d; redraw()
      const tip = tipOf(d.line), res = await tForecast(d.line.vals.map((v) => Math.round(v * 1e5) / 1e5), STEPS - 1 - tip)
      if (alive && res && state.demo === d) { const q = smoothed(res.q); d.fan = { lineId: d.line.id, tip, q, prev: q.map((r) => Array.from(r)), at: performance.now() }; redraw() }
    }
    function onResize() {
      const [ow, oh] = fit()
      if (!ow || !oh) return
      if (Math.abs(ow - cw) > 40 || Math.abs(oh - ch) > 120) { state.line = state.reply = state.fan = null; state.phase = 'idle'; ov = null }
      else for (const s of [state.line, state.reply]) if (s) s.pts = s.pts.map(([x, y]) => [(x * cw) / ow, (y * ch) / oh])
      if (state.demo) state.demo.line = demoLine()
      redraw()
    }
    const ro = new ResizeObserver(() => { const r = board.getBoundingClientRect(); if (r.width !== cw || r.height !== ch) onResize() })
    ro.observe(board)
    fit(); redraw()
    // Le modèle (21 Mo) ne se charge que lorsque le tableau approche de l'écran.
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); showDemo() } }, { rootMargin: '300px' })
    io.observe(board)

    return () => {
      alive = false; ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf)
      board.removeEventListener('pointerdown', down); board.removeEventListener('pointermove', move)
      board.removeEventListener('pointerup', lift); board.removeEventListener('pointercancel', lift); board.removeEventListener('lostpointercapture', lift)
    }
  }, [])

  const status = ts.state === 'error' ? 'Le modèle n’a pas pu être chargé dans ce navigateur'
    : ts.backend ? `Timestral-5M sur ${ts.backend}${ts.ms == null ? '' : ` · ${Math.round(ts.ms)} ms par prévision`}` : ts.state === 'loading' ? 'Chargement de Timestral-5M (21 Mo, une seule fois)' : 'Timestral-5M se chargera au premier trait'

  const toggle = (c: Cand) => {
    const on = overlay === c.id ? null : c.id
    setOverlay(on)
    api.current?.setOverlay(on ? c : null)
  }

  return (
    <div className="sk">
      <div className="sk__board">
        <canvas ref={boardRef} className="sk__canvas" aria-label="Tableau de dessin : tracez le début d’une série, le modèle prédit la suite" />
        <div className="sk__top">
          <div className="sk__text">
            <p className="sk__title">Dessinez, il prédit</p>
            <p className={`sk__hint${hint.scored ? ' is-score' : ''}`} style={{ opacity: hint.dim ? 0.45 : 1 }}>
              {hint.pct != null ? <><b>{hint.pct} %</b> de votre ligne est sortie de la bande à 80 %. Record : {hint.best} %. Touchez pour rejouer.</> : hint.text}
            </p>
          </div>
          <button type="button" className="sk__mode" aria-pressed={mode === 'fool'} onClick={() => api.current?.setMode(mode === 'draw' ? 'fool' : 'draw')}>Piégez-le</button>
        </div>
        <div className="sk__bottom">
          <span className={`sk__status${ts.state === 'loading' && !ts.backend ? ' is-loading' : ''}`}>{status}</span>
          <span className="sk__links">
            <a href="https://mistral.ai/fr/news/timestral/" target="_blank" rel="noreferrer">Timestral</a>
            <a href="https://huggingface.co/spaces/mrfakename/sketch-a-series-webgpu" target="_blank" rel="noreferrer">Original</a>
          </span>
        </div>
      </div>

      {an ? <Study an={an} overlay={overlay} toggle={toggle} /> : (
        <p className="sk__empty">Levez le trait : la lecture de votre motif et la comparaison avec les modèles classiques s’affichent ici.</p>
      )}

      <p className="sk__credit">
        D’après <a href="https://huggingface.co/spaces/townbox/sketch-a-series" target="_blank" rel="noreferrer">Sketch-a-Series</a> de townbox,
        porté dans le navigateur par <a href="https://huggingface.co/spaces/mrfakename/sketch-a-series-webgpu" target="_blank" rel="noreferrer">mrfakename</a> (licence <a href={`${import.meta.env.BASE_URL}sketch/LICENSE`} target="_blank" rel="noreferrer">Apache 2.0</a>, <a href={`${import.meta.env.BASE_URL}sketch/NOTICE`} target="_blank" rel="noreferrer">notice</a>).
        Modèle <a href="https://huggingface.co/mistralai/Timestral-5M" target="_blank" rel="noreferrer">Timestral-5M</a> de Mistral AI (licence MIT modifiée), exécuté en local avec onnxruntime-web : rien de ce que vous dessinez ne quitte votre navigateur.
      </p>
    </div>
  )
}

function Study({ an, overlay, toggle }: { an: Analysis; overlay: MId | null; toggle: (c: Cand) => void }) {
  const { p, cands, tBt, tMed, h } = an
  const k = KIND_TEXT[p.kind]
  const dist = (c: Cand) => rmse(c.fc.slice(0, h), tMed.slice(0, h))
  const valid = cands.filter((c) => Number.isFinite(c.bt))
  const bestC = valid.length ? valid.reduce((a, b) => (b.bt < a.bt ? b : a)) : null
  const nearest = cands.reduce((a, b) => (dist(b) < dist(a) ? b : a))
  const rows = [...cands.map((c) => ({ id: c.id, bt: c.bt, c })), { id: 'timestral' as MId, bt: tBt ?? NaN, c: null as Cand | null }]
    .sort((a, b) => (Number.isFinite(a.bt) ? a.bt : 9) - (Number.isFinite(b.bt) ? b.bt : 9))
  const max = Math.max(...rows.filter((r) => Number.isFinite(r.bt)).map((r) => r.bt), 1e-6)
  const tWins = tBt != null && bestC && tBt < bestC.bt
  const pctTxt = (v: number) => `${fmt(v * 100, 1)} %`

  return (
    <div className="sk__study">
      <div className="sk__read">
        <p className="mono">Ce que je lis dans votre tracé</p>
        <h4>{k.label}</h4>
        <p>{k.text}</p>
        <dl className="sk__dl">
          <div><dt>Tendance</dt><dd>{Math.abs(p.slope) < 0.08 ? 'aucune' : `${p.slope > 0 ? 'montante' : 'descendante'} (${p.r2 > 0.6 ? 'nette' : 'faible'})`}</dd></div>
          <div><dt>Cycle</dt><dd>{p.period ? `tous les ${p.period} pas` : 'aucun'}</dd></div>
          <div><dt>Bruit</dt><dd>{p.noise < 0.04 ? 'faible' : p.noise < 0.1 ? 'moyen' : 'fort'}</dd></div>
          <div><dt>Inertie</dt><dd>{p.inertia > 0.95 ? 'très forte' : p.inertia > 0.8 ? 'forte' : 'faible'}</dd></div>
        </dl>
      </div>

      <div className="sk__verdict">
        <p className="mono">Le modèle classique le plus proche de Timestral</p>
        <h4>{MODELS[nearest.id].name}</h4>
        <p>{MODELS[nearest.id].idea} Sa prévision s’écarte en moyenne de {pctTxt(dist(nearest))} de la hauteur du tableau par rapport à la médiane de Timestral.</p>
        {bestC && (
          <p className="sk__rel">
            <span className="mono">Le plus fiable pour ce motif</span>
            {tWins
              ? <>Timestral, sur la fin de votre tracé ({pctTxt(tBt!)} d’erreur), devant {MODELS[bestC.id].name} ({pctTxt(bestC.bt)}). Le modèle de fondation reconnaît le motif sans aucun entraînement.</>
              : <>{MODELS[bestC.id].name} ({pctTxt(bestC.bt)} d’erreur sur la fin de votre tracé){tBt != null ? <>, devant Timestral ({pctTxt(tBt)})</> : null}. {MODELS[bestC.id].when}</>}
          </p>
        )}
      </div>

      <div className="sk__table">
        <p className="mono">Test rétrospectif : chaque modèle prévoit la fin de votre tracé sans l’avoir vue</p>
        <ol>
          {rows.map((r) => (
            <li key={r.id} className={`${r.id === 'timestral' ? 'is-t' : ''}${overlay === r.id ? ' is-on' : ''}`}>
              <span className="sk__mn">{MODELS[r.id].short}</span>
              <span className="lb__track"><span className="lb__fill" style={{ width: Number.isFinite(r.bt) ? `${(r.bt / max) * 100}%` : '0%' }} /></span>
              <b>{Number.isFinite(r.bt) ? pctTxt(r.bt) : r.id === 'timestral' ? '…' : 'n/a'}</b>
              {r.c ? <button type="button" onClick={() => toggle(r.c!)} aria-pressed={overlay === r.id}>{overlay === r.id ? 'masquer' : 'superposer'}</button> : <span className="sk__dot" aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <p className="sk__foot">Erreur quadratique moyenne en pourcentage de la hauteur du tableau. « Superposer » trace la prévision du modèle classique en pointillés bleus, avec sa bande à 80 %, à côté de l’éventail orange de Timestral.</p>
      </div>
    </div>
  )
}
