import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE } from 'react'
import { Link } from 'react-router-dom'
import { Sources } from '../components/Back'
import { Solar, type SolarName } from '../components/Solar'
import { useT } from '../lib/i18n'

type Kind = 'cv' | 'lettre'
type Side = 'avant' | 'apres'
/** Les documents d'Inès Garnier, candidate fictive, existent en français et en anglais. */
const src = (n: string, lang: string) => `${import.meta.env.BASE_URL}ressources-img/avant-apres/ines-${n}-${lang === 'fr' ? 'fr' : 'en'}.webp`
const W = 1905, H = 2694
const ALT = { cv: { avant: 'CV avant : page chargée, formules vagues', apres: 'CV après : une page claire, des faits précis' }, lettre: { avant: 'Lettre avant : page chargée, formules vagues', apres: 'Lettre après : une page claire, des faits précis' } }

const NUMS: Record<Kind, [string, string, string][]> = {
  cv: [['Qualités sans preuve', '6', '0'], ['Jauges', '8', '0'], ['Chiffres clés', '0', '4'], ['Métier dit en haut', 'Non', 'Oui']],
  lettre: [['Idées en gras', '0', '3'], ['Formules toutes faites', '12', '0'], ['Faits sur l’employeur', '0', '2'], ['Résultats précis', '0', '3']],
}
const TIPS: Record<Kind, { icon: SolarName; t: string; d: string; ex: string }[]> = {
  cv: [
    { icon: 'target', t: 'Dites ce que vous faites', d: 'Une phrase tout en haut, sans titre ronflant.', ex: 'Responsable logistique, stocks et transport' },
    { icon: 'chart', t: 'Chiffrez vos résultats', d: 'Ce que votre travail a changé, avant ce que vous deviez faire.', ex: 'Écarts de stock divisés par deux' },
    { icon: 'text', t: 'Parlez comme tout le monde', d: 'La première personne qui vous lit ne fait pas toujours votre métier.', ex: 'Livraisons à l’heure : de 88 à 96 %' },
    { icon: 'cup', t: 'Prouvez vos compétences', d: 'Une jauge à 90 % ne dit rien. Un exemple, si.', ex: 'Deuxième entrepôt ouvert en cinq mois' },
    { icon: 'doc', t: 'Montrez l’essentiel d’abord', d: 'Quatre chiffres et trois exemples se lisent avant tout le reste.', ex: 'Terminé, utilisé ou en déploiement' },
    { icon: 'scissors', t: 'Coupez', d: 'Âge, permis, vieux jobs d’été : si ça n’aide pas à décider, ça part.', ex: 'Trois projets montrés, pas dix' },
  ],
  lettre: [
    { icon: 'user', t: 'Commencez par une vraie envie', d: 'Une phrase que vous seul pouvez écrire, pas une formule.', ex: 'J’aime la logistique quand personne n’en parle' },
    { icon: 'cup', t: 'Une idée en gras par paragraphe', d: 'On ne lit parfois que ces phrases. Chacune annonce une preuve.', ex: 'J’ai déjà ouvert un deuxième entrepôt' },
    { icon: 'bulb', t: 'Racontez une leçon', d: 'Choisissez un détail que seul le terrain apprend.', ex: 'Ce n’est pas le camion qui retarde, c’est l’étiquette' },
    { icon: 'eye', t: 'Dites ce qui manque', d: 'Une limite annoncée rend le reste plus crédible.', ex: 'Je n’ai pas encore géré de produits frais' },
    { icon: 'mail', t: 'Écrivez pour une seule entreprise', d: 'Si la lettre peut partir ailleurs, elle est à refaire.', ex: 'En septembre, vous ouvrez un deuxième entrepôt' },
    { icon: 'chat', t: 'Proposez la suite', d: 'Finissez par quelque chose à voir ou à discuter.', ex: 'Vous montrer le plan de déménagement' },
  ],
}
const XP: { icon: SolarName; t: string; d: string }[] = [
  { icon: 'users', t: '3 ans avec l’association Socrate', d: 'Des élèves en difficulté, du primaire au collège, jusqu’au brevet' },
  { icon: 'cap', t: '3 ans auprès d’étudiants', d: 'Plus de 20 accompagnés, avec des admis à Polytechnique, Centrale, HEC, l’ENS et Cambridge' },
  { icon: 'case', t: '1 an avec de jeunes diplômés', d: 'Leur CV, leur lettre et leur premier emploi' },
  { icon: 'chat', t: 'Et côté recruteur', d: 'Je fais passer des entretiens de motivation, je lis des CV et des lettres' },
]

