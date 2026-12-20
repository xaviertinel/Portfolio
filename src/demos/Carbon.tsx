import { useEffect, useRef, useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { fmt } from '../lib/util'
import { reduced } from '../lib/motion'

// ────────────────────────────────────────────────────────────────
//  Mini bilan carbone personnel, en cinq questions.
//  Ordres de grandeur annuels, par personne, tirés des facteurs ADEME
//  (Impact CO2, Base Empreinte) et de la démarche de Nos Gestes Climat
//  et de MyCO2 (Carbone 4). Volontairement simplifié.
// ────────────────────────────────────────────────────────────────

type Opt = { label: string; hint: string; icon: IconName; t: number }
type Q = { id: string; cat: string; icon: IconName; color: string; q: string; opts: Opt[]; lever: (from: Opt) => string }

const QS: Q[] = [
  {
    id: 'move', cat: 'Déplacements', icon: 'car', color: '#2f6fd6', q: 'Au quotidien, vous vous déplacez surtout…',
    opts: [
      { label: 'En voiture essence ou diesel', hint: 'environ 12 000 km par an', icon: 'car', t: 2.6 },
      { label: 'En voiture électrique', hint: 'même distance', icon: 'plug', t: 1.2 },
      { label: 'En bus, métro, train', hint: 'transports en commun', icon: 'train', t: 0.3 },
      { label: 'À vélo ou à pied', hint: 'presque rien', icon: 'bike', t: 0.05 },
    ],
    lever: () => 'Remplacer la voiture par le vélo ou les transports en commun pour les trajets du quotidien',
  },
  {
    id: 'fly', cat: 'Avion', icon: 'plane', color: '#7a5af0', q: 'En avion, sur une année ordinaire…',
    opts: [
      { label: 'Je ne prends pas l’avion', hint: '', icon: 'home', t: 0 },
      { label: 'Un aller-retour en Europe', hint: 'Paris–Barcelone, par exemple', icon: 'plane', t: 0.4 },
      { label: 'Un long-courrier', hint: 'Paris–New York, aller-retour', icon: 'globe', t: 1.8 },
      { label: 'Plusieurs long-courriers', hint: 'deux ou plus', icon: 'globe', t: 4 },
    ],
    lever: () => 'Remplacer un long-courrier par des vacances accessibles en train',
  },
  {
    id: 'eat', cat: 'Alimentation', icon: 'bread', color: '#d8892b', q: 'Dans votre assiette…',
    opts: [
      { label: 'Végétarien', hint: '0,5 kg de CO₂e par repas', icon: 'leaf', t: 1 },
      { label: 'Surtout de la viande blanche', hint: 'poulet : 1,6 kg par repas', icon: 'bread', t: 1.8 },
      { label: 'Du bœuf une ou deux fois par semaine', hint: '', icon: 'bread', t: 2.4 },
      { label: 'Du bœuf presque tous les jours', hint: 'bœuf : 7,3 kg par repas', icon: 'flame', t: 3.8 },
    ],
    lever: () => 'Remplacer le bœuf par de la volaille ou des plats végétariens',
  },
  {
    id: 'home', cat: 'Logement', icon: 'home', color: '#d23c3c', q: 'Votre logement est chauffé…',
    opts: [
      { label: 'À l’électricité ou par pompe à chaleur', hint: 'électricité française peu carbonée', icon: 'bolt', t: 0.9 },
      { label: 'Au bois ou par un réseau de chaleur', hint: '', icon: 'tree', t: 0.8 },
      { label: 'Au gaz', hint: '', icon: 'flame', t: 1.9 },
      { label: 'Au fioul', hint: '', icon: 'factory', t: 2.6 },
    ],
    lever: () => 'Remplacer la chaudière gaz ou fioul par une pompe à chaleur',
  },
  {
    id: 'buy', cat: 'Achats', icon: 'cart', color: '#138a43', q: 'Vêtements, écrans, meubles : vous achetez…',
    opts: [
      { label: 'Peu, et souvent d’occasion', hint: '', icon: 'recycle', t: 0.6 },
      { label: 'Normalement', hint: '', icon: 'cart', t: 1.1 },
      { label: 'Souvent du neuf', hint: '', icon: 'box', t: 1.8 },
      { label: 'J’adore les nouveautés high-tech', hint: 'la fabrication domine', icon: 'mobile', t: 2.4 },
    ],
    lever: () => 'Acheter moins et d’occasion, garder ses appareils plus longtemps',
  },
]
const SERVICES = 1.3 // santé, éducation, routes : la part commune à tous
const AVG = 9
const GOAL = 2
const NY = 1.8

function profile(parts: { q: Q; t: number }[], total: number) {
  if (total <= 4.5) return { title: 'Déjà sobre', line: 'Vous êtes bien en dessous de la moyenne française. La marche vers 2 tonnes dépend surtout, maintenant, de ce qui ne dépend pas de vous : électricité, services publics, industrie.' }
  const top = [...parts].sort((a, b) => b.t - a.t)[0]
  const map: Record<string, { title: string; line: string }> = {
    move: { title: 'Accro à la voiture', line: 'Votre voiture pèse plus que tout le reste : c’est le premier levier.' },
    fly: { title: 'Toujours dans les airs', line: 'Quelques heures de vol pèsent plus qu’une année de repas : l’avion est votre grand poste.' },
    eat: { title: 'Team grillades', line: 'Votre assiette domine : le bœuf émet environ quatorze fois plus qu’un repas végétarien.' },
    home: { title: 'Cocon bien chauffé', line: 'Le chauffage fossile fait l’essentiel de votre bilan.' },
    buy: { title: 'Toujours à la page', line: 'Ce que vous achetez a déjà émis avant d’arriver chez vous : c’est la fabrication qui compte.' },
  }
  return map[top.q.id]
}

function useCount(target: number, ms = 1200) {
  const [v, setV] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    if (reduced()) { setV(target); from.current = target; return }
    const a = from.current, t0 = performance.now()
    let raf = 0
    const tick = () => { const p = Math.min(1, (performance.now() - t0) / ms), e = 1 - (1 - p) ** 3; setV(a + (target - a) * e); if (p < 1) raf = requestAnimationFrame(tick); else from.current = target }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); from.current = target }
  }, [target, ms])
  return v
}

