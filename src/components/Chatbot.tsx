import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Dictation } from './Dictation'
import { openArcade, prefersArcade } from '../game/arcade/Arcade'
import { Icon } from './Icon'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { projects } from '../data/projects'
import { aiAvailable, askAI, type AiMessage } from '../lib/ai'
import { norm } from '../lib/util'
import { useT } from '../lib/i18n'
import { createAvatar, type AvatarController } from '@bible-strong/avatar-web'
import strobi from '../data/strobi.avatar.json'
import { ProjectThumb } from './ProjectThumb'
import { useGame } from '../game/Game'

// ────────────────────────────────────────────────────────────────
//  Assistant du portfolio. Sans IA configurée, il répond à partir du
//  contenu du site (intentions et mots-clés). Avec VITE_AI_PROXY_URL,
//  il passe par le relais IA, avec le contenu du site comme contexte.
// ────────────────────────────────────────────────────────────────

/** Les « artefacts » : une carte vivante sous la réponse (démo, CV, offres, jeu…). */
type Card =
  | { t: 'project'; slug: string }
  | { t: 'cv' } | { t: 'offers' } | { t: 'contact' } | { t: 'game' } | { t: 'skills' }
type Msg = { from: 'bot' | 'me'; text: ReactNode; raw: string; card?: Card }

const CONTEXT = () => [
  `Tu es l'assistant du portfolio de ${site.name}. Réponds en 2 à 5 phrases, dans la langue de la question, avec un ton chaleureux et précis. Vouvoie. N'invente rien : si l'information n'est pas ci-dessous, propose d'écrire à ${site.email}. Ne donne jamais de numéro de téléphone.`,
  `Basé à ${site.city}.`,
  `Parcours : ${site.experience.map((e) => `${e.title} chez ${e.org} (${e.date}) : ${e.points.join(' ; ')}`).join(' | ')}`,
  `Formation : ${site.education.map((e) => `${e.title}, ${e.org} ${e.date}`).join(' ; ')}. Certifications : ${site.certifications.map((c) => `${c.name} (${c.org})`).join(', ')}.`,
  `Langues : ${site.languages.map((l) => `${l.name} ${l.level}`).join(', ')}.`,
  `Engagements : ${site.engagement.map((g) => `${g.name}, ${g.role}`).join(' ; ')}.`,
  `Projets : ${projects.map((p) => `${p.short} (${p.client}) : ${p.tagline}`).join(' | ')}`,
  `Offres : ${site.offers.map((o) => `${o.title} (${o.duration}) : ${o.pitch}`).join(' | ')}`,
  `Pages : /projets, /a-propos, /missions, /ressources, /articles, /bibliotheque, /livre-d-or, /cv, /contact.`,
].join('\n')

type Intent = { k: string[]; a: () => ReactNode; raw: string; card?: Card }

/** L'expression de Bola pour chaque sujet de réponse. */
const MOOD: Record<string, string> = {
  salut: 'happy', dispo: 'happy', cv: 'approving', parcours: 'proud', competences: 'proud',
  cnpe: 'excited', flotte: 'excited', onee: 'excited', eolien: 'excited', mc: 'excited', dataviz: 'excited', ml: 'excited',
  offres: 'happy', langues: 'playful', jeu: 'playful', formation: 'proud', contact: 'approving',
  livres: 'curious', engagement: 'shy', inconnu: 'confused',
}
const L = (to: string, label: string) => <Link to={to}>{label}</Link>

