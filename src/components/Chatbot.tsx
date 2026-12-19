import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { projects } from '../data/projects'
import { aiAvailable, askAI, type AiMessage } from '../lib/ai'
import { norm } from '../lib/util'
import { useT } from '../lib/i18n'

// ────────────────────────────────────────────────────────────────
//  Assistant du portfolio. Sans IA configurée, il répond à partir du
//  contenu du site (intentions et mots-clés). Avec VITE_AI_PROXY_URL,
//  il passe par le relais IA, avec le contenu du site comme contexte.
// ────────────────────────────────────────────────────────────────

type Msg = { from: 'bot' | 'me'; text: ReactNode; raw: string }

const CONTEXT = () => [
  `Tu es l'assistant du portfolio de ${site.name}. Réponds en 2 à 5 phrases, dans la langue de la question, avec un ton chaleureux et précis. Vouvoie. N'invente rien : si l'information n'est pas ci-dessous, propose d'écrire à ${site.email}. Ne donne jamais de numéro de téléphone.`,
  `Statut : ${site.status}. Basé à ${site.city}.`,
  `Parcours : ${site.experience.map((e) => `${e.title} chez ${e.org} (${e.date}) : ${e.points.join(' ; ')}`).join(' | ')}`,
  `Formation : ${site.education.map((e) => `${e.title}, ${e.org} ${e.date}`).join(' ; ')}. Certifications : ${site.certifications.map((c) => `${c.name} (${c.org})`).join(', ')}.`,
  `Langues : ${site.languages.map((l) => `${l.name} ${l.level}`).join(', ')}.`,
  `Engagements : ${site.engagement.map((g) => `${g.name}, ${g.role}`).join(' ; ')}.`,
  `Projets : ${projects.map((p) => `${p.short} (${p.client}) : ${p.tagline}`).join(' | ')}`,
  `Offres : ${site.offers.map((o) => `${o.title} (${o.duration}) : ${o.pitch}`).join(' | ')}`,
  `Pages : /projets, /recruteurs, /missions, /ressources, /articles, /bibliotheque, /livre-d-or, /cv (profils énergie, transport, data), /contact.`,
].join('\n')

type Intent = { k: string[]; a: () => ReactNode; raw: string }
const L = (to: string, label: string) => <Link to={to}>{label}</Link>

