import { useEffect, useRef } from 'react'
import { gsap } from '../lib/motion'

// ────────────────────────────────────────────────────────────────
//  Fond de l'accueil : une grille de points gris clair qui s'efface vers
//  le bas. Les bonnes données (vert-bleu) filent de case en case jusqu'à
//  l'endroit touché, en laissant un trait. Au survol, une ombre verte
//  suit le pointeur. Avec « réduire les animations », elles s'y posent
//  directement.
// ────────────────────────────────────────────────────────────────

const G = 24
const N = 34
const TEAL = '18,165,148'

type Agent = { c: number; r: number; x: number; y: number; tc: number; tr: number; wait: number; hop: number }
type Seg = { x1: number; y1: number; x2: number; y2: number; l: number }

export function HeroGrid() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const host = box?.closest('.hero') as HTMLElement | null
    if (!box || !host) return
    const cv = document.createElement('canvas')
    cv.className = 'hero__grid'
    cv.setAttribute('aria-hidden', 'true')
    box.appendChild(cv)
    const ctx = cv.getContext('2d')
    if (!ctx) { cv.remove(); return }

    const RM = matchMedia('(prefers-reduced-motion: reduce)')
    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
    const cx = (c: number) => G / 2 + c * G
    const cy = (r: number) => G / 2 + r * G

    let W = 0, H = 0, cols = 0, rows = 0
    let ag: Agent[] = [], segs: Seg[] = []
    let idle = 0, auto = true, hx = -999, hy = -999, mx = 0, my = 0, ha = 0, hover = false, vis = true
    const fade = (y: number) => { const u = clamp((y - H * 0.38) / (H * 0.6), 0, 1); return 1 - u * u * (3 - 2 * u) }

    const click = (x: number, y: number) => {
      idle = 0
      const tc = clamp(Math.round((x - G / 2) / G), 0, cols - 1), tr = clamp(Math.round((y - G / 2) / G), 0, rows - 1)
      const spots: [number, number, number][] = []
      for (let r = -4; r <= 4; r++) for (let c = -4; c <= 4; c++) spots.push([c, r, c * c + r * r])
      spots.sort((a, b) => a[2] - b[2])
      ag.map((a, i) => [i, Math.abs(a.c - tc) + Math.abs(a.r - tr)]).sort((a, b) => a[1] - b[1]).forEach(([i], k) => {
        const s = spots[k]
        ag[i].tc = clamp(tc + s[0], 0, cols - 1); ag[i].tr = clamp(tr + s[1], 0, rows - 1); ag[i].wait = k * 0.004
      })
    }

    const size = () => {
      const d = Math.min(2, devicePixelRatio || 1)
      const nw = box.clientWidth, nh = box.clientHeight
      if (!nw || !nh || (nw === W && Math.abs(nh - H) < 120 && ag.length)) return
      W = nw; H = nh
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0)
      cols = Math.ceil(W / G); rows = Math.ceil(H / G); segs = []
      ag = Array.from({ length: N }, () => {
        const c = Math.floor(rnd(0, cols)), r = Math.floor(rnd(3, rows * 0.7))
        return { c, r, x: cx(c), y: cy(r), tc: c, tr: r, wait: 0, hop: 0 }
      })
    }

    const pos = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const [x, y] = pos(e)
      hover = y >= 0 && y <= H; mx = x; my = y
      if (hx < -900) { hx = x; hy = y }
    }
    const onLeave = () => { hover = false }
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest('a, button, input, select, textarea, [role="button"], [role="tab"]')) return
      const [x, y] = pos(e)
      if (y < 0 || y > H) return
      auto = false; click(x, y)
    }
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('pointerdown', onDown)

    const io = new IntersectionObserver((en) => { vis = en[0].isIntersecting })
    io.observe(box)
    const ro = new ResizeObserver(size)
    ro.observe(box)
    size()
    const first = window.setTimeout(() => { if (auto) click(W * 0.74, H * 0.3) }, 900)

    const tick = (_t: number, dms: number) => {
      if (!vis || !W) return
      const dt = Math.min(0.05, dms / 1000)
      const still = RM.matches
      const night = document.documentElement.classList.contains('is-night')
      const dot = night ? '241,239,233' : '43,44,48'
      ctx.clearRect(0, 0, W, H)
      idle += dt
      if (idle > 7) {
        idle = 0
        ag.forEach((a) => { a.tc = clamp(a.c + Math.round(rnd(-3, 3)), 0, cols - 1); a.tr = clamp(a.r + Math.round(rnd(-3, 3)), 3, Math.floor(rows * 0.7)) })
      }
      ha += ((hover ? 1 : 0) - ha) * Math.min(1, dt * 8)
      if (hover) { const k = still ? 1 : Math.min(1, dt * 14); hx += (mx - hx) * k; hy += (my - hy) * k }
      if (ha > 0.01) {
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 120)
        g.addColorStop(0, `rgba(${TEAL},${0.1 * ha})`); g.addColorStop(1, `rgba(${TEAL},0)`)
        ctx.fillStyle = g; ctx.fillRect(hx - 120, hy - 120, 240, 240)
      }
      for (let r = 0; r < rows; r++) {
        const f = fade(cy(r)); if (f < 0.02) continue
        for (let c = 0; c < cols; c++) {
          const n = ha > 0.01 ? Math.max(0, 1 - Math.hypot(cx(c) - hx, cy(r) - hy) / 110) * ha : 0
          ctx.fillStyle = n > 0.02 ? `rgba(${TEAL},${(0.16 + n * 0.5) * f})` : `rgba(${dot},${0.16 * f})`
          ctx.beginPath(); ctx.arc(cx(c), cy(r), 1.4 + n * 0.9, 0, 6.283); ctx.fill()
        }
      }
      ctx.lineWidth = 1.5
      segs = segs.filter((s) => {
        s.l -= dt * (still ? 99 : 1.6)
        if (s.l <= 0) return false
        ctx.strokeStyle = `rgba(${TEAL},${0.45 * s.l * Math.max(0.3, fade(s.y1))})`
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke()
        return true
      })
      ctx.fillStyle = `rgb(${TEAL})`
      ag.forEach((a) => {
        a.wait -= dt
        if ((a.c !== a.tc || a.r !== a.tr) && a.wait <= 0) {
          if (still) { a.c = a.tc; a.r = a.tr }
          else {
            const pc = a.c, pr = a.r, dc = a.tc - a.c, dr = a.tr - a.r
            if (Math.abs(dc) > Math.abs(dr) || (Math.abs(dc) === Math.abs(dr) && Math.random() < 0.5)) a.c += Math.sign(dc); else a.r += Math.sign(dr)
            segs.push({ x1: cx(pc), y1: cy(pr), x2: cx(a.c), y2: cy(a.r), l: 1 })
            a.wait = rnd(0.022, 0.038); a.hop = 1
          }
        }
        const k = still ? 1 : 1 - Math.pow(0.00002, dt)
        a.x += (cx(a.c) - a.x) * k; a.y += (cy(a.r) - a.y) * k; a.hop = Math.max(0, a.hop - dt * 8)
        ctx.globalAlpha = Math.max(0.35, fade(a.y))
        ctx.beginPath(); ctx.arc(a.x, a.y, 3.6 + a.hop * 1.4, 0, 6.283); ctx.fill()
      })
      ctx.globalAlpha = 1
    }
    gsap.ticker.add(tick)
    requestAnimationFrame(() => cv.classList.add('on'))

    return () => {
      gsap.ticker.remove(tick); io.disconnect(); ro.disconnect(); window.clearTimeout(first)
      host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave); host.removeEventListener('pointerdown', onDown)
      cv.remove()
    }
  }, [])

  return <div ref={ref} className="hero__starbox" />
}
