import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { Flag } from '../components/Flag'
import { starterPack } from '../data/starterpack'
import { Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { packUrl } from '../lib/assets'

function StarterPack() {
  const [id, setId] = useState(starterPack[0].id)
  const item = starterPack.find((s) => s.id === id)!
  const index = starterPack.indexOf(item)
  const go = (d: number) => setId(starterPack[(index + d + starterPack.length) % starterPack.length].id)
  return (
    <div className="pack">
      <div className="pack__photo rel">
        <img src={packUrl} alt="Neuf objets posés à plat : casque de chantier, voiture électrique miniature, clavier, sceau-cylindre, sabre laser, ceinture de judo, livre, tesseract et lapin en peluche." />
        {starterPack.map((s, i) => (
          <button key={s.id} type="button" className="pack__dot" aria-pressed={s.id === id} aria-label={s.name}
            style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => setId(s.id)} data-cursor={s.name.replace(/^(Le|La|Les|L’) /, '')}>
            {i + 1}
          </button>
        ))}
        <Kwh id="starter-pack" style={{ left: '33%', top: '88%' }} />
      </div>
      <div className="pack__panel" aria-live="polite">
        <div key={item.id} className="swap">
          <p className="mono pack__num">{String(index + 1).padStart(2, '0')} / {String(starterPack.length).padStart(2, '0')}</p>
          <h3 className="pack__t">{item.name}</h3>
          <p className="mono label">L'objet</p>
          <p>{item.what}</p>
          <p className="mono label">Pourquoi il me représente</p>
          <p>{item.why}</p>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn--line btn--sm" onClick={() => go(-1)}>← Précédent</button>
          <button type="button" className="btn btn--line btn--sm" onClick={() => go(1)}>Suivant →</button>
        </div>
      </div>
    </div>
  )
}

export default function About() {
  return (
    <div className="page about">
      <section className="shell rel">
        <Kwh id="a-propos" style={{ top: 0, right: '6%' }} />
        <div className="page__head">
          <p className="mono label">{site.role}</p>
          <SplitTitle className="page__title" delay={0.5}>À propos</SplitTitle>
        </div>
        <div className="about__grid">
          <Reveal className="about__text" stagger={0.1} delay={0.6}>
            {site.about.map((para, i) => <p key={i} className={i === 0 ? 'about__lead' : ''}>{para}</p>)}
            <div className="btn-row">
              <Link className="btn btn--ink" to="/cv">Télécharger le CV ↓</Link>
              <Link className="btn btn--line" to="/recruteurs">Le parcours détaillé</Link>
            </div>
          </Reveal>
          <Reveal as="aside" className="about__facts" stagger={0.06} delay={0.8}>
            <div><p className="mono label">Basé à</p><p>{site.city}</p></div>
            <div><p className="mono label">Langues</p><p className="flags">{site.languages.map((l) => <span key={l.name}><Flag id={l.flag} size={14} /> {l.name}</span>)}</p></div>
            <div><p className="mono label">Formation</p><p>CentraleSupélec, ESCP, Sorbonne Université</p></div>
            <div><p className="mono label">Aujourd'hui</p><p>Consultant chez BearingPoint</p></div>
          </Reveal>
        </div>
      </section>

      <section className="shell about__pack">
        <div className="section-head">
          <p className="mono label">(01) Starter pack</p>
          <SplitTitle as="h2" className="display" onScroll>Neuf objets pour me résumer.</SplitTitle>
          <p className="section-head__lede">Cliquez sur un numéro : chaque objet a sa raison d'être là.</p>
        </div>
        <Reveal><StarterPack /></Reveal>
      </section>

      <section className="shell about__passions">
        <div className="section-head">
          <p className="mono label">(02) En dehors des missions</p>
          <SplitTitle as="h2" className="display" onScroll>Ce qui me fait tenir.</SplitTitle>
        </div>
        <Reveal className="passions" stagger={0.08}>
          {site.passions.map((p, i) => (
            <div key={p.name} className="passion">
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              <h3>{p.name}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </Reveal>
      </section>
    </div>
  )
}
