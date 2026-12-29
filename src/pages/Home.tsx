import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { workProjects as projects } from '../data/projects'
import { cards } from '../data/cards'
import { HeroGrid } from '../components/HeroGrid'
import { Counter, ScrubText, SplitTitle } from '../components/Motion'
import { ProjectArt } from '../components/ProjectArt'
import { CardDeck } from '../components/CardAlbum'
import { Flat, Vivid } from '../components/Fluent'
import { Icon } from '../components/Icon'
import { ResCard } from './Resources'
import { RESOURCE_LIST } from '../data/resources'

import { Kwh } from '../game/Game'
import SpecularButton from '../vendor/reactbits/SpecularButton'
import { startVisite } from '../visite/start'

const GAME = 'xt:visite:jeu'

/** La visite guidée, avec ou sans mini-jeu avant chaque étape. */
function Visit() {
  const [game, setGame] = useState(() => { try { return localStorage.getItem(GAME) === '1' } catch { return false } })
  const toggle = () => setGame((g) => { try { localStorage.setItem(GAME, g ? '0' : '1') } catch { /* rien */ } return !g })
  return (
    <div className="visit">
      <SpecularButton className="visit__go" radius={29} tint="var(--blue)" tintOpacity={1} textColor="#fff" lineColor="#ffffff" baseColor="#6f86e8" autoAnimate onClick={() => startVisite({ jeu: game })}>
        <Icon name="play" size={18} weight="fill" /> Visite guidée <small>5 étapes</small>
      </SpecularButton>
      <button type="button" role="switch" aria-checked={game} className="visit__tog" title="Un mini-jeu avant chaque étape de la visite" onClick={toggle}>
        <Flat name="game" size={28} />
        <span className="visit__lbl">Mode jeu</span>
        <span className="visit__sw" aria-hidden="true"><i /></span>
        <span className="visit__st" aria-hidden="true">{game ? 'activé' : 'désactivé'}</span>
      </button>
    </div>
  )
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroGrid />
      <h1 id="hero-title" className="hero__name">
        <SplitTitle as="span" className="hero__line" delay={0.55}>{site.first}</SplitTitle>
        <SplitTitle as="span" className="hero__line hero__line--right" delay={0.65}>{site.last}</SplitTitle>
      </h1>
      <div className="hero__stage shell">
        <div className="hero__copy">
          <p className="hero__big">{site.role}</p>
          <p className="hero__sub">{site.fields}</p>
          <p className="hero__line2">{site.promise}</p>
          <p className="hero__job"><span>{site.job}</span> <Link to="/cv">Mon CV</Link></p>
          <Visit />
        </div>
        <Kwh id="home-hero" style={{ top: '30%', left: '62%' }} />
      </div>
    </section>
  )
}

/** Le métier en une phrase, puis quatre chiffres. */
function Craft() {
  return (
    <section className="manifesto shell" aria-label="Mon métier">
      <ScrubText className="manifesto__text">{site.manifesto}</ScrubText>
      <div className="kpis">
        {site.kpis.map((k) => (
          <div key={k.label} className="kpi">
            <span className="kpi__v"><Counter to={k.value} suffix={k.suffix} /></span>
            <span className="kpi__l">{k.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Les cinq projets : une liste et une grande image sur ordinateur, des cartes à glisser sur téléphone. */
function Projects() {
  const [cur, setCur] = useState(0)
  const [seen, setSeen] = useState(false)
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 900px)').matches)
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLAnchorElement>(null)
  const track = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)'), on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.3 })
    io.observe(root.current!)
    return () => { mq.removeEventListener('change', on); io.disconnect() }
  }, [])
  const onScroll = () => {
    const el = track.current
    if (!el || el.children.length < 2) return
    const step = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft
    setCur(Math.max(0, Math.min(projects.length - 1, Math.round(el.scrollLeft / step))))
  }
  const p = projects[cur]
  return (
    <section ref={root} className="hp" aria-labelledby="hp-title">
      <h2 id="hp-title" className="display shell">Mes projets, en version jouable</h2>
      {wide ? (
        <div className="shell hp__in">
          <ul className="hp__list">
            {projects.map((x, i) => (
              <li key={x.slug}><Link to={`/projets/${x.slug}`} className={i === cur ? 'is-on' : ''} onPointerEnter={() => setCur(i)} onFocus={() => setCur(i)}>{x.title}</Link></li>
            ))}
          </ul>
          <div className="hp__right">
            <Link ref={stage} to={`/projets/${p.slug}`} className="hp__stage" tabIndex={-1} aria-hidden="true" data-cursor="Ouvrir"><ProjectArt key={p.slug} kind={p.demo} active={seen} host={stage} /></Link>
            <Link to={`/projets/${p.slug}`} className="btn btn--ink">Lancer la démo</Link>
          </div>
        </div>
      ) : (
        <>
          <ul ref={track} className="hp__track" onScroll={onScroll}>
            {projects.map((x, i) => (
              <li key={x.slug}><Link to={`/projets/${x.slug}`} className="hp__card">
                <ProjectArt kind={x.demo} active={seen && i === cur} small />
                <h3>{x.title}</h3>
                <span className="btn btn--ink">Lancer la démo</span>
              </Link></li>
            ))}
          </ul>
          <div className="hp__dots" aria-hidden="true">{projects.map((x, i) => <i key={x.slug} className={i === cur ? 'is-on' : ''} />)}</div>
        </>
      )}
    </section>
  )
}

function Method() {
  return (
    <section className="meth shell rel" aria-labelledby="meth-title">
      <Kwh id="home-methode" style={{ top: 0, right: '6%' }} />
      <h2 id="meth-title" className="display">Ma méthode</h2>
      <ol className="meth__grid">
        {site.method.map((m, i) => (
          <li key={m.title} className="meth__card">
            <span className="meth__top"><Vivid name={m.icon} size={72} /><b aria-hidden="true">{i + 1}</b></span>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

const DECK = ['3', '121', '133', '104', '134', '116'].filter((id) => cards.some((c) => c.id === id))

/** Mes cartes de visite, puis une vignette par ressource. */
function FreeStuff() {
  return (
    <section className="hfree shell" aria-labelledby="free-title">
      <h2 id="free-title" className="display">Ressources gratuites</h2>
      <div className="hfree__grid">
        <div className="hfree__deck">
          <CardDeck ids={DECK} />
          <p className="hfree__names"><Link to="/ressources/cartes">Mes cartes de visite</Link><Link to="/ressources/carte-de-visite">Créer la vôtre</Link></p>
        </div>
        <ul className="hfree__tools">
          {RESOURCE_LIST.filter((r) => r.id !== 'cartes').map((r) => (
            <li key={r.id}><ResCard id={r.id} title={r.title} /></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Home() {
  return <><Hero /><Craft /><Projects /><Method /><FreeStuff /></>
}
