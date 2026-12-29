import { useState } from 'react'
import { site } from '../data/site'
import { useAudience } from '../lib/audience'
import { Dictation } from './Dictation'
import { CopyEmail } from './Footer'
import { Icon, type IconName } from './Icon'
import FoldSend from '../vendor/reactbits/FoldSend'

// ────────────────────────────────────────────────────────────────
//  Contact en un écran. Le message part d'un clic, sans ouvrir de
//  messagerie : un service gratuit (FormSubmit) le transfère dans la
//  boîte de Xavier. Ensuite, un e-mail tout prêt permet de le
//  renvoyer depuis sa propre adresse, pour garder le fil.
// ────────────────────────────────────────────────────────────────

/** Relais d'envoi : formsubmit.co transfère le message par e-mail. Le premier envoi
 *  déclenche un e-mail d'activation à valider une fois dans la boîte de réception. */
const ENDPOINT = `https://formsubmit.co/ajax/${site.email}`

export type Topic = 'recrutement' | 'mission' | 'autre'
const TOPICS: { id: Topic; label: string; prompt: string; ready: string[] }[] = [
  { id: 'recrutement', label: 'Un poste', prompt: 'Le poste, l’équipe, et ce qui vous a fait penser à moi.', ready: [
    'Bonjour Xavier, j’ai un poste qui pourrait vous intéresser. Pouvons-nous en parler cette semaine ?',
    'Bonjour Xavier, votre profil nous intéresse pour notre équipe data. Êtes-vous disponible pour un premier échange ?',
  ] },
  { id: 'mission', label: 'Une mission', prompt: 'La décision à prendre, vos données, votre échéance.', ready: [
    'Bonjour Xavier, j’ai un projet data dans l’énergie. Pouvez-vous m’aider à cadrer le besoin ?',
    'Bonjour Xavier, nous cherchons un appui ponctuel sur un tableau de bord. Quelles sont vos disponibilités ?',
  ] },
  { id: 'autre', label: 'Autre chose', prompt: 'Une question sur un article, un outil, Math Rush…', ready: [
    'Bonjour Xavier, j’ai une question sur un de vos articles.',
    'Bonjour Xavier, bravo pour le portfolio. Je voulais simplement vous le dire.',
  ] },
]
const FROM_AUDIENCE: Record<string, Topic> = { recruteur: 'recrutement', client: 'mission', curieux: 'autre' }

const ICON: Record<string, IconName> = { LinkedIn: 'linkedin', GitHub: 'github' }

/** Fiche contact (vCard) : nom, e-mail, liens. Jamais de numéro de téléphone. */
function vcard() {
  const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1')
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${esc(site.last)};${esc(site.first)};;;`, `FN:${esc(site.name)}`, `TITLE:${esc(site.role)}`,
    `EMAIL;TYPE=INTERNET:${site.email}`, 'URL:https://xaviertinel.github.io/Portfolio/',
    ...site.links.map((l) => `URL;TYPE=${l.label}:${l.url}`),
    'END:VCARD',
  ]
  return URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/vcard' }))
}

export function ContactPanel({ initial, compact = false, onSent }: { initial?: Topic; compact?: boolean; onSent?: () => void }) {
  const { audience } = useAudience()
  const [topic, setTopic] = useState<Topic>(initial ?? FROM_AUDIENCE[audience] ?? 'recrutement')
  const [msg, setMsg] = useState('')
  const [from, setFrom] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle')
  const t = TOPICS.find((x) => x.id === topic)!
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(t.label)}&body=${encodeURIComponent(msg + (from ? `\n\n${from}` : ''))}`

  // Envoi (React Bits FoldSend : l'avion de papier part quand le relais a répondu).
  const send = async () => {
    setState('busy')
    const r = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ sujet: t.label, message: msg, contact: from || 'non précisé', _subject: `Portfolio · ${t.label}`, _template: 'table', _captcha: 'false' }),
    })
    const d = await r.json().catch(() => ({})) as { success?: string | boolean }
    if (!r.ok || String(d.success) === 'false') throw new Error('envoi')
  }

  return (
    <div className={`cpanel${compact ? ' cpanel--compact' : ''}`}>
      <h2 className="cpanel__title">Écrivez-moi.</h2>
      {state === 'sent' ? (
        <div className="cpanel__sent" role="status">
          <p className="cpanel__ok"><Icon name="check" size={22} /> Message envoyé. Je réponds sous 48 h.</p>
          <p className="cpanel__hint">Pour que je puisse vous répondre à coup sûr, renvoyez-le depuis votre messagerie : il est déjà écrit, il suffit de cliquer sur Envoyer.</p>
          <div className="cpanel__row">
            <a className="btn btn--ink" href={mailto}><Icon name="mail" size={18} /> L’envoyer aussi depuis ma messagerie</a>
            <button type="button" className="btn btn--line" onClick={() => { setMsg(''); setState('idle') }}>Écrire un autre message</button>
          </div>
        </div>
      ) : (
        <form className="cpanel__form" onSubmit={(e) => e.preventDefault()}>
          <div className="cpanel__topics" role="group" aria-label="Vous m’écrivez pour">
            {TOPICS.map((o) => <button key={o.id} type="button" className="est__opt" aria-pressed={topic === o.id} onClick={() => setTopic(o.id)}>{o.label}</button>)}
          </div>
          <div className="cpanel__ready" aria-label="Messages tout prêts">
            {t.ready.map((r) => <button key={r} type="button" aria-pressed={msg === r} onClick={() => setMsg(r)}>{r.replace(/^Bonjour Xavier, (.)/, (_, c: string) => c.toUpperCase())}</button>)}
          </div>
          <div className="cpanel__msg">
            <textarea className="field field--area" rows={compact ? 3 : 4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t.prompt} required aria-label="Message" data-lenis-prevent />
            <Dictation value={msg} onText={setMsg} compact />
          </div>
          <input className="field cpanel__from" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Votre e-mail ou votre nom, pour vous répondre (facultatif)" aria-label="Votre contact (facultatif)" autoComplete="email" />
          <div className="cpanel__row">
            <FoldSend
              className="cpanel__send"
              onSend={send}
              onSuccess={() => { setState('sent'); onSent?.() }}
              onError={() => setState('error')}
              label="Envoyer"
              pendingLabel="Envoi…"
              successLabel="Envoyé"
              retryLabel="Réessayer"
              background="#2b2c30"
              color="#f4f2ec"
              width={168}
              height={50}
              radius={12}
              disabled={!msg.trim()}
            />
            {state === 'error' && <p className="cpanel__err" role="alert">L’envoi n’a pas abouti. <a href={mailto}>Ouvrir le message dans votre messagerie</a></p>}
          </div>
        </form>
      )}
      <div className="cpanel__links">
        <CopyEmail className="cpanel__mail" />
        {site.links.map((l) => (
          <a key={l.url} className="cpanel__icon" href={l.url} target="_blank" rel="noreferrer" aria-label={l.label}>
            <Icon name={ICON[l.label] ?? 'link'} size={22} weight="fill" /><span>{l.label}</span>
          </a>
        ))}
        <a className="cpanel__icon" href="#" download="xavier-tinel.vcf" onClick={(e) => { e.currentTarget.href = vcard() }}>
          <Icon name="contactCard" size={22} weight="duotone" /><span>Ajouter à mes contacts</span>
        </a>
      </div>
    </div>
  )
}
