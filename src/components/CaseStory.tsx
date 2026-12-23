import { useState } from 'react'
import type { Project } from '../data/projects'
import type { Brief } from '../data/briefs'
import { Icon, type IconName } from './Icon'
import { Deck } from './Deck'
import { Rich } from './Rich'
import { Counter } from './Motion'
import { ToolRow } from './Logos'

// Le récit d'un projet : trois cartes à lire en un coup d'œil, puis le détail
// complet, mis en forme et navigable étape par étape.

const STEP_ICONS: [RegExp, IconName][] = [
  [/monte carlo|simulation|probabilit/i, 'dice'],
  [/carbone|émission|sbti|ademe|scope/i, 'leaf'],
  [/vol|aéro|correspondance|liaison/i, 'plane'],
  [/jeu|canvas|javascript|micro-jeu/i, 'game'],
  [/atelier|entretien|échange|référent|équipe|interview/i, 'team'],
  [/indicateur|tableau de bord|power bi|tableau\b|restitu/i, 'bars'],
  [/modèle|prévision|machine learning|régression|réseau de neurones/i, 'brain'],
  [/coût|budget|tco|van\b|tri\b|tarif|prix|rentabilit|€/i, 'euro'],
  [/cahier des charges|dce|rapport|consultation|offre/i, 'doc'],
  [/score|rapprochement|normalis|libellé|validation/i, 'checks'],
  [/expériment|terrain|pilote|recherche/i, 'flask'],
  [/scénario|pondération|trajectoire|horizon/i, 'trend'],
  [/donnée|sql|base|collecte|api|era5|python/i, 'db'],
  [/statisti|test|analyse|usage/i, 'scatter'],
  [/carte|territoire|site/i, 'pin'],
  [/vitesse|seconde|chrono|délai|rapide/i, 'timer'],
  [/vies|boss|niveau|score/i, 'heart'],
  [/expliqu|solution|explication|comprendre/i, 'info'],
  [/écran|téléphone|mobile|plateau/i, 'mobile'],
  [/geste|doigt|clic|souris/i, 'drag'],
]
// Icônes de secours, toutes différentes, quand aucun motif ne correspond.
const SPARE: IconName[] = ['spark', 'target', 'layers', 'bolt', 'gauge', 'atom', 'calc', 'globe', 'link', 'star', 'eye', 'scales', 'clock', 'box']
/** Une icône par étape, jamais deux fois la même dans un projet. */
function iconsFor(list: string[]): IconName[] {
  const used = new Set<IconName>()
  return list.map((t) => {
    const ic = STEP_ICONS.filter(([r]) => r.test(t)).map(([, n]) => n).find((n) => !used.has(n)) ?? SPARE.find((n) => !used.has(n)) ?? 'spark'
    used.add(ic)
    return ic
  })
}

/** Valeur chiffrée animée quand c'est possible (« 50+ », « 3,2 Md€ »). */
function Metric({ value }: { value: string }) {
  const m = value.match(/^([−-]?)(\d+(?:[.,]\d+)?)(.*)$/)
  if (!m || value.includes('·')) return <>{value}</>
  return <Counter to={parseFloat(m[2].replace(',', '.'))} prefix={m[1]} suffix={m[3]} />
}

/** « Partie forte : la suite » → la partie forte en grand, la suite en dessous. */
function Split({ text }: { text: string }) {
  const i = text.indexOf(' : ')
  if (i < 0) return <p className="story__big"><Rich text={text} /></p>
  return (
    <>
      <p className="story__big"><Rich text={text.slice(0, i)} /></p>
      <p className="story__then"><Rich text={text.slice(i + 3).replace(/^./, (c) => c.toUpperCase())} /></p>
    </>
  )
}

const sentences = (t: string) => t.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g)?.map((s) => s.trim()) ?? [t]

export function CaseStory({ p, b }: { p: Project; b: Brief }) {
  const hero = p.metrics[0]
  return (
    <>
      <Deck label="Le projet en trois cartes" className="case__deck">
        <div className="case__block story story--problem">
          <p className="mono label"><Icon name="warn" size={16} weight="duotone" /> Le problème</p>
          <Split text={b.problem} />
        </div>
        <div className="case__block story">
          <p className="mono label"><Icon name="tree" size={16} weight="duotone" /> La démarche</p>
          <ol className="story__steps">
            {b.steps.map((a, k) => (
              <li key={a}>
                <span className="story__ico"><Icon name={iconsFor(b.steps)[k]} size={18} weight="duotone" /></span>
                <span><Rich text={a} /></span>
              </li>
            ))}
          </ol>
        </div>
        <div className="case__block case__block--result story story--result">
          <p className="mono label"><Icon name="check" size={16} weight="duotone" /> Le résultat</p>
          {hero && (
            <p className="story__hero"><b><Metric value={hero.value} /></b><span>{hero.label}</span></p>
          )}
          <p className="story__out"><Rich text={b.outcome} /></p>
        </div>
      </Deck>

      <details className="case__more">
        <summary><span>Tout le détail du projet</span><span className="case__more-i" aria-hidden="true">+</span></summary>
        <Detail p={p} />
      </details>
    </>
  )
}

