import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cards, type Card } from '../data/cards'
import { useT } from '../lib/i18n'

export const cardSrc = (id: string, side: 'r' | 'v') => `${import.meta.env.BASE_URL}cartes/${id}-${side}.webp`

/** Une carte : un clic ou un toucher la retourne. */
export function FlipCard({ card, eager = false }: { card: Card; eager?: boolean }) {
  const [back, setBack] = useState(false)
  const load = eager ? 'eager' : 'lazy'
  return (
    <button type="button" className="fcard" aria-pressed={back} aria-label={`${card.title}. ${back ? card.back : card.front}`} onClick={() => setBack((b) => !b)}>
      <span className="fcard__in">
        <img src={cardSrc(card.id, 'r')} alt="" width={1360} height={880} loading={load} decoding="async" />
        <img src={cardSrc(card.id, 'v')} alt="" width={1360} height={880} loading={load} decoding="async" />
      </span>
    </button>
  )
}

/** L'album complet : une seule carte par ligne sur téléphone. */
export default function CardAlbum() {
  return (
    <>
      <div className="calbum">
        {cards.map((c, i) => <FlipCard key={c.id} card={c} eager={i < 4} />)}
      </div>
      <p className="calbum__cta">
        <Link to="/ressources/carte-de-visite" className="btn btn--line">Créer la mienne</Link>
        <Link to="/contact" className="btn btn--ink">On fait le point</Link>
      </p>
    </>
  )
}

/** Une pile de cartes : un toucher retourne celle du dessus, le suivant montre la prochaine. */
export function CardDeck({ ids }: { ids: string[] }) {
  const { t } = useT()
  const [n, setN] = useState(0)
  const top = Math.floor(n / 2), back = n % 2 === 1
  const at = (i: number) => cards.find((c) => c.id === ids[i % ids.length])!
  const c = at(top)
  return (
    <button type="button" className="cdeck__b" onClick={() => setN((x) => x + 1)} aria-label={`${t(back ? c.back : c.front)}. ${t(back ? 'Carte suivante' : 'Retourner la carte')}`}>
      {[4, 3, 2, 1, 0, -1].map((d) => top + d).filter((i) => i >= 0).map((i) => {
        const d = i - top
        return (
          <span key={i} className={`fcard cdeck__c${d < 0 ? ' is-gone' : d > 2 ? ' is-deep' : ''}`} aria-pressed={d < 0 || (d === 0 && back)} style={{ zIndex: 10 - d, ['--r' as string]: d === 0 ? '0deg' : `${[4, -3.5, 2.5, -5][i % 4]}deg` }}>
            <span className="fcard__in"><img src={cardSrc(at(i).id, 'r')} alt="" width={1360} height={880} /><img src={cardSrc(at(i).id, 'v')} alt="" width={1360} height={880} /></span>
          </span>
        )
      })}
    </button>
  )
}
