import { useEffect, useRef, useState } from 'react'
import { Icon, type IconName } from './Icon'

// ────────────────────────────────────────────────────────────────
//  « En 30 secondes » : cinq cartes interactives, puis les secteurs. Chaque carte a son petit geste.
// ────────────────────────────────────────────────────────────────

const TWO: { id: string; label: string; icon: IconName; items: [IconName, string][] }[] = [
  { id: 'data', label: 'Ingénieur', icon: 'brain', items: [['code', 'Outils de données et d’IA'], ['scatter', 'Statistiques, économétrie, simulation'], ['gauge', 'Indicateurs et tableaux de bord']] },
  { id: 'strat', label: 'Consultant', icon: 'target', items: [['slides', 'Synthèse pour comité de direction'], ['team', 'Ateliers avec les métiers'], ['deal', 'Coût complet et choix d’investissement']] },
]

function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen] as const
}

function Double() {
  const [on, setOn] = useState('data')
  const cur = TWO.find((t) => t.id === on)!
  return (
    <li className="pz pz--double">
      <p className="pz__n mono"><Icon name="layers" size={14} /> 01 · Double compétence</p>
      <h2 className="pz__t">Je construis le modèle <em>et</em> je le défends en comité.</h2>
      <div className="pz__two" role="tablist" aria-label="Deux compétences">
        {TWO.map((t) => <button key={t.id} type="button" role="tab" aria-selected={on === t.id} onClick={() => setOn(t.id)}><Icon name={t.icon} size={16} weight="duotone" /> {t.label}</button>)}
      </div>
      <ul className="pz__items" key={on}>{cur.items.map(([ic, t], i) => <li key={t} style={{ animationDelay: `${i * 70}ms` }}><Icon name={ic} size={16} /> {t}</li>)}</ul>
    </li>
  )
}

function Field() {
  return (
    <li className="pz pz--field">
      <p className="pz__n mono"><Icon name="pin" size={14} /> 02 · Ancré dans le terrain</p>
      <h2 className="pz__t">Des indicateurs construits <em>avec les opérateurs</em>, donc adoptés.</h2>
      <div className="pz__chips"><span><Icon name="team" size={14} /> ateliers</span><span><Icon name="factory" size={14} /> sites visités</span><span><Icon name="check" size={14} /> adoptés</span></div>
    </li>
  )
}

function Sectors() {
  const [ref, seen] = useSeen<HTMLLIElement>()
  return (
    <li className={`pz pz--orgs${seen ? ' is-seen' : ''}`} ref={ref}>
      <p className="pz__n mono"><Icon name="bolt" size={14} /> 03 · Énergie et transport</p>
      <h2 className="pz__t">Nucléaire, réseau, éolien, rail, aérien : <em>je connais leurs métiers et leurs données</em>.</h2>
      <div className="pz__chips"><span><Icon name="factory" size={14} /> nucléaire</span><span><Icon name="wind" size={14} /> éolien</span><span><Icon name="bolt" size={14} /> réseau</span><span><Icon name="train" size={14} /> rail</span></div>
    </li>
  )
}

function Research() {
  return (
    <li className="pz pz--research">
      <p className="pz__n mono"><Icon name="flask" size={14} /> 04 · Mobilité électrique</p>
      <div className="pz__stats">
        <div><b>Depuis 2025</b><span>sur l’électrification d’une flotte : usages, coût complet et veille</span></div>
      </div>
    </li>
  )
}

function Transfer() {
  const steps: [IconName, string][] = [['team', 'J’explique'], ['doc', 'Je documente'], ['share', 'Je passe la main']]
  return (
    <li className="pz pz--transfer">
      <p className="pz__n mono"><Icon name="team" size={14} /> 05 · Transmission</p>
      <h2 className="pz__t">Des méthodes écrites, <em>pour que l’équipe continue sans moi</em>.</h2>
      <ol className="pz__flow">{steps.map(([ic, t]) => <li key={t}><span><Icon name={ic} size={20} weight="duotone" /></span>{t}</li>)}</ol>
    </li>
  )
}

const SECTORS: [IconName, string][] = [['bolt', 'Énergie'], ['train', 'Transport'], ['plug', 'Mobilité électrique'], ['brain', 'Data et IA']]
export function Pitch() {
  return (
    <div className="about__pitch">
      <p className="mono label">En 30 secondes</p>
      <ul className="pz__deck">
        <Double /><Field /><Sectors /><Research /><Transfer />
      </ul>
      <div className="pz__want">
        <div>
          <p className="mono label">Secteurs</p>
          <ul className="pz__tags">{SECTORS.map(([ic, t]) => <li key={t}><Icon name={ic} size={18} weight="duotone" /> {t}</li>)}</ul>
        </div>
      </div>
    </div>
  )
}
