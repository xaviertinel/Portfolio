import { useEffect, useRef } from 'react'
import { reduced } from '../lib/motion'

/**
 * Vagues en caractères : une mer bleue vient lécher une plage dorée en diagonale.
 * Grille de glyphes dessinée sur canvas, regroupés par couleur pour limiter
 * les changements de style. Pause hors écran, image fixe en mouvement réduit.
 */

const FOAM = ' .:~+ox08@'
const SAND = ' .·:*o'
const SECONDS = 14

// Mer : du bleu profond du thème jusqu'à l'écume presque blanche.
const SEA = ['#1b33a8', '#2546d4', '#3f63ea', '#6d8cff', '#a9bdff', '#e6ecff']
// Sable : l'or du thème, du mouillé (sombre) au sec (lumineux).
const GOLD = ['#6b5313', '#9a7714', '#c99a17', '#e8b21a', '#f6d36b']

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

    const size = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(r.width * dpr)
      cv.height = Math.round(r.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const fs = r.width < 600 ? 9 : 11
      ch = fs
      cw = fs * 0.62
      cols = Math.ceil(r.width / cw)
      rows = Math.ceil(r.height / ch)
      ctx.font = `${fs}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.textBaseline = 'top'
    }

    const draw = (time: number) => {
      const t = ((time - t0) / 1000) % SECONDS
      const ph = (t / SECONDS) * Math.PI * 2
      const r = cv.getBoundingClientRect()
      ctx.clearRect(0, 0, r.width, r.height)
      const buckets: Map<string, number[]> = new Map()
      const put = (color: string, i: number, j: number, c: string) => {
        let b = buckets.get(color)
        if (!b) { b = []; buckets.set(color, b) }
        b.push(i, j, c.charCodeAt(0))
      }

      for (let j = 0; j < rows; j++) {
        const ny = j / rows
        for (let i = 0; i < cols; i++) {
          const nx = i / cols
          // c : distance vers la plage (augmente vers la droite et le bas).
          const c = nx * 0.95 + ny * 0.45
          // a : position le long du rivage.
          const a = ny * 1.4 - nx * 0.6
          // Le rivage avance et recule, avec une ondulation le long de la plage.
          const edge = 0.62 + 0.07 * Math.sin(ph) + 0.035 * Math.sin(a * 7 + ph * 2) + 0.02 * Math.sin(a * 17 - ph * 3)
          const depth = edge - c
          const h = hash(i, j)

          if (depth > 0) {
            // Rouleaux parallèles au rivage qui avancent vers la plage.
            const roll = Math.pow(Math.max(0, Math.sin(c * 38 - ph * 6 + Math.sin(a * 9) * 0.8)), 6)
            const swash = Math.exp(-depth * 26)
            const fade = Math.exp(-depth * 3.2)
            let v = Math.max(swash, roll * fade * 0.85, 0.1 + 0.1 * Math.sin(c * 90 - ph * 10 + a * 30)) + (h - 0.5) * 0.24
            v += 0.08 * Math.sin(a * 23 + ph * 4 + nx * 9)
            if (v < 0.08) { if (h > 0.93) put(SEA[0], i, j, '.'); continue }
            const k = Math.min(FOAM.length - 1, Math.max(1, Math.round(v * (FOAM.length - 1))))
            put(SEA[Math.min(SEA.length - 1, Math.floor(v * SEA.length))], i, j, FOAM[k])
          } else {
            // Sable : grain fixe, plus sombre là où l'eau vient de passer.
            const dry = Math.min(1, -depth * 6)
            if (h < 0.58 - dry * 0.1) continue
            const tw = h > 0.985 ? 0.5 + 0.5 * Math.sin(ph * 9 + i) : 0
            const k = 1 + Math.floor(hash(j, i) * (SAND.length - 1))
            const g = Math.min(GOLD.length - 1, Math.floor(dry * 3 + h * 1.4 + tw * 2))
            put(GOLD[g], i, j, SAND[k])
          }
        }
      }
      for (const [color, b] of buckets) {
        ctx.fillStyle = color
        for (let n = 0; n < b.length; n += 3) ctx.fillText(String.fromCharCode(b[n + 2]), b[n] * cw, b[n + 1] * ch)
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

    size()
    draw(t0 + 2000)
    const ro = new ResizeObserver(() => { size(); draw(performance.now()) })
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop() })
    io.observe(cv)
    const vis = () => { if (document.hidden) stop(); else if (visible) start() }
    document.addEventListener('visibilitychange', vis)
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis) }
  }, [])

  return <canvas ref={ref} className={`waves ${className}`} aria-hidden="true" />
}
