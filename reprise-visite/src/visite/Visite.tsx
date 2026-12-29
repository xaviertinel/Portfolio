import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { createAvatar, type AvatarController } from '@bible-strong/avatar-web'
import strobi from '../data/strobi.avatar.json'
import { site } from '../data/site'
import { getProject } from '../data/projects'
import { articles } from '../data/articles'
import { starterPack } from '../data/starterpack'
import { packUrl } from '../lib/assets'
import { lockScroll } from '../lib/motion'
import { Icon } from '../components/Icon'
import { OrgLogo, PackLogos } from '../components/Logos'
import { VivantPreview } from '../components/VivantPreview'
import { ContactPanel } from '../components/ContactPanel'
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
//  sortie, cinq étapes qui s'enchaînent seules quand l'étape est finie.
//  Mode jeu : un mini-jeu avant chaque étape. Bola guide en haut ; la
//  discussion du coin est masquée pendant la visite. Entrée fait
//  avancer, rien n'avance tout seul. Fin : contact, puis navigation libre.
// ────────────────────────────────────────────────────────────────

export type VisiteOpts = { jeu: boolean }
const EVT = 'xt:visite'
export function startVisite(o: VisiteOpts) { window.dispatchEvent(new CustomEvent(EVT, { detail: o })) }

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

