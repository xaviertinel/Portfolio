import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { workProjects as projects, type Project } from '../data/projects'
import { SplitTitle } from '../components/Motion'
import { ProjectArt } from '../components/ProjectArt'
import { Kwh } from '../game/Game'

/** Un projet : son image animée, son titre, ce qu'il démontre. */
function Card({ p, wide }: { p: Project; wide: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [seen, setSeen] = useState(false)
  const [small] = useState(() => window.innerWidth < 760)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.35 })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <Link ref={ref} to={`/projets/${p.slug}`} className={`pjc${wide ? ' pjc--wide' : ''}`} data-cursor="Ouvrir">
      <span className="pjc__v" aria-hidden="true"><ProjectArt kind={p.demo} active={seen} host={ref} small={small} /></span>
      <span className="pjc__txt">
        <h2 className="pjc__t">{p.title}</h2>
        <span className="pjc__l">{p.tagline}</span>
        <span className="btn btn--ink">Essayer la démo</span>
      </span>
    </Link>
  )
}

export default function Work() {
  return (
    <section className="page pj">
      <div className="shell rel">
        <Kwh id="projets" style={{ top: 0, right: '46%' }} />
        <header className="pj__head">
          <SplitTitle className="pj__h1" delay={0.3}>Projets</SplitTitle>
          <p>Des démos personnelles, faites pour ce site. Les données sont publiques ou fictives.</p>
        </header>
        <div className="pj__grid">{projects.map((p, i) => <Card key={p.slug} p={p} wide={i === 0} />)}</div>
      </div>
    </section>
  )
}
