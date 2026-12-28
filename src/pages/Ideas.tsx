import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Back } from '../components/Back'
import { CopyEmail } from '../components/Footer'
import { Dictation } from '../components/Dictation'
import { SplitTitle } from '../components/Motion'
import { Solar, type SolarName } from '../components/Solar'
import { articles } from '../data/articles'
import { projects } from '../data/projects'
import { site } from '../data/site'
import { COLLECTION, COLLECTIONS, type Collection, type IdeaId } from '../data/ideaImages'
import { Kwh } from '../game/Game'
import { useT } from '../lib/i18n'
import { RESOURCE_LIST } from '../data/resources'

type Idea = { id: IdeaId; label: string; q: string; ph: string; starts: string[] }
const IDEAS: Idea[] = [
  { id: 'jeu', label: 'Un jeu', q: 'On y fait quoi ?', ph: 'La règle en une phrase', starts: ['Il faut deviner', 'On joue à deux et', 'On a 30 secondes pour'] },
  { id: 'outil', label: 'Un outil', q: 'Il vous éviterait quelle corvée ?', ph: 'Celle qui revient chaque semaine', starts: ['Je perds du temps à', 'J’oublie toujours de', 'Je refais à la main'] },
  { id: 'article', label: 'Un article', q: 'Quelle question vous trotte dans la tête ?', ph: 'IA, jeux, ou rien à voir', starts: ['Pourquoi', 'Comment marche vraiment', 'Est-ce que c’est vrai que'] },
  { id: 'projet', label: 'Un projet', q: 'On construirait quoi ?', ph: 'Une carte, un site, un modèle', starts: ['Une carte qui', 'Un modèle capable de', 'Avec mon équipe, on cherche'] },
  { id: 'defi', label: 'Un défi', q: 'Vous me mettez au défi de quoi ?', ph: 'Soyez cruel, mais légal', starts: ['De faire en une journée', 'D’expliquer simplement', 'De tenir un mois sans'] },
  { id: 'betise', label: 'Une bêtise', q: 'La chose la plus inutile à coder ?', ph: 'Plus c’est inutile, mieux c’est', starts: ['Un bouton qui', 'Une appli qui compte', 'Un site où il faut'] },
]

type Section = { id: string; label: string; icon: SolarName; which?: string; items?: string[] }
const SECTIONS: Section[] = [
  { id: 'accueil', label: 'Accueil', icon: 'home' },
  { id: 'a-propos', label: 'À propos', icon: 'user' },
  { id: 'projets', label: 'Projets', icon: 'grid', which: 'Quel projet ?', items: projects.map((p) => p.short) },
  { id: 'articles', label: 'Articles', icon: 'doc', which: 'Quel article ?', items: articles.map((a) => a.title) },
  { id: 'ressources', label: 'Ressources', icon: 'tools', which: 'Quelle ressource ?', items: RESOURCE_LIST.map((r) => r.title) },
  { id: 'fun', label: 'Fun', icon: 'game', which: 'Quelle page ?', items: ['Math Rush', 'Bibliothèque', 'Boîte à idées'] },
  { id: 'contact', label: 'Contact', icon: 'mail' },
  { id: 'coulisses', label: 'En coulisses', icon: 'scene', which: 'Quel sujet ?', items: ['L’assistant', 'La vitesse', 'La version téléphone', 'Les traductions'] },
]
const TAGS = [
  { id: 'Simplifier', q: 'Qu’est-ce qui est trop compliqué ?' },
  { id: 'Enlever', q: 'Qu’est-ce qui ne sert à rien ?' },
  { id: 'Clarifier', q: 'Qu’est-ce que vous n’avez pas compris ?' },
  { id: 'Ajouter', q: 'Qu’est-ce qui manque ?' },
  { id: 'Raccourcir', q: 'Où avez-vous décroché ?' },
  { id: 'Corriger', q: 'Qu’est-ce qui ne marche pas ?' },
  { id: 'Embellir', q: 'Qu’est-ce qui pique les yeux ?' },
  { id: 'Ne rien toucher', q: 'Qu’est-ce qui vous a plu ?' },
]