const INTENTS: Intent[] = [
  { k: ['bonjour', 'salut', 'hello', 'hola', 'coucou'], raw: 'salut', a: () => <>Hola ! Je connais le parcours, les projets et les offres de Xavier. Que cherchez-vous ?</> },
  { k: ['dispo', 'disponible', 'disponibilite', 'available', 'libre', 'quand'], raw: 'dispo', card: { t: 'contact' }, a: () => <>Le plus simple : {L('/contact', 'lui écrire')}, réponse sous 48 h.</> },
  { k: ['cv', 'resume', 'curriculum', 'telecharger', 'pdf'], raw: 'cv', card: { t: 'cv' }, a: () => <>Le CV existe en trois versions : {L('/cv?profil=energie', 'énergie')}, {L('/cv?profil=transport', 'transport')} et {L('/cv?profil=data', 'data et IA')}. Choisissez, puis « Télécharger en PDF ».</> },
  { k: ['experience', 'parcours', 'carriere', 'missions', 'clients', 'travaille'], raw: 'parcours', a: () => <>Cinq ans d’expérience : data scientist R&D chez EDF Renouvelables, puis consultant chez BearingPoint depuis 2022, avec onze missions pour EDF, Enedis, la CRE et la DGEC, SNCF Réseau, l’aéroport de La Réunion, Île-de-France Mobilités et l’ONEE. Le détail : {L('/a-propos', 'page recruteurs')}.</> },
  { k: ['competence', 'skills', 'python', 'sql', 'power', 'stack', 'outils', 'technique'], raw: 'competences', card: { t: 'skills' }, a: () => <>Python (pandas, scikit-learn, LightGBM), SQL, Power BI, Tableau, statistiques, Monte Carlo, économétrie, fuzzy matching, et beaucoup de datavisualisation selon Storytelling with Data.</> },
  { k: ['nucleaire', 'cnpe', 'edf', 'centrale', 'maintenance'], raw: 'cnpe', card: { t: 'project', slug: 'edf-maintenance-cnpe' }, a: () => <>Pour EDF, Xavier construit la vision stratégique de la maintenance des 18 centrales nucléaires : 50+ indicateurs définis avec le terrain et un tableau de bord Power BI. {L('/projets/edf-maintenance-cnpe', 'Voir la démo')}.</> },
  { k: ['enedis', 'flotte', 'vehicule', 'electrique', 'taxe', 'tai', 'cir', 'camion', 'poids'], raw: 'flotte', card: { t: 'project', slug: 'enedis-veille-mobilite' }, a: () => <>Trois ans de recherche (CIR) pour Enedis sur l’électrification des flottes, 60+ expérimentations analysées. La démo calcule la taxe annuelle incitative de votre flotte : {L('/projets/enedis-veille-mobilite', 'essayer')}.</> },
  { k: ['onee', 'maroc', 'comptable', 'sap', 'matching', 'inventaire', 'rapprochement'], raw: 'onee', card: { t: 'project', slug: 'onee-rapprochement-inventaire' }, a: () => <>À l’ONEE, un algorithme de rapprochement flou a réconcilié l’inventaire physique et SAP : plus de 100 M€ d’encours assainis. {L('/projets/onee-rapprochement-inventaire', 'Suivre une pièce de la photo à la commande')}.</> },
  { k: ['eolien', 'vent', 'era5', 'prevision', 'meteo', 'renouvelable'], raw: 'eolien', card: { t: 'project', slug: 'edf-ps-prediction-eolien' }, a: () => <>Prévision éolienne chez EDF Renouvelables : la démo compare une vingtaine de modèles sur neuf cas (courbe de puissance, production du lendemain, givre, sillage…), entraînés en direct dans votre navigateur. {L('/projets/edf-ps-prediction-eolien', 'Comparer les modèles')}.</> },
  { k: ['nettoyage', 'qualité des données', 'qdd', 'data cleaning', 'doublon', 'manquant', 'sncf', 'ferroviaire', 'voie'], raw: 'qdd', card: { t: 'project', slug: 'sncf-reseau-qualite-donnees' }, a: () => <>Pour SNCF Réseau, j’ai consolidé les données de cinq outils pour noter 1 600 projets de rénovation des voies. La démo déroule un protocole de mise en qualité en 9 étapes : doublons, valeurs hors plage, manquants, valeurs extrêmes, scores. {L('/projets/sncf-reseau-qualite-donnees', 'Nettoyer le fichier')}.</> },
  { k: ['test', 'student', 'anova', 'valeur p', 'p-value', 'puissance', 'corrélation', 'arkema', 'recyclage', 'hypothèse'], raw: 'tests', card: { t: 'project', slug: 'arkema-procedes-recyclage' }, a: () => <>Chez Arkema, j’ai analysé statistiquement des procédés de recyclage et construit un outil de rentabilité par Monte Carlo. La démo choisit le bon test selon vos données et explique p, puissance et taille d’effet. {L('/projets/arkema-procedes-recyclage', 'Tester une différence')}.</> },
  { k: ['régression', 'regression', 'résidus', 'multicolinéarité', 'vif', 'eau', 'sécheresse', 'lyon', 'tarif'], raw: 'regression', card: { t: 'project', slug: 'eau-grand-lyon-secheresse' }, a: () => <>Pour Eau Publique du Grand Lyon, j’ai accompagné le passage en service public et l’ajustement du tarif au risque de sécheresse. La démo construit une régression de la consommation d’eau et vérifie ses hypothèses. {L('/projets/eau-grand-lyon-secheresse', 'Construire le modèle')}.</> },
  { k: ['échantillon', 'echantillon', 'quartile', 'médiane', 'aéroport', 'aeroport', 'réunion', 'vols', 'connectivité'], raw: 'sampling', card: { t: 'project', slug: 'aeroport-reunion-connectivite' }, a: () => <>Pour l’aéroport de La Réunion, j’ai analysé des données de vols pour repérer de nouvelles destinations et raccourcir les trajets à escale, jusqu’à 15 % de temps de vol en moins. La démo revient aux bases : variables, quartiles, échantillonnage. {L('/projets/aeroport-reunion-connectivite', 'Tirer des échantillons')}.</> },
  { k: ['carbone', 'bilan', 'acv', 'rse', 'climat', 'trajectoire', 'france travail', 'sbti'], raw: 'carbone', card: { t: 'project', slug: 'trajectoire-carbone' }, a: () => <>Pour France Travail, j’ai conçu un outil de pilotage de la trajectoire bas carbone, déployable sans serveur. La démo calcule le bilan de votre entreprise, une ACV d’ordinateur et les leviers repérés chez plus de 100 entreprises notées. {L('/projets/trajectoire-carbone', 'Calculer votre bilan')}.</> },
  { k: ['monte', 'carlo', 'borne', 'recharge', 'parking', 'irve'], raw: 'mc', card: { t: 'project', slug: 'cre-dgec-monte-carlo-irve' }, a: () => <>Le chiffrage Monte Carlo des bornes de recharge : chaque élément du chantier (borne, câble, tranchée, béton…) suit sa loi de probabilité, et la simulation donne la fourchette de coût. {L('/projets/cre-dgec-monte-carlo-irve', 'Lancer la simulation')}.</> },
  { k: ['prix', 'tarif', 'cout', 'combien', 'offre', 'mission', 'freelance', 'devis'], raw: 'offres', card: { t: 'offers' }, a: () => <>Quatre offres au forfait, du diagnostic data express (5 jours) au modèle de prévision. Tout est sur {L('/missions', 'la page missions')} ; la proposition écrite arrive sous 48 h après un appel découverte offert.</> },
  { k: ['langue', 'anglais', 'espagnol', 'english', 'spanish', 'espanol'], raw: 'langues', a: () => <>Français et espagnol, langues maternelles (double nationalité), anglais courant après deux ans à Londres.</> },
  { k: ['formation', 'ecole', 'centrale', 'sorbonne', 'diplome', 'etudes'], raw: 'formation', a: () => <>Ingénieur Centrale Paris (CentraleSupélec, production durable avec AgroParisTech), licences de mathématiques et de physique à Sorbonne Université, plus des certifications Sciences Po, Mines Paris, Stanford et Polytechnique.</> },
  { k: ['contact', 'mail', 'email', 'joindre', 'ecrire', 'appeler', 'telephone'], raw: 'contact', card: { t: 'contact' }, a: () => <>Par e-mail : <a href={`mailto:${site.email}`}>{site.email}</a>, ou via {L('/contact', 'le formulaire')}. Réponse sous 48 h.</> },
  { k: ['jeu', 'jouer', 'game', 'blackout'], raw: 'jeu', card: { t: 'game' }, a: () => <>Cinq mini-jeux : blocs à fusionner, fioles à trier, nuances à repérer, un lapin à faire traverser et un mot à trouver. Chacun réussi ouvre une page du portfolio. Le bouton « Jouer » est en haut de la page.</> },
  { k: ['livre', 'lecture', 'bibliotheque', 'lire', 'recommandation'], raw: 'livres', a: () => <>Trente et un livres commentés, de Fondation aux essais sur l’énergie : {L('/bibliotheque', 'la bibliothèque')}.</> },
  { k: ['association', 'benevole', 'engagement', 'animal', 'artichaud', 'climat'], raw: 'engagement', a: () => <>Xavier a cofondé et préside Cœur d’Artichaud (maraudes végétales depuis 2021), est ambassadeur du Pacte européen pour le climat et référent RSE de son équipe.</> },
  { k: ['modele', 'algorithme', 'algo', 'machine', 'learning', 'xgboost', 'sarima', 'regression', 'timestral', 'mistral', 'predire', 'prediction', 'dessin', 'dessiner'], raw: 'ml', a: () => <>Pour choisir un modèle : {L('/ressources/modele', '« Quel modèle pour prédire ma donnée ? »')} (cinq questions, 24 fiches). Pour jouer : {L('/ressources/dessin', '« Dessinez, il prédit »')}, où Timestral, le modèle de Mistral AI, prolonge votre tracé dans le navigateur. Et la démo éolienne montre chaque modèle à l’œuvre.</>, card: { t: 'project', slug: 'edf-ps-prediction-eolien' } },
  { k: ['dataviz', 'visualisation', 'graphique', 'tableau', 'dashboard', 'storytelling'], raw: 'dataviz', a: () => <>Ma méthode : une phrase avant le graphique, du gris partout, une couleur pour le message. La démo {L('/projets/edf-maintenance-cnpe', 'CNPE')} en fait dix-huit avant / après, un par centrale. Et {L('/ressources/visuel', '« Quel visuel choisir ? »')} réunit 32 fiches de graphiques et un atelier pour désencombrer.</>, card: { t: 'project', slug: 'edf-maintenance-cnpe' } },
]