const INTENTS: Intent[] = [
  { k: ['bonjour', 'salut', 'hello', 'hola', 'coucou'], raw: 'salut', a: () => <>Bonjour ! Je connais le parcours, les projets et les offres de Xavier. Que cherchez-vous ?</> },
  { k: ['dispo', 'disponible', 'disponibilite', 'available', 'libre', 'quand'], raw: 'dispo', a: () => <>{site.status}. Le plus simple : {L('/contact', 'lui écrire')}, réponse sous 48 h.</> },
  { k: ['cv', 'resume', 'curriculum', 'telecharger', 'pdf'], raw: 'cv', a: () => <>Le CV existe en trois versions : {L('/cv?profil=energie', 'énergie')}, {L('/cv?profil=transport', 'transport')} et {L('/cv?profil=data', 'data et IA')}. Choisissez, puis « Télécharger en PDF ».</> },
  { k: ['experience', 'parcours', 'carriere', 'missions', 'clients', 'travaille'], raw: 'parcours', a: () => <>Cinq ans d’expérience : data scientist R&D chez EDF Renouvelables, puis consultant chez BearingPoint depuis 2022, avec onze missions pour EDF, Enedis, la CRE et la DGEC, SNCF Réseau, l’aéroport de La Réunion, Île-de-France Mobilités et l’ONEE. Le détail : {L('/recruteurs', 'page recruteurs')}.</> },
  { k: ['competence', 'skills', 'python', 'sql', 'power', 'stack', 'outils', 'technique'], raw: 'competences', a: () => <>Python (pandas, scikit-learn, LightGBM), SQL, Power BI, Tableau, statistiques, Monte Carlo, économétrie, fuzzy matching, et beaucoup de datavisualisation selon Storytelling with Data.</> },
  { k: ['nucleaire', 'cnpe', 'edf', 'centrale', 'maintenance'], raw: 'cnpe', a: () => <>Pour EDF, Xavier construit la vision stratégique de la maintenance des 18 centrales nucléaires : 50+ indicateurs définis avec le terrain et un tableau de bord Power BI. {L('/projets/edf-maintenance-cnpe', 'Voir la démo')}.</> },
  { k: ['enedis', 'flotte', 'vehicule', 'electrique', 'taxe', 'tai', 'cir', 'camion', 'poids'], raw: 'flotte', a: () => <>Trois ans de recherche (CIR) pour Enedis sur l’électrification des flottes, 60+ expérimentations analysées. La démo calcule la taxe annuelle incitative de votre flotte : {L('/projets/enedis-veille-mobilite', 'essayer')}.</> },
  { k: ['onee', 'maroc', 'comptable', 'sap', 'matching', 'inventaire', 'rapprochement'], raw: 'onee', a: () => <>À l’ONEE, un algorithme de rapprochement flou a réconcilié l’inventaire physique et SAP : plus de 100 M€ d’encours assainis. {L('/projets/onee-rapprochement-inventaire', 'Voir comment il détecte les acronymes')}.</> },
  { k: ['eolien', 'vent', 'era5', 'prevision', 'meteo', 'renouvelable'], raw: 'eolien', a: () => <>Prévision éolienne chez EDF Renouvelables : un modèle par question (demain, 20 ans, rafales, jours dangereux). {L('/projets/edf-ps-prediction-eolien', 'Comparer les modèles')}.</> },
  { k: ['monte', 'carlo', 'borne', 'recharge', 'parking', 'irve'], raw: 'mc', a: () => <>Le chiffrage Monte Carlo des bornes de recharge : dessinez un parking et obtenez une fourchette de coût. {L('/projets/cre-dgec-monte-carlo-irve', 'Essayer la maquette')}.</> },
  { k: ['prix', 'tarif', 'cout', 'combien', 'offre', 'mission', 'freelance', 'devis'], raw: 'offres', a: () => <>Quatre offres au forfait, du diagnostic data express (5 jours) au modèle de prévision. Tout est sur {L('/missions', 'la page missions')} ; la proposition écrite arrive sous 48 h après un appel découverte offert.</> },
  { k: ['langue', 'anglais', 'espagnol', 'english', 'spanish', 'espanol'], raw: 'langues', a: () => <>Français et espagnol, langues maternelles (double nationalité), anglais courant après deux ans à Londres.</> },
  { k: ['formation', 'ecole', 'centrale', 'escp', 'diplome', 'etudes'], raw: 'formation', a: () => <>Ingénieur Centrale Paris (CentraleSupélec, production durable avec AgroParisTech) et double diplôme ESCP (Turin, Londres), plus des certifications Sciences Po, Mines Paris, Stanford et Polytechnique.</> },
  { k: ['contact', 'mail', 'email', 'joindre', 'ecrire', 'appeler', 'telephone'], raw: 'contact', a: () => <>Par e-mail : <a href={`mailto:${site.email}`}>{site.email}</a>, ou via {L('/contact', 'le formulaire')}. Réponse sous 48 h.</> },
  { k: ['jeu', 'jouer', 'game', 'blackout'], raw: 'jeu', a: () => <>Le jeu Black-out : la fréquence du réseau chute, votre souris devient une lampe torche, trouvez douze postes cachés. Le bouton « Jouer » est en haut de la page.</> },
  { k: ['livre', 'lecture', 'bibliotheque', 'lire', 'recommandation'], raw: 'livres', a: () => <>Trente et un livres commentés, de Fondation aux essais sur l’énergie : {L('/bibliotheque', 'la bibliothèque')}.</> },
  { k: ['association', 'benevole', 'engagement', 'animal', 'artichaud', 'climat'], raw: 'engagement', a: () => <>Xavier a cofondé et préside Cœur d’Artichaud (maraudes végétales depuis 2021), est ambassadeur du Pacte européen pour le climat et référent RSE de son équipe.</> },
  { k: ['dataviz', 'visualisation', 'graphique', 'tableau', 'dashboard', 'storytelling'], raw: 'dataviz', a: () => <>Chaque projet montre un avant / après de graphique, avec la méthode Storytelling with Data. Et la ressource {L('/ressources#visuel', '« Quel visuel choisir ? »')} vous guide en trois questions.</> },
]

