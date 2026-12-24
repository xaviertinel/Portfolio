import { useEffect, useState } from 'react'
import { useArticleFrame } from './ArticleFrame'
import { ENERGIES } from '../data/energies'
import { reduced } from '../lib/motion'
import { useT } from '../lib/i18n'

/**
 * Le quiz « Quel type d'énergie êtes-vous ? » : un mix de douze bandes qui respire, puis le quiz en plein écran en un clic.
 * Le quiz est un site statique autonome, dans public/energie.
 */
export function QuizPreview({ heading: H = 'h2' }: { heading?: 'h2' | 'h3' }) {
  const { lang } = useT()
  const { card, launch, overlay } = useArticleFrame({ path: 'energie', event: 'quiz:open', label: 'Quel type d’énergie êtes-vous ?', title: 'Quel type d’énergie êtes-vous ?, quiz interactif' })
  const [on, setOn] = useState(5)

  // Les bandes se déploient tour à tour, seulement quand la carte est à l'écran.
  useEffect(() => {
    const el = card.current
    if (!el || reduced()) return
    let id = 0
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(id)
      if (e.isIntersecting) id = window.setInterval(() => setOn((x) => (x + 5) % ENERGIES.length), 2200)
    })
    io.observe(el)
    return () => { io.disconnect(); window.clearInterval(id) }
  }, [card])

  return (
    <>
      <button ref={card} type="button" className="qz" onClick={launch} data-cursor="Jouer">
        <span className="qz__mix" aria-hidden="true">
          {ENERGIES.map(([name, bg, fg, size, path], i) => (
            <span key={name} className={`qz__b${i === on ? ' is-on' : ''}`} style={{ background: bg, color: fg }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOn(i) }}>
              <svg viewBox={`0 0 ${size} ${size}`} dangerouslySetInnerHTML={{ __html: path }} />
              <b>{name}</b>
            </span>
          ))}
        </span>
        <span className="qz__txt">
          <span className="qz__l">
            <H className="qz__t">Quel type d’énergie êtes-vous ?</H>
            <span className="qz__s">Dix petites situations du quotidien, un mix qui vous ressemble, et un chiffre sourcé à chaque réponse.</span>
          </span>
          <span className="qz__r">
            <span className="qz__go">Faire le test <i aria-hidden="true">→</i></span>
            {lang !== 'fr' && <span className="viv__fr">{lang === 'es' ? 'Quiz en francés' : 'Quiz in French'}</span>}
          </span>
        </span>
      </button>
      {overlay}
    </>
  )
}

/** Raccourci visible dès l'arrivée sur l'accueil : ouvre le quiz en plein écran. */
export function QuizPill() {
  return (
    <button type="button" className="viv-pill qz-pill" onClick={() => window.dispatchEvent(new Event('quiz:open'))} data-cursor="Jouer">
      <span className="qz-pill__mix" aria-hidden="true">{[0, 4, 2, 6].map((i) => <span key={i} style={{ background: ENERGIES[i][1] }} />)}</span>
      <span>Quelle énergie êtes-vous ?</span>
      <i aria-hidden="true">→</i>
    </button>
  )
}
