import { Children, useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Cartes côte à côte sur grand écran. Sur mobile, elles se font glisser d'un doigt
 * (défilement natif aimanté), la suivante dépasse pour inviter au geste,
 * et des points indiquent la position.
 */
export function Deck({ children, label, className = '' }: { children: ReactNode; label: string; className?: string }) {
  const items = Children.toArray(children)
  const track = useRef<HTMLDivElement>(null)
  const [cur, setCur] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const slides = [...el.children] as HTMLElement[]
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setCur(slides.indexOf(e.target as HTMLElement)) }),
      { root: el, threshold: 0.6 },
    )
    slides.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [items.length])

  const go = (i: number) => {
    const el = track.current
    const s = el?.children[i] as HTMLElement | undefined
    if (el && s) el.scrollTo({ left: s.offsetLeft - el.offsetLeft - parseFloat(getComputedStyle(el).scrollPaddingLeft || '0'), behavior: 'smooth' })
  }

  return (
    <div className={`deck ${className}`} style={{ ['--n' as string]: items.length }}>
      <div ref={track} className="deck__track" role="group" aria-label={label} tabIndex={-1}>
        {items.map((c, i) => <div key={i} className="deck__slide" aria-roledescription="carte">{c}</div>)}
      </div>
      <div className="deck__dots">
        {items.map((_, i) => (
          <button key={i} type="button" aria-label={`Carte ${i + 1} sur ${items.length}`} aria-current={i === cur ? 'true' : undefined} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  )
}
