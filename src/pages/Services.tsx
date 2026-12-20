import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { getProject } from '../data/projects'
import { Faq } from '../components/Faq'
import { Magnetic, Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { scrollToEl } from '../lib/motion'
import { PixelIcon, type IconName } from '../components/PixelIcon'
import { Figure, type FigureName } from '../components/Figure'

/** Portes d'entrée par besoin : chaque besoin mène à un format et à une démo. */
const NEEDS: { fig: FigureName; need: string; offer: string; project: string }[] = [
  { fig: 'Loupe', need: 'd’une étude de mes données', offer: 'diagnostic', project: 'onee-rapprochement-inventaire' },
  { fig: 'Terrain', need: 'de prédire une production ou une demande', offer: 'forecast', project: 'edf-ps-prediction-eolien' },
  { fig: 'Plot', need: 'd’une étude économétrique', offer: 'strategy', project: 'cre-dgec-monte-carlo-irve' },
  { fig: 'Exploded', need: 'd’une dataviz ou d’un tableau de bord', offer: 'dashboard', project: 'edf-maintenance-cnpe' },
  { fig: 'Query', need: 'de chiffrer un projet sans historique', offer: 'forecast', project: 'cre-dgec-monte-carlo-irve' },
  { fig: 'Settle', need: 'de réduire mon empreinte carbone', offer: 'strategy', project: 'trajectoire-carbone' },
  { fig: 'Plug', need: 'd’électrifier une flotte', offer: 'strategy', project: 'enedis-veille-mobilite' },
  { fig: 'Patch', need: 'de rapprocher deux bases qui ne se parlent pas', offer: 'diagnostic', project: 'onee-rapprochement-inventaire' },
]
const OFFER_ICON: Record<string, IconName> = { diagnostic: 'search', dashboard: 'bars', forecast: 'trend', strategy: 'euro' }
const STEP_ICON: IconName[] = ['phone', 'doc', 'cal', 'check']
const PROMISE_ICON: IconName[] = ['lock', 'user', 'box', 'globe']

function Needs() {
  return (
    <div className="needs">
      {NEEDS.map((n) => {
        const o = site.offers.find((x) => x.id === n.offer)!
        const ex = getProject(n.project)
        return (
          <div key={n.need} className="need pxi-host">
            <Figure name={n.fig} label={`Illustration : ${n.need}`} className="need__fig" />
            <p className="need__t"><span>J’ai besoin</span>{n.need}</p>
            <div className="need__go">
              <button type="button" className="need__offer" onClick={() => scrollToEl(`#offre-${o.id}`)}>{o.title} <span className="pill">{o.duration}</span></button>
              {ex && <Link to={`/projets/${ex.slug}`} className="need__demo mono">Voir la démo →</Link>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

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
            <p className="page__lede">Producteurs, réseaux, collectivités, flottes, industriels : je mesure, je prévois et je chiffre les options, en quelques semaines et au forfait.</p>
          </Reveal>
          <Reveal className="btn-row" delay={0.9}>
            <Magnetic><button type="button" onClick={() => scrollToEl('#estimateur')} className="btn btn--ink" data-cursor="Estimer">Estimer mon projet ↓</button></Magnetic>
            <Link to="/contact?sujet=mission" className="btn btn--line">Réserver un appel de 30 min</Link>
          </Reveal>
        </div>
      </section>

      <section className="shell" aria-labelledby="needs-title">
        <div className="section-head">
          <p className="mono label">(01) Votre besoin</p>
          <SplitTitle as="h2" id="needs-title" className="display" onScroll>Dites-moi ce qu’il vous faut.</SplitTitle>
        </div>
        <Needs />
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

      <section className="shell offers" aria-labelledby="offers-title">
        <div className="section-head">
          <p className="mono label">(03) Offres</p>
          <SplitTitle as="h2" id="offers-title" className="display" onScroll>Quatre formats, un livrable clair.</SplitTitle>
        </div>
        <div className="offers__list">
          {site.offers.map((o) => {
            const ex = getProject(o.example)
            return (
              <Reveal key={o.id} className="offer" id={`offre-${o.id}`}>
                <div className="offer__head">
                  <span className="offer__ico pxi-host"><PixelIcon name={OFFER_ICON[o.id]} size={26} /></span>
                  <h3 className="offer__t">{o.title}</h3>
                  <span className="pill pill--big">{o.duration}</span>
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

      <section className="shell process" aria-labelledby="process-title">
        <div className="section-head">
          <p className="mono label">(04) Déroulé</p>
          <SplitTitle as="h2" id="process-title" className="display" onScroll>Comment ça se passe.</SplitTitle>
        </div>
        <Reveal as="ol" className="frise" stagger={0.12}>
          {site.process.map((s, i) => (
            <li key={s.n} className="frise__step pxi-host">
              <span className="frise__dot"><PixelIcon name={STEP_ICON[i]} size={22} /></span>
              <span className="pill">{s.time}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </Reveal>
      </section>

      <section className="shell promises">
        <Reveal className="promises__grid" stagger={0.08}>
          {site.promises.map((p, i) => (
            <div key={p.title} className="promise pxi-host">
              <PixelIcon name={PROMISE_ICON[i]} size={28} className="promise__ico" fx="wave" />
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="shell recruit__faq">
        <div className="section-head">
          <p className="mono label">(05) Questions fréquentes</p>
          <SplitTitle as="h2" className="display" onScroll>Avant de m'écrire.</SplitTitle>
        </div>
        <Faq items={site.clientFaq} />
      </section>
    </div>
  )
}
