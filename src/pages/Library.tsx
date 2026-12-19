import { useMemo, useState } from 'react'
import { books, type Book } from '../data/books'
import { Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'

const BASE = import.meta.env.BASE_URL
type Sort = 'note' | 'annee' | 'titre'

function Stars({ n }: { n: number }) {
  return <span className="stars" aria-label={`${n} sur 5`}>{'★★★★★'.slice(0, n)}<i>{'★★★★★'.slice(n)}</i></span>
}

function Cover({ b }: { b: Book }) {
  if (b.couverture) return <img className="book__img" src={`${BASE}${b.couverture}`} alt={`Couverture de ${b.titre}`} loading="lazy" />
  return (
    <div className="book__type" style={{ background: b.spine, color: b.spineTexte }}>
      <span className="mono">{b.genre}</span>
      <strong>{b.titre}</strong>
      <em>{b.auteur}</em>
    </div>
  )
}

export default function Library() {
  const [genre, setGenre] = useState('Tous')
  const [sort, setSort] = useState<Sort>('note')
  const [open, setOpen] = useState<string>(books[0].titre)
  const genres = ['Tous', ...Array.from(new Set(books.map((b) => b.genre)))]
  const list = useMemo(() => books
    .filter((b) => genre === 'Tous' || b.genre === genre)
    .sort((a, b) => sort === 'note' ? b.note - a.note : sort === 'annee' ? (a.annee ?? 0) - (b.annee ?? 0) : a.titre.localeCompare(b.titre)), [genre, sort])
  const cur = books.find((b) => b.titre === open) ?? list[0]

  return (
    <div className="page library">
      <section className="shell rel">
        <Kwh id="bibliotheque" style={{ top: 10, right: '12%' }} />
        <div className="page__head">
          <p className="mono label">Bibliothèque · {books.length} livres</p>
          <SplitTitle className="page__title" delay={0.5}>Ce que je lis, et ce que j’en retiens.</SplitTitle>
          <Reveal delay={0.8}><p className="page__lede">De la science-fiction aux essais sur l’énergie et le vivant. Tirez un livre de l’étagère pour lire mon avis.</p></Reveal>
        </div>
      </section>

      <div className="shell library__tools">
        <div className="rex__cats">
          {genres.map((g) => <button key={g} type="button" className="chip" aria-pressed={genre === g} onClick={() => setGenre(g)}>{g}</button>)}
        </div>
        <div className="seg" role="group" aria-label="Trier">
          {([['note', 'Coups de cœur'], ['annee', 'Par année'], ['titre', 'A → Z']] as [Sort, string][]).map(([k, l]) => (
            <button key={k} type="button" className="seg__btn" aria-pressed={sort === k} onClick={() => setSort(k)}>{l}</button>
          ))}
        </div>
      </div>

      <div className="shell shelf" role="list" aria-label="Étagère">
        {list.map((b) => (
          <button key={b.titre} type="button" role="listitem" className={`spine${cur?.titre === b.titre ? ' is-out' : ''}`}
            style={{ background: b.spine, color: b.spineTexte, height: `${150 + Math.min(110, (b.pages ?? 250) / 5)}px`, width: `${26 + Math.min(26, (b.pages ?? 250) / 30)}px` }}
            onClick={() => setOpen(b.titre)} aria-pressed={cur?.titre === b.titre} data-cursor="Lire">
            <span className="spine__t">{b.titre}</span>
            <span className="spine__a">{b.auteur.split(' ').slice(-1)[0]}</span>
          </button>
        ))}
        <span className="shelf__plank" aria-hidden="true" />
      </div>

      {cur && (
        <section className="shell book" aria-live="polite">
          <div className="book__cover"><Cover b={cur} /></div>
          <div className="book__body">
            <p className="mono">{cur.genre}{cur.annee ? ` · ${cur.annee}` : ''}{cur.pages ? ` · ${cur.pages} pages` : ''}{cur.editeur ? ` · ${cur.editeur}` : ''}</p>
            <h2 className="display-m">{cur.titre}</h2>
            <p className="book__author">{cur.auteur}</p>
            <Stars n={cur.note} />
            <p className="book__avis">{cur.avis}</p>
          </div>
        </section>
      )}
    </div>
  )
}