/** Le CV du test, sur toute la hauteur de l'écran. */
function Flash({ side, left, clock, stop }: { side: Side; left: number; clock: string; stop: () => void }) {
  const { t, lang } = useT()
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => { dlg.current?.showModal() }, [])
  return (
    <dialog ref={dlg} className="flash" aria-label={t('Un CV montré sept secondes')} onCancel={stop}>
      <div className="flash__in">
        <img src={src(`cv-${side}`, lang)} width={W} height={H} alt={t('Un CV montré sept secondes')} draggable={false} />
        <b className="t7__clock" data-no-tr>{clock}</b><i className="t7__bar" style={{ '--p': left / SEC } as CSSProperties} />
      </div>
    </dialog>
  )
}

/* ───────── Le test des 7,4 secondes ───────── */
const QUIZ: [string, string[], number][] = [
  ['Quel est son métier ?', ['Vendeuse', 'Responsable logistique', 'Comptable', 'Je ne sais pas'], 1],
  ['Depuis combien de temps ?', ['Deux ans', 'Quinze ans', 'Huit ans', 'Je ne sais pas'], 2],
  ['Un résultat concret ?', ['Un entrepôt ouvert en cinq mois', 'Un club relancé', 'Un logiciel créé', 'Je ne sais pas'], 0],
]
const SEC = 7.4

function Test() {
  const { lang } = useT()
  const [side, setSide] = useState<Side>('avant')
  const [st, setSt] = useState<'idle' | 'show' | 'end' | number>('idle')
  const [left, setLeft] = useState(SEC)
  const [pts, setPts] = useState(0)
  const [score, setScore] = useState<Partial<Record<Side, number>>>({})
  const all = score.avant !== undefined && score.apres !== undefined
  useEffect(() => { for (const s of ['cv-avant', 'cv-apres']) new Image().src = src(s, lang) }, [lang])
  useEffect(() => {
    if (st !== 'show') return
    const t0 = performance.now()
    const id = window.setInterval(() => {
      const l = SEC - (performance.now() - t0) / 1000
      if (l <= 0) { window.clearInterval(id); setSt(0) } else setLeft(l)
    }, 50)
    return () => window.clearInterval(id)
  }, [st])
  const go = () => {
    if (all) setScore({})
    setSide(all || score.avant === undefined ? 'avant' : 'apres'); setPts(0); setLeft(SEC); setSt('show')
  }
  const answer = (o: number) => {
    const q = st as number, p = pts + (o === QUIZ[q][2] ? 1 : 0)
    setPts(p)
    if (q + 1 < QUIZ.length) setSt(q + 1)
    else { setScore((s) => ({ ...s, [side]: p })); setSt('end') }
  }
  const sec = (n: number) => { const s = n.toFixed(1); return lang === 'en' ? s : s.replace('.', ',') }
  return (
    <section className="t7" aria-labelledby="t7">
      <div className="t7__txt">
        <h2 id="t7">Le test des 7,4 secondes</h2>
        <p>C’est le temps moyen passé par les recruteurs sur un CV, au premier regard.</p>
        <small>Étude Ladders, 2018</small>
        <ul className="t7__sc" aria-live="polite">
          {(['avant', 'apres'] as Side[]).map((s) => <li key={s} className={score[s] !== undefined ? 'is-done' : side === s && st !== 'idle' ? 'is-cur' : ''}><span>{s === 'avant' ? 'CV d’avant' : 'CV d’après'}</span><b data-no-tr>{score[s] ?? '?'} / 3</b></li>)}
        </ul>
      </div>
      <div className="t7__stage">
        {st === 'show' ? (
          <Flash side={side} left={left} clock={sec(left)} stop={() => setSt('idle')} />
        ) : typeof st === 'number' ? (
          <div className="t7__q" key={st}><small data-no-tr>{st + 1} / 3</small><b>{QUIZ[st][0]}</b>{QUIZ[st][1].map((o, i) => <button key={o} type="button" onClick={() => answer(i)}>{o}</button>)}</div>
        ) : st === 'end' ? (
          <div className="t7__c"><strong data-no-tr>{pts} / 3</strong><p>{all ? 'Même personne, même parcours. Seule la page a changé.' : 'Au tour du CV d’après.'}</p><button type="button" className="btn btn--ink" onClick={go}>{all ? 'Recommencer' : 'Lancer le CV d’après'}</button></div>
        ) : (
          <div className="t7__c"><strong data-no-tr>{sec(SEC)} s</strong><p>Regardez le CV, retenez les infos clés, puis répondez à 3 questions</p><button type="button" className="btn btn--ink" onClick={go}>Lancer le CV</button></div>
        )}
      </div>
    </section>
  )
}

