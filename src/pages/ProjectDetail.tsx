import { useRef } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getProject, projects } from '../data/projects'
import { demos } from '../demos'
import { gsap, reduced, useGSAP } from '../lib/motion'
import { OrgLogo, ToolRow } from '../components/Logos'
import { Counter, Magnetic, Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { Icon } from '../components/Icon'
import { Deck } from '../components/Deck'
import { briefs } from '../data/briefs'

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
      clipPath: 'inset(4% 3% 4% 3%)', duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: '.demo-frame', start: 'top 85%', once: true },
    })
  }, { scope: ref, dependencies: [slug] })

  if (!p) return <Navigate to="/projets" replace />
  const Demo = demos[p.demo]
  const i = projects.indexOf(p)
  const next = projects[(i + 1) % projects.length]
  const b = briefs[p.slug]

  return (
    <article ref={ref} className="page case">
      {/* Écran 1 : l'essentiel en un coup d'œil */}
      <header className="shell case__intro rel">
        <Kwh id={`projet-${p.slug}`} style={{ top: 30, right: '4%' }} />
        <div className="case__main">
          <Reveal className="case__crumbs mono" delay={0.3}>
            <Link to="/projets">Projets</Link>
            <span>/</span>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <span className="case__kind">{p.kind}</span>
          </Reveal>
          <div className="case__client">
            {p.org ? <OrgLogo id={p.org} size={38} className="is-color" target="site" /> : <span className="case__clientname">{p.client}</span>}
          </div>
          <SplitTitle className="case__title" delay={0.4}>{p.title}</SplitTitle>
          <Reveal delay={0.6}><p className="case__tagline">{p.tagline}</p></Reveal>
          <Reveal className="case__jump" delay={0.75}>
            <a href="#demo" className="btn btn--ink" onClick={(e) => { e.preventDefault(); document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' }) }}>Essayer la démo ↓</a>
            <span className={`case__nature mono is-${p.data.nature}`}>{NATURE[p.data.nature]}</span>
          </Reveal>
        </div>

        <Reveal as="aside" className="case__sheet" delay={0.5} aria-label="Fiche projet">
          <dl className="case__facts">
            <div><dt className="mono">Rôle</dt><dd>{p.role}</dd></div>
            <div><dt className="mono">Période</dt><dd>{p.year}</dd></div>
            <div><dt className="mono">Secteur</dt><dd>{p.sector}</dd></div>
            <div><dt className="mono">Pour qui</dt><dd>{p.jobs}</dd></div>
          </dl>
          <div className="case__sheetblock">
            <p className="mono">Compétences</p>
            <ul className="skillchips">
              {p.skills.map(([icon, label]) => <li key={label}><Icon name={icon} size={18} weight="duotone" />{label}</li>)}
            </ul>
          </div>
          <div className="case__sheetblock">
            <p className="mono">Outils</p>
            <ToolRow ids={p.tools} />
          </div>
        </Reveal>
      </header>

      {/* Écran 2 : la démo, tenue dans la hauteur de la fenêtre */}
      <section id="demo" className="shell case__demo" aria-labelledby="demo-title">
        <div className="demo-frame">
          <header className="demo-frame__bar">
            <span className="demo-frame__dot" aria-hidden="true" />
            <span id="demo-title" className="mono">Démo · {p.short}</span>
            <span className="demo-frame__note"><b className="mono">Essayez :</b> {b?.tryIt ?? p.demoNote}</span>
          </header>
          <div className="demo-frame__body"><Demo /></div>
          <details className="demo-frame__data">
            <summary>
              <span className={`mono demo-frame__tag is-${p.data.nature}`}>{NATURE[p.data.nature]}</span>
              <span className="demo-frame__more">D’où viennent les données{p.data.sources.length > 0 && ` · ${p.data.sources.length} source${p.data.sources.length > 1 ? 's' : ''}`}</span>
            </summary>
            <p className="demo-frame__src">{p.data.note}</p>
            {p.data.sources.length > 0 && (
              <ul className="sources">
                {p.data.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}
              </ul>
            )}
          </details>
        </div>
      </section>

      {/* Écran 3 : le problème, la démarche, le résultat */}
      <section className="shell case__story" aria-label="Le projet en détail">
        <div className="case__kpis">
          {p.metrics.map((m) => (
            <div key={m.label} className="kpi">
              <span className="kpi__v"><Metric value={m.value} /></span>
              <span className="kpi__l">{m.label}</span>
            </div>
          ))}
        </div>
        {b ? (
          <>
            <Deck label="Le projet en trois cartes" className="case__deck">
              <div className="case__block">
                <p className="mono label"><Icon name="warn" size={16} weight="duotone" /> Le problème</p>
                <p className="case__lead">{b.problem}</p>
              </div>
              <div className="case__block">
                <p className="mono label"><Icon name="tree" size={16} weight="duotone" /> La démarche</p>
                <ol className="steps">
                  {b.steps.map((a, k) => (
                    <li key={a}><span className="mono steps__n">{String(k + 1).padStart(2, '0')}</span><span>{a}</span></li>
                  ))}
                </ol>
              </div>
              <div className="case__block case__block--result">
                <p className="mono label"><Icon name="check" size={16} weight="duotone" /> Le résultat</p>
                <p className="case__lead">{b.outcome}</p>
              </div>
            </Deck>
            <details className="case__more">
              <summary><span>Tout le détail du projet</span><span className="case__more-i" aria-hidden="true">+</span></summary>
              <div className="case__more-body">
                <div><p className="mono label">Contexte</p><p>{p.context}</p></div>
                <div><p className="mono label">Démarche complète</p>
                  <ol className="steps steps--sm">{p.approach.map((a, k) => <li key={a}><span className="mono steps__n">{String(k + 1).padStart(2, '0')}</span><span>{a}</span></li>)}</ol>
                </div>
                <div><p className="mono label">Résultat</p><p>{p.result}</p></div>
              </div>
            </details>
          </>
        ) : (
          <div className="case__cols">
            <div className="case__block"><p className="mono label">Le problème</p><p className="case__lead">{p.context}</p></div>
            <div className="case__block"><p className="mono label">Le résultat</p><p className="case__lead">{p.result}</p></div>
          </div>
        )}
      </section>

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
