import { useEffect, useRef } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { getProject, workProjects as projects } from '../data/projects'
import { demos } from '../demos'
import { getLenis, gsap, reduced, useGSAP } from '../lib/motion'
import { ToolRow } from '../components/Logos'
import { Back } from '../components/Back'
import { Counter, Magnetic, Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { Icon } from '../components/Icon'
import { CaseStory } from '../components/CaseStory'
import { briefs } from '../data/briefs'
import { isReturning } from '../lib/retour'

/** Affiche une valeur chiffrée animée quand c'est possible (« 50+ », « 48 % »), sinon telle quelle. */
function Metric({ value }: { value: string }) {
  const m = value.match(/^([−-]?)(\d+(?:[.,]\d+)?)(.*)$/)
  if (!m || value.includes('·')) return <>{value}</>
  return <Counter to={parseFloat(m[2].replace(',', '.'))} prefix={m[1]} suffix={m[3]} />
}

/** Fait défiler jusqu'à la démo, cadrée sous l'en-tête pour qu'elle remplisse l'écran. */
export function toDemo(smooth = true) {
  const el = document.getElementById('demo')
  if (!el) return
  // En descendant, l'en-tête se cache : la démo peut alors coller au haut de l'écran.
  const down = el.getBoundingClientRect().top > 0
  const head = down ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64
  const top = el.getBoundingClientRect().top + window.scrollY - head - 14
  const l = getLenis()
  if (l) l.scrollTo(top, smooth ? { duration: 1.1 } : { immediate: true, force: true })
  else window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
}

const NATURE = { publiques: 'Données publiques', fictives: 'Données fictives', mixtes: 'Données publiques et fictives' } as const

export default function ProjectDetail() {
  const { slug } = useParams()
  const p = getProject(slug)
  const ref = useRef<HTMLElement>(null)
  const { hash } = useLocation()
  // Arrivée par un lien vers la démo (arcade, accueil) : on la cadre directement.
  useEffect(() => {
    if (hash !== '#demo' || isReturning()) return
    const t = window.setTimeout(() => toDemo(), 450)
    return () => window.clearTimeout(t)
  }, [hash, slug])

  useGSAP(() => {
    if (reduced()) return
    gsap.from('.demo-frame', {
      clipPath: 'inset(4% 3% 4% 3%)', duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: '.demo-frame', start: 'top 85%', once: true },
    })
  }, { scope: ref, dependencies: [slug] })

  if (!p) return <Navigate to="/projets" replace />
  // Ancienne adresse : on passe à la nouvelle.
  if (p.slug !== slug) return <Navigate to={{ pathname: `/projets/${p.slug}`, hash }} replace />
  const Demo = demos[p.demo]
  const i = projects.indexOf(p)
  const next = projects[(i + 1) % projects.length]
  const b = briefs[p.slug]

  return (
    <article ref={ref} className={`page case${p.play ? ' case--play' : ''}`}>
      {/* Écran 1 : l'essentiel en un coup d'œil */}
      <header className="shell case__intro rel">
        <Kwh id={`projet-${p.slug}`} style={{ top: 30, right: '4%' }} />
        <div className="case__main">
          <Reveal className="case__crumbs mono" delay={0.3}>
            <Back to={i < 0 ? '/fun' : '/projets'}>{i < 0 ? 'Fun' : 'Projets'}</Back>
            <span className="case__kind">{p.kind}</span>
          </Reveal>
          {p.logo && <div className="case__client"><img src={p.logo} alt="" width={38} height={38} className="case__logo" /></div>}
          <SplitTitle className="case__title" delay={0.4}>{p.title}</SplitTitle>
          <Reveal delay={0.6}><p className="case__tagline">{p.tagline}</p></Reveal>
          {!p.play && <><Reveal delay={0.7} className="case__kpis">
            {p.metrics.map((m) => (
              <div key={m.label} className="kpi">
                <span className="kpi__v"><Metric value={m.value} /></span>
                <span className="kpi__l">{m.label}</span>
              </div>
            ))}
          </Reveal>
          <Reveal className="case__jump" delay={0.75}>
            <a href="#demo" className="btn btn--ink" onClick={(e) => { e.preventDefault(); toDemo() }}>Voir la démo ↓</a>
            <span className={`case__nature mono is-${p.data.nature}`}>{NATURE[p.data.nature]}</span>
          </Reveal></>}
          {p.play && (
            <Reveal delay={0.7} className="case__playfacts mono">
              <span>{p.sector}</span><span>{p.jobs}</span>
            </Reveal>
          )}
        </div>

        {p.play ? (
          <Reveal className="case__play" delay={0.5}>
            <h2 className="sr-only">Démo · {p.short}</h2>
            <Demo />
          </Reveal>
        ) : (

        <Reveal as="aside" className="case__sheet" delay={0.5} aria-label="Fiche projet">
          <dl className="case__facts">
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
        )}
      </header>

      {/* Écran 2 : la démo, tenue dans la hauteur de la fenêtre */}
      {!p.play && <section id="demo" className="shell case__demo" aria-labelledby="demo-title">
        <div className="demo-frame">
          <h2 id="demo-title" className="sr-only">Démo · {p.short}</h2>
          <div className="demo-frame__body"><Demo /></div>
          <details className="demo-frame__data">
            <summary>
              <span className={`mono demo-frame__tag is-${p.data.nature}`}>{NATURE[p.data.nature]}</span>
              <span className="demo-frame__more"><span className="demo-frame__long">D’où viennent les données</span><span className="demo-frame__short">Sources</span>{p.data.sources.length > 0 && ` · ${p.data.sources.length}`}</span>
            </summary>
            <p className="demo-frame__src">{p.data.note}</p>
            {p.data.sources.length > 0 && (
              <ul className="sources">
                {p.data.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}
              </ul>
            )}
          </details>
        </div>
      </section>}

      {/* Écran 3 : le problème, la démarche, le résultat */}
      <section className="shell case__story" aria-label="Le projet en détail">
        {b ? <CaseStory p={p} b={b} /> : (
          <div className="case__cols">
            <div className="case__block"><p className="mono label">Le problème</p><p className="case__lead">{p.context}</p></div>
            <div className="case__block"><p className="mono label">Le résultat</p><p className="case__lead">{p.result}</p></div>
          </div>
        )}
      </section>

      <section className="shell case__cta">
        <p>Une question sur cette démo ?</p>
        <div className="btn-row">
          <Magnetic><Link to="/contact?sujet=question" className="btn btn--ink">M’écrire</Link></Magnetic>
        </div>
      </section>

      <Link to={`/projets/${next.slug}`} className="next" data-cursor="Suivant">
        <span className="shell next__inner">
          <span className="mono">Projet suivant · {String(projects.indexOf(next) + 1).padStart(2, '0')}</span>
          <span className="next__title">{next.title}</span>
          <span className="next__go" aria-hidden="true">→</span>
        </span>
      </Link>
    </article>
  )
}