function Detail({ p }: { p: Project }) {
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]))
  const go = (i: number) => { const n = Math.max(0, Math.min(p.approach.length - 1, i)); setAt(n); setSeen((s) => new Set(s).add(n)) }
  const ctx = sentences(p.context)
  const res = sentences(p.result)
  const step = p.approach[at]
  const icons = iconsFor(p.approach)
  const pct = (at + 1) / p.approach.length

  return (
    <div className="dt">
      {/* Contexte : la première phrase en grand, la suite en lecture courante */}
      <section className="dt__sec">
        <p className="mono dt__k"><span className="dt__badge"><Icon name="target" size={18} weight="duotone" /></span>Le contexte</p>
        <div className="dt__ctx">
          <p className="dt__lead"><Rich text={ctx[0]} /></p>
          {ctx.length > 1 && <p className="dt__body"><Rich text={ctx.slice(1).join(' ')} /></p>}
          <dl className="dt__facts">
            <div><dt>Client</dt><dd>{p.client}</dd></div>
            {p.role && <div><dt>Rôle</dt><dd>{p.role}</dd></div>}
            <div><dt>Période</dt><dd>{p.year}</dd></div>
            <div><dt>Secteur</dt><dd>{p.sector}</dd></div>
          </dl>
        </div>
      </section>

      {/* Démarche : une frise cliquable, une étape à la fois */}
      <section className="dt__sec">
        <p className="mono dt__k"><span className="dt__badge"><Icon name="tree" size={18} weight="duotone" /></span>La démarche, étape par étape</p>
        <div className="dt__flow">
          <ol className="dt__rail" role="tablist" aria-label="Étapes de la démarche" style={{ ['--p' as string]: (at / Math.max(1, p.approach.length - 1)) }}>
            {p.approach.map((a, i) => (
              <li key={a} role="presentation">
                <button type="button" role="tab" aria-selected={i === at} className={`dt__node${seen.has(i) ? ' is-seen' : ''}`} onClick={() => go(i)} aria-label={`Étape ${i + 1}`}>
                  <Icon name={icons[i]} size={20} weight="duotone" />
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="dt__card" role="tabpanel" aria-live="polite">
            <svg className="dt__ring" viewBox="0 0 44 44" aria-hidden="true">
              <circle cx="22" cy="22" r="18" />
              <circle cx="22" cy="22" r="18" className="dt__ring-on" style={{ strokeDasharray: `${pct * 113.1} 113.1` }} />
            </svg>
            <div key={at} className="dt__step">
              <p className="mono dt__count">Étape {at + 1} sur {p.approach.length}</p>
              <p className="dt__steptext"><Rich text={step} /></p>
            </div>
          </div>
        </div>
      </section>

      {/* Résultat : les chiffres d'abord, puis le texte */}
      <section className="dt__sec dt__sec--result">
        <p className="mono dt__k"><span className="dt__badge"><Icon name="check" size={18} weight="duotone" /></span>Le résultat</p>
        <div className="dt__result">
          <div className="dt__metrics">
            {p.metrics.map((m) => (
              <div key={m.label} className="dt__metric"><b><Metric value={m.value} /></b><span>{m.label}</span></div>
            ))}
          </div>
          <div>
            <p className="dt__lead"><Rich text={res[0]} /></p>
            {res.length > 1 && <p className="dt__body"><Rich text={res.slice(1).join(' ')} /></p>}
          </div>
        </div>
      </section>

      {/* Compétences et outils */}
      <section className="dt__sec dt__sec--tools">
        <p className="mono dt__k"><span className="dt__badge"><Icon name="tools" size={18} weight="duotone" /></span>Compétences et outils</p>
        <div className="dt__tools">
          <ul className="skillchips">{p.skills.map(([icon, label]) => <li key={label}><Icon name={icon} size={18} weight="duotone" />{label}</li>)}</ul>
          <ToolRow ids={p.tools} />
        </div>
      </section>
    </div>
  )
}
