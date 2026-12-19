import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { getProject } from '../data/projects'
import { Faq } from '../components/Faq'
import { Magnetic, Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { scrollToEl } from '../lib/motion'

type Goal = 'voir' | 'piloter' | 'prevoir' | 'decider'
type Data = 'eparpillees' | 'base' | 'propres'
type When = 'urgent' | 'trimestre' | 'souple'

const GOALS: { id: Goal; label: string; offer: string; weeks: [number, number] }[] = [
  { id: 'voir', label: 'Y voir clair dans mes données', offer: 'diagnostic', weeks: [1, 1] },
  { id: 'piloter', label: 'Suivre une performance', offer: 'dashboard', weeks: [3, 6] },
  { id: 'prevoir', label: 'Anticiper (production, demande, budget)', offer: 'forecast', weeks: [4, 8] },
  { id: 'decider', label: 'Arbitrer un investissement', offer: 'strategy', weeks: [2, 4] },
]
const DATA: { id: Data; label: string; add: number }[] = [
  { id: 'eparpillees', label: 'Des fichiers Excel éparpillés', add: 2 },
  { id: 'base', label: 'Une base ou un ERP', add: 1 },
  { id: 'propres', label: 'Des données déjà structurées', add: 0 },
]
const WHEN: { id: When; label: string }[] = [
  { id: 'urgent', label: 'Moins d’un mois' },
  { id: 'trimestre', label: 'Ce trimestre' },
  { id: 'souple', label: 'Pas d’urgence' },
]

function Options<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void
}) {
  return (
    <fieldset className="est__field">
      <legend className="mono">{label}</legend>
      <div className="est__opts">
        {options.map((o) => (
          <button key={o.id} type="button" className="est__opt" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>{o.label}</button>
        ))}
      </div>
    </fieldset>
  )
}

/** Estimateur : quatre questions, une recommandation et un brief prêt à envoyer. */
function Estimator() {
  const [goal, setGoal] = useState<Goal>('piloter')
  const [data, setData] = useState<Data>('base')
  const [users, setUsers] = useState(20)
  const [when, setWhen] = useState<When>('trimestre')
  const [copied, setCopied] = useState(false)

  const g = GOALS.find((x) => x.id === goal)!
  const d = DATA.find((x) => x.id === data)!
  const offer = site.offers.find((o) => o.id === g.offer)!
  const extra = (g.offer === 'diagnostic' ? 0 : d.add) + (users > 50 && g.offer !== 'diagnostic' ? 1 : 0)
  const lo = g.weeks[0] + extra
  const hi = g.weeks[1] + extra
  const split = when === 'urgent' && hi > 4 && g.offer !== 'diagnostic'
  const duration = g.offer === 'diagnostic' ? '5 jours' : lo === hi ? `${lo} semaines` : `${lo} à ${hi} semaines`

  const brief = [
    `Bonjour Xavier,`,
    ``,
    `Objectif : ${g.label.toLowerCase()}.`,
    `Nos données : ${d.label.toLowerCase()}.`,
    `Utilisateurs concernés : environ ${users}.`,
    `Échéance : ${WHEN.find((w) => w.id === when)!.label.toLowerCase()}.`,
    `Format suggéré par votre estimateur : ${offer.title} (${duration}).`,
    ``,
    `Contexte en deux phrases :`,
    ``,
  ].join('\n')
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Projet : ${offer.title}`)}&body=${encodeURIComponent(brief)}`

  return (
    <div className="est">
      <div className="est__form">
        <Options label="01 · Votre objectif" value={goal} options={GOALS} onChange={setGoal} />
        <Options label="02 · Vos données aujourd'hui" value={data} options={DATA} onChange={setData} />
        <fieldset className="est__field">
          <legend className="mono">03 · Nombre d’utilisateurs</legend>
          <div className="est__range">
            <input type="range" min={1} max={200} value={users} onChange={(e) => setUsers(+e.target.value)} aria-label="Nombre d’utilisateurs" />
            <output className="mono">{users}</output>
          </div>
        </fieldset>
        <Options label="04 · Échéance" value={when} options={WHEN} onChange={setWhen} />
      </div>
      <div className="est__out" aria-live="polite">
        <p className="mono label">Recommandation</p>
        <p className="est__offer" key={offer.id}>{offer.title}</p>
        <p className="est__dur"><span className="mono">Durée indicative</span> {duration}</p>
        {split && <p className="est__warn">Échéance serrée : je vous proposerais de commencer par un diagnostic de 5 jours, puis de livrer par lots.</p>}
        {data === 'eparpillees' && g.offer !== 'diagnostic' && <p className="est__warn">Une semaine ou deux de consolidation des fichiers est incluse dans l’estimation.</p>}
        <ul className="ticks">{offer.deliverables.map((x) => <li key={x}>{x}</li>)}</ul>
        <div className="btn-row">
          <a className="btn btn--signal" href={mailto} data-cursor="Envoyer">Envoyer ce brief →</a>
          <button type="button" className="btn btn--line" onClick={() => { navigator.clipboard?.writeText(brief); setCopied(true); setTimeout(() => setCopied(false), 1600) }}>
            {copied ? 'Copié ✓' : 'Copier le brief'}
          </button>
        </div>
        <p className="mono est__note">Estimation indicative. La proposition ferme arrive sous 48 h après un appel de 30 minutes.</p>
      </div>
    </div>
  )
}

