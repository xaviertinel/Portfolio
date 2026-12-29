import { site } from '../data/site'
import { Kwh } from '../game/Game'
import { AnimatedIcon, useAnimHost } from '../components/AnimatedIcon'

// ────────────────────────────────────────────────────────────────
//  CV unique, orienté énergie ; une seule source de vérité (site.ts).
//  « Télécharger » donne public/CV-Xavier-Tinel.pdf, le CV de base d'une page,
//  en français. Aucun numéro de téléphone n'est publié.
// ────────────────────────────────────────────────────────────────

const CV = {
  title: 'Consultant senior · Énergie et transport',
  summary: "Consultant chez BearingPoint depuis septembre 2022, ingénieur CentraleSupélec et diplômé de l'ESCP. Je construis des outils de données et d'IA avec les équipes de terrain, surtout dans l'énergie et le transport.",
  skills: ['Excel avancé et Power BI', 'Data visualisation et indicateurs', 'Coût complet, VAN et TRI', 'Économétrie et Monte Carlo', 'Mobilité électrique', 'IA générative au quotidien'],
}

export default function Cv() {
  const P = CV
  const exp = site.experience

  return (
    <div className="page cvpage">
      <div className="shell cvpage__bar no-print rel">
        <Kwh id="cv" style={{ top: 0, right: '2%' }} />
        <div className="page__head">
          <p className="mono label">Curriculum vitae</p>
          <h1 className="page__title page__title--md">Mon CV.</h1>
          <p className="page__lede">Le parcours à lire ici, ou à télécharger en PDF d’une page.</p>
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
            <li>{site.city}</li>
          </ul>
        </header>
        <p className="cv__summary">{P.summary}</p>

        <div className="cv__grid">
          <section>
            <h3 className="cv__h">Expérience</h3>
            {exp.map((e) => (
              <div key={e.org + e.title} className="cv__job">
                <div className="cv__jobhead">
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
    <a className="btn btn--ink btn--ico" href={`${import.meta.env.BASE_URL}CV-Xavier-Tinel.pdf`} download {...host}>
      Télécharger en PDF <AnimatedIcon kind="download" size={18} ctl={ref} />
    </a>
  )
}
