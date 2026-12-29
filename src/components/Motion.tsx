import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { useT } from '../lib/i18n'
import { gsap, ScrollTrigger, SplitText, reduced, useGSAP } from '../lib/motion'

type Tag = ElementType

/**
 * Titre révélé ligne par ligne derrière un masque (SplitText).
 * Le texte est visible en CSS : si le script échoue, il reste lisible.
 */
export function SplitTitle({ as: As = 'h1', children, className = '', delay = 0, onScroll = false, id }: {
  as?: Tag; children: string; className?: string; delay?: number; onScroll?: boolean; id?: string
}) {
  const ref = useRef<HTMLElement>(null)
  // Traduit avant la découpe : sinon chaque nouvelle découpe remet le français, la traduction change
  // la largeur, le titre se redécoupe sans fin et son animation ne démarre jamais.
  const { t } = useT()
  const text = t(children)
  useGSAP(() => {
    const el = ref.current
    if (!el || reduced()) return
    let split: SplitText | undefined
    document.fonts.ready.then(() => {
      if (!el.isConnected) return
      split = SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 115, duration: 1.15, ease: 'expo.out', stagger: 0.085, delay,
            scrollTrigger: onScroll ? { trigger: el, start: 'top 88%', once: true } : undefined,
          }),
      })
    })
    return () => split?.revert()
  }, { scope: ref, dependencies: [text], revertOnUpdate: true })
  return <As key={text} ref={ref} className={className} id={id} data-no-tr="">{text}</As>
}

/** Révélation au scroll : glisse depuis le bas, enfants en cascade si `stagger`. */
export function Reveal({ as: As = 'div', children, className = '', delay = 0, y = 36, stagger, style, id }: {
  as?: Tag; children: ReactNode; className?: string; delay?: number; y?: number; stagger?: number; style?: CSSProperties; id?: string
}) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(() => {
    const el = ref.current
    if (!el || reduced()) return
    const targets = stagger ? Array.from(el.children) : el
    gsap.from(targets, {
      y, autoAlpha: 0, duration: 1, delay, stagger: stagger ?? 0,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    })
  }, { scope: ref })
  return <As ref={ref} className={className} style={style} id={id}>{children}</As>
}

/** Paragraphe dont les mots s'allument au fil du scroll. */
export function ScrubText({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  // La phrase est traduite entière, puis découpée en mots.
  const { t, lang } = useT()
  const text = t(children)
  useGSAP(() => {
    const el = ref.current
    if (!el || reduced()) return
    const words = el.querySelectorAll('.w')
    gsap.fromTo(words, { opacity: 0.14 }, {
      opacity: 1, ease: 'none', stagger: 0.05,
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
    })
  }, { scope: ref, dependencies: [lang], revertOnUpdate: true })
  // Les *astérisques* marquent les mots soulignés en couleur signal.
  return (
    <p ref={ref} className={className} data-no-tr="">
      {text.split(' ').map((w, i) => {
        const hot = w.startsWith('*')
        const clean = w.replace(/\*/g, '')
        return <span key={`${lang}${i}`} className={`w${hot ? ' w--hot' : ''}`}>{clean} </span>
      })}
    </p>
  )
}

/** Élément attiré par le curseur (boutons, liens forts). */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || reduced() || matchMedia('(pointer: coarse)').matches) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    }
    const leave = () => { xTo(0); yTo(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [strength])
  return <span ref={ref} className={`magnetic ${className}`}>{children}</span>
}

/** Bandeau infini dont la vitesse suit la vélocité du scroll. Coupé hors écran. */
export function Marquee({ children, speed = 28, className = '', reverse = false }: {
  children: ReactNode; speed?: number; className?: string; reverse?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const track = ref.current?.querySelector<HTMLElement>('.marquee__track')
    if (!track || reduced()) return
    const loop = reverse
      ? gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration: speed, ease: 'none', repeat: -1 })
      : gsap.to(track, { xPercent: -50, duration: speed, ease: 'none', repeat: -1 })
    let dir = 1
    const st = ScrollTrigger.create({
      trigger: ref.current, start: 'top bottom', end: 'bottom top',
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => {
        const v = self.getVelocity()
        dir = v < 0 ? -1 : 1
        gsap.to(loop, { timeScale: dir * (1 + Math.min(4, Math.abs(v) / 600)), duration: 0.3, overwrite: true })
        gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.3 })
      },
    })
    return () => st.kill()
  }, { scope: ref })
  return (
    <div ref={ref} className={`marquee ${className}`}>
      <div className="marquee__track">
        <div className="marquee__group">{children}</div>
        <div className="marquee__group" aria-hidden="true">{children}</div>
      </div>
    </div>
  )
}

/** Compteur qui monte quand il entre à l'écran. */
export function Counter({ to, digits = 0, prefix = '', suffix = '' }: { to: number; digits?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [v, setV] = useState(reduced() ? to : 0)
  useGSAP(() => {
    if (reduced() || !ref.current) return
    const o = { v: 0 }
    gsap.to(o, {
      v: to, duration: 1.8, ease: 'power2.out',
      onUpdate: () => setV(o.v),
      scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true },
    })
  }, { scope: ref })
  const txt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v)
  return <span ref={ref} className="counter">{prefix}{txt}{suffix}</span>
}

/** Texte qui se brouille puis se recompose au survol (effet « signal »). */
export function Scramble({ text, className = '' }: { text: string; className?: string }) {
  const [out, setOut] = useState(text)
  const timer = useRef<number>()
  useEffect(() => () => window.clearInterval(timer.current), [])
  const run = () => {
    if (reduced()) return
    const chars = '01<>/_-=+*#%'
    let f = 0
    window.clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      f++
      setOut(text.split('').map((c, i) => (c === ' ' || i < f / 1.5 ? c : chars[(Math.random() * chars.length) | 0])).join(''))
      if (f / 1.5 >= text.length) { window.clearInterval(timer.current); setOut(text) }
    }, 28)
  }
  // Le texte d'origine, invisible, fixe la largeur ; le texte brouillé se pose
  // par-dessus en absolu et ne pousse jamais les éléments voisins.
  return (
    <span className={`scr ${className}`} onPointerEnter={run} aria-label={text}>
      <span className="scr__keep" aria-hidden="true">{text}</span>
      <span className="scr__out" aria-hidden="true">{out}</span>
    </span>
  )
}
