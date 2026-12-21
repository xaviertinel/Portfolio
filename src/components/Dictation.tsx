import { useEffect, useRef, useState } from 'react'
import { useT, type Lang } from '../lib/i18n'
import { Icon } from './Icon'

// ────────────────────────────────────────────────────────────────
//  Dictée vocale : la reconnaissance de la parole du navigateur
//  (Web Speech API) transcrit en direct, en français, espagnol ou
//  anglais. Aucune clé, aucun serveur à moi : c'est le navigateur qui
//  transcrit (Chrome et Edge passent par le service de leur éditeur,
//  Safari peut le faire sur l'appareil). Absent de Firefox : le bouton
//  ne s'affiche alors pas.
// ────────────────────────────────────────────────────────────────

type Rec = {
  lang: string; continuous: boolean; interimResults: boolean
  start: () => void; stop: () => void; abort: () => void
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
}
type RecCtor = new () => Rec

const Ctor = (): RecCtor | null => {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}
export const canDictate = () => !!Ctor()

const LOCALE: Record<Lang, string> = { fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }
const LABEL: Record<Lang, string> = { fr: 'FR', es: 'ES', en: 'EN' }
const ORDER: Lang[] = ['fr', 'es', 'en']

/** La reconnaissance du navigateur ne détecte pas la langue parlée : on part de celle
 *  du navigateur du visiteur (sinon celle du site), modifiable d'un geste. */
const browserLang = (fallback: Lang): Lang => {
  for (const l of typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language]) {
    const c = l.slice(0, 2).toLowerCase() as Lang
    if (ORDER.includes(c)) return c
  }
  return fallback
}

/**
 * Bouton micro : ajoute la transcription au texte existant.
 * `onText(texte)` reçoit le texte complet à chaque mot reconnu.
 */
export function Dictation({ value, onText, compact = false, onStart }: { value: string; onText: (v: string) => void; compact?: boolean; onStart?: () => void }) {
  const { lang: siteLang } = useT()
  const [lang, setLang] = useState<Lang>(() => browserLang(siteLang))
  const [on, setOn] = useState(false)
  const [err, setErr] = useState('')
  // Vrai tant que des mots arrivent : anime la barre de voix.
  const [talk, setTalk] = useState(false)
  const quiet = useRef(0)
  const rec = useRef<Rec | null>(null)
  const base = useRef('')
  const supported = canDictate()

  useEffect(() => () => rec.current?.abort(), [])
  useEffect(() => setLang(browserLang(siteLang)), [siteLang])

  if (!supported) return null

  const start = (l: Lang = lang) => {
    const C = Ctor()
    if (!C) return
    rec.current?.abort()
    const r = new C()
    r.lang = LOCALE[l]
    r.continuous = true
    r.interimResults = true
    base.current = value && !/\s$/.test(value) ? `${value} ` : value
    let finals = ''
    r.onresult = (e) => {
      setTalk(true)
      window.clearTimeout(quiet.current)
      quiet.current = window.setTimeout(() => setTalk(false), 700)
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) finals += t.trim() + ' '
        else interim += t
      }
      onText(base.current + finals + interim)
    }
    r.onerror = (e) => {
      setErr(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Micro refusé : autorisez-le dans le navigateur.' : e.error === 'no-speech' ? 'Je n’ai rien entendu.' : 'La dictée s’est interrompue.')
      setOn(false)
    }
    r.onend = () => { setOn(false); setTalk(false) }
    rec.current = r
    setErr('')
    try { r.start(); setOn(true); onStart?.() } catch { setOn(false) }
  }
  const stop = () => { rec.current?.stop(); setOn(false) }
  const pickLang = (l: Lang) => { setLang(l); if (on) start(l) }

  return (
    <div className={`dict${on ? ' is-on' : ''}${compact ? ' dict--compact' : ''}`}>
      {on && (
        <span className={`dict__wave${talk ? ' is-talk' : ''}`} aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => <i key={i} />)}
        </span>
      )}
      <button type="button" className="dict__mic" onClick={() => (on ? stop() : start())}
        aria-pressed={on} aria-label={on ? 'Arrêter la dictée' : 'Dicter le message'} title={on ? 'Arrêter la dictée' : 'Dicter le message'}>
        <Icon name={on ? 'stop' : 'mic'} size={18} weight={on ? 'fill' : 'regular'} />
      </button>
      {/* Version compacte (chat) : la dictée suit la langue du site, sans sélecteur. */}
      {!compact && (
        <div className="dict__langs" role="group" aria-label="Langue de la dictée">
          {ORDER.map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => pickLang(l)}>{LABEL[l]}</button>
          ))}
        </div>
      )}
      {err && !compact && <span className="dict__err">{err}</span>}
    </div>
  )
}
