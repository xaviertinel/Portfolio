import { useCallback, useEffect, useRef, useState, type ComponentType, type RefObject } from 'react'
import { createAvatar, type AvatarController } from '@bible-strong/avatar-web'
import strobi from '../data/strobi.avatar.json'
import { site } from '../data/site'
import { getProject } from '../data/projects'
import { articles } from '../data/articles'
import { starterPack } from '../data/starterpack'
import { packUrl } from '../lib/assets'
import { useModal } from '../lib/a11y'
import { useT } from '../lib/i18n'
import { lockScroll } from '../lib/motion'
import { Icon } from '../components/Icon'
import { VivantPreview } from '../components/VivantPreview'
import { ContactForm } from '../components/ContactForm'
import Fleet from '../demos/Fleet'
import ChartChooser from '../resources/ChartChooser'
import type { GameProps } from '../game/tour/types'
import type { Gesture, Mood } from '../game/arcade/types'
import Fusion from '../game/tour/Fusion'
import Fioles from '../game/tour/Fioles'
import Nuance from '../game/tour/Nuance'
import Traversee from '../game/tour/Traversee'
import Mot from '../game/tour/Mot'

// ────────────────────────────────────────────────────────────────
//  Visite guidée fermée : un écran plein, sans défilement de page ni
//  sortie avant la dernière étape. Lancée depuis l'accueil (start.ts).
//  Mode jeu : un mini-jeu avant chaque étape. Bola guide en haut ; la
//  discussion du coin est masquée pendant la visite. Entrée fait
//  avancer, rien n'avance tout seul. Fin : contact, puis navigation libre.
// ────────────────────────────────────────────────────────────────

type ChapId = 'about' | 'projet' | 'dataviz' | 'article' | 'contact'
type Say = (text: string, mood?: Mood, gesture?: Gesture) => void
type SceneProps = { say: Say; next: () => void }

const GAMES: Record<ChapId, { name: string; C: ComponentType<GameProps> }> = {
  about: { name: 'Fusion', C: Fusion }, projet: { name: 'Fioles', C: Fioles }, dataviz: { name: 'Nuance', C: Nuance },
  article: { name: 'Traversée', C: Traversee }, contact: { name: 'Le mot', C: Mot },
}

const CHAPS: { id: ChapId; label: string; Scene: ComponentType<SceneProps> }[] = [
  { id: 'about', label: 'À propos', Scene: About },
  { id: 'projet', label: 'Projet', Scene: Projet },
  { id: 'dataviz', label: 'Outil', Scene: Dataviz },
  { id: 'article', label: 'Article', Scene: Article },
  { id: 'contact', label: 'Contact', Scene: Contact },
]

/** Remplace {n}, {jeu}… dans une phrase déjà traduite. */
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]))

