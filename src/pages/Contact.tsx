import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { site } from '../data/site'
import { CopyEmail } from '../components/Footer'
import { Magnetic, Reveal, SplitTitle } from '../components/Motion'
import { Kwh } from '../game/Game'
import { Fluent } from '../components/Fluent'
import { Dictation, canDictate } from '../components/Dictation'
import { Icon } from '../components/Icon'

type Topic = 'recrutement' | 'mission' | 'autre'
const TOPICS: { id: Topic; label: string; prompt: string }[] = [
  { id: 'recrutement', label: 'Un poste', prompt: 'Le poste, l’équipe, et ce qui vous a fait penser à moi.' },
  { id: 'mission', label: 'Une mission', prompt: 'La décision à prendre, vos données, votre échéance.' },
  { id: 'autre', label: 'Autre chose', prompt: 'Une question sur un article, un outil, Tac au tac…' },
]

/** Formulaire sans serveur : il prépare un e-mail dans votre messagerie. Tout tient sur un écran. */
export default function Contact() {
  const [params] = useSearchParams()
  const raw = params.get('sujet') ?? ''
  const alias: Record<string, Topic> = { flotte: 'mission', dataviz: 'mission', diagnostic: 'mission', jeu: 'autre', livre: 'autre' }
  const initial = (['recrutement', 'mission', 'autre'] as Topic[]).find((t) => t === raw) ?? alias[raw] ?? 'recrutement'
  const [topic, setTopic] = useState<Topic>(initial)
  const [name, setName] = useState('')
  const [org, setOrg] = useState('')
  const [msg, setMsg] = useState('')
  const t = TOPICS.find((x) => x.id === topic)!

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const subject = `${t.label}${org ? ` · ${org}` : ''}`
    const body = `${msg}\n\n${name}${org ? `, ${org}` : ''}`
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <div className="page contact">
      <section className="shell rel contact__screen">
        <Kwh id="contact" style={{ top: 0, right: '4%' }} />
        <div className="contact__intro">
          <div className="contact__hello">
            <SplitTitle className="contact__title" delay={0.4}>Écrivez-moi.</SplitTitle>
            <Fluent name="wave" size={64} className="contact__wave" />
          </div>
          <Reveal as="ul" className="contact__promise" stagger={0.06} delay={0.6}>
            <li><Icon name="clock" size={18} weight="duotone" /> Réponse sous 48 h</li>
            {canDictate() && <li><Icon name="mic" size={18} weight="duotone" /> Vous pouvez dicter : français, espagnol ou anglais</li>}
            <li><Icon name="lock" size={18} weight="duotone" /> L’e-mail part de votre messagerie, rien ne transite par ce site</li>
          </Reveal>
        </div>

        <div className="contact__grid">
          <Reveal delay={0.5}>
            <form className="contact__form" onSubmit={submit}>
              <fieldset className="est__field">
                <legend className="mono">1 · Vous m'écrivez pour</legend>
                <div className="est__opts">
                  {TOPICS.map((o) => (
                    <button key={o.id} type="button" className="est__opt" aria-pressed={topic === o.id} onClick={() => setTopic(o.id)}>{o.label}</button>
                  ))}
                </div>
              </fieldset>
              <div className="contact__msg">
                <div className="contact__msghead">
                  <span className="mono">2 · Votre message</span>
                  <Dictation value={msg} onText={setMsg} />
                </div>
                <textarea className="field field--area" rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t.prompt} required aria-label="Message" data-lenis-prevent />
              </div>
              <div className="contact__row">
                <label className="ctl"><span className="mono">3 · Votre nom</span><input className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label>
                <label className="ctl"><span className="mono">Organisation</span><input className="field" value={org} onChange={(e) => setOrg(e.target.value)} autoComplete="organization" /></label>
              </div>
              <div className="btn-row">
                <Magnetic><button type="submit" className="btn btn--signal" data-cursor="Envoyer">Préparer l'e-mail →</button></Magnetic>
              </div>
            </form>
          </Reveal>

          <Reveal as="aside" className="contact__side" stagger={0.08} delay={0.6}>
            <div className="contact__card">
              <p className="mono label">Plus court encore</p>
              <CopyEmail className="copy--light" />
            </div>
            <div className="contact__card">
              <p className="mono label">Ailleurs</p>
              <ul className="rows">
                {site.links.map((l) => (
                  <li key={l.url}><a className="row" href={l.url} target="_blank" rel="noreferrer"><span className="row__t">{l.label}</span><span className="row__h mono">↗</span></a></li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
