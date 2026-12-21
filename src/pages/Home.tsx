import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { projects } from '../data/projects'
import { articles } from '../data/articles'
import { useAudience } from '../lib/audience'
import { useT } from '../lib/i18n'
import { gsap, reduced, ScrollTrigger, useGSAP } from '../lib/motion'
import { AudienceSwitch } from '../components/AudienceSwitch'
import { WindPrint } from '../components/WindPrint'
import { OrgLogo } from '../components/Logos'
import { SplitTitle } from '../components/Motion'
import { ProjectThumb } from '../components/ProjectThumb'
import { RESOURCE_LIST } from './Resources'
import { GameBanner, Kwh } from '../game/Game'

function Hero() {
  const { audience } = useAudience()
  const { locale } = useT()
  const target = site.hero[audience]
  return (
    <section className="front shell" aria-labelledby="front-title">
      <div className="front__copy">
        <p className="front__role mono">Data scientist · Stratégie énergie</p>
        <h1 id="front-title">Xavier <em>Tinel</em></h1>
        <p className="front__intro">Je conçois des modèles et des outils pour décider où investir, de la maintenance des centrales à la recharge des véhicules électriques.</p>
        <div className="front__actions">
          <Link className="btn btn--ink" to="/projets">Voir les projets <span aria-hidden="true">↗</span></Link>
          <Link className="front__textlink" to={'cv' in target.alt ? '/cv' : target.alt.to}>{'cv' in target.alt ? 'Consulter le CV' : target.alt.label}</Link>
        </div>
      </div>
      <WindPrint />
      <dl className="proofs">
        {site.kpis.map(k=><div key={k.label}>
          <dt>{k.label}</dt><dd>{k.value.toLocaleString(locale)}{k.suffix}</dd>
        </div>)}
      </dl>
    </section>
  )
}

const selection = projects.filter(p=>p.featured)
function Selected() {
  const [active,setActive]=useState(0)
  const p=selection[active]
  return <section className="cases shell" aria-labelledby="cases-title">
    <div className="cases__head">
      <h2 className="display" id="cases-title">Projets choisis</h2>
      <Link to="/projets" className="link-arrow"><span>Tous les projets</span> ({projects.length}) →</Link>
    </div>
    <div className="cases__grid">
      <div className="cases__index" role="group" aria-labelledby="cases-title">
        {selection.map((item,i)=><button type="button" key={item.slug} aria-pressed={i===active}
          aria-controls="case-preview" onClick={()=>setActive(i)}>
          <span className="mono">{item.client}</span>
          <span>{item.short}</span><span aria-hidden="true">{i===active?'↘':'↗'}</span>
        </button>)}
      </div>
      <article id="case-preview" aria-live="polite">
        <div key={p.slug} className="cases__sheet swap">
          <div className="cases__plot">
            <ProjectThumb kind={p.demo}/>
            {p.org && <OrgLogo id={p.org} size={27} link={false} />}
          </div>
          <div className="cases__info">
            <p className="mono">{p.kind} · {p.year}</p>
            <h3>{p.title}</h3>
            <p><strong>{p.metrics[0].value}</strong> {p.metrics[0].label}</p>
            <div className="front__actions">
              <Link className="btn btn--ink" to={'/projets/'+p.slug+'#demo'}>Tester la démo ↗</Link>
              <Link className="front__textlink" to={'/projets/'+p.slug}>Lire l’étude de cas</Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>
}

function Paths() {
  const { audience } = useAudience()
  const h=site.hero[audience]
  return <section className="route-choice shell" aria-label="Parcours">
    <AudienceSwitch />
    <div key={audience} className="swap">
      <p>{h.line}</p>
      <Link className="link-arrow" to={h.cta.to}>{h.cta.label} →</Link>
    </div>
  </section>
}

function Method() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(() => {
    if (reduced()) return
    gsap.fromTo('.method__fill', { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.method__steps', start: 'top 70%', end: 'bottom 60%', scrub: true },
    })
    gsap.utils.toArray<HTMLElement>('.method__step').forEach((el) => {
      ScrollTrigger.create({ trigger: el, start: 'top 62%', end: 'bottom 40%', toggleClass: 'is-active' })
    })
  }, { scope: ref })
  return (
    <section ref={ref} className="method shell" aria-labelledby="method-title">
      <div className="method__aside">
        <p className="mono label">Méthode</p>
        <SplitTitle as="h2" id="method-title" className="display" onScroll>Terrain, modèle, synthèse.</SplitTitle>
        <p className="method__lede">Trois temps, toujours dans cet ordre. C'est ce qui fait qu'un tableau de bord sert encore le lundi matin.</p>
        <Kwh id="home-methode" style={{ position: 'relative', marginTop: 24 }} />
      </div>
      <div className="method__steps">
        <span className="method__rail" aria-hidden="true"><span className="method__fill" /></span>
        <ol>
        {site.method.map((m) => (
          <li key={m.n} className="method__step">
            <span className="method__n">{m.n}</span>
            <h3 className="method__t">{m.title}</h3>
            <p>{m.text}</p>
            <p className="mono method__out">{m.out}</p>
          </li>
        ))}
        </ol>
      </div>
    </section>
  )
}

function FreeStuff() {
  return (
    <section className="free shell" aria-labelledby="free-title">
      <div className="free__head">
        <p className="mono label">En libre accès</p>
        <SplitTitle as="h2" id="free-title" className="display" onScroll>Outils et articles</SplitTitle>
      </div>
      <div className="free__cols">
        <div>
          <p className="mono free__h">Outils</p>
          <ul className="rows">
            {RESOURCE_LIST.slice(0, 6).map((r, i) => (
              <li key={r.id}>
                <Link to={`/ressources/${r.id}`} className="row" data-cursor="Utiliser">
                  <span className="row__n mono">{String(i + 1).padStart(2, '0')}</span>
                  <span className="row__t">{r.title}</span>
                  <span className="row__h mono">{r.tag}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="rel">
          <Kwh id="home-articles" style={{ top: -8, right: 0 }} />
          <p className="mono free__h">Articles</p>
          <ul className="rows">
            {articles.slice(0, 6).map((a, i) => (
              <li key={a.slug}>
                <Link to={`/articles/${a.slug}`} className="row" data-cursor="Lire">
                  <span className="row__n mono">{String(i + 1).padStart(2, '0')}</span>
                  <span className="row__t">{a.title}</span>
                  <span className="row__h mono">{a.kind} · {a.minutes} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="front__actions"><Link className="link-arrow" to="/ressources">Tous les outils →</Link><Link className="link-arrow" to="/articles">Tous les articles →</Link><Link className="link-arrow" to="/bibliotheque">Ma bibliothèque →</Link></div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Selected />
      <Paths />
      <Method />
      <GameBanner />
      <FreeStuff />
    </>
  )
}
