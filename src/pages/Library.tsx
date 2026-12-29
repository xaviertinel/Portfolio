import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { books, type Book } from '../data/books'
import { couvertures } from '../data/couvertures'
import { Back } from '../components/Back'
import { Icon } from '../components/Icon'
import { SplitTitle } from '../components/Motion'
import { useT } from '../lib/i18n'
import { sendBookReco } from '../lib/bookReco'
import type { Shelf } from '../library/shelf3d'
import { Kwh } from '../game/Game'

const GENRES: { id: string; icon: 'feather' | 'ghost' | 'idea' | 'book' | 'sword'; color: string }[] = [
  { id: 'Poésie', icon: 'feather', color: '#2546d4' },
  { id: 'Fantastique', icon: 'ghost', color: '#7b4bc9' },
  { id: 'Essai', icon: 'idea', color: '#c98a00' },
  { id: 'Roman', icon: 'book', color: '#c8322b' },
  { id: 'Manga', icon: 'sword', color: '#1f8a4c' },
]

/** Un champ, un bouton : la recommandation est enregistrée directement, sans passer par la messagerie. */
function Recommend() {
  const { t } = useT()
  const [msg, setMsg] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'err'>('idle')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const m = msg.trim()
    if (m.length < 2 || state === 'busy') return
    setState('busy')
    try { await sendBookReco(m); setMsg(''); setState('ok') } catch { setState('err') }
  }
  return (
    <form className="reco" onSubmit={submit}>
      <div className="reco__row">
        <input className="reco__in" value={msg} maxLength={500} minLength={2} required onChange={(e) => { setMsg(e.target.value); if (state !== 'busy') setState('idle') }}
          placeholder={t('Me recommander un livre')} aria-label={t('Me recommander un livre')} enterKeyHint="send" autoComplete="off" />
        <button type="submit" className="reco__go" disabled={state === 'busy'} aria-label={t('Envoyer')}><span>Envoyer</span><Icon name="send" size={18} weight="fill" /></button>
      </div>
      <p className="reco__msg" role="status">{state === 'ok' ? 'Merci, c’est bien reçu !' : state === 'err' ? 'Envoi impossible. Réessayez plus tard.' : ''}</p>
    </form>
  )
}

const IMG = import.meta.env.BASE_URL + 'livres/'

export default function Library() {
  // Un seul thème à la fois ; un second appui l'enlève. Même geste pour le livre : on reclique, il se repose.
  const [filter, setFilter] = useState<string | null>(null)
  const [cur, setCur] = useState<Book | null>(books[0])
  const [flat, setFlat] = useState(false)
  const [ready, setReady] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null), slot = useRef<HTMLDivElement>(null), shelf = useRef<Shelf | null>(null)
  const list = books.filter((b) => !filter || b.genre === filter)

  const pick = (b: Book | null) => { setCur(b); shelf.current?.choose(b) }
  const pickRef = useRef(pick)
  pickRef.current = pick

  useEffect(() => {
    let alive = true
    import('../library/shelf3d')
      .then((m) => m.createShelf(canvas.current!, slot.current!, books[0], (b) => pickRef.current(b), () => alive))
      .then((s) => { if (!s) return; if (!alive) { s.destroy(); return } shelf.current = s; setReady(true) })
      .catch(() => { if (alive) setFlat(true) })
    return () => { alive = false; shelf.current?.destroy(); shelf.current = null }
  }, [])

  const theme = async (id: string) => {
    const next = filter === id ? null : id, l = books.filter((b) => !next || b.genre === next), had = cur
    setFilter(next)
    const go = () => { if (had) pickRef.current(l.includes(had) ? had : l[0]) }
    if (!shelf.current) go()
    else if (await shelf.current.filter(l)) go()
  }

  // Le texte du dernier livre reste en place, caché, pour que la page ne saute pas quand on le repose.
  const kept = useRef(books[0])
  if (cur) kept.current = cur
  const b = kept.current, c = couvertures[b.titre]
  return (
    <div className="page library">
      <section className="shell rel library__head">
        <Kwh id="bibliotheque" style={{ top: 0, right: '6%' }} />
        <div className="library__top">
          <Back to="/fun">Fun</Back>
          <SplitTitle className="library__title" delay={0.2}>Mes livres préférés</SplitTitle>
        </div>
        <div className="library__filters" role="group" aria-label="Filtrer">
          {GENRES.map((g) => (
            <button key={g.id} type="button" className="theme" style={{ '--t': g.color } as CSSProperties} aria-pressed={filter === g.id} disabled={!ready && !flat} onClick={() => theme(g.id)}>
              <Icon name={g.icon} size={22} weight="fill" /><span>{g.id}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={`lib${cur ? '' : ' is-empty'}${flat ? ' is-flat' : ''}`} style={cur ? ({ '--lib': c.fond, '--lib-ink': c.encre } as CSSProperties) : undefined}>
        {!flat && <canvas ref={canvas} className="lib__canvas" aria-hidden="true" />}
        {/* Même étagère en boutons : au clavier, au lecteur d'écran, et à l'écran si la 3D n'est pas disponible. */}
        <ul className="lib__list" aria-label="Étagère">
          {list.map((x) => (
            <li key={x.titre}><button type="button" aria-pressed={x === cur} aria-label={`${x.titre}, ${x.auteur}`} onClick={() => pick(x === cur ? null : x)}>{flat && <img src={`${IMG}${couvertures[x.titre].img}-dos.webp`} alt="" />}</button></li>
          ))}
        </ul>
        <div className="shell bookd">
          <div className="bookd__slot" ref={slot}>{flat && cur && <img src={`${IMG}${c.img}.webp`} alt="" />}</div>
          <div className="bookd__info" aria-live="polite">
            <h2 className="bookd__title">{b.titre}</h2>
            <p className="bookd__author">{b.auteur}</p>
            <p className="bookd__meta"><span>{b.genre}</span>{!!b.annee && <span>{b.annee}</span>}{!!b.pages && <span>{b.pages} pages</span>}{b.tomes && <span>{b.tomes}</span>}</p>
          </div>
          <div className="bookd__text">
            <p className="bookd__avis">{b.avis}</p>
            {c.credit && <p className="bookd__credit"><span>Image :</span> <span data-notranslate>{c.credit}</span></p>}
          </div>
          <Recommend />
        </div>
      </section>
    </div>
  )
}
