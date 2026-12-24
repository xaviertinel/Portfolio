import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { projects } from '../data/projects'
import { articles } from '../data/articles'
import type { OrgKey } from '../data/tools'
import { useAudience } from '../lib/audience'
import { gsap, reduced, ScrollTrigger, useGSAP } from '../lib/motion'
import { AudienceSwitch } from '../components/AudienceSwitch'
import { HeroStar } from '../components/HeroStar'
import { OrgLogo } from '../components/Logos'
import { Counter, Magnetic, Marquee, ScrubText, SplitTitle } from '../components/Motion'
import { ProjectThumb } from '../components/ProjectThumb'
import { RESOURCE_LIST } from './Resources'
import { GameBanner, Kwh } from '../game/Game'
import { AnimatedIcon, useAnimHost } from '../components/AnimatedIcon'
import { Flat, type FlatName } from '../components/Fluent'
import { VivantPill, VivantPreview } from '../components/VivantPreview'
import { QuizPill, QuizPreview } from '../components/QuizPreview'
import { ToolBadge } from '../components/Logos'

const CLIENTS: OrgKey[] = ['edf', 'enedis', 'cre', 'onee', 'edfps']

function Hero() {
  const { audience } = useAudience()
  const h = site.hero[audience]
  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroStar />
      <div className="hero__meta shell mono">
        <span>Data · IA · Stratégie · Énergie</span>
        <div className="hero__pills"><VivantPill /><QuizPill /></div>
      </div>
      <h1 id="hero-title" className="hero__name">
        <SplitTitle as="span" className="hero__line" delay={0.55}>{site.first}</SplitTitle>
        <SplitTitle as="span" className="hero__line hero__line--right" delay={0.65}>{site.last}</SplitTitle>
      </h1>
      <div className="hero__stage shell">
        <div className="hero__copy">
          <p className="hero__big">1&nbsp;000&nbsp;000 mesures.<span>1 décision.</span></p>
          <p className="hero__sub">Attirer les <em>bonnes données</em>.</p>
          <p className="hero__line2">Je transforme vos données de terrain en décisions claires.</p>
        </div>
        <Kwh id="home-hero" style={{ top: '30%', left: '62%' }} />
      </div>
      <div className="hero__bar shell">
        <div className="hero__who">
          <AudienceSwitch />
        </div>
        <p key={audience} className="hero__pitch swap">{h.line}</p>
        <div key={`c-${audience}`} className="hero__ctas swap">
          <Magnetic><HeroCta to={h.cta.to} label={<Lbl full={h.cta.label} short={h.cta.short} />} /></Magnetic>
          {'cv' in h.alt
            ? <Link className="btn btn--line" to="/cv"><Lbl full={h.alt.label} short={h.alt.short} /> ↓</Link>
            : <Link className="btn btn--line" to={h.alt.to}><Lbl full={h.alt.label} short={h.alt.short} /></Link>}
        </div>
      </div>
    </section>
  )
}

function Clients() {
  return (
    <section className="clients" aria-label="Organisations">
      <div className="shell clients__head mono">
        <span>Missions menées pour</span>
        <span className="hide-sm">2021 · 2026</span>
      </div>
      <Marquee speed={32} className="clients__marquee">
        {CLIENTS.map((c) => <span key={c} className="clients__item"><OrgLogo id={c} size={34} /></span>)}
      </Marquee>
      <div className="shell clients__school mono">
        <span>Formé à</span>
        <OrgLogo id="centralesupelec" size={30} />
        <OrgLogo id="sorbonne" size={26} />
      </div>
    </section>
  )
}

