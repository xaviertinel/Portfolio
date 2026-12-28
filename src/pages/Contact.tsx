import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { site } from '../data/site'
import { CopyEmail } from '../components/Footer'
import { SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { Fluent } from '../components/Fluent'
import { Dictation } from '../components/Dictation'
import { SmartMessage } from '../components/SmartMessage'
import { useT } from '../lib/i18n'

type Topic = 'question' | 'idee' | 'autre'
const TOPICS: { id: Topic; label: string; ready: string[] }[] = [
  { id: 'question', label: 'Une question', ready: ['J’ai une question sur une de vos démos.', 'J’ai une question sur un de vos articles.'] },
  { id: 'idee', label: 'Une idée', ready: ['J’ai une idée d’outil ou d’article pour votre site.'] },
  { id: 'autre', label: 'Autre chose', ready: ['Bravo pour le portfolio, je voulais simplement vous le dire.'] },
]
const ALIAS: Record<string, Topic> = { jeu: 'autre', livre: 'autre' }

/** Une question, un message, et l'e-mail s'ouvre déjà écrit. */
export default function Contact() {
  const { t } = useT()
  const [params] = useSearchParams()
  const raw = params.get('sujet') ?? ''
  const [topic, setTopic] = useState<Topic>(TOPICS.find((x) => x.id === raw)?.id ?? ALIAS[raw] ?? 'question')
  const [msg, setMsg] = useState('')
  const [need, setNeed] = useState('')
  const [hi, setHi] = useState(0)

  // La main fait coucou une fois à l'arrivée, juste après le titre.
  useEffect(() => { const id = window.setTimeout(() => setHi((n) => n + 1), 900); return () => window.clearTimeout(id) }, [])

  const cur = TOPICS.find((x) => x.id === topic)!
  const ready = cur.ready.map(t)

  const pick = (id: Topic) => { setTopic(id); setNeed('') }
  const mailto = () => { window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(t(cur.label))}&body=${encodeURIComponent(msg)}` }
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!msg.trim()) { setNeed('Il manque votre message.'); return }
    setNeed(''); mailto()
  }

  return (
    <div className="page contact">
      <section className="shell rel ct">
        <Kwh id="contact" style={{ top: 0, right: '4%' }} />
        <div className="ct__hello">
          <SplitTitle className="ct__title" delay={0.3}>Écrivez-moi.</SplitTitle>
          <button type="button" className="ct__wave" aria-label="Faire coucou" onClick={() => setHi((n) => n + 1)}><span key={hi} className={hi ? 'is-hi' : ''}><Fluent name="wave" size={96} /></span></button>
        </div>
          <form className="ct__form" onSubmit={send} noValidate>
            <div className="ct__row">
              <span id="ct-pour">Vous m’écrivez pour</span>
              <div className="ct__topics" role="group" aria-labelledby="ct-pour">
                {TOPICS.map((o) => <button key={o.id} type="button" className="est__opt" aria-pressed={topic === o.id} onClick={() => pick(o.id)}>{o.label}</button>)}
              </div>
              <Dictation value={msg} onText={setMsg} />
            </div>
            <SmartMessage value={msg} onChange={(v) => { setMsg(v); setNeed('') }} options={ready} label={t('Votre message')} />
            {need && <p className="ct__bad" role="alert">{need}</p>}
            <div className="ct__btns"><button type="submit" className="btn btn--ink">Préparer l’e-mail</button></div>
          </form>
        <div className="ct__else">
          <CopyEmail className="copy--light" />
          <p>{site.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>)}</p>
        </div>
      </section>
    </div>
  )
}
