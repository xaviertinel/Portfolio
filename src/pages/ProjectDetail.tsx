import { useRef } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getProject, projects } from '../data/projects'
import { demos } from '../demos'
import BeforeAfter from '../demos/BeforeAfter'
import { gsap, reduced, useGSAP } from '../lib/motion'
import { OrgLogo, ToolRow } from '../components/Logos'
import { Counter, Magnetic, Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'

/** Affiche une valeur chiffrée animée quand c'est possible (« 50+ », « 75 M€ »), sinon telle quelle. */
function Metric({ value }: { value: string }) {
  const m = value.match(/^([−-]?)(\d+(?:[.,]\d+)?)(.*)$/)
  if (!m || value.includes('·')) return <>{value}</>
  return <Counter to={parseFloat(m[2].replace(',', '.'))} prefix={m[1]} suffix={m[3]} />
}

const NATURE = { publiques: 'Données publiques', fictives: 'Données fictives', mixtes: 'Données publiques et fictives' } as const

export default function ProjectDetail() {
  const { slug } = useParams()
  const p = getProject(slug)
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    if (reduced()) return
    gsap.from('.demo-frame', {
      clipPath: 'inset(8% 6% 8% 6%)', duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: '.demo-frame', start: 'top 85%', once: true },
    })
  }, { scope: ref, dependencies: [slug] })

  if (!p) return <Navigate to="/projets" replace />
  const Demo = demos[p.demo]
  const i = projects.indexOf(p)
  const next = projects[(i + 1) % projects.length]

  return (
    <article ref={ref} className="page case">
      <div className="shell rel">
        <Kwh id={`projet-${p.slug}`} style={{ top: 30, right: '4%' }} />
        <Reveal className="case__crumbs mono" delay={0.4}>
          <Link to="/projets">Projets</Link>
          <span>/</span>
          <span>{String(i + 1).padStart(2, '0')}</span>
          <span className="case__kind">{p.kind}</span>
        </Reveal>

        <div className="case__head">
          <div className="case__client">
            {p.org ? <OrgLogo id={p.org} size={40} className="is-color" /> : <span className="mono">{p.client}</span>}
          </div>
          <SplitTitle className="case__title" delay={0.5}>{p.title}</SplitTitle>
          <Reveal delay={0.8}><p className="case__tagline">{p.tagline}</p></Reveal>
        </div>

        <Reveal as="dl" className="case__meta" stagger={0.06} delay={0.6}>
          <div><dt className="mono">Client</dt><dd>{p.client}</dd></div>
          <div><dt className="mono">Rôle</dt><dd>{p.role}</dd></div>
          <div><dt className="mono">Période</dt><dd>{p.year}</dd></div>
          <div><dt className="mono">Secteur</dt><dd>{p.sector}</dd></div>
          <div><dt className="mono">Compétence</dt><dd>{p.skill}</dd></div>
          <div><dt className="mono">Pour qui</dt><dd>{p.jobs}</dd></div>
        </Reveal>
      </div>

      <section className="shell case__demo" aria-labelledby="demo-title">
        <div className="demo-frame">
          <header className="demo-frame__bar mono">
            <span className="demo-frame__dot" aria-hidden="true" />
            <span id="demo-title">Démo interactive · {p.short}</span>
            <span className={`demo-frame__tag is-${p.data.nature}`}>{NATURE[p.data.nature]}</span>
          </header>
          <p className="demo-frame__note"><span className="mono">Essayez :</span> {p.demoNote}</p>
          <div className="demo-frame__body"><Demo /></div>
          <div className="demo-frame__data">
            <p><span className="mono">Données · {NATURE[p.data.nature]}</span> {p.data.note}</p>
            {p.data.sources.length > 0 && (
              <ul className="sources">
                {p.data.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a></li>)}
              </ul>
            )}
          </div>
          <span className="corner corner--tl" aria-hidden="true" />
          <span className="corner corner--tr" aria-hidden="true" />
          <span className="corner corner--bl" aria-hidden="true" />
          <span className="corner corner--br" aria-hidden="true" />
        </div>
      </section>

      <section className="shell case__metrics" aria-label="Chiffres clés">
        {p.metrics.map((m) => (
          <div key={m.label} className="kpi">
            <span className="kpi__v"><Metric value={m.value} /></span>
            <span className="kpi__l">{m.label}</span>
          </div>
        ))}
      </section>

      <section className="shell case__story">
        <Reveal className="case__block">
          <p className="mono label">(01) Le problème</p>
          <p className="case__lead">{p.context}</p>
        </Reveal>
        <div className="case__block">
          <Reveal><p className="mono label">(02) La démarche</p></Reveal>
          <Reveal as="ol" className="steps" stagger={0.08}>
            {p.approach.map((a, k) => (
              <li key={a}><span className="mono steps__n">{String(k + 1).padStart(2, '0')}</span><span>{a}</span></li>
            ))}
          </Reveal>
        </div>
        <Reveal className="case__block">
          <p className="mono label">(03) Le résultat</p>
          <p className="case__lead">{p.result}</p>
        </Reveal>
        <Reveal className="case__block">
          <p className="mono label">(04) Outils</p>
          <ToolRow ids={p.tools} />
        </Reveal>
      </section>

      <BeforeAfter p={p} />

      <section className="shell case__cta">
        <p>Un problème qui ressemble à celui-ci ?</p>
        <div className="btn-row">
          <Magnetic><Link to="/contact?sujet=mission" className="btn btn--ink">En parler →</Link></Magnetic>
          <Link to="/missions" className="btn btn--line">Voir les offres</Link>
        </div>
      </section>

      <Link to={`/projets/${next.slug}`} className="next" data-cursor="Suivant">
        <span className="shell next__inner">
          <span className="mono">Projet suivant · {String(projects.indexOf(next) + 1).padStart(2, '0')}</span>
          <span className="next__title">{next.title}</span>
        </span>
      </Link>
    </article>
  )
}