function localAnswer(q: string): { node: ReactNode; raw: string } {
  const words = norm(q).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  let best: Intent | null = null, score = 0
  for (const it of INTENTS) {
    const s = words.reduce((a, w) => a + (it.k.some((k) => w.startsWith(k) || (k.length > 4 && k.startsWith(w) && w.length > 3)) ? 1 : 0), 0)
    if (s > score) { score = s; best = it }
  }
  if (best) return { node: best.a(), raw: best.raw }
  return { node: <>Je n’ai pas la réponse ici. Xavier, lui, l’a sûrement : <a href={`mailto:${site.email}?subject=${encodeURIComponent(q.slice(0, 80))}`}>posez-lui la question</a>.</>, raw: 'inconnu' }
}

const SUGGEST = ['Est-il disponible ?', 'Télécharger le CV', 'Combien coûte une mission ?', 'Parlez-moi du projet Enedis', 'Quelles compétences ?']

export function Chatbot() {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', raw: 'hello', text: <>Bonjour, je suis l’assistant de ce portfolio. Une question sur le parcours de Xavier, ses projets ou ses offres ?</> }])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }) }, [msgs, busy])
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const send = async (text: string) => {
    const v = text.trim()
    if (!v || busy) return
    setQ('')
    const next: Msg[] = [...msgs, { from: 'me', text: v, raw: v }]
    setMsgs(next)
    if (aiAvailable()) {
      setBusy(true)
      try {
        const history: AiMessage[] = next.slice(-8).map((m) => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.raw }))
        const a = await askAI({ system: CONTEXT(), messages: history, maxTokens: 400, task: 'chat' })
        setMsgs((m) => [...m, { from: 'bot', text: a, raw: a }])
      } catch {
        const l = localAnswer(v); setMsgs((m) => [...m, { from: 'bot', text: l.node, raw: l.raw }])
      } finally { setBusy(false) }
    } else {
      setBusy(true)
      window.setTimeout(() => { const l = localAnswer(v); setMsgs((m) => [...m, { from: 'bot', text: l.node, raw: l.raw }]); setBusy(false) }, 380)
    }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); send(q) }

  return (
    <>
      <button type="button" className={`chat-fab${open ? ' is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="chat" data-cursor="Discuter">
        <span className="chat-fab__dot" aria-hidden="true" />
        <span>{open ? t('Fermer') : t('Une question ?')}</span>
      </button>
      <section id="chat" className={`chat${open ? ' is-open' : ''}`} aria-label="Assistant" aria-hidden={!open} data-lenis-prevent>
        <header className="chat__head">
          <span className="mono">Assistant · {aiAvailable() ? 'IA' : 'réponses du site'}</span>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer">×</button>
        </header>
        <div ref={list} className="chat__list" aria-live="polite">
          {msgs.map((m, i) => <div key={i} className={`chat__msg is-${m.from}`}>{m.text}</div>)}
          {busy && <div className="chat__msg is-bot is-typing"><span /><span /><span /></div>}
        </div>
        <div className="chat__sugg">
          {SUGGEST.map((s) => <button key={s} type="button" className="chip" onClick={() => send(s)} tabIndex={open ? 0 : -1}>{s}</button>)}
        </div>
        <form className="chat__form" onSubmit={submit}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Votre question…" aria-label="Votre question" maxLength={400} tabIndex={open ? 0 : -1} />
          <button type="submit" className="btn btn--ink btn--sm" tabIndex={open ? 0 : -1}>Envoyer</button>
        </form>
      </section>
    </>
  )
}