export function Visite() {
  const [opts, setOpts] = useState<VisiteOpts | null>(null)
  const [ch, setCh] = useState(0)
  const [phase, setPhase] = useState<'game' | 'page'>('page')
  const [lost, setLost] = useState(false)
  const [round, setRound] = useState(0)
  const [line, setLine] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLSpanElement>(null)
  const bot = useRef<AvatarController | null>(null)
  const calm = useRef(0)

  useEffect(() => {
    const on = (e: Event) => {
      const o = (e as CustomEvent<VisiteOpts>).detail
      setOpts(o); setCh(0); setLost(false); setPhase(o.jeu ? 'game' : 'page')
    }
    window.addEventListener(EVT, on)
    return () => window.removeEventListener(EVT, on)
  }, [])

  // Visite ouverte : la page derrière ne bouge plus, l'en-tête et les éléments flottants disparaissent.
  const open = !!opts
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const h = document.documentElement
    h.classList.add('is-visite')
    box.current?.focus({ preventScroll: true })
    return () => { lockScroll(false); h.classList.remove('is-visite') }
  }, [open])

  useEffect(() => {
    if (!open || !stage.current) return
    try { bot.current = createAvatar(stage.current, { character: strobi, state: 'happy', size: '100%', followPointer: false, ariaLabel: 'Bola' }) } catch { bot.current = null }
    return () => { bot.current?.destroy(); bot.current = null; window.clearTimeout(calm.current) }
  }, [open])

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
    setPhase(opts?.jeu ? 'game' : 'page')
    setCh(ch + 1)
  }, [ch, opts?.jeu])

  const finish = () => { setOpts(null); window.dispatchEvent(new CustomEvent('xt:chat-close')) }
  const CONTACT = CHAPS.length - 1
  const toContact = useCallback(() => { body.current?.scrollTo({ top: 0 }); setLost(false); setPhase('page'); setCh(CONTACT) }, [CONTACT])

  // Entrée fait avancer : elle déclenche le bouton principal visible (marqué data-enter),
  // même si le focus est resté sur un autre bouton (un numéro d'objet, par exemple).
  useEffect(() => {
    if (!open) return
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target instanceof Element ? e.target : null
      if (t?.closest('input, textarea, select, [contenteditable], a')) return
      // Un bouton qui a son action propre la garde ; seuls les numéros d'objet passent la main.
      const own = t?.closest('button')
      // Numéro d'objet cliqué à la souris : Entrée avance ; atteint au clavier (Tab), il garde son action.
      if (own && !own.hasAttribute('data-enter') && !(own.matches('.pack__dot') && !own.matches(':focus-visible'))) return
      const all = box.current?.querySelectorAll<HTMLButtonElement>('[data-enter]:not(:disabled)')
      const b = all?.[all.length - 1]
      if (!b || (t && t.closest('button') === b)) return
      e.preventDefault(); b.click()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [open])

  // Jeu : réussi, on passe à la page ; raté, on rejoue ou on passe.
  const end = useCallback((won: boolean) => {
    if (won) { say('Bravo ! Je vous montre la suite.', 'excited', 'spin'); window.setTimeout(() => setPhase('page'), 1300) }
    else { setLost(true); say('Presque ! On remet ça, ou on passe ?', 'confused', 'bounce') }
  }, [say])
  const unlock = useCallback(() => { say('Palier atteint, bravo !', 'excited', 'spin'); window.setTimeout(() => setPhase('page'), 1500) }, [say])

  useEffect(() => {
    if (open && phase === 'game') say(`Jeu ${ch + 1} sur 5 : ${GAMES[CHAPS[ch].id].name}. Réussissez-le pour découvrir la suite.`, 'playful', 'nod')
  }, [open, phase, ch, round, say])

  if (!opts) return null
  const C = CHAPS[ch]
  const G = GAMES[C.id].C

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
          <button type="button" className="vg__exit" onClick={finish}>Terminer la visite <span className="vg__exit-more">et explorer le site</span> <Icon name="arrow" size={16} /></button>
        )}
      </header>

      <div className="vg__say">
        <span className="vg__bot" ref={stage} aria-hidden="true" />
        <div className="vg__bubble">
          <p aria-live="polite">{line}</p>
        </div>
      </div>

      <div ref={body} className="vg__body" data-lenis-prevent>
        {phase === 'game' ? (
          <div className="vg__game duel">
            <G key={`${ch}-${round}`} say={say} end={end} unlock={unlock} />
            {lost && (
              <div className="vg__lost">
                <button type="button" className="btn btn--ink" onClick={() => { setLost(false); setRound((r) => r + 1) }}>Rejouer</button>
                <button type="button" className="btn btn--line" onClick={() => { setLost(false); setPhase('page') }}>Passer ce jeu</button>
              </div>
            )}
          </div>
        ) : C.id === 'contact' ? (
          <Contact say={say} next={finish} />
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

function About({ say, next }: SceneProps) {
  const [sub, setSub] = useState<'id' | 'pack'>('id')
  const [k, setK] = useState(0)
  const n = starterPack.length
  useEffect(() => { say('Hola ! Je suis Bola. Voici Xavier en trente secondes, puis cinq objets qui le racontent.', 'happy', 'bounce') }, [say])
  useEffect(() => { if (sub === 'pack') say('Chaque objet dit quelque chose de lui. Touchez un numéro, ou suivez-moi.', 'curious', 'nod') }, [sub, say])
  const it = starterPack[k]
  const last = k === n - 1

  if (sub === 'id') return (
    <section className="vg-card vg-id">
      <p className="mono vg-k">À propos</p>
      <h2 className="vg-id__name">{site.name}</h2>
      <p className="vg-id__role">Ingénieur créatif</p>
      <p className="vg-id__lead">Je travaille là où la stratégie rencontre la donnée. Depuis 2022, 11 missions de conseil pour 7 grands acteurs de l’énergie et du transport, après un poste de data scientist à la R&amp;D d’EDF.</p>
      <dl className="vg-id__facts">
        <div><dt className="mono">Expérience</dt><dd>5 ans, dont 4 en R&amp;D et en recherche</dd></div>
        <div><dt className="mono">Base</dt><dd>Paris, mobile</dd></div>
        <div><dt className="mono">Formation</dt><dd className="vg-id__schools"><OrgLogo id="centralesupelec" size={24} className="is-color" link={false} /></dd></div>
      </dl>
      <button type="button" className="btn btn--ink vg-go" data-enter onClick={() => setSub('pack')}>Voir ses cinq objets <Kbd /></button>
    </section>
  )

  return (
    <section className="vg-pack">
      <div className="vg-pack__photo">
        <img src={packUrl} alt="Ses objets posés à plat." />
        {starterPack.map((s, i) => (
          <button key={s.id} type="button" className="pack__dot" aria-pressed={i === k} aria-label={s.name} style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => setK(i)}>{i + 1}</button>
        ))}
      </div>
      <div key={it.id} className="vg-card vg-pack__card swap">
        <p className="mono vg-k"><Icon name={it.icon} size={15} weight="duotone" /> {String(k + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · {it.tag}</p>
        <h3 className="vg-pack__t">{it.name}</h3>
        <p className="vg-pack__why">{it.why}</p>
        <PackLogos it={it} />
        <button type="button" className="btn btn--ink vg-go" data-enter onClick={() => (last ? next() : setK(k + 1))}>
          {last ? 'Voir son projet phare' : 'Objet suivant'} <Kbd />
        </button>
      </div>
    </section>
  )
}

// ── 2. Le projet de recherche (CIR) : le récapitulatif, puis la démo.

const PROJ_METRICS = [
  { value: '60+', label: 'expérimentations analysées' },
  { value: '3 ans', label: 'de recherche (CIR)' },
]

function Projet({ say, next }: SceneProps) {
  const p = getProject('electrification-flotte')!
  const [sub, setSub] = useState<'recap' | 'demo' | 'done'>('recap')
  useEffect(() => { say('Son projet le plus long. L’essentiel en deux chiffres, puis une démo.', 'proud', 'nod') }, [say])
  useEffect(() => { if (sub === 'demo') say('À vous : cinq vraies expériences. Ça a marché, ou ça a coincé ? Glissez la carte ou cliquez sur un côté.', 'playful', 'bounce') }, [sub, say])
  const done = useCallback((score: number) => { setSub('done'); say(`${score} sur 5 ! Voici le bilan. Ensuite, un de ses outils gratuits.`, 'excited', 'spin') }, [say])

  if (sub === 'recap') return (
    <section className="vg-card vg-proj">
      <p className="mono vg-k">{p.year}</p>
      <h2 className="vg-h">{p.title}</h2>
      <p className="vg-lede">Passer des véhicules utilitaires à l’électrique sans retarder une seule intervention : ce qui marche vraiment, testé sur le terrain.</p>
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
  const tour = useRef({ onDone: () => { setDone(true); say('Voilà le graphique conseillé, avec ses réglages. L’outil complet en compte 32.', 'approving', 'nod') } }).current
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
]
const REFS = [
  { t: 'May et al., 2020, Ecology and Evolution', u: 'https://doi.org/10.1002/ece3.6592' },
  { t: 'El Ruedo, Cadix, 2026, Ecology and Evolution', u: 'https://doi.org/10.1002/ece3.74017' },
  { t: 'Simmons et al., 2026, Scientific Reports', u: 'https://doi.org/10.1038/s41598-026-77065-9' },
]

function Article({ say, next }: SceneProps) {
  const [sub, setSub] = useState<'une' | 'trio'>('une')
  const [st, setSt] = useState(1)
  const [painted, setPainted] = useState(false)
  const cols = useRef<(HTMLDivElement | null)[]>([])
  const ok = useRef<HTMLButtonElement>(null)
  // Pale peinte : le focus sort de l'essai (iframe) pour qu'Entrée valide « OK ».
  useEffect(() => { if (painted) ok.current?.focus({ preventScroll: true }) }, [painted])
  const others = articles.filter((a) => a.slug !== 'impact-energie-vivant')

  useEffect(() => { say('Extrait de son article sur l’énergie et le vivant. Cliquez sur la une pour l’ouvrir.', 'curious', 'nod') }, [say])
  useEffect(() => {
    if (sub !== 'trio') return
    if (st === 1) say('D’abord le constat : le pygargue ne voit pas toujours les pales.', 'curious', 'nod')
    if (st === 2) say('À vous : arrêtez le rotor, peignez une pale, relancez.', 'playful', 'bounce')
    if (st === 3) say('Voici ce que la recherche a mesuré. L’article complet vous attend à la fin de la visite.', 'happy', 'nod')
    // Sur téléphone, les trois temps s'empilent : on amène le nouveau à l'écran.
    const el = cols.current[st - 1]
    if (st > 1 && el && window.matchMedia('(max-width: 900px)').matches) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [sub, st, say])
  const stRef = useRef(st); stRef.current = st
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'vivant:peint' || stRef.current !== 2) return
      setPainted(true)
      say('Une pale se détache ! Cliquez sur OK pour voir le résultat.', 'excited', 'spin')
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [say])

  if (sub === 'une') return (
    <section className="vg-une">
      <VivantPreview heading="h2" onOpen={() => setSub('trio')} />
    </section>
  )

  const col = (i: number) => (el: HTMLDivElement | null) => { cols.current[i] = el }
  return (
    <section className={`vg-art3 is-st${st}`}>
      <div ref={col(0)} className={`vg-art3__col vg-card${st === 1 ? ' is-cur' : ''}`}>
        <figure className="vg-art3__photo">
          <img src={`${BASE}vivant/img/pygargue.webp`} alt="Pygargue à queue blanche en vol, un poisson dans les serres, au ras de l’eau." />
          <figcaption className="mono">Photographié en liberté, en Norvège. <a href="https://commons.wikimedia.org/wiki/File:White_tailed_eagle_raftsund_square_crop.jpg" target="_blank" rel="noreferrer">Christoph Müller, CC BY 4.0</a></figcaption>
        </figure>
        <p className="mono vg-k">1 · Le constat</p>
        <h2 className="vg-h">La pale invisible</h2>
        <p className="vg-art3__txt">Le pygargue repère un poisson depuis le ciel, mais il peut ne pas voir une pale lancée à 270 km/h : de près, les trois pales blanches se fondent en un disque presque transparent. À Smøla, en Norvège, une équipe a testé une idée simple. Peindre une seule pale en noir.</p>
        {st === 1 && <button type="button" className="btn btn--ink vg-go" data-enter onClick={() => setSt(2)}>Essayer <Kbd /></button>}
      </div>

      <div ref={col(1)} className={`vg-art3__col vg-art3__test${st === 2 ? ' is-cur' : ''}${st < 2 ? ' is-locked' : ''}`} aria-hidden={st < 2}>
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

      <div ref={col(2)} className={`vg-art3__col vg-card${st === 3 ? ' is-cur' : ''}${st < 3 ? ' is-locked' : ''}`} aria-hidden={st < 3}>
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
                  <span className="vg-bars__bar"><i style={{ width: `${e.v}%` }} /><b>− {e.v} %</b></span>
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

// ── 5. Contact : plein écran, le message part d'un clic. La sortie est en haut.

function Contact({ say }: SceneProps) {
  useEffect(() => { say('Dernière étape. Choisissez un message tout prêt ou écrivez le vôtre : il part directement dans sa boîte mail.', 'happy', 'bounce') }, [say])
  return (
    <section className="vg-contact">
      <ContactPanel compact onSent={() => say('Message envoyé ! Il répond sous 48 h.', 'excited', 'spin')} />
    </section>
  )
}
