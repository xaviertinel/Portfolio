import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projects } from '../data/projects'
import { site } from '../data/site'
import { Flag } from '../components/Flag'
import { starterPack } from '../data/starterpack'
import { OrgLogo, ToolRow } from '../components/Logos'
import { Icon } from '../components/Icon'
import { Magnetic, Reveal, SplitTitle } from '../components/Motion'
import { Faq } from '../components/Faq'
import { Pitch } from '../components/Pitch'
import { Rich } from '../components/Rich'
import { Kwh } from '../game/Game'
import { packUrl } from '../lib/assets'
import { onTabsKeyDown, tabProps } from '../lib/a11y'

// ────────────────────────────────────────────────────────────────
//  À propos : une seule page pour tout le monde, recruteurs compris.
//  Écran 1 : l'essentiel. Puis le parcours, les objets, les
//  compétences, la formation, les engagements et les questions.
// ────────────────────────────────────────────────────────────────

function StarterPack({ head }: { head: ReactNode }) {
  const [id, setId] = useState(starterPack[0].id)
  const [zoom, setZoom] = useState<number | null>(null)
  const track = useRef<HTMLDivElement>(null)
  const item = starterPack.find((s) => s.id === id)!
  const index = starterPack.indexOf(item)
  const go = (d: number) => setId(starterPack[(index + d + starterPack.length) % starterPack.length].id)
  const small = () => window.matchMedia('(max-width: 760px)').matches
  const pick = (i: number) => {
    setId(starterPack[i].id)
    if (!small()) return
    setZoom(i)
    requestAnimationFrame(() => { const t = track.current; if (t) t.scrollLeft = i * t.clientWidth })
  }
  useEffect(() => {
    if (zoom === null) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setZoom(null) }
    window.addEventListener('keydown', k)
    document.documentElement.classList.add('is-locked')
    return () => { window.removeEventListener('keydown', k); document.documentElement.classList.remove('is-locked') }
  }, [zoom])
  const onScroll = () => { const t = track.current; if (t) setZoom(Math.round(t.scrollLeft / t.clientWidth)) }
  return (
    <div className="pack">
      <div className="pack__photo rel">
        <img src={packUrl} alt="Neuf objets posés à plat : casque de chantier, voiture électrique miniature, clavier, sceau-cylindre, sabre laser, ceinture de judo, livre, tesseract et lapin en peluche." />
        {starterPack.map((s, i) => (
          <button key={s.id} type="button" className="pack__dot" aria-pressed={s.id === id} aria-label={s.name}
            style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => pick(i)} onPointerEnter={(e) => { if (e.pointerType !== 'touch') setId(s.id) }} data-cursor={s.tag}>
            {i + 1}
          </button>
        ))}
        <Kwh id="starter-pack" style={{ left: '33%', top: '88%' }} />
      </div>
      <p className="pack__tap mono">Touchez un numéro pour voir l’objet de près</p>
      <div className="pack__panel" aria-live="polite">
        {head}
        <ul className="pack__tags" aria-label="Les neuf objets">
          {starterPack.map((s) => (
            <li key={s.id}>
              <button type="button" className="pack__tag" aria-pressed={s.id === id} onClick={() => setId(s.id)}>
                <Icon name={s.icon} size={16} weight="duotone" />{s.tag}
              </button>
            </li>
          ))}
        </ul>
        <div key={item.id} className="swap pack__card">
          <p className="mono pack__num">{String(index + 1).padStart(2, '0')} / {String(starterPack.length).padStart(2, '0')} · {item.tag}</p>
          <h3 className="pack__t">{item.name}</h3>
          <p className="pack__what">{item.what}</p>
          <p className="pack__why">{item.why}</p>
        </div>
        <div className="pack__nav">
          <button type="button" onClick={() => go(-1)} aria-label="Objet précédent">←</button>
          <button type="button" onClick={() => go(1)} aria-label="Objet suivant">→</button>
        </div>
      </div>

      {zoom !== null && (
        <div className="packz" role="dialog" aria-modal="true" aria-label="Objets, vue rapprochée" data-lenis-prevent>
          <div className="packz__bar">
            <span className="mono">{String(zoom + 1).padStart(2, '0')} / {String(starterPack.length).padStart(2, '0')}</span>
            <div className="packz__dots" aria-hidden="true">{starterPack.map((s, i) => <i key={s.id} className={i === zoom ? 'is-on' : ''} />)}</div>
            <button type="button" className="packz__x" onClick={() => setZoom(null)} aria-label="Fermer"><Icon name="close" size={20} /></button>
          </div>
          <div className="packz__track" ref={track} onScroll={onScroll}>
            {starterPack.map((s) => (
              <article key={s.id} className="packz__slide">
                <div className="packz__img"><img src={packUrl} alt="" style={{ transform: `translate(-${s.x}%, -${s.y}%)` }} /></div>
                <div className="packz__txt">
                  <p className="packz__tag mono"><Icon name={s.icon} size={15} weight="duotone" /> {s.tag}</p>
                  <h3>{s.name}</h3>
                  <p className="packz__what">{s.what}</p>
                  <p className="packz__why">{s.why}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="packz__hint mono">Faites glisser pour l’objet suivant</p>
        </div>
      )}
    </div>
  )
}

/** Compétences : une carte ouverte, les autres juste en dessous pour passer de l'une à l'autre. */
function Skills() {
  const [i, setI] = useState(0)
  const s = site.skills[i]
  const p = projects.find((x) => x.slug === s.demo)
  return (
    <div className="skc">
      <div key={s.label} className="skc__card swap">
        <div className="skc__top">
          <span className="skc__ico"><Icon name={s.icon} size={26} weight="duotone" /></span>
          <div>
            <h3 className="skc__t">{s.label}</h3>
            <span className="skill__meter" aria-label={`Niveau ${s.level} sur 5`}>
              {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= s.level ? 'is-on' : ''} />)}
            </span>
          </div>
        </div>
        <p className="skc__pitch"><Rich text={s.pitch} /></p>
        <ul className="skc__kw">{s.items.map((k) => <li key={k}>{k}</li>)}</ul>
        {p && (
          <Link to={`/projets/${p.slug}#demo`} className="skc__demo" data-cursor="Démo →">
            <span className="mono">La preuve en démo</span>
            <strong>{p.short}</strong>
            <span className="skc__go" aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <ul className="skc__list" aria-label="Choisir une compétence">
        {site.skills.map((x, j) => (
          <li key={x.label}>
            <button type="button" aria-pressed={j === i} onClick={() => setI(j)}>
              <Icon name={x.icon} size={18} weight="duotone" />{x.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function About() {
  const [exp, setExp] = useState(0)
  const navigate = useNavigate()
  const touch = useRef(false)
  // Clic sur une expérience : ouvre son projet s'il en a un. Au doigt,
  // le premier toucher affiche le détail, le second ouvre le projet.
  const openXp = (i: number) => {
    const p = (site.experience[i] as { project?: string }).project
    if (!p || (touch.current && exp !== i)) { setExp(i); return }
    navigate(`/projets/${p}`)
  }
  const subject = encodeURIComponent('Échange autour d’un poste')

  return (
    <div className="page about">
      {/* Écran 1 : l'essentiel */}
      <section className="shell about__hero rel">
        <Kwh id="recruteurs" style={{ top: 10, right: '30%' }} />
        <div className="about__id">
          <p className="mono label">À propos · lecture : 2 minutes</p>
          <SplitTitle className="about__name" delay={0.4}>{site.name}</SplitTitle>
          <p className="about__role">{site.role}</p>
          <Reveal delay={0.6}><p className="about__lead"><Rich text={site.lead} /></p></Reveal>
          <Reveal as="dl" className="about__facts" delay={0.7}>
            <div><dt className="mono">Expérience</dt><dd>5 ans, dont 4 en conseil</dd></div>
            <div><dt className="mono">Base</dt><dd>{site.city}, mobile</dd></div>
            <div><dt className="mono">Langues</dt><dd className="flags">{site.languages.map((l) => <Flag key={l.name} id={l.flag} size={18} />)}</dd></div>
            <div><dt className="mono">Formation</dt><dd className="about__schools"><OrgLogo id="centralesupelec" size={24} className="is-color" /><OrgLogo id="sorbonne" size={22} className="is-color" /></dd></div>
          </Reveal>
          <Reveal className="btn-row" delay={0.8}>
            <Magnetic><Link className="btn btn--ink" to="/cv" data-cursor="CV">Mon CV ↓</Link></Magnetic>
            <a className="btn btn--line" href={`mailto:${site.email}?subject=${subject}`}>Proposer un échange</a>
          </Reveal>
        </div>

        <Pitch />
      </section>

      {/* Parcours */}
      <section className="shell about__sec" aria-labelledby="xp-title">
        <div className="section-head">
          <p className="mono label">(01) Parcours</p>
          <SplitTitle as="h2" id="xp-title" className="display" onScroll>Six terrains, une méthode.</SplitTitle>
        </div>
        <div className="xpm" aria-label="Parcours, du plus récent au plus ancien">
          <p className="xpm__hint mono" aria-hidden="true">Faites glisser <span>→</span></p>
          <ol className="xpm__track">
            {site.experience.map((e) => (
              <li key={e.title + e.org} className="xpm__card">
                <p className="xpm__date mono"><i aria-hidden="true" />{e.date}{e.current && <em> · en cours</em>}</p>
                <div className="xpm__body">
                  <OrgLogo id={e.logo} size={26} className="is-color" />
                  <h3 className="xpm__title">{e.title}</h3>
                  <ul className="xpm__pts">{e.points.slice(0, 3).map((p) => <li key={p}><Rich text={p} /></li>)}</ul>
                  {'project' in e && e.project && <Link to={`/projets/${e.project}`} className="link-arrow">Le projet et sa démo →</Link>}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="xp">
          <ul className="xp__list" role="tablist" aria-label="Expériences" aria-orientation="vertical" onKeyDown={onTabsKeyDown}>
            {site.experience.map((e, i) => (
              <li key={e.title + e.org} role="none">
                <button type="button" {...tabProps(`xp-${i}`, exp === i, 'xp-panel')} className={`xp__tab${'project' in e && e.project ? ' has-project' : ''}`}
                  data-cursor={'project' in e && e.project ? 'Projet' : undefined}
                  onPointerDown={(ev) => { touch.current = ev.pointerType === 'touch' }}
                  onClick={() => openXp(i)} onPointerEnter={(ev) => { if (ev.pointerType !== 'touch') setExp(i) }}>
                  <span className="mono xp__date">{e.date}</span>
                  <span className="xp__org">{e.org}</span>
                  {e.current && <span className="mono xp__now">en cours</span>}
                  {'project' in e && e.project && <span className="xp__go" aria-hidden="true">→</span>}
                </button>
              </li>
            ))}
          </ul>
          <div className="xp__panel" role="tabpanel" id="xp-panel" aria-labelledby={`tab-xp-${exp}`} key={exp}>
            {(() => {
              const e = site.experience[exp]
              return (
                <div className="swap">
                  <OrgLogo id={e.logo} size={34} className="is-color" />
                  <h3 className="xp__title">{'project' in e && e.project ? <Link to={`/projets/${e.project}`}>{e.title}</Link> : e.title}</h3>
                  <p className="mono xp__place">{e.org} · {e.place} · {e.date}</p>
                  <ul className="ticks">{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  {'project' in e && e.project && (
                    <Link to={`/projets/${e.project}`} className="link-arrow">Voir le projet et sa démo →</Link>
                  )}
                </div>
              )
            })()}
          </div>
        </div>
      </section>

      {/* Les objets */}
      <section id="objets" className="shell about__sec about__pack">
        <StarterPack head={
          <div className="pack__head">
            <p className="mono label">(02) En neuf objets</p>
            <SplitTitle as="h2" className="display" onScroll>Ce qui me résume.</SplitTitle>
          </div>
        } />
      </section>

      {/* Compétences et outils */}
      <section className="shell about__sec rel" aria-labelledby="skills-title">
        <Kwh id="a-propos" style={{ top: 0, right: '6%' }} />
        <div className="section-head">
          <p className="mono label">(03) Compétences</p>
          <SplitTitle as="h2" id="skills-title" className="display" onScroll>Ce que je sais faire.</SplitTitle>
        </div>
        <Skills />
        <div className="stack">
          <p className="mono label">Outils du quotidien</p>
          <ToolRow ids={site.stack} />
        </div>
      </section>

      {/* Formation, langues, certifications */}
      <section className="shell about__sec recruit__edu">
        <div>
          <p className="mono label">(04) Formation</p>
          {site.education.map((e) => (
            <div key={e.org} className="edu">
              <OrgLogo id={e.logo} size={30} className="is-color" />
              <div>
                <p className="edu__t">{e.title}</p>
                <p className="mono edu__m">{e.org}{e.date && ` · ${e.date}`}</p>
                {e.note && <p className="edu__n">{e.note}</p>}
              </div>
            </div>
          ))}
          <p className="mono label" style={{ marginTop: 40 }}>Langues</p>
          <ul className="certs">
            {site.languages.map((l) => <li key={l.name} className="cert"><span className="cert__logo"><Flag id={l.flag} size={24} /></span><span>{l.name}</span><span className="mono">{l.level}</span></li>)}
          </ul>
        </div>
        <div>
          <p className="mono label">Certifications</p>
          <ul className="certs">
            {site.certifications.map((c) => (
              <li key={c.name} className="cert">
                <span className="cert__logo"><OrgLogo id={c.logo} size={26} className="is-color" target="site" /></span>
                <span>{c.name}</span><span className="mono">{c.org}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* En dehors des missions */}
      <section className="shell about__sec about__passions">
        <div className="section-head">
          <p className="mono label">(05) En dehors des missions</p>
          <SplitTitle as="h2" className="display" onScroll>Engagements et passions.</SplitTitle>
        </div>
        <div className="passions">
          {site.engagement.slice(0, 2).map((g) => (
            <div key={g.name} className="passion">
              <span className="mono">{g.role}</span>
              <h3>{g.name}</h3>
              <p>{g.text}</p>
            </div>
          ))}
          {site.passions.slice(1, 3).map((p) => (
            <div key={p.name} className="passion">
              <span className="mono">Passion</span>
              <h3>{p.name}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell about__sec recruit__faq">
        <div className="section-head">
          <p className="mono label">(06) Questions fréquentes</p>
          <SplitTitle as="h2" className="display" onScroll>Les réponses avant l'entretien.</SplitTitle>
        </div>
        <Faq items={site.recruiterFaq} />
      </section>
    </div>
  )
}
