import { useEffect } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { articles } from '../data/articles'
import { articlePreviews } from '../articles'
import { Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'

/** Les articles, l'un sous l'autre : un grand aperçu chacun, qui s'ouvre en plein écran en un clic. */
export default function Articles() {
  const { hash } = useLocation()

  // Un ancien lien vers un article mène à son aperçu.
  useEffect(() => {
    if (!hash) return
    const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 300)
    return () => window.clearTimeout(t)
  }, [hash])

  return (
    <div className="page">
      <section className="shell rel">
        <Kwh id="articles" style={{ top: 20, right: '30%' }} />
        <div className="page__head page__head--arts">
          <p className="mono label">Énergie, vivant et données · {articles.length} formats</p>
          <SplitTitle className="page__title" delay={0.5}>Articles</SplitTitle>
        </div>
        <ol className="arts">
          {articles.map((a, i) => {
            const Preview = articlePreviews[a.slug]
            return (
              <li key={a.slug} id={a.slug} className="arts__item">
                <Reveal as="p" className="arts__meta mono">
                  <span className="arts__n">{String(i + 1).padStart(2, '0')}</span>
                  <span>{a.kind} · {a.minutes} min</span>
                </Reveal>
                {Preview && <Preview />}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

/** Les anciennes pages d'articles renvoient à leur aperçu dans la liste. */
export function ArticleDetail() {
  const { slug } = useParams()
  return <Navigate to={`/articles${slug ? `#${slug}` : ''}`} replace />
}