export default function Visite({ jeu, onEnd }: { jeu: boolean; onEnd: () => void }) {
  const { t } = useT()
  const [ch, setCh] = useState(0)
  const [phase, setPhase] = useState<'game' | 'page'>(jeu ? 'game' : 'page')
  const [lost, setLost] = useState(false)
  const [round, setRound] = useState(0)
  const [line, setLine] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLSpanElement>(null)
  const bot = useRef<AvatarController | null>(null)
  const calm = useRef(0)
  const win = useRef(0)
  const souris = useRef(false)

  // Visite ouverte : la page derrière ne bouge plus, l'en-tête et les éléments flottants disparaissent.
  useModal(true, box as RefObject<HTMLElement>, onEnd, { escape: false })
  useEffect(() => {
    lockScroll(true)
    const h = document.documentElement
    h.classList.add('is-visite')
    return () => { lockScroll(false); h.classList.remove('is-visite') }
  }, [])

  useEffect(() => {
    if (!stage.current) return
    try { bot.current = createAvatar(stage.current, { character: strobi, state: 'happy', size: '100%', followPointer: false, ariaLabel: 'Bola' }) } catch { bot.current = null }
    return () => { bot.current?.destroy(); bot.current = null; window.clearTimeout(calm.current); window.clearTimeout(win.current) }
  }, [])

  const say = useCallback<Say>((text, mood = 'happy', gesture) => {
    setLine(text)
    const b = bot.current
    if (!b) return
    window.clearTimeout(calm.current)
    try { b.setState(mood); if (gesture) b.poke(gesture) } catch { /* état inconnu */ }
    calm.current = window.setTimeout(() => { try { bot.current?.setState('idle') } catch { /* rien */ } }, 2600)
  }, [])

  const next = useCallback(() => {
    body.current?.scrollTo({ top: 0 })
    setLost(false)
    if (ch + 1 >= CHAPS.length) return
    setPhase(jeu ? 'game' : 'page')
    setCh(ch + 1)
  }, [ch, jeu])

  const CONTACT = CHAPS.length - 1
  const toContact = useCallback(() => { window.clearTimeout(win.current); body.current?.scrollTo({ top: 0 }); setLost(false); setPhase('page'); setCh(CONTACT) }, [CONTACT])

  // Entrée fait avancer : elle déclenche le bouton principal visible (marqué data-enter),
  // même si le focus est resté sur un autre bouton (un numéro d'objet, par exemple).
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target instanceof Element ? e.target : null
      if (t?.closest('input, textarea, select, [contenteditable], a')) return
      // Un bouton qui a son action propre la garde ; seuls les numéros d'objet passent la main.
      const own = t?.closest('button')
      // Numéro d'objet cliqué à la souris : Entrée avance ; atteint au clavier (Tab), il garde son action.
      if (own && !own.hasAttribute('data-enter') && !(own.matches('.pack__dot') && souris.current)) return
      const all = box.current?.querySelectorAll<HTMLButtonElement>('[data-enter]:not(:disabled)')
      const b = all?.[all.length - 1]
      if (!b || (t && t.closest('button') === b)) return
      e.preventDefault(); b.click()
    }
    const pointe = () => { souris.current = true }
    const tab = (e: KeyboardEvent) => { if (e.key === 'Tab') souris.current = false }
    window.addEventListener('pointerdown', pointe, true)
    window.addEventListener('keydown', tab, true)
    window.addEventListener('keydown', on)
    return () => { window.removeEventListener('pointerdown', pointe, true); window.removeEventListener('keydown', tab, true); window.removeEventListener('keydown', on) }
  }, [])

  // Un jeu quitté ne répond plus, même si sa victoire arrive avec un temps de retard.
  const skipped = useRef(false); skipped.current = phase !== 'game'

  // Jeu : réussi, on passe à la page ; raté, on rejoue ou on passe.
  const end = useCallback((won: boolean) => {
    if (skipped.current) return
    if (won) { say('Bravo ! Je vous montre la suite.', 'excited', 'spin'); window.clearTimeout(win.current); win.current = window.setTimeout(() => setPhase('page'), 1300) }
    else { setLost(true); say('Presque ! On remet ça, ou on passe ?', 'confused', 'bounce') }
  }, [say])
  const unlock = useCallback(() => { if (skipped.current) return; say('Palier atteint, bravo !', 'excited', 'spin'); window.clearTimeout(win.current); win.current = window.setTimeout(() => setPhase('page'), 1500) }, [say])

  useEffect(() => {
    if (phase === 'game') say(fill(t('Jeu {n} sur 5 : {jeu}. Réussissez-le pour découvrir la suite.'), { n: ch + 1, jeu: t(GAMES[CHAPS[ch].id].name) }), 'playful', 'nod')
  }, [phase, ch, round, say, t])

  const C = CHAPS[ch]
  const G = GAMES[C.id].C
  const skip = () => { window.clearTimeout(win.current); setLost(false); setPhase('page') }

  return (
    <div ref={box} className={`vg${phase === 'game' ? ' vg--game' : ''}`} role="dialog" aria-modal="true" aria-label="Visite guidée" tabIndex={-1}>
      <header className="vg__top">
        <ol className="vg__steps" aria-label={`Étape ${ch + 1} sur ${CHAPS.length}`}>
          {CHAPS.map((c, i) => (
            <li key={c.id} className={i < ch ? 'is-done' : i === ch ? 'is-cur' : ''} aria-current={i === ch ? 'step' : undefined}>
              <i aria-hidden="true" /><span>{c.label}</span>
            </li>
          ))}
        </ol>
        {ch !== CONTACT ? (
          <button type="button" className="vg__contact" onClick={toContact}><Icon name="mail" size={16} /> Me contacter</button>
        ) : (
          <button type="button" className="vg__exit" onClick={onEnd}>Terminer la visite <span className="vg__exit-more">et explorer le site</span> <Icon name="arrow" size={16} /></button>
        )}
      </header>

      <div className="vg__say">
        <span className="vg__bot" ref={stage} aria-hidden="true" />
        <div className="vg__bubble">
          <p aria-live="polite">{line}</p>
        </div>
      </div>

      <div ref={body} className="vg__body" data-lenis-prevent data-autofocus tabIndex={-1}>
        {phase === 'game' ? (
          <div className="vg__game duel">
            <G key={`${ch}-${round}`} say={say} end={end} unlock={unlock} skip={skip} />
            {lost && (
              <div className="vg__lost">
                <button type="button" className="btn btn--ink" onClick={() => { setLost(false); setRound((r) => r + 1) }}>Rejouer</button>
                <button type="button" className="btn btn--line" onClick={skip}>Passer ce jeu</button>
              </div>
            )}
          </div>
        ) : (
          <C.Scene key={C.id} say={say} next={next} />
        )}
      </div>
    </div>
  )
}

