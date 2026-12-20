import { useEffect, useRef } from 'react'
import { gsap, reduced } from '../lib/motion'
import { rng } from '../lib/util'

const DAYS = 32
const SAMPLES = 120

/**
 * Hero : 32 courbes de charge journalières empilées (une par jour), en lignes de crête.
 * Le curseur fait monter la demande localement, une ligne de balayage suit l'heure de Paris.
 * Données synthétiques. Une seule boucle (gsap.ticker), coupée hors écran, dpr plafonné.
 */
export function LoadCurves() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    let paper = '#f1efe9', ink = '#2b2c30', signal = '#e8b21a'
    const readColors = () => {
      const css = getComputedStyle(document.documentElement)
      paper = css.getPropertyValue('--paper').trim() || paper
      ink = css.getPropertyValue('--ink').trim() || ink
      signal = css.getPropertyValue('--signal').trim() || signal
    }
    readColors()
    const onNight = () => requestAnimationFrame(readColors)
    window.addEventListener('xt:night', onNight)
    const still = reduced()

    // Bruit déterministe par jour, lissé : chaque courbe garde sa personnalité.
    const r = rng(2026)
    const noise = Array.from({ length: DAYS }, () => Array.from({ length: 13 }, () => r() - 0.5))
    const season = (d: number) => 0.5 + 0.5 * Math.cos(((d + 4) / DAYS) * Math.PI * 1.2) // hiver → printemps
    const g = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s))
    const profile = (h: number, d: number, t: number) => {
      const w = season(d)
      const n = noise[d]
      const k = (h / 24) * 12
      const i = Math.floor(k)
      const f = k - i
      const sm = n[i] * (1 - f) + n[Math.min(12, i + 1)] * f
      return (
        0.3 +
        0.28 * g(h, 8.3 + 0.4 * Math.sin(d), 1.6) +
        (0.32 + 0.22 * w) * g(h, 19.2, 1.9) +
        0.12 * g(h, 13, 3) -
        (1 - w) * 0.16 * g(h, 13.5, 2.2) + // creux solaire au printemps
        0.16 * sm +
        0.025 * Math.sin(t * 0.9 + d * 0.7 + h * 0.5)
      )
    }

    let w = 0, h = 0, dpr = 1
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: 0 }
    const resize = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      w = cv.clientWidth
      h = cv.clientHeight
      cv.width = w * dpr
      cv.height = h * dpr
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(cv)

    const parisHour = () => {
      const p = new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', minute: 'numeric', timeZone: 'Europe/Paris' }).formatToParts(new Date())
      const hh = +(p.find((x) => x.type === 'hour')?.value ?? 12)
      const mm = +(p.find((x) => x.type === 'minute')?.value ?? 0)
      return hh + mm / 60
    }

    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect()
      mouse.tx = e.clientX - b.left
      mouse.ty = e.clientY - b.top
      mouse.on = 1
    }
    const onLeave = () => (mouse.on = 0)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    let visible = true
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting))
    io.observe(cv)

    let t = 0
    const draw = () => {
      if (!visible || !w) return
      t += still ? 0 : 0.016
      const k = still ? 1 : 0.12
      mouse.x += (mouse.tx - mouse.x) * k
      mouse.y += (mouse.ty - mouse.y) * k

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const top = h * 0.16
      const bottom = h * 0.97
      const gap = (bottom - top) / DAYS
      const amp = gap * 7.5
      const left = w * 0.04
      const width = w * 0.92
      const hourNow = parisHour()
      const scanX = left + (hourNow / 24) * width

      let hover: { d: number; hr: number; v: number; x: number; y: number } | null = null
      let best = Infinity

      for (let d = 0; d < DAYS; d++) {
        const base = top + gap * (d + 1)
        const today = d === DAYS - 1
        const pts: [number, number][] = []
        const weekend = d % 7 === 5 || d % 7 === 6 ? 0.82 : 1
        for (let s = 0; s <= SAMPLES; s++) {
          const hr = (s / SAMPLES) * 24
          const x = left + (s / SAMPLES) * width
          let v = profile(hr, d, t) * weekend
          const bump = mouse.on * Math.exp(-((x - mouse.x) ** 2) / (2 * 70 * 70)) * Math.exp(-((base - mouse.y) ** 2) / (2 * 90 * 90))
          v += bump * 0.6
          const y = base - Math.max(0, v - 0.22) * amp
          pts.push([x, y])
          const dist = Math.abs(x - mouse.x) + Math.abs(y - mouse.y) * 0.6
          if (mouse.on && dist < best && dist < 40) { best = dist; hover = { d, hr, v, x, y } }
        }
        // Remplissage couleur papier : masque les courbes de derrière (effet ligne de crête).
        ctx.beginPath()
        pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
        ctx.lineTo(left + width, base + 2)
        ctx.lineTo(left, base + 2)
        ctx.closePath()
        ctx.fillStyle = paper
        ctx.fill()
        // Trait de la courbe seule.
        ctx.beginPath()
        pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
        ctx.lineWidth = today ? 1.8 : 1
        ctx.strokeStyle = today ? signal : ink
        ctx.globalAlpha = today ? 1 : 0.16 + 0.62 * (d / DAYS)
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      // Ligne de balayage : l'heure actuelle à Paris.
      ctx.strokeStyle = signal
      ctx.globalAlpha = 0.9
      ctx.setLineDash([2, 4])
      ctx.beginPath()
      ctx.moveTo(scanX, top - 10)
      ctx.lineTo(scanX, bottom)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.fillStyle = signal
      const hh = Math.floor(hourNow)
      const mm = Math.round((hourNow - hh) * 60)
      ctx.fillText(`PARIS ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, scanX + 6, top - 2)

      // Graduations horaires.
      ctx.fillStyle = ink
      ctx.globalAlpha = 0.45
      for (let k = 0; k <= 24; k += 6) {
        const x = left + (k / 24) * width
        ctx.fillText(`${String(k).padStart(2, '0')}h`, x - (k === 24 ? 18 : 0), bottom + 12 > h ? bottom - 2 : bottom + 12)
      }
      ctx.globalAlpha = 1

      // Lecture au survol, comme un instrument de mesure.
      if (hover) {
        const { d, hr, v, x, y } = hover
        const gw = 34 + v * 48
        const label = `J−${DAYS - 1 - d} · ${String(Math.floor(hr)).padStart(2, '0')}h${String(Math.round((hr % 1) * 60)).padStart(2, '0')} · ${gw.toFixed(1).replace('.', ',')} GW`
        ctx.fillStyle = ink
        ctx.beginPath()
        ctx.arc(x, y, 3.5, 0, Math.PI * 2)
        ctx.fill()
        const tw = ctx.measureText(label).width + 14
        const bx = Math.min(w - tw - 8, x + 12)
        ctx.fillRect(bx, y - 26, tw, 18)
        ctx.fillStyle = paper
        ctx.fillText(label, bx + 7, y - 13)
      }
    }

    if (still) {
      draw()
    } else {
      gsap.ticker.add(draw)
    }
    const redraw = still ? () => draw() : null
    if (redraw) window.addEventListener('pointermove', redraw)

    return () => {
      gsap.ticker.remove(draw)
      if (redraw) window.removeEventListener('pointermove', redraw)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('xt:night', onNight)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className="loadcurves" aria-label="Trente-deux courbes de consommation électrique journalière, données synthétiques. Survolez pour lire les valeurs." role="img" />
}
