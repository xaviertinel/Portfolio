import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { site } from '../data/site'
import { OrgLogo, ToolRow } from '../components/Logos'
import { Flag } from '../components/Flag'
import { Magnetic, Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { Faq } from '../components/Faq'
import { onTabsKeyDown, tabProps } from '../lib/a11y'


export default function Recruiters() {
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
    <div className="page recruit">
      <section className="shell rel">
        <Kwh id="recruteurs" style={{ top: 10, right: '30%' }} />
        <div className="page__head">
          <p className="mono label">Pour les recruteurs · lecture : 2 minutes</p>
          <SplitTitle className="page__title" delay={0.5}>Pourquoi moi ?</SplitTitle>
        </div>

        <div className="recruit__intro">
          <Reveal className="idcard" delay={0.6}>
            <div className="idcard__top mono">
              <span>Fiche profil</span><span className="pulse-wrap"><span className="pulse" aria-hidden="true" />{site.status}</span>
            </div>
            <p className="idcard__name">{site.name}</p>
            <p className="idcard__role">{site.role}</p>
            <dl className="idcard__grid">
              <div><dt className="mono">Expérience</dt><dd>5 ans, dont 4 en conseil</dd></div>
              <div><dt className="mono">Base</dt><dd>{site.city}, mobile</dd></div>
              <div><dt className="mono">Langues</dt><dd className="flags"><Flag id="fr" size={14} /><Flag id="es" size={14} /><Flag id="gb" size={14} /></dd></div>
              <div><dt className="mono">Formation</dt><dd>CentraleSupélec · ESCP · Sorbonne</dd></div>
            </dl>
            <div className="idcard__logos">
              <OrgLogo id="centralesupelec" size={26} />
              <OrgLogo id="escp" size={22} />
              <OrgLogo id="sorbonne" size={22} />
              <OrgLogo id="bearingpoint" size={18} />
            </div>
            <div className="btn-row">
              <Magnetic><Link className="btn btn--ink" to="/cv" data-cursor="CV">Mon CV, à la carte ↓</Link></Magnetic>
              <a className="btn btn--line" href={`mailto:${site.email}?subject=${subject}`}>Proposer un échange</a>
            </div>
          </Reveal>

          <div className="recruit__pitch">
            <p className="mono label">En 30 secondes</p>
            <Reveal as="ul" className="pitch" stagger={0.08} delay={0.7}>
              {site.pitch.map((p, i) => (
                <li key={p.title}>
                  <span className="mono pitch__n">{String(i + 1).padStart(2, '0')}</span>
                  <div><h2 className="pitch__t">{p.title}</h2><p>{p.text}</p></div>
                </li>
              ))}
            </Reveal>
            <Reveal className="looking">
              <p className="mono label">Postes visés</p>
              <ul className="chips chips--static">{site.looking.map((l) => <li key={l} className="chip">{l}</li>)}</ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="shell recruit__xp" aria-labelledby="xp-title">
        <div className="section-head">
          <p className="mono label">(01) Parcours</p>
          <SplitTitle as="h2" id="xp-title" className="display" onScroll>Six terrains, une méthode.</SplitTitle>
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

      <section className="shell recruit__skills" aria-labelledby="skills-title">
        <div className="section-head">
          <p className="mono label">(02) Compétences</p>
          <SplitTitle as="h2" id="skills-title" className="display" onScroll>Ce que je sais faire.</SplitTitle>
        </div>
        <Reveal className="skills" stagger={0.07}>
          {site.skills.map((s) => (
            <div key={s.label} className="skill">
              <div className="skill__head">
                <h3>{s.label}</h3>
                <span className="skill__meter" aria-label={`Niveau ${s.level} sur 5`}>
                  {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= s.level ? 'is-on' : ''} />)}
                </span>
              </div>
              <p className="mono skill__items">{s.items.join(' · ')}</p>
            </div>
          ))}
        </Reveal>
        <Reveal className="stack">
          <p className="mono label">Outils du quotidien</p>
          <ToolRow ids={site.stack} />
        </Reveal>
      </section>

      <section className="shell recruit__edu">
        <div>
          <p className="mono label">(03) Formation</p>
          {site.education.map((e) => (
            <Reveal key={e.org} className="edu">
              <OrgLogo id={e.logo} size={30} className="is-color" />
              <div>
                <p className="edu__t">{e.title}</p>
                <p className="mono edu__m">{e.org}{e.date && ` · ${e.date}`}</p>
                {e.note && <p className="edu__n">{e.note}</p>}
              </div>
            </Reveal>
          ))}
        </div>
        <div>
          <p className="mono label">Certifications</p>
          <Reveal as="ul" className="certs" stagger={0.05}>
            {site.certifications.map((c) => (
              <li key={c.name} className="cert">
                <span className="cert__logo"><OrgLogo id={c.logo} size={26} className="is-color" target="site" /></span>
                <span>{c.name}</span><span className="mono">{c.org}</span>
              </li>
            ))}
          </Reveal>
          <p className="mono label" style={{ marginTop: 40 }}>Langues</p>
          <ul className="certs">
            {site.languages.map((l) => <li key={l.name} className="cert"><span className="cert__logo"><Flag id={l.flag} size={18} /></span><span>{l.name}</span><span className="mono">{l.level}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="shell recruit__faq">
        <div className="section-head">
          <p className="mono label">(04) Questions fréquentes</p>
          <SplitTitle as="h2" className="display" onScroll>Les réponses avant l'entretien.</SplitTitle>
        </div>
        <Faq items={site.recruiterFaq} />
      </section>
    </div>
  )
}
