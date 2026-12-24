import { Link, Navigate, useParams } from 'react-router-dom'
import { articles } from '../data/articles'
import { articleBodies } from '../articles'
import { Reveal, SplitTitle } from '../components/Motion'
import { VivantPreview } from '../components/VivantPreview'
import { QuizPreview } from '../components/QuizPreview'
import { Kwh } from '../game/Game'

export default function Articles() {
  return (
    <div className="page">
      <section className="viv-feature" aria-label="À la une"><QuizPreview /><VivantPreview /></section>
      <section className="shell rel">
        <Kwh id="articles" style={{ top: 20, right: '30%' }} />
        <div className="page__head">
          <p className="mono label">Énergie, vivant et données · {articles.length} formats</p>
          <SplitTitle className="page__title" delay={0.5}>Articles</SplitTitle>
          <Reveal delay={0.7}><p className="page__lede">Une analyse, un récit, un quiz et une carte : quatre façons de regarder l'énergie, toutes interactives.</p></Reveal>
        </div>
        <ul className="articles">
          {articles.map((a, i) => (
            <Reveal as="li" key={a.slug}>
              <Link to={`/articles/${a.slug}`} className="article-row" data-cursor="Lire">
                <span className="mono article-row__n">{String(i + 1).padStart(2, '0')}</span>
                <span className="article-row__t">{a.title}</span>
                <span className="article-row__s">{a.summary}</span>
                <span className="mono article-row__k">{a.kind} · {a.minutes} min</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>
    </div>
  )
}

export function ArticleDetail() {
  const { slug } = useParams()
  const meta = articles.find((a) => a.slug === slug)
  const Body = slug ? articleBodies[slug] : undefined
  if (!meta || !Body) return <Navigate to="/articles" replace />
  const vedette = ['impact-energie-vivant', 'carte-monde-energie', 'quiz-type-energie'].includes(slug!)
  const next = articles[(articles.indexOf(meta) + 1) % articles.length]
  return (
    <article className="page">
      <div className="shell">
        <div className={`page__head page__head--article${vedette ? ' page__head--viv' : ''}`}>
          <Reveal className="case__crumbs mono" delay={0.4}>
            <Link to="/articles">Articles</Link><span>/</span><span>{meta.kind}</span><span>{meta.minutes} min de lecture</span>
          </Reveal>
          {/* La prévisualisation porte déjà le titre et le résumé. */}
          {vedette ? <h1 className="sr-only">{meta.title}</h1> : <>
            <SplitTitle className="page__title page__title--md" delay={0.5}>{meta.title}</SplitTitle>
            <Reveal delay={0.7}><p className="page__lede">{meta.summary}</p></Reveal>
          </>}
        </div>
        <div className={`article${vedette ? ' article--wide' : ''}`}><Body /></div>
      </div>
      <Link to={`/articles/${next.slug}`} className="next" data-cursor="Lire">
        <span className="shell next__inner">
          <span className="mono">Article suivant</span>
          <span className="next__title">{next.title}</span>
        </span>
      </Link>
    </article>
  )
}
