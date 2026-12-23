import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { KINDS, projects, type Kind } from '../data/projects'
import { Flip, gsap, coarse, reduced } from '../lib/motion'
import { OrgLogo, ToolRow } from '../components/Logos'
import { Reveal, SplitTitle } from '../components/Motion'
import { ProjectThumb } from '../components/ProjectThumb'
import { Kwh } from '../game/Game'

type View = 'list' | 'grid'

/** Aperçu flottant qui suit le curseur au survol d'une ligne (ordinateur). */
function useHoverPreview() {
  const ref = useRef<HTMLDivElement>(null)
  const [slug, setSlug] = useState<string | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || coarse() || reduced()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.12, ease: 'power2.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.12, ease: 'power2.out' })
    const move = (e: PointerEvent) => { xTo(e.clientX + 24); yTo(e.clientY - 120) }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return { ref, slug, setSlug }
}

export default function Work() {
  const [kind, setKind] = useState<Kind | 'Tous'>('Tous')
  const [view, setView] = useState<View>('list')
  const list = useRef<HTMLDivElement>(null)
  const flipState = useRef<Flip.FlipState>()
  const prev = useHoverPreview()
  const shown = projects.filter((p) => kind === 'Tous' || p.kind === kind)
  const hovered = projects.find((p) => p.slug === prev.slug)

  const change = (fn: () => void) => {
    if (list.current && !reduced()) flipState.current = Flip.getState(list.current.querySelectorAll('.work__item'))
    fn()
  }
  useLayoutEffect(() => {
    if (!flipState.current) return
    Flip.from(flipState.current, {
      duration: 0.7, ease: 'power3.inOut', stagger: 0.025, absolute: true, nested: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.3 }),
    })
    flipState.current = undefined
  }, [kind, view])

  return (
    <section className="page work">
      <div className="shell rel">
        <Kwh id="projets" style={{ top: 40, right: '8%' }} />
        <div className="page__head">
          <p className="mono label">Index · {projects.length} projets · {projects.length} démos</p>
          <SplitTitle className="page__title" delay={0.5}>Projets</SplitTitle>
          <Reveal delay={0.7}>
            <p className="page__lede">Cinq missions de conseil et deux projets personnels. Chaque fiche contient une démo que vous pouvez manipuler, sur des données publiques ou fictives qui reproduisent la forme du problème, jamais les données du client.</p>
          </Reveal>
        </div>

        <div className="work__bar">
          <div className="chips" role="group" aria-label="Filtrer par type">
            {(['Tous', ...KINDS] as const).map((k) => (
              <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => change(() => setKind(k))}>
                {k}<sup className="mono">{k === 'Tous' ? projects.length : projects.filter((p) => p.kind === k).length}</sup>
              </button>
            ))}
          </div>
          <div className="chips" role="group" aria-label="Affichage">
            <button type="button" className="chip" aria-pressed={view === 'list'} onClick={() => change(() => setView('list'))}>Liste</button>
            <button type="button" className="chip" aria-pressed={view === 'grid'} onClick={() => change(() => setView('grid'))}>Grille</button>
          </div>
        </div>

        <div ref={list} className={`work__list work__list--${view}`} onPointerLeave={() => prev.setSlug(null)}>
          {view === 'list' && (
            <div className="work__cols mono" aria-hidden="true">
              <span>N°</span><span>Projet</span><span>Client</span><span>Type</span><span>Année</span>
            </div>
          )}
          {shown.map((p) => {
            const n = String(projects.indexOf(p) + 1).padStart(2, '0')
            return (
              <Link key={p.slug} to={`/projets/${p.slug}`} className="work__item" data-flip-id={p.slug} data-cursor="Ouvrir"
                onPointerEnter={() => prev.setSlug(p.slug)}>
                {view === 'grid' && <span className="work__thumb"><ProjectThumb kind={p.demo} /></span>}
                <span className="work__n mono">{n}</span>
                <span className="work__title">{p.title}</span>
                <span className="work__client">
                  {p.org ? <OrgLogo id={p.org} size={22} link={false} /> : p.logo ? <img src={p.logo} alt={p.short} width={22} height={22} /> : <span className="mono">{p.client}</span>}
                </span>
                <span className="work__kind mono">{p.kind}</span>
                <span className="work__year mono">{p.year}</span>
                {view === 'grid' && <span className="work__tools"><ToolRow ids={p.tools.slice(0, 4)} showLabel={false} link={false} /></span>}
              </Link>
            )
          })}
        </div>
      </div>

      <div ref={prev.ref} className={`preview${hovered && view === 'list' ? ' is-on' : ''}`} aria-hidden="true">
        {hovered && (
          <>
            <ProjectThumb kind={hovered.demo} />
            <div className="preview__meta">
              <strong>{hovered.metrics[0].value}</strong>
              <span>{hovered.metrics[0].label}</span>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
