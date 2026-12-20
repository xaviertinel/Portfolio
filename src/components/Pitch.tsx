import { useEffect, useRef, useState } from 'react'
import { Icon, type IconName } from './Icon'
import { OrgLogo } from './Logos'
import type { OrgKey } from '../data/tools'

// ────────────────────────────────────────────────────────────────
//  « En 30 secondes » : cinq cartes interactives, puis secteurs et
//  postes visés. Chaque carte a son petit geste.
// ────────────────────────────────────────────────────────────────

const TWO: { id: string; label: string; icon: IconName; items: [IconName, string][] }[] = [
  { id: 'data', label: 'Ingénieur data', icon: 'brain', items: [['code', 'Python, SQL, modèles de prévision'], ['scatter', 'Statistiques, machine learning, simulation'], ['gauge', 'Indicateurs et tableaux de bord']] },
  { id: 'strat', label: 'Consultant stratégie', icon: 'target', items: [['slides', 'Synthèse pour comité de direction'], ['team', 'Ateliers avec les métiers'], ['deal', 'Pilotage de programmes, 5 à 10 personnes']] },
]
const ORGS: OrgKey[] = ['edf', 'enedis', 'cre', 'sncf', 'idfm', 'onee', 'edfps', 'aeroport']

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
  const [ref, seen] = useSeen<HTMLLIElement>()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen) return
    let v = 0
    const t = setInterval(() => { v += 2; setN(Math.min(50, v)); if (v >= 50) clearInterval(t) }, 28)
    return () => clearInterval(t)
  }, [seen])
  return (
    <li className="pz pz--field" ref={ref}>
      <p className="pz__n mono"><Icon name="pin" size={14} /> 02 · Ancré dans le terrain</p>
      <p className="pz__big"><b>{n}+</b> indicateurs</p>
      <p className="pz__p">construits <mark className="rich__k">en atelier avec les opérateurs</mark>, et adoptés par les équipes d’EDF.</p>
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
      <div className="pz__logos">{ORGS.map((o, i) => <span key={o} style={{ transitionDelay: `${i * 220}ms` }}><OrgLogo id={o} size={26} /></span>)}</div>
    </li>
  )
}

function Research() {
  return (
    <li className="pz pz--research">
      <p className="pz__n mono"><Icon name="flask" size={14} /> 04 · Recherche appliquée</p>
      <div className="pz__stats">
        <div><b>3 ans</b><span>de recherche (CIR) sur l’électrification des flottes</span></div>
        <div><b>60+</b><span>expérimentations analysées</span></div>
      </div>
      <p className="pz__p">Je sais <mark className="rich__k">ce qui marche vraiment</mark> sur le terrain, et pourquoi le reste échoue.</p>
    </li>
  )
}

function Transfer() {
  const steps: [IconName, string][] = [['team', 'J’encadre'], ['doc', 'Je documente'], ['share', 'Je passe la main']]
  return (
    <li className="pz pz--transfer">
      <p className="pz__n mono"><Icon name="team" size={14} /> 05 · Transmission</p>
      <h2 className="pz__t">Des équipes de <b className="rich__n">5 à 10</b> personnes, <em>autonomes après mon départ</em>.</h2>
      <ol className="pz__flow">{steps.map(([ic, t]) => <li key={t}><span><Icon name={ic} size={20} weight="duotone" /></span>{t}</li>)}</ol>
    </li>
  )
}

const SECTORS: [IconName, string][] = [['bolt', 'Énergie'], ['train', 'Transport'], ['plug', 'Mobilité électrique'], ['brain', 'Data et IA']]
const ROLES: [IconName, string][] = [['scatter', 'Data scientist'], ['target', 'Consultant stratégie'], ['spark', 'Consultant data et IA'], ['line', 'Stratégie énergie']]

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
        <div>
          <p className="mono label">Postes visés</p>
          <ul className="pz__tags is-roles">{ROLES.map(([ic, t]) => <li key={t}><Icon name={ic} size={18} weight="duotone" /> {t}</li>)}</ul>
        </div>
      </div>
    </div>
  )
}