export default function Services() {
  return (
    <div className="page services">
      <section className="shell rel">
        <Kwh id="missions" style={{ top: 30, right: '10%' }} />
        <div className="page__head">
          <p className="mono label">Pour les entreprises · missions courtes, au forfait</p>
          <SplitTitle className="page__title page__title--md" delay={0.5}>Vos données énergie, transformées en décisions.</SplitTitle>
          <Reveal delay={0.8}>
            <p className="page__lede">Producteurs, réseaux, collectivités, flottes, industriels : je vous aide à mesurer, prévoir et arbitrer, avec la rigueur d'un cabinet et la vitesse d'un indépendant.</p>
          </Reveal>
          <Reveal className="btn-row" delay={0.9}>
            <Magnetic><button type="button" onClick={() => scrollToEl('#estimateur')} className="btn btn--ink" data-cursor="Estimer">Estimer mon projet ↓</button></Magnetic>
            <Link to="/contact?sujet=mission" className="btn btn--line">Réserver un appel de 30 min</Link>
          </Reveal>
        </div>
      </section>

      <section className="shell offers" aria-labelledby="offers-title">
        <div className="section-head">
          <p className="mono label">(01) Offres</p>
          <SplitTitle as="h2" id="offers-title" className="display" onScroll>Quatre formats, un livrable clair.</SplitTitle>
        </div>
        <div className="offers__list">
          {site.offers.map((o) => {
            const ex = getProject(o.example)
            return (
              <Reveal key={o.id} className="offer">
                <div className="offer__head">
                  <span className="mono offer__n">{o.n}</span>
                  <h3 className="offer__t">{o.title}</h3>
                  <span className="mono offer__d">{o.duration}</span>
                </div>
                <p className="offer__pitch">{o.pitch}</p>
                <div className="offer__cols">
                  <div>
                    <p className="mono label">Livrables</p>
                    <ul className="ticks">{o.deliverables.map((x) => <li key={x}>{x}</li>)}</ul>
                  </div>
                  <div>
                    <p className="mono label">Pour qui</p>
                    <p>{o.for}</p>
                    {ex && (
                      <>
                        <p className="mono label" style={{ marginTop: 20 }}>Exemple</p>
                        <Link to={`/projets/${ex.slug}`} className="link-arrow">{ex.short}, démo incluse →</Link>
                      </>
                    )}
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="dark-band" data-theme="dark" id="estimateur">
        <div className="shell">
          <div className="section-head">
            <p className="mono label">(02) Estimateur</p>
            <SplitTitle as="h2" className="display" onScroll>Quatre questions, une recommandation.</SplitTitle>
          </div>
          <Estimator />
        </div>
      </section>

      <section className="shell process" aria-labelledby="process-title">
        <div className="section-head">
          <p className="mono label">(03) Déroulé</p>
          <SplitTitle as="h2" id="process-title" className="display" onScroll>Comment ça se passe.</SplitTitle>
        </div>
        <Reveal as="ol" className="process__list" stagger={0.1}>
          {site.process.map((s) => (
            <li key={s.n} className="process__step">
              <span className="mono process__n">{s.n}</span>
              <h3>{s.title}</h3>
              <p className="mono process__time">{s.time}</p>
              <p>{s.text}</p>
            </li>
          ))}
        </Reveal>
      </section>

      <section className="shell promises">
        <Reveal className="promises__grid" stagger={0.08}>
          {site.promises.map((p) => (
            <div key={p.title} className="promise">
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="shell recruit__faq">
        <div className="section-head">
          <p className="mono label">(04) Questions fréquentes</p>
          <SplitTitle as="h2" className="display" onScroll>Avant de m'écrire.</SplitTitle>
        </div>
        <Faq items={site.clientFaq} />
      </section>
    </div>
  )
}
