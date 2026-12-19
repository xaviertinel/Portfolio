import { Link } from 'react-router-dom'
import { SplitTitle } from '../components/Motion'

export default function NotFound() {
  return (
    <div className="page notfound">
      <section className="shell">
        <p className="mono label">Erreur 404 · coupure de courant</p>
        <SplitTitle className="page__title notfound__n" delay={0.5}>404</SplitTitle>
        <p className="page__lede">Cette page n'est raccordée à rien. Le reste du réseau fonctionne normalement.</p>
        <div className="btn-row">
          <Link to="/" className="btn btn--ink">Retour à l'accueil →</Link>
          <Link to="/projets" className="btn btn--line">Voir les projets</Link>
        </div>
      </section>
    </div>
  )
}
