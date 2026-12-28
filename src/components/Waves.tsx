import { useEffect, useRef } from 'react'
import { reduced } from '../lib/motion'

/**
 * Vagues en caractères : une mer bleue vient lécher une plage dorée en diagonale.
 * Grille de glyphes dessinée sur canvas, regroupés par couleur pour limiter
 * les changements de style. Le pointeur souffle : un champ de vent déplace les
 * caractères dans le sens du geste, puis retombe. Pause hors écran, image fixe
 * en mouvement réduit.
 */

const FOAM = ' :~+=ox08@'
const SAND = ' :·+*o'
const SECONDS = 14

// Sur fond blanc : du bleu très clair au large jusqu'au bleu profond des rouleaux.
const SEA = ['#93a6f1', '#6f88ec', '#4a68e2', '#2546d4', '#1f3cbd', '#1b33a8']
// Sable : du plus clair, mouillé, au plus soutenu, sec.
const GOLD = ['#e6bb3c', '#e2ae1c', '#d89f0f', '#c98f08', '#b57e04']

function hash(i: number, j: number) {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453
  return s - Math.floor(s)
}

export function Waves({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    let cols = 0, rows = 0, cw = 7, ch = 11, raf = 0, visible = false, last = 0
    const t0 = performance.now()
    const still = reduced()
    // Champ de vent, en cellules : déplacement horizontal et vertical par case.
    let wx = new Float32Array(0), wy = new Float32Array(0), tx = new Float32Array(0), ty = new Float32Array(0)
    let px = -1, py = -1, pt = 0, gust = 0

    const size = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(r.width * dpr)
      cv.height = Math.round(r.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const fs = r.width < 600 ? 6.5 : 7.5
      ch = fs
      ctx.font = `${fs}px ui-monospace, SFMono-Regular, Menlo, monospace`
      // Largeur exacte d'un caractère : une ligne entière s'écrit d'un coup.
      cw = ctx.measureText('0').width
      cols = Math.ceil(r.width / cw)
      rows = Math.ceil(r.height / ch)
      wx = new Float32Array(cols * rows); wy = new Float32Array(cols * rows)
      tx = new Float32Array(cols * rows); ty = new Float32Array(cols * rows)
      ctx.font = `${fs}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.textBaseline = 'top'
    }

    const draw = (time: number) => {
      const t = ((time - t0) / 1000) % SECONDS
      const ph = (t / SECONDS) * Math.PI * 2
      const r = cv.getBoundingClientRect()
      ctx.clearRect(0, 0, r.width, r.height)
      // Une ligne de texte par couleur et par rangée : quelques centaines d'appels au lieu de milliers.
      const lines: Map<string, string[][]> = new Map()
      const put = (color: string, i: number, j: number, c: string) => {
        let b = lines.get(color)
        if (!b) { b = []; lines.set(color, b) }
        const l = (b[j] ??= [])
        while (l.length < i) l.push(' ')
        l.push(c)
      }

      if (gust > 0) {
        // Diffusion douce (le souffle s'étale) puis amortissement (il retombe).
        let sum = 0
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const n = j * cols + i
          const l = i > 0 ? n - 1 : n, rr = i < cols - 1 ? n + 1 : n, u = j > 0 ? n - cols : n, d = j < rows - 1 ? n + cols : n
          tx[n] = (wx[n] * 4 + wx[l] + wx[rr] + wx[u] + wx[d]) / 8 * 0.93
          ty[n] = (wy[n] * 4 + wy[l] + wy[rr] + wy[u] + wy[d]) / 8 * 0.93
          sum += Math.abs(tx[n]) + Math.abs(ty[n])
        }
        ;[wx, tx] = [tx, wx]; [wy, ty] = [ty, wy]
        gust = sum > 0.5 ? 1 : 0
        if (!gust) { wx.fill(0); wy.fill(0) }
      }

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          // Le vent décale la case lue : le motif semble poussé dans le sens du geste.
          const n = j * cols + i
          const dx = wx[n], dy = wy[n]
          const si = i - dx, sj = j - dy
          const wind = Math.hypot(dx, dy)
          const nx = si / cols
          const ny = sj / rows
          // c : distance vers la plage (augmente vers la droite et le bas).
          const c = nx * 0.95 + ny * 0.45
          // a : position le long du rivage.
          const a = ny * 1.4 - nx * 0.6
          // Le rivage avance et recule, avec une ondulation le long de la plage.
          const edge = 0.62 + 0.07 * Math.sin(ph) + 0.035 * Math.sin(a * 7 + ph * 2) + 0.02 * Math.sin(a * 17 - ph * 3)
          const depth = edge - c
          const h = hash(Math.round(si), Math.round(sj))

          if (depth > 0) {
            // Rouleaux parallèles au rivage qui avancent vers la plage.
            const roll = Math.pow(Math.max(0, Math.sin(c * 38 - ph * 6 + Math.sin(a * 9) * 0.8)), 6)
            const swash = Math.exp(-depth * 26)
            const fade = Math.exp(-depth * 3.2)
            let v = Math.max(swash, roll * fade * 0.85, 0.1 + 0.1 * Math.sin(c * 90 - ph * 10 + a * 30)) + (h - 0.5) * 0.24
            v += 0.08 * Math.sin(a * 23 + ph * 4 + nx * 9)
            // Embruns : le vent soulève l'écume.
            v += Math.min(0.45, wind * 0.06) * (0.5 + h)
            if (v < 0.05) { if (h > 0.45) put(SEA[0], i, j, '·'); continue }
            const k = Math.min(FOAM.length - 1, Math.max(1, Math.round(v * (FOAM.length - 1))))
            put(SEA[Math.min(SEA.length - 1, Math.floor(v * SEA.length))], i, j, FOAM[k])
          } else {
            // Sable : grain fixe, plus sombre là où l'eau vient de passer.
            const dry = Math.min(1, -depth * 6)
            if (h < 0.2 - dry * 0.1) continue
            const tw = h > 0.985 ? 0.5 + 0.5 * Math.sin(ph * 9 + i) : 0
            const k = 1 + Math.floor(hash(Math.round(sj), Math.round(si)) * (SAND.length - 1))
            const g = Math.min(GOLD.length - 1, Math.floor(dry * 3 + h * 1.4 + tw * 2 + Math.min(2, wind * 0.3)))
            // Sable soufflé : le grain s'étire en traînée dans le sens du vent.
            const ch2 = wind > 1.6 ? (Math.abs(dx) > Math.abs(dy) * 1.5 ? (h > 0.8 ? '~' : '-') : Math.abs(dy) > Math.abs(dx) * 1.5 ? ':' : (dx * dy > 0 ? '\\' : '/')) : SAND[k]
            put(GOLD[g], i, j, ch2)
          }
        }
      }
      for (const [color, b] of lines) {
        ctx.fillStyle = color
        b.forEach((l, j) => ctx.fillText(l.join(''), 0, j * ch))
      }
    }

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (time - last < 1000 / 30) return
      last = time
      draw(time)
    }
    const start = () => { if (!raf && !still) raf = requestAnimationFrame(loop) }
    const stop = () => { cancelAnimationFrame(raf); raf = 0 }

    // Souffle : chaque mouvement du pointeur injecte sa vitesse autour de lui.
    const host = cv.parentElement ?? cv
    const blow = (e: PointerEvent) => {
      if (still || !cols) return
      const r = cv.getBoundingClientRect()
      const x = (e.clientX - r.left) / cw, y = (e.clientY - r.top) / ch
      const now = performance.now()
      if (px >= 0 && now - pt < 120) {
        const vx = Math.max(-6, Math.min(6, (x - px) * 0.9)), vy = Math.max(-6, Math.min(6, (y - py) * 0.9))
        const R = 7
        for (let j = Math.max(0, Math.floor(y - R)); j < Math.min(rows, Math.ceil(y + R)); j++)
          for (let i = Math.max(0, Math.floor(x - R * 1.6)); i < Math.min(cols, Math.ceil(x + R * 1.6)); i++) {
            const d2 = ((i - x) / 1.6) ** 2 + (j - y) ** 2
            if (d2 > R * R) continue
            const f = Math.exp(-d2 / (R * R * 0.35))
            const n = j * cols + i
            wx[n] = Math.max(-9, Math.min(9, wx[n] + vx * f))
            wy[n] = Math.max(-9, Math.min(9, wy[n] + vy * f))
          }
        gust = 1
      }
      px = x; py = y; pt = now
    }
    const calm = () => { px = -1 }
    host.addEventListener('pointermove', blow)
    host.addEventListener('pointerleave', calm)

    size()
    draw(t0 + 2000)
    const ro = new ResizeObserver(() => { size(); draw(performance.now()) })
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop() })
    io.observe(cv)
    const vis = () => { if (document.hidden) stop(); else if (visible) start() }
    document.addEventListener('visibilitychange', vis)
    return () => {
      stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis)
      host.removeEventListener('pointermove', blow); host.removeEventListener('pointerleave', calm)
    }
  }, [])

  return <canvas ref={ref} className={`waves ${className}`} aria-hidden="true" />
}
