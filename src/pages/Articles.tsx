import { useEffect } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { articles } from '../data/articles'
import { articlePreviews } from '../articles'
import { SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { useT } from '../lib/i18n'
import { isReturning } from '../lib/retour'

/** Les articles, collés l'un sous l'autre : un grand aperçu chacun, format et durée posés dessus, qui s'ouvre en plein écran en un clic. */
export default function Articles() {
  const { hash } = useLocation()
  const { t } = useT()

  // Un ancien lien vers un article mène à son aperçu.
  useEffect(() => {
    if (!hash || isReturning()) return
    const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 300)
    return () => window.clearTimeout(id)
  }, [hash])

  return (
    <div className="page page--arts">
      <section className="shell rel">
        <Kwh id="articles" style={{ top: 20, right: '30%' }} />
        <div className="page__head page__head--arts">
          <SplitTitle className="page__title" delay={0.5}>Articles</SplitTitle>
        </div>
      </section>
      <ol className="arts">
        {articles.map((a) => {
          const Preview = articlePreviews[a.slug]
          return (
            <li key={a.slug} id={a.slug} className="arts__item">
              {Preview && <Preview />}
              <p className="arts__meta mono">{t(a.kind)} · {a.minutes} minutes</p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Les anciennes pages d'articles renvoient à leur aperçu dans la liste. */
export function ArticleDetail() {
  const { slug } = useParams()
  return <Navigate to={`/articles${slug ? `#${slug}` : ''}`} replace />
}