function localAnswer(q: string): { node: ReactNode; raw: string; card?: Card } {
  const words = norm(q).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  let best: Intent | null = null, score = 0
  for (const it of INTENTS) {
    const s = words.reduce((a, w) => a + (it.k.some((k) => w.startsWith(k) || (k.length > 4 && k.startsWith(w) && w.length > 3)) ? 1 : 0), 0)
    if (s > score) { score = s; best = it }
  }
  if (best) return { node: best.a(), raw: best.raw, card: best.card }
  return { node: <>Je n’ai pas la réponse ici. Xavier, lui, l’a sûrement : <a href={`mailto:${site.email}?subject=${encodeURIComponent(q.slice(0, 80))}`}>posez-lui la question</a>.</>, raw: 'inconnu' }
}

/** Une carte sous une réponse : on agit directement, sans quitter la conversation pour rien. */
function ChatCard({ card, close }: { card: Card; close: () => void }) {
  const game = useGame()
  if (card.t === 'project') {
    const p = projects.find((x) => x.slug === card.slug)
    if (!p) return null
    const m = p.metrics[0]
    return (
      <Link to={`/projets/${p.slug}`} className="ccard ccard--project" onClick={close}>
        <ProjectThumb kind={p.demo} className="ccard__thumb" />
        <span className="ccard__body">
          <span className="mono">{p.client} · {p.year}</span>
          <b>{p.short}</b>
          {m && <span className="ccard__metric"><strong>{m.value}</strong> {m.label}</span>}
          <span className="ccard__cta">Ouvrir la démo →</span>
        </span>
      </Link>
    )
  }
  if (card.t === 'cv') return (
    <Link to="/cv" className="ccard" onClick={close}>
      <span className="mono">Curriculum vitae</span>
      <span className="ccard__cta">Voir et télécharger le CV →</span>
    </Link>
  )

  if (card.t === 'offers') return (
    <div className="ccard">
      <span className="mono">Offres au forfait</span>
      <ul className="ccard__list">
        {site.offers.map((o) => <li key={o.id}><b>{o.title}</b><span>{o.duration}</span></li>)}
      </ul>
      <Link to="/missions" className="ccard__cta" onClick={close}>Estimer mon projet →</Link>
    </div>
  )
  if (card.t === 'skills') return (
    <div className="ccard">
      <span className="mono">Compétences</span>
      <ul className="ccard__skills">
        {site.skills.map((k) => (
          <li key={k.label}><span>{k.label}</span><i aria-label={`${k.level} sur 5`}>{Array.from({ length: 5 }, (_, j) => <em key={j} className={j < k.level ? 'is-on' : ''} />)}</i></li>
        ))}
      </ul>
    </div>
  )
  if (card.t === 'contact') return <ContactCard close={close} />
  return (
    <div className="ccard ccard--game">
      <span className="mono">Mini-jeu · {prefersArcade() ? '5 duels' : '5 min'}</span>
      <b>{prefersArcade() ? 'Cinq duels contre moi, un projet à la clé à chaque victoire.' : 'Black-out : 12 postes, 49 Hz, une lampe torche.'}</b>
      <button type="button" className="ccard__btn is-gold" onClick={() => { close(); if (prefersArcade() && game.status === 'off') openArcade(); else if (game.status === 'off') game.start() }}>
        {game.status === 'off' ? 'Lancer la partie' : 'Reprendre la partie'}
      </button>
    </div>
  )
}

