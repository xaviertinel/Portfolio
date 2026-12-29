import { useState, type FormEvent } from 'react'
import { site } from '../data/site'
import { useT } from '../lib/i18n'
import { Dictation } from './Dictation'
import { CopyEmail } from './Footer'
import { SmartMessage } from './SmartMessage'

type Topic = 'poste' | 'question' | 'idee' | 'autre'
const TOPICS: { id: Topic; label: string; ready: string[] }[] = [
  { id: 'poste', label: 'Un poste', ready: ['J’ai un poste à vous proposer.', 'J’aimerais échanger avec vous sur un poste.'] },
  { id: 'question', label: 'Une question', ready: ['J’ai une question sur une de vos démos.', 'J’ai une question sur un de vos articles.'] },
  { id: 'idee', label: 'Une idée', ready: ['J’ai une idée d’outil ou d’article pour votre site.'] },
  { id: 'autre', label: 'Autre chose', ready: ['Bravo pour le portfolio, je voulais simplement vous le dire.'] },
]
const ALIAS: Record<string, Topic> = { jeu: 'autre', livre: 'autre' }

/** Une question, un message, et l'e-mail s'ouvre déjà écrit. Page Contact et fin de la visite guidée. */
export function ContactForm({ subject = '', onReady }: { subject?: string; onReady?: () => void }) {
  const { t } = useT()
  const [topic, setTopic] = useState<Topic>(TOPICS.find((x) => x.id === subject)?.id ?? ALIAS[subject] ?? 'poste')
  const [msg, setMsg] = useState('')
  const [need, setNeed] = useState('')

  const cur = TOPICS.find((x) => x.id === topic)!
  const ready = cur.ready.map(t)

  const pick = (id: Topic) => { setTopic(id); setNeed('') }
  const mailto = () => { window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(t(cur.label))}&body=${encodeURIComponent(msg)}` }
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!msg.trim()) { setNeed('Il manque votre message.'); return }
    setNeed(''); mailto(); onReady?.()
  }

  return (
    <>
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
    </>
  )
}