export default function Carbon() {
  const [step, setStep] = useState(-1)
  const [ans, setAns] = useState<Record<string, number>>({})
  const sum = QS.reduce((a, q) => a + (ans[q.id] != null ? q.opts[ans[q.id]].t : 0), 0)
  const done = step >= QS.length
  const total = done ? sum + SERVICES : sum
  const shown = useCount(total, done ? 1600 : 700)

  const choose = (q: Q, i: number) => {
    setAns((a) => ({ ...a, [q.id]: i }))
    window.setTimeout(() => setStep((s) => s + 1), reduced() ? 0 : 380)
  }
  const restart = () => { setAns({}); setStep(0) }

  if (step < 0) {
    return (
      <div className="demo cq">
        <div className="cq__intro">
          <span className="cq__globe"><Icon name="globe" size={44} weight="duotone" /></span>
          <p className="mono cq__k">Mini bilan carbone · 5 questions · 1 minute</p>
          <h3 className="cq__title">Combien de tonnes de CO₂ pesez-vous par an ?</h3>
          <p className="cq__sub">Un Français émet en moyenne environ <b>9 tonnes</b>. Pour tenir l’accord de Paris, il faudrait descendre à <b>2 tonnes</b> d’ici 2050.</p>
          <button type="button" className="btn btn--ink cq__go" onClick={() => setStep(0)}>Faire le test →</button>
        </div>
      </div>
    )
  }

  if (!done) {
    const q = QS[step]
    return (
      <div className="demo cq">
        <div className="cq__top">
          <button type="button" className="cq__back" onClick={() => setStep((s) => s - 1)} aria-label="Question précédente"><span aria-hidden="true">←</span></button>
          <div className="cq__prog" aria-label={`Question ${step + 1} sur ${QS.length}`}>{QS.map((x, i) => <i key={x.id} className={i < step ? 'is-done' : i === step ? 'is-on' : ''} />)}</div>
          <p className="cq__meter" aria-live="polite"><b>{fmt(shown, 1)}</b> t</p>
        </div>
        <div className="cq__q" key={q.id}>
          <p className="mono cq__cat" style={{ color: q.color }}><Icon name={q.icon} size={18} weight="duotone" /> {q.cat}</p>
          <h3>{q.q}</h3>
          <div className="cq__opts">
            {q.opts.map((o, i) => (
              <button key={o.label} type="button" className={`cq__opt${ans[q.id] === i ? ' is-on' : ''}`} onClick={() => choose(q, i)} style={{ ['--c' as string]: q.color, animationDelay: `${i * 60}ms` }}>
                <span className="cq__oi"><Icon name={o.icon} size={22} weight="duotone" /></span>
                <span className="cq__ot"><b>{o.label}</b>{o.hint && <small>{o.hint}</small>}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const parts = QS.map((q) => ({ q, t: q.opts[ans[q.id] ?? 0].t }))
  const prof = profile(parts, total)
  const scale = Math.max(total, AVG) * 1.05
  const levers = QS.map((q) => {
    const cur = q.opts[ans[q.id] ?? 0], best = Math.min(...q.opts.map((o) => o.t))
    return { q, save: cur.t - best, text: q.lever(cur) }
  }).filter((l) => l.save >= 0.3).sort((a, b) => b.save - a.save).slice(0, 3)
  const after = total - levers.reduce((a, l) => a + l.save, 0)
  const verdict = total < AVG - 0.5 ? 'sous la moyenne française' : total > AVG + 0.5 ? 'au-dessus de la moyenne française' : 'dans la moyenne française'

  return (
    <div className="demo cq">
      <div className="cq__res">
        <p className="mono cq__k">Votre bilan estimé</p>
        <p className="cq__total"><b>{fmt(shown, 1)}</b> tonnes de CO₂e par an</p>
        <p className="cq__badge"><span>{prof.title}</span> {verdict}</p>
        <p className="cq__line">{prof.line}</p>

        <div className="cq__bars" role="img" aria-label={`Votre bilan ${fmt(total, 1)} t, moyenne ${AVG} t, objectif ${GOAL} t`}>
          {[{ n: 'Vous', parts: [...parts.map((p) => ({ c: p.q.color, t: p.t, n: p.q.cat })), { c: '#9aa0aa', t: SERVICES, n: 'Services publics' }], v: total },
            { n: 'Moyenne', parts: [{ c: '#c9ccd3', t: AVG, n: 'Moyenne' }], v: AVG },
            { n: '2050', parts: [{ c: '#138a43', t: GOAL, n: 'Objectif' }], v: GOAL }].map((row) => (
            <div key={row.n} className="cq__row">
              <span className="cq__rn mono">{row.n}</span>
              <span className="cq__track">{row.parts.map((p, i) => <i key={i} title={`${p.n} : ${fmt(p.t, 1)} t`} style={{ width: `${(p.t / scale) * 100}%`, background: p.c, animationDelay: `${i * 90}ms` }} />)}</span>
              <span className="cq__rv mono">{fmt(row.v, 1)} t</span>
            </div>
          ))}
        </div>
        <ul className="cq__legend">
          {parts.map((p) => <li key={p.q.id}><i style={{ background: p.q.color }} /><Icon name={p.q.icon} size={15} /> {p.q.cat} <b>{fmt(p.t, 1)} t</b></li>)}
          <li><i style={{ background: '#9aa0aa' }} /><Icon name="team" size={15} /> Services publics <b>{fmt(SERVICES, 1)} t</b></li>
        </ul>

        <div className="cq__fun">
          <div><b>{fmt(total / NY, 1)}</b><span>allers-retours Paris–New York en avion</span></div>
          <div><b>{fmt(total / GOAL, 1)} ×</b><span>l’objectif 2050</span></div>
        </div>

        {levers.length > 0 && (
          <div className="cq__levers">
            <p className="mono cq__k">Vos trois plus gros leviers</p>
            <ol>{levers.map((l) => <li key={l.q.id}><span style={{ background: l.q.color }}><Icon name={l.q.icon} size={16} /></span><p>{l.text}</p><b>−{fmt(l.save, 1)} t</b></li>)}</ol>
            <p className="cq__after">Avec ces trois gestes : <b>{fmt(after, 1)} t</b>. Le reste demande des changements collectifs (électricité, industrie, services publics) : c’est le message de Carbone 4 dans « Faire sa part ».</p>
          </div>
        )}
        <button type="button" className="btn btn--line cq__again" onClick={restart}>Refaire le test</button>
        <p className="cq__note mono">Estimation simplifiée · facteurs ADEME (Impact CO2) · pour un calcul complet : Nos Gestes Climat ou MyCO2</p>
      </div>
    </div>
  )
}