/* ───────── Le comparateur ───────── */
function Slider({ kind, x, setX, onBig }: { kind: Kind; x: number; setX: (n: number) => void; onBig: () => void }) {
  const { t, lang } = useT()
  const box = useRef<HTMLDivElement>(null), from = useRef<{ x: number; moved: boolean } | null>(null)
  const [drag, setDrag] = useState(false)
  const at = (e: PE) => { const r = box.current!.getBoundingClientRect(); return Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)) }
  return (
    <div className={`cmp${drag ? ' is-drag' : ''}`} ref={box} style={{ '--x': `${x}%` } as CSSProperties}
      onPointerDown={(e) => { from.current = { x: e.clientX, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { const f = from.current; if (!f) return; if (!f.moved && Math.abs(e.clientX - f.x) < 6) return; f.moved = true; setDrag(true); setX(at(e)) }}
      onPointerUp={(e) => { const f = from.current; from.current = null; setDrag(false); if (f && !f.moved) setX(x > 99 ? 0 : x < 1 ? 100 : at(e) < x ? 100 : 0) }}
      onPointerCancel={() => { from.current = null; setDrag(false) }}>
      <img src={src(`${kind}-apres`, lang)} width={W} height={H} alt={t(ALT[kind].apres)} draggable={false} />
      <img src={src(`${kind}-avant`, lang)} width={W} height={H} alt={t(ALT[kind].avant)} draggable={false} className="cmp__old" />
      <span className="cmp__bar" aria-hidden="true"><i><svg viewBox="0 0 22 14" width="22" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 1 1 7l6 6M15 1l6 6-6 6" /></svg></i></span>
      <input type="range" min={0} max={100} value={Math.round(x)} onChange={(e) => setX(+e.target.value)} aria-label={t('Comparer avant et après')} />
      <div className="cmp__sides" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" aria-pressed={x > 99} onClick={() => setX(100)}>Avant</button>
        <button type="button" aria-pressed={x < 1} onClick={() => setX(0)}>Après</button>
      </div>
      <button type="button" className="cmp__big" aria-label={t('Agrandir')} title={t('Agrandir')} onPointerDown={(e) => e.stopPropagation()} onClick={onBig}>
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3h5v5M17 3l-6 6M8 17H3v-5M3 17l6-6" /></svg>
      </button>
    </div>
  )
}

/** Vue agrandie : deux doigts pour zoomer, un doigt pour se déplacer, la molette sur ordinateur. */
function Zoom({ kind, side, setSide, close }: { kind: Kind; side: Side; setSide: (s: Side) => void; close: () => void }) {
  const { t, lang } = useT()
  const dlg = useRef<HTMLDialogElement>(null), box = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null)
  const v = useRef({ s: 1, x: 0, y: 0 }), pts = useRef(new Map<number, { x: number; y: number }>()), tap = useRef(0), still = useRef(true)
  const draw = (soft = false) => {
    const b = box.current!, i = img.current!, w = i.offsetWidth, h = i.offsetHeight, o = v.current
    o.s = Math.min(4, Math.max(1, o.s))
    const mx = Math.max(0, (w * o.s - b.clientWidth) / 2), my = Math.max(0, (h * o.s - b.clientHeight) / 2)
    o.x = Math.min(mx, Math.max(-mx, o.x)); o.y = Math.min(my, Math.max(-my, o.y))
    i.style.transition = soft ? 'transform .3s cubic-bezier(.22,1,.36,1)' : 'none'
    i.style.transform = `translate(${o.x}px, ${o.y}px) scale(${o.s})`
  }
  const zoomAt = (cx: number, cy: number, k: number, soft = false) => {
    const b = box.current!.getBoundingClientRect(), o = v.current, s = Math.min(4, Math.max(1, o.s * k)), px = cx - b.left - b.width / 2, py = cy - b.top - b.height / 2
    o.x = px - (px - o.x) * (s / o.s); o.y = py - (py - o.y) * (s / o.s); o.s = s; draw(soft)
  }
  useEffect(() => {
    dlg.current?.showModal()
    const b = box.current!
    const wheel = (e: WheelEvent) => { e.preventDefault(); if (e.ctrlKey || v.current.s === 1 || !e.shiftKey) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018))) }
    b.addEventListener('wheel', wheel, { passive: false })
    return () => b.removeEventListener('wheel', wheel)
  }, [])
  const mid = () => { const [a, b] = [...pts.current.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } }
  return (
    <dialog ref={dlg} className="zoom" aria-label={t('Document en grand')} onClose={close} onCancel={close}>
      <div className="zoom__bar">
        <div className="duo">{(['avant', 'apres'] as Side[]).map((s) => <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)}>{s === 'avant' ? 'Avant' : 'Après'}</button>)}</div>
        <button type="button" className="zoom__x" aria-label={t('Fermer')} onClick={() => dlg.current?.close()}><svg viewBox="0 0 20 20" width="20" height="20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16" /></svg></button>
      </div>
      <div className="zoom__in" ref={box} data-lenis-prevent
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); still.current = !pts.current.size; pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }) }}
        onPointerMove={(e) => {
          const p = pts.current, old = p.get(e.pointerId)
          if (!old) return
          if (Math.hypot(e.clientX - old.x, e.clientY - old.y) > 3) still.current = false
          if (p.size === 2) { const a = mid(); p.set(e.pointerId, { x: e.clientX, y: e.clientY }); const b = mid(); v.current.x += b.x - a.x; v.current.y += b.y - a.y; zoomAt(b.x, b.y, b.d / Math.max(1, a.d)) }
          else { v.current.x += e.clientX - old.x; v.current.y += e.clientY - old.y; p.set(e.pointerId, { x: e.clientX, y: e.clientY }); draw() }
        }}
        onPointerUp={(e) => { pts.current.delete(e.pointerId); if (!still.current) return; const n = performance.now(); if (n - tap.current < 300 && !pts.current.size) { if (v.current.s > 1.2) { v.current = { s: 1, x: 0, y: 0 }; draw(true) } else zoomAt(e.clientX, e.clientY, 2.5, true); tap.current = 0 } else tap.current = n }}
        onPointerCancel={(e) => { pts.current.delete(e.pointerId) }}>
        <img ref={img} src={src(`${kind}-${side}`, lang)} width={W} height={H} alt={t(ALT[kind][side])} draggable={false} />
      </div>
    </dialog>
  )
}