/** Touche Entrée, rappelée sur le bouton principal (ordinateur seulement). */
function Kbd() {
  return <><Icon name="arrow" size={16} className="vg-kbd__ico" /><kbd className="vg-kbd" aria-label="ou touche Entrée">Entrée ↵</kbd></>
}

/** Fin d'une étape : on passe à la suite quand on veut, jamais tout seul. */
function Suite({ label, onGo }: { label: string; onGo: () => void }) {
  return (
    <div className="vg-next">
      <span className="vg-next__txt">{label}</span>
      <button type="button" className="btn btn--ink" data-enter onClick={onGo}>Continuer <Kbd /></button>
    </div>
  )
}

// ── 1. À propos : l'essentiel, puis les objets un par un.

/** Les cinq objets de la visite. Leurs textes viennent de la page À propos. */
const OBJETS = ['casque', 'voiture', 'clavier', 'livre', 'lapin'].map((id) => starterPack.find((o) => o.id === id)!)

function About({ say, next }: SceneProps) {
  const [sub, setSub] = useState<'id' | 'pack'>('id')
  const [k, setK] = useState(0)
  const n = OBJETS.length
  useEffect(() => { say('Hola ! Je suis Bola. Voici Xavier en trente secondes, puis cinq objets qui le racontent.', 'happy', 'bounce') }, [say])
  useEffect(() => { if (sub === 'pack') say('Chaque objet dit quelque chose de lui. Touchez un numéro, ou suivez-moi.', 'curious', 'nod') }, [sub, say])
  const it = OBJETS[k]
  const last = k === n - 1

  if (sub === 'id') return (
    <section className="vg-card vg-id">
      <p className="mono vg-k">À propos</p>
      <h2 className="vg-id__name">{site.name}</h2>
      <p className="vg-id__role">{site.role} · {site.fields}</p>
      <p className="vg-id__lead">{site.lead}</p>
      <dl className="vg-id__facts">
        <div><dt className="mono">Expérience</dt><dd>En conseil depuis septembre 2022</dd></div>
        <div><dt className="mono">Base</dt><dd>{site.city}</dd></div>
        <div><dt className="mono">Formation</dt><dd>CentraleSupélec, ESCP, Sorbonne Université</dd></div>
      </dl>
      <button type="button" className="btn btn--ink vg-go" data-enter onClick={() => setSub('pack')}>Voir ses cinq objets <Kbd /></button>
    </section>
  )

  return (
    <section className="vg-pack">
      <div className="vg-pack__photo">
        <img src={packUrl} alt="Ses objets posés à plat." />
        {OBJETS.map((s, i) => (
          <button key={s.id} type="button" className="pack__dot" aria-pressed={i === k} aria-label={s.name} style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => setK(i)}>{i + 1}</button>
        ))}
      </div>
      <div key={it.id} className="vg-card vg-pack__card swap">
        <p className="mono vg-k"><Icon name={it.icon} size={15} weight="duotone" /> {String(k + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · {it.tag}</p>
        <h3 className="vg-pack__t">{it.name}</h3>
        <p className="vg-pack__why">{it.why}</p>
        <button type="button" className="btn btn--ink vg-go" data-enter onClick={() => (last ? next() : setK(k + 1))}>
          {last ? 'Voir son projet phare' : 'Objet suivant'} <Kbd />
        </button>
      </div>
    </section>
  )
}

// ── 2. Le projet : l'essentiel en deux chiffres, puis la démo. Sans nom ni logo de client.

const PROJ_METRICS = [
  { value: '9', label: 'sources publiques citées' },
  { value: '5', label: 'expériences publiques à juger dans la démo' },
]

function Projet({ say, next }: SceneProps) {
  const { t } = useT()
  const p = getProject('electrification-flotte')!
  const [sub, setSub] = useState<'recap' | 'demo' | 'done'>('recap')
  useEffect(() => { say('Son projet phare. L’essentiel en deux chiffres, puis une démo.', 'proud', 'nod') }, [say])
  useEffect(() => { if (sub === 'demo') say('À vous : cinq vraies expériences. Ça a marché, ou ça a coincé ? Glissez la carte ou touchez votre réponse.', 'playful', 'bounce') }, [sub, say])
  const done = useCallback((score: number) => { setSub('done'); say(fill(t('{n} sur 5 ! Voici le bilan. Ensuite, un de ses outils gratuits.'), { n: score }), 'excited', 'spin') }, [say, t])

  if (sub === 'recap') return (
    <section className="vg-card vg-proj">
      <p className="mono vg-k">{p.sector}</p>
      <h2 className="vg-h">{p.title}</h2>
      <p className="vg-lede">{p.tagline}</p>
      <ul className="vg-metrics">
        {PROJ_METRICS.map((m) => <li key={m.label}><b>{m.value}</b><span>{m.label}</span></li>)}
      </ul>
      <button type="button" className="btn btn--ink vg-go" data-enter onClick={() => setSub('demo')}>Lancer la démo <Kbd /></button>
    </section>
  )
  return (
    <section className="vg-demo">
      <Fleet onDone={done} />
      {sub === 'done' && <Suite label="Suite : quel visuel choisir ?" onGo={next} />}
    </section>
  )
}

// ── 3. La ressource DataVis : trois questions, le visuel conseillé.

function Dataviz({ say, next }: SceneProps) {
  const [done, setDone] = useState(false)
  useEffect(() => { say('Il partage aussi ses outils. Celui-ci choisit le bon graphique en quelques questions. Essayez.', 'curious', 'nod') }, [say])
  const tour = useRef({ onDone: (ok: boolean) => { setDone(ok); if (ok) say('Voilà le graphique conseillé : quand l’utiliser, quand l’éviter. L’outil complet en compte 32.', 'approving', 'nod') } }).current
  return (
    <section className="vg-cc">
      <ChartChooser tour={tour} />
      {done && <Suite label="Suite : un article interactif" onGo={next} />}
    </section>
  )
}

// ── 4. L'article : l'ouverture, puis trois temps. Le constat, l'essai, le résultat.

const BASE = import.meta.env.BASE_URL
const ESSAIS = [
  { lieu: 'Smøla, Norvège', detail: 'Pale noire, 2020', v: 72 },
  { lieu: 'Cadix, Espagne', detail: 'Pale noire, 2026', v: 74 },
  { lieu: 'Hopefield, Afrique du Sud', detail: 'Bandes rouges, 2026', v: 83 },
  { lieu: 'Eemshaven, Pays-Bas', detail: 'Pale noire, 2025', v: 0 },
]
const REFS = [
  { t: 'May et al., 2020, Ecology and Evolution', u: 'https://doi.org/10.1002/ece3.6592' },
  { t: 'El Ruedo, Cadix, 2026, Ecology and Evolution', u: 'https://doi.org/10.1002/ece3.74017' },
  { t: 'Simmons et al., 2026, Scientific Reports', u: 'https://doi.org/10.1038/s41598-026-77065-9' },
  { t: 'Klop et al., 2025, Eemshaven', u: 'https://tethys.pnnl.gov/publications/onderzoek-zwarte-wiek-eemshaven' },
]

function Article({ say, next }: SceneProps) {
  const [sub, setSub] = useState<'une' | 'trio'>('une')
  const [st, setSt] = useState(1)
  const [painted, setPainted] = useState(false)
  const ok = useRef<HTMLButtonElement>(null)
  // Pale peinte : le focus sort de l'essai (iframe) pour qu'Entrée valide « OK ».
  useEffect(() => { if (painted) ok.current?.focus({ preventScroll: true }) }, [painted])
  const others = articles.filter((a) => a.slug !== 'impact-energie-vivant')

  useEffect(() => { say('Extrait de son article sur l’énergie et le vivant. Touchez la une pour l’ouvrir.', 'curious', 'nod') }, [say])
  useEffect(() => {
    if (sub !== 'trio') return
    if (st === 1) say('D’abord le constat : le pygargue ne voit pas toujours les pales.', 'curious', 'nod')
    if (st === 2) say('À vous : arrêtez le rotor, peignez une pale, relancez.', 'playful', 'bounce')
    if (st === 3) say('Voici ce que la recherche a mesuré. L’article complet vous attend à la fin de la visite.', 'happy', 'nod')
  }, [sub, st, say])
  const stRef = useRef(st); stRef.current = st
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'vivant:peint' || stRef.current !== 2) return
      setPainted(true)
      say('Une pale se détache ! Appuyez sur OK pour voir le résultat.', 'excited', 'spin')
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [say])

  if (sub === 'une') return (
    <section className="vg-une">
      <VivantPreview heading="h2" onOpen={() => setSub('trio')} />
    </section>
  )

  return (
    <section className={`vg-art3 is-st${st}`}>
      <div className={`vg-art3__col vg-card${st === 1 ? ' is-cur' : ''}`}>
        <figure className="vg-art3__photo">
          <img src={`${BASE}vivant/img/pygargue.webp`} alt="Pygargue à queue blanche en vol, un poisson dans les serres, au ras de l’eau." />
          <figcaption className="mono">Photographié en liberté, en Norvège. <a href="https://commons.wikimedia.org/wiki/File:White_tailed_eagle_raftsund_square_crop.jpg" target="_blank" rel="noreferrer">Christoph Müller, CC BY 4.0</a></figcaption>
        </figure>
        <p className="mono vg-k">1 · Le constat</p>
        <h2 className="vg-h">La pale invisible</h2>
        <p className="vg-art3__txt">Le pygargue repère un poisson depuis le ciel, mais il peut ne pas voir une pale lancée à 270 km/h : de près, les trois pales blanches se fondent en un disque presque transparent. À Smøla, en Norvège, une équipe a testé une idée simple. Peindre une seule pale en noir.</p>
        {st === 1 && <button type="button" className="btn btn--ink vg-go" data-enter onClick={() => setSt(2)}>Essayer <Kbd /></button>}
      </div>

      <div className={`vg-art3__col vg-art3__test${st === 2 ? ' is-cur' : ''}${st < 2 ? ' is-locked' : ''}`} aria-hidden={st < 2}>
        <p className="mono vg-k">2 · L’essai</p>
        {st >= 2 ? (
          <iframe className="vg-art3__frame" title="Peindre une pale d’éolienne" src={`${BASE}vivant/index.html?seul=pygargue`} />
        ) : (
          <div className="vg-art3__wait"><Icon name="lock" size={22} /> Lisez le constat, puis essayez</div>
        )}
        {st === 2 && (
          <div className="vg-art3__ok">
            <button ref={ok} type="button" className="btn btn--ink vg-go" data-enter disabled={!painted} onClick={() => setSt(3)}>OK, voir le résultat <Kbd /></button>
            {!painted && <button type="button" className="vg-skip mono" onClick={() => setSt(3)}>Passer l’essai</button>}
          </div>
        )}
      </div>

      <div className={`vg-art3__col vg-card${st === 3 ? ' is-cur' : ''}${st < 3 ? ' is-locked' : ''}`} aria-hidden={st < 3}>
        <p className="mono vg-k">3 · Le résultat</p>
        {st < 3 ? (
          <div className="vg-art3__wait"><Icon name="lock" size={22} /> Peignez la pale pour voir le résultat</div>
        ) : (
          <>
            <p className="vg-art3__cap">Oiseaux tués sous les éoliennes à pale contrastée, par rapport aux voisines restées blanches</p>
            <ul className="vg-bars">
              {ESSAIS.map((e) => (
                <li key={e.lieu}>
                  <span className="vg-bars__lbl"><b>{e.lieu}</b><small>{e.detail}</small></span>
                  <span className="vg-bars__bar">{e.v ? <><i style={{ width: `${e.v * 0.8}%` }} /><b>{`− ${e.v} %`}</b></> : <b className="is-nul">Aucun effet détecté</b>}</span>
                </li>
              ))}
            </ul>
            <p className="vg-art3__txt">Peinte au sol, avant le montage, la pale coûte peu à modifier. Une fois l’éolienne debout, l’opération devient chère.</p>
            <ol className="vg-art3__refs mono">{REFS.map((r) => <li key={r.u}><a href={r.u} target="_blank" rel="noreferrer">{r.t} ↗</a></li>)}</ol>
            <div className="vg-art3__more">
              <p className="mono vg-k">À lire après la visite</p>
              <p>L’article complet (onze autres espèces), et :</p>
              <ul>{others.map((a) => <li key={a.slug}><Icon name={a.icon} size={16} weight="duotone" /><b>{a.title}</b></li>)}</ul>
            </div>
            <button type="button" className="btn btn--ink vg-go" data-enter onClick={next}>Continuer <Kbd /></button>
          </>
        )}
      </div>
    </section>
  )
}

// ── 5. Contact : le formulaire du site, qui prépare un e-mail. La sortie est en haut.

function Contact({ say }: SceneProps) {
  useEffect(() => { say('Dernière étape. Écrivez votre message : le bouton ouvre l’e-mail déjà rédigé dans votre messagerie.', 'happy', 'bounce') }, [say])
  return (
    <section className="vg-contact">
      <h2 className="vg-contact__t">Écrivez-moi.</h2>
      <ContactForm onReady={() => say('Votre e-mail est prêt dans votre messagerie. Rien ne part tant que vous ne l’envoyez pas.', 'excited', 'spin')} />
    </section>
  )
}