const src = (c: Collection, id: IdeaId) => `${import.meta.env.BASE_URL}idees-img/${c.id}-${id}.webp`
const kept = { get: (k: string) => { try { return localStorage.getItem(`xt:idee:${k}`) ?? '' } catch { return '' } }, set: (k: string, v: string) => { try { v ? localStorage.setItem(`xt:idee:${k}`, v) : localStorage.removeItem(`xt:idee:${k}`) } catch { /* stockage refusé */ } } }

/** Zone d'écriture : le brouillon reste sur l'appareil, le bouton ouvre l'e-mail déjà écrit. */
function Write({ k, ph, label, starts = [], subject, ready, extra = '', auto }: { k: string; ph: string; label: string; starts?: string[]; subject: string; ready?: boolean; extra?: string; auto?: boolean }) {
  const { t } = useT()
  const [v, setV] = useState(() => kept.get(k))
  const [open, setOpen] = useState(false)
  const ta = useRef<HTMLTextAreaElement>(null)
  const put = (x: string) => { setV(x); kept.set(k, x) }
  useEffect(() => { if (auto && matchMedia('(hover: hover)').matches) ta.current?.focus({ preventScroll: true }) }, [auto])
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!ready && v.trim().length < 2) { ta.current?.focus(); return }
    setOpen(true)
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent([extra, v.trim()].filter(Boolean).join('\n\n'))}`
  }
  return (
    <form className="wri" onSubmit={send}>
      <textarea ref={ta} value={v} rows={4} maxLength={1500} placeholder={t(ph)} aria-label={t(label)} onChange={(e) => put(e.target.value)} data-lenis-prevent />
      {starts.length > 0 && !v && (
        <div className="wri__starts" role="group" aria-label={t('Débuts de phrase')}>
          {starts.map((s) => <button key={s} type="button" onClick={() => { put(`${t(s)} `); requestAnimationFrame(() => { ta.current?.focus(); ta.current?.setSelectionRange(999, 999) }) }}>{s}</button>)}
        </div>
      )}
      <div className="wri__bar">
        <button type="submit" className="btn btn--ink">Préparer l’e-mail</button>
        <Dictation value={v} onText={put} compact />
      </div>
      {open && <div className="wri__open" role="status"><p>Rien ne s’ouvre ? Votre texte est gardé ici, et voici mon adresse</p><CopyEmail className="copy--light" /></div>}
    </form>
  )
}

/** Aperçu uniquement : Xavier compare les collections avant d'en garder une. */
function Compare({ c, set }: { c: Collection; set: (id: string) => void }) {
  const i = COLLECTIONS.indexOf(c), n = COLLECTIONS.length
  return (
    <div className="colpick" data-no-tr>
      <button type="button" aria-label="Collection précédente" onClick={() => set(COLLECTIONS[(i + n - 1) % n].id)}>‹</button>
      <span><b>{i + 1} / {n}</b> {c.name}</span>
      <button type="button" aria-label="Collection suivante" onClick={() => set(COLLECTIONS[(i + 1) % n].id)}>›</button>
    </div>
  )
}

function Home({ c, pick, retour, compare }: { c: Collection; pick: (id: IdeaId) => void; retour: () => void; compare?: (id: string) => void }) {
  const [on, setOn] = useState(0)
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (held || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => { if (!document.hidden) setOn((x) => (x + 1) % IDEAS.length) }, 2800)
    return () => window.clearInterval(id)
  }, [held])
  const f = IDEAS[on]
  return (
    <>
      <header className="shell idh rel">
        <Kwh id="livre-d-or" style={{ top: 0, right: '8%' }} />
        <Back to="/fun">Fun</Back>
        <SplitTitle className="idh__t" delay={0.2}>Donnez-moi une idée</SplitTitle>
        <div className="idh__r">
          <p>Un jeu, un outil, une bêtise : une idée, c’est toujours mieux à deux.</p>
          <button type="button" className="btn btn--line" onClick={retour}>Me faire un retour</button>
        </div>
      </header>
      <section className="shell" aria-labelledby="idw">
        {compare && <Compare c={c} set={compare} />}
        <div className="idw">
          <div className="idw__see" onClick={() => pick(f.id)}>
            {IDEAS.map((x, i) => <img key={c.id + x.id} src={src(c, x.id)} alt="" className={i === on ? 'is-on' : ''} style={{ objectPosition: c.pos?.[x.id] ?? '50% 50%' }} decoding="async" />)}
          </div>
          <div className="idw__col">
            <h2 id="idw">Une idée de quoi ?</h2>
            <ul>
              {IDEAS.map((x, i) => (
                <li key={x.id}><button type="button" className={i === on ? 'is-on' : ''} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setHeld(true); setOn(i) } }} onFocus={() => { setHeld(true); setOn(i) }} onClick={() => pick(x.id)}>{x.label}</button></li>
              ))}
            </ul>
          </div>
        </div>
        <p className="idw__cred"><span>{c.works[f.id]}</span><span>Images tirées <a href={c.url} target="_blank" rel="noreferrer">{c.by}</a></span></p>
      </section>
    </>
  )
}

function Tell({ f, c, home }: { f: Idea; c: Collection; home: () => void }) {
  return (
    <section className="shell idt">
      <div className="idt__see"><img src={src(c, f.id)} alt="" style={{ objectPosition: c.pos?.[f.id] ?? '50% 50%' }} /></div>
      <div className="idt__txt">
        <Back onClick={home}>Une idée de quoi ?</Back>
        <h1>{f.label}</h1>
        <p className="idt__q">{f.q}</p><Write k="idee" ph={f.ph} label={f.q} starts={f.starts} subject={`Boîte à idées : ${f.label}`} auto />
      </div>
    </section>
  )
}

function Which({ pick, home }: { pick: (id: string) => void; home: () => void }) {
  return (
    <section className="shell idr">
      <Back onClick={home}>Donner une idée</Back>
      <h1>Un retour sur quoi ?</h1>
      <ul className="idr__grid">
        {SECTIONS.map((s) => <li key={s.id}><button type="button" onClick={() => pick(s.id)}><Solar name={s.icon} size={44} /><span>{s.label}</span></button></li>)}
      </ul>
    </section>
  )
}

function Review({ s, back }: { s: Section; back: () => void }) {
  const [item, setItem] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const last = TAGS.find((x) => x.id === tags[tags.length - 1])
  const flip = (id: string) => setTags((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]))
  const about = item ? `${s.label}, ${item}` : s.label
  return (
    <section className="shell idr idr--form">
      <Back onClick={back}>Un retour sur quoi ?</Back>
      <h1 className="idr__h"><Solar name={s.icon} size={46} /><span>{s.label}</span></h1>
          {s.items && <><h2>{s.which}</h2><div className="idr__chips">{s.items.map((x) => <button key={x} type="button" aria-pressed={item === x} onClick={() => setItem(item === x ? '' : x)}>{x}</button>)}</div></>}
          <h2>Que faut-il faire ?</h2>
          <div className="idr__chips">{TAGS.map((x) => <button key={x.id} type="button" aria-pressed={tags.includes(x.id)} onClick={() => flip(x.id)}>{x.id}</button>)}</div>
          <h2>{last?.q ?? 'Votre avis, en une phrase ou en dix'}</h2>
          <Write k={`retour:${s.id}`} ph="Écrivez ou dictez ici" label={last?.q ?? 'Votre avis'} subject={`Retour sur le site : ${about}`} ready={tags.length > 0} extra={tags.join(', ')} />
    </section>
  )
}

export default function Ideas() {
  const [q, setQ] = useSearchParams()
  const [col, setCol] = useState(COLLECTION)
  const c = COLLECTIONS.find((x) => x.id === col)!
  const f = IDEAS.find((x) => x.id === q.get('quoi')), r = q.get('retour'), s = SECTIONS.find((x) => x.id === r)
  const first = useRef(true)
  useLayoutEffect(() => { if (first.current) { first.current = false; return } window.scrollTo({ top: 0, behavior: 'instant' }) }, [q])
  const home = () => setQ({}), list = () => setQ({ retour: '' })
  return (
    <div className="page ideas">
      {f ? <Tell key={f.id} f={f} c={c} home={home} />
        : s ? <Review key={s.id} s={s} back={list} />
          : r !== null ? <Which pick={(id) => setQ({ retour: id })} home={home} />
            : <Home c={c} pick={(id) => setQ({ quoi: id })} retour={list} compare={import.meta.env.VITE_APERCU ? setCol : undefined} />}
    </div>
  )
}