function Manifesto() {
  return (
    <section className="manifesto shell">
      <p className="mono label">(01) Le métier</p>
      <ScrubText className="manifesto__text">{site.manifesto}</ScrubText>
      <div className="kpis">
        {site.kpis.map((k) => (
          <div key={k.label} className="kpi">
            <span className="kpi__v"><Counter to={k.value} suffix={k.suffix} digits={(k as { digits?: number }).digits ?? 0} /></span>
            <span className="kpi__l">{k.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Projets phares en défilement horizontal épinglé (ordinateur), en pile (mobile). */
function Selected() {
  const ref = useRef<HTMLElement>(null)
  const list = projects.filter((p) => p.featured)
  const intro = (id: string) => (
    <>
      <p className="mono label">(02) Projets</p>
      <h2 id={id} className="display">Mes projets,<br />en version<br />jouable.</h2>
      <p className="hscroll__lede">Touchez, faites glisser, lancez. Les données sont publiques ou fictives, et c'est toujours écrit.</p>
      <Link to="/projets" className="link-arrow">Tous les projets →</Link>
    </>
  )
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const track = ref.current!.querySelector<HTMLElement>('.hscroll__track')!
      const dist = () => track.scrollWidth - window.innerWidth
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: ref.current, start: 'top top', end: () => `+=${dist()}`,
          scrub: 0.8, pin: true, invalidateOnRefresh: true, anticipatePin: 1,
        },
      })
      gsap.utils.toArray<HTMLElement>('.panel__thumb').forEach((el) => {
        gsap.fromTo(el, { xPercent: 12 }, {
          xPercent: -12, ease: 'none',
          scrollTrigger: { trigger: el, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        })
      })
      gsap.to('.hscroll__progress span', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${dist()}`, scrub: true },
      })
    })
    return () => mm.revert()
  }, { scope: ref })

  return (
    <section ref={ref} className="hscroll" aria-labelledby="sel-title">
      {/* Sur mobile, l'introduction passe au-dessus et les projets se font glisser d'un doigt. */}
      <div className="hscroll__intro hscroll__intro--m shell">{intro('sel-title-m')}</div>
      <div className="hscroll__track">
        <div className="hscroll__intro">{intro('sel-title')}</div>
        {list.map((p, i) => (
          <Link key={p.slug} to={`/projets/${p.slug}`} className="panel" data-cursor="Ouvrir">
            <div className="panel__top">
              <span className="panel__n mono">{String(i + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
              {p.org && <OrgLogo id={p.org} size={26} link={false} />}
            </div>
            <div className="panel__thumbwrap"><ProjectThumb kind={p.demo} className="panel__thumb" /></div>
            <div className="panel__body">
              <p className="mono panel__kind">{p.kind} · {p.year}</p>
              <h3 className="panel__title">{p.title}</h3>
              <div className="panel__foot">
                <span className="panel__metric"><strong>{p.metrics[0].value}</strong> {p.metrics[0].label}</span>
                <span className="panel__go">Démo →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <div className="hscroll__progress" aria-hidden="true"><span /></div>
    </section>
  )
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
        <p className="mono label">(03) Méthode</p>
        <SplitTitle as="h2" id="method-title" className="display" onScroll>Terrain, modèle, synthèse.</SplitTitle>
        <p className="method__lede">Le même ordre sur chaque mission, de la première réunion à la passation.</p>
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
            <p className="mono method__outl">Livrables</p>
            <ul className="method__out" aria-label="Livrables">
              {m.out.map((o) => 'tool' in o
                ? <li key={o.tool}><ToolBadge id={o.tool} /></li>
                : <li key={o.label}><span className="tool-badge"><Flat name={o.icon} size={18} /><span>{o.label}</span></span></li>)}
            </ul>
          </li>
        ))}
        </ol>
      </div>
    </section>
  )
}

function Paths() {
  return (
    <section className="paths" aria-label="Deux parcours">
      <Link to="/a-propos" className="paths__half" data-cursor="Parcours">
        <span className="paths__big">Vous recrutez</span>
        <span className="paths__sub">Parcours, CV et projets</span>
        <span className="paths__arrow" aria-hidden="true">→</span>
      </Link>
      <Link to="/missions" className="paths__half paths__half--alt" data-cursor="Offres">
        <span className="paths__big">Vous avez un projet</span>
        <span className="paths__sub">Quatre offres, réponse sous 48 h</span>
        <span className="paths__arrow" aria-hidden="true">→</span>
      </Link>
    </section>
  )
}

/** Une icône plate par outil et par article, à la place des numéros. */
const ICONS: Record<string, FlatName> = {
  palettes: 'palette', visuel: 'chart', modele: 'crystal', dessin: 'pencil', diagnostic: 'stethoscope', prompt: 'speech',
  'impact-energie-vivant': 'seedling', 'je-suis-un-kwh': 'bolt', 'quiz-type-energie': 'question', 'carte-monde-energie': 'globe',
}

function FreeStuff() {
  return (
    <section className="free shell" aria-labelledby="free-title">
      <div className="free__head">
        <p className="mono label">(04) En libre accès</p>
        <SplitTitle as="h2" id="free-title" className="display" onScroll>Ressources gratuites.</SplitTitle>
      </div>
      <div className="free__cols">
        <div>
          <p className="mono free__h">Outils</p>
          <ul className="rows">
            {RESOURCE_LIST.slice(0, 6).map((r) => (
              <li key={r.id}>
                <Link to={`/ressources/${r.id}`} className="row" data-cursor="Utiliser">
                  <span className="row__n"><Flat name={ICONS[r.id] ?? 'bulb'} size={26} /></span>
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
            {articles.map((a) => (
              <li key={a.slug}>
                <Link to={`/articles/${a.slug}`} className="row" data-cursor="Lire">
                  <span className="row__n"><Flat name={ICONS[a.slug] ?? 'memo'} size={26} /></span>
                  <span className="row__t">{a.title}</span>
                  <span className="row__h mono">{a.kind} · {a.minutes} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <section className="viv-home" aria-label="À la une"><QuizPreview /><VivantPreview /></section>
      <Clients />
      <Manifesto />
      <Selected />
      <Method />
      <GameBanner />
      <Marquee speed={40} className="tagline-marquee" reverse>
        {site.marquee.map((m) => <span key={m} className="tagline-marquee__item">{m}<span className="star" aria-hidden="true">·</span></span>)}
      </Marquee>
      <Paths />
      <FreeStuff />
    </>
  )
}

/** Libellé long sur grand écran, court sur mobile (les boutons y partagent la ligne avec Bola). */
function Lbl({ full, short }: { full: string; short: string }) {
  return <><span className="lbl-full">{full}</span><span className="lbl-short">{short}</span></>
}

function HeroCta({ to, label }: { to: string; label: ReactNode }) {
  const { ref, host } = useAnimHost()
  return (
    <Link to={to} className="btn btn--ink btn--ico" data-cursor="Go" {...host}>
      {label} <AnimatedIcon kind="arrow" size={18} ctl={ref} />
    </Link>
  )
}