function ContactCard({ close }: { close: () => void }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="ccard">
      <b className="ccard__mail">{site.email}</b>
      <div className="ccard__row">
        <button type="button" className="ccard__btn" onClick={() => navigator.clipboard?.writeText(site.email).then(() => setCopied(true))}>{copied ? 'Copié' : 'Copier'}</button>
        <Link to="/contact" className="ccard__btn" onClick={close}>Écrire</Link>
      </div>
    </div>
  )
}

const SUGGEST = ['Est-il disponible ?', 'Télécharger le CV', 'Combien coûte une mission ?', 'Parlez-moi du projet Enedis', 'Quelles compétences ?']

export function Chatbot() {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', raw: 'hello', text: <>Hola, je suis Bola ! L’assistant de ce portfolio. Une question sur le parcours de Xavier, ses projets ou ses offres ?</> }])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const stage = useRef<HTMLSpanElement>(null)
  const bot = useRef<AvatarController | null>(null)
  const calm = useRef(0)

  // Bola : un seul avatar, qui passe du coin de l'écran au haut de la fenêtre de discussion.
  useEffect(() => {
    if (!stage.current) return
    try {
      bot.current = createAvatar(stage.current, { character: strobi, state: 'idle', size: '100%', followPointer: true, ariaLabel: 'Bola' })
    } catch { bot.current = null }
    return () => { bot.current?.destroy(); bot.current = null; window.clearTimeout(calm.current) }
  }, [])
  /** Joue une expression, puis revient à l'écoute (ou au repos si la fenêtre est fermée). */
  const react = (state: string, hold = 2600, gesture?: 'nod' | 'bounce' | 'spin') => {
    const b = bot.current
    if (!b) return
    window.clearTimeout(calm.current)
    b.setState(state)
    if (gesture) b.poke(gesture)
    if (hold > 0) calm.current = window.setTimeout(() => bot.current?.setState(openRef.current ? 'listening' : 'idle'), hold)
  }
  const openRef = useRef(open)
  useEffect(() => {
    openRef.current = open
    // À l'ouverture, le focus va dans le champ de question (après l'animation).
    if (open) window.setTimeout(() => field.current?.focus({ preventScroll: true }), 320)
    const b = bot.current
    if (!b) return
    if (open) {
      b.setFollowPointer(false)
      b.setLookAt([0, -0.35])
      window.setTimeout(() => react('happy', 1800, 'spin'), 380)
    } else {
      b.setLookAt(null)
      b.setFollowPointer(true)
      react('idle', 0)
    }
  }, [open])

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }) }, [msgs, busy])
  // Mobile : le clavier réduit la zone visible. On cale la fenêtre au-dessus de lui
  // (visualViewport), en version compacte, pour garder la conversation et le champ à l'écran.
  const [kb, setKb] = useState(false)
  useEffect(() => {
    const vv = window.visualViewport
    if (!open || !vv) return
    const root = document.documentElement
    const fit = () => {
      const hidden = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
      root.style.setProperty('--vvh', `${vv.height}px`)
      root.style.setProperty('--kb', `${hidden}px`)
      root.style.setProperty('--vvt', `${vv.offsetTop}px`)
      const on = vv.height < window.innerHeight * 0.78
      setKb(on)
      if (on) window.setTimeout(() => list.current?.scrollTo({ top: list.current.scrollHeight }), 60)
    }
    fit()
    vv.addEventListener('resize', fit)
    vv.addEventListener('scroll', fit)
    return () => { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); root.style.removeProperty('--vvh'); root.style.removeProperty('--kb'); root.style.removeProperty('--vvt'); setKb(false) }
  }, [open])
  useEffect(() => {
    // Panneau non modal : Échap ferme et rend le focus au bouton qui l'a ouvert.
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !openRef.current) return
      setOpen(false)
      btn.current?.focus({ preventScroll: true })
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const send = async (text: string) => {
    const v = text.trim()
    if (!v || busy) return
    setQ('')
    const next: Msg[] = [...msgs, { from: 'me', text: v, raw: v }]
    setMsgs(next)
    react('thinking', 0)
    if (aiAvailable()) {
      setBusy(true)
      try {
        const history: AiMessage[] = next.slice(-8).map((m) => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.raw }))
        const a = await askAI({ system: CONTEXT(), messages: history, maxTokens: 400, task: 'chat' })
        setMsgs((m) => [...m, { from: 'bot', text: a, raw: a, card: localAnswer(v).card }])
        react(/\?\s*$/.test(a) ? 'curious' : 'happy', 2600, 'nod')
      } catch {
        const l = localAnswer(v); setMsgs((m) => [...m, { from: 'bot', text: l.node, raw: l.raw, card: l.card }])
        react(MOOD[l.raw] ?? 'happy', 2600, 'nod')
      } finally { setBusy(false) }
    } else {
      setBusy(true)
      window.setTimeout(() => {
        const l = localAnswer(v)
        setMsgs((m) => [...m, { from: 'bot', text: l.node, raw: l.raw, card: l.card }])
        setBusy(false)
        react(MOOD[l.raw] ?? 'happy', 2600, l.raw === 'inconnu' ? undefined : 'nod')
      }, 700)
    }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); send(q) }

  return (
    <>
      <button
        ref={btn}
        type="button"
        className={`chat-bot${open ? ' is-open' : ''}${kb ? ' is-kb' : ''}`}
        onClick={() => (open ? react('laughing', 1600, 'spin') : setOpen(true))}
        onMouseEnter={() => !open && react('curious', 1400)}
        aria-expanded={open}
        aria-controls="chat"
        aria-label={open ? 'Bola, l’assistant' : t('Une question ?')}
        data-cursor={open ? 'Chatouiller' : 'Discuter'}
      >
        <span ref={stage} className="chat-bot__stage" aria-hidden="true" />
        {!open && <span className="chat-bot__hint">{t('Une question ?')}</span>}
      </button>
      <section id="chat" className={`chat${open ? ' is-open' : ''}${kb ? ' is-kb' : ''}${q.trim() ? ' has-q' : ''}`} aria-label="Assistant" aria-hidden={!open} {...(!open && { inert: '' })} data-lenis-prevent>
        <header className="chat__head">
          <strong>Bola</strong>
          <span className="mono">Assistant · {aiAvailable() ? 'IA' : 'réponses du site'}</span>
          <button type="button" className="chat__close" onClick={() => { setOpen(false); btn.current?.focus({ preventScroll: true }) }} aria-label="Fermer l’assistant" tabIndex={open ? 0 : -1}><span aria-hidden="true">×</span></button>
        </header>
        <div ref={list} className="chat__list" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`chat__turn is-${m.from}`}>
              <div className={`chat__msg is-${m.from}`}>{m.text}</div>
              {m.card && <ChatCard card={m.card} close={() => setOpen(false)} />}
            </div>
          ))}
          {busy && <div className="chat__msg is-bot is-typing"><span /><span /><span /></div>}
        </div>
        <div className="chat__sugg">
          {SUGGEST.map((s) => <button key={s} type="button" className="chip" onClick={() => send(s)} tabIndex={open ? 0 : -1}>{s}</button>)}
        </div>
        <form className="chat__form" onSubmit={submit}>
          <input ref={field} value={q} onChange={(e) => { setQ(e.target.value); if (!busy && bot.current?.getState().state !== 'listening') react('listening', 0) }} placeholder="Votre question…" aria-label="Votre question" maxLength={400} tabIndex={open ? 0 : -1} />
          {open && <Dictation compact value={q} onText={setQ} onStart={() => { if (!busy) react('listening', 0) }} />}
          <button type="submit" className="btn btn--ink btn--sm chat__send" aria-label="Envoyer" disabled={!q.trim() || busy} tabIndex={open ? 0 : -1}><Icon name="arrow" size={18} weight="bold" /></button>
        </form>
      </section>
    </>
  )
}
