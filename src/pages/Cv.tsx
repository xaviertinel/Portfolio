import { site } from '../data/site'
import { OrgLogo } from '../components/Logos'
import { Kwh } from '../game/Game'
import { AnimatedIcon, useAnimHost } from '../components/AnimatedIcon'

// ────────────────────────────────────────────────────────────────
//  CV unique, orienté énergie ; une seule source de vérité (site.ts).
//  « Télécharger » ouvre l'impression du navigateur : choisissez
//  « Enregistrer en PDF ». Aucun numéro de téléphone n'est publié.
// ────────────────────────────────────────────────────────────────

const CV = {
  title: 'Ingénieur · Conseil en stratégie, secteur de l’énergie',
  summary: "Cinq ans au service des acteurs de l'énergie : production nucléaire, réseau de distribution, éolien, régulation, opérateur national au Maroc. Je transforme des bases volumineuses en décisions claires, avec le terrain, un modèle solide et une synthèse d'une page.",
  skills: ['Maintenance et performance du parc nucléaire', 'Mobilité électrique et flottes (CIR, 3 ans)', 'Prévision de production éolienne', 'Régulation et trajectoires bas-carbone', 'Plans d’investissement', 'Power BI, Python, SQL'],
  order: ['EDF, parc nucléaire', 'Enedis', 'ONEE, Maroc', 'DGEC / CRE', 'EDF Renouvelables (EDF power solutions)', 'SNCF Réseau', 'Aéroport de La Réunion', 'Île-de-France Mobilités'],
}

export default function Cv() {
  const P = CV
  const exp = [...site.experience].sort((a, b) => {
    const ia = P.order.indexOf(a.org), ib = P.order.indexOf(b.org)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })

  return (
    <div className="page cvpage">
      <div className="shell cvpage__bar no-print rel">
        <Kwh id="cv" style={{ top: 0, right: '2%' }} />
        <div className="page__head">
          <p className="mono label">Curriculum vitae</p>
          <h1 className="page__title page__title--md">Mon CV.</h1>
          <p className="page__lede">Le parcours en une page, à lire ici ou à télécharger en PDF.</p>
        </div>
        <div className="cvpage__actions">
          <CvButton />
        </div>
      </div>

      <article className="cv" aria-label="CV">
        <header className="cv__head">
          <div>
            <h2 className="cv__name">{site.name}</h2>
            <p className="cv__title">{P.title}</p>
          </div>
          <ul className="cv__contact mono">
            <li>{site.email}</li>
            <li>linkedin.com/in/xavier-tinel</li>
            <li>xaviertinel.github.io/Portfolio</li>
            <li>{site.city} · mobile</li>
          </ul>
        </header>
        <p className="cv__summary">{P.summary}</p>

        <div className="cv__grid">
          <section>
            <h3 className="cv__h">Expérience</h3>
            {exp.map((e) => (
              <div key={e.org + e.title} className="cv__job">
                <div className="cv__jobhead">
                  <OrgLogo id={e.logo} size={22} link={false} />
                  <div>
                    <p className="cv__role"><b>{e.title}</b> · {e.org}</p>
                    <p className="cv__meta mono">{e.date} · {e.place}</p>
                  </div>
                </div>
                <ul>{e.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
              </div>
            ))}
          </section>
          <aside>
            <h3 className="cv__h">Compétences clés</h3>
            <ul className="cv__skills">{P.skills.map((s) => <li key={s}>{s}</li>)}</ul>
            <h3 className="cv__h">Formation</h3>
            {site.education.map((e) => (
              <div key={e.org} className="cv__edu"><b>{e.title}</b><span>{e.org}{e.date && ` · ${e.date}`}</span>{e.note && <span>{e.note}</span>}</div>
            ))}
            <h3 className="cv__h">Certifications</h3>
            <ul className="cv__certs">{site.certifications.map((c) => <li key={c.name}>{c.name} <span>· {c.org}</span></li>)}</ul>
            <h3 className="cv__h">Langues</h3>
            <ul className="cv__certs">{site.languages.map((l) => <li key={l.name}><b>{l.name}</b> <span>· {l.level}</span></li>)}</ul>
            <h3 className="cv__h">Engagements</h3>
            <ul className="cv__certs">{site.engagement.map((g) => <li key={g.name}><b>{g.name}</b> <span>· {g.role}</span></li>)}</ul>
            <h3 className="cv__h">Centres d’intérêt</h3>
            <p className="cv__small">Judo, escalade, musculation, guitare, jeux de stratégie, lecture.</p>
          </aside>
        </div>
      </article>
    </div>
  )
}

function CvButton() {
  const { ref, host } = useAnimHost()
  return (
    <button type="button" className="btn btn--ink btn--ico" onClick={() => window.print()} {...host}>
      Télécharger en PDF <AnimatedIcon kind="download" size={18} ctl={ref} />
    </button>
  )
}