export default function BeforeAfter() {
  const [kind, setKind] = useState<Kind>('cv')
  const [x, setX] = useState(50)
  const [big, setBig] = useState(false)
  const [side, setSide] = useState<Side>('apres')
  return (
    <div className="bfa">
      <Test />

      <section className="bfa__cmp" aria-labelledby="bfa-1">
        <div className="bfa__side">
          <h2 id="bfa-1">Même parcours, deux pages</h2>
          <p>Inès Garnier est une candidate fictive.</p>
          <div className="duo" role="group" aria-label="Document">
            <button type="button" aria-pressed={kind === 'cv'} onClick={() => setKind('cv')}><Solar name="doc" size={21} />CV</button>
            <button type="button" aria-pressed={kind === 'lettre'} onClick={() => setKind('lettre')}><Solar name="mail" size={21} />Lettre</button>
          </div>
          <table className="bfa__nums">
            <thead><tr><th scope="col"><span className="sr-only">Critère</span></th><th scope="col">Avant</th><th scope="col">Après</th></tr></thead>
            <tbody>{NUMS[kind].map(([n, a, b]) => <tr key={n}><th scope="row">{n}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
        </div>
        <Slider kind={kind} x={x} setX={setX} onBig={() => { setSide(x > 50 ? 'avant' : 'apres'); setBig(true) }} />
      </section>

      <section aria-labelledby="bfa-2">
        <h2 id="bfa-2">{kind === 'cv' ? 'Les bons réflexes pour un CV' : 'Les bons réflexes pour une lettre'}</h2>
        <ul className="bfa__tips">{TIPS[kind].map((p) => <li key={p.t}><Solar name={p.icon} size={34} /><h3>{p.t}</h3><p>{p.d}</p><em>{p.ex}</em></li>)}</ul>
      </section>

      <section aria-labelledby="bfa-3">
        <h2 id="bfa-3">Pourquoi m’écouter</h2>
        <ul className="bfa__xp">{XP.map((p) => <li key={p.t}><Solar name={p.icon} size={30} /><div><b>{p.t}</b><span>{p.d}</span></div></li>)}</ul>
      </section>

      <section className="bfa__end">
        <h2>À vous de jouer.</h2>
        <Link to="/ressources" className="btn">Voir les autres ressources</Link>
      </section>

      <Sources>
        <p>Les 7,4 secondes viennent d’une étude de Ladders de 2018, qui a suivi le regard de recruteurs. <a href="https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-74-seconds/541582/" target="_blank" rel="noreferrer">Le résumé de HR Dive</a></p>
        <p>Inès Garnier et les entreprises citées sont inventées. Les versions d’avant sont écrites exprès pour l’exemple. Les conseils croisent mon expérience et les pratiques de recruteurs en ressources humaines.</p>
        <p>Dans le test, les questions sont les mêmes les deux fois : le second passage est donc un peu plus facile.</p>
      </Sources>
      {big && <Zoom kind={kind} side={side} setSide={setSide} close={() => setBig(false)} />}
    </div>
  )
}
