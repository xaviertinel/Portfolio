import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fmt } from '../lib/util'

// Diagnostic express d'un projet d'analyse de données : quelques réponses,
// un plan détaillé en jours, et les étapes où je peux intervenir.

type Ans = { goal: string; sources: number; quality: string; volume: string; output: string; team: string; urgency: string }
const Q: { id: keyof Ans; q: string; opts: { id: string; label: string }[] }[] = [
  { id: 'goal', q: 'Votre objectif', opts: [{ id: 'pilot', label: 'Piloter (tableau de bord)' }, { id: 'explain', label: 'Comprendre un phénomène' }, { id: 'predict', label: 'Prévoir' }, { id: 'clean', label: 'Fiabiliser une base' }] },
  { id: 'quality', q: 'La qualité des données', opts: [{ id: 'good', label: 'Propre, documentée' }, { id: 'mixed', label: 'Variable' }, { id: 'bad', label: 'On ne sait pas trop' }] },
  { id: 'volume', q: 'Le volume', opts: [{ id: 's', label: 'Un fichier Excel' }, { id: 'm', label: 'Une base, des millions de lignes' }, { id: 'l', label: 'Plusieurs systèmes' }] },
  { id: 'output', q: 'Le livrable attendu', opts: [{ id: 'note', label: 'Une note de synthèse' }, { id: 'dash', label: 'Un tableau de bord' }, { id: 'model', label: 'Un modèle en production' }] },
  { id: 'team', q: 'Votre équipe data', opts: [{ id: 'none', label: 'Aucune' }, { id: 'some', label: 'Un ou deux analystes' }, { id: 'full', label: 'Une équipe' }] },
  { id: 'urgency', q: 'L’échéance', opts: [{ id: 'asap', label: 'Moins d’un mois' }, { id: 'q', label: 'Ce trimestre' }, { id: 'y', label: 'Cette année' }] },
]

type Step = { id: string; phase: string; title: string; days: number; detail: string; help: boolean }

function plan(a: Ans): Step[] {
  const q = a.quality === 'good' ? 1 : a.quality === 'mixed' ? 1.6 : 2.4
  const v = a.volume === 's' ? 0.7 : a.volume === 'm' ? 1 : 1.5
  const src = Math.max(1, a.sources)
  const S: Step[] = [
    { id: 'cadrage', phase: 'Cadrer', title: 'Atelier de cadrage : la décision à éclairer', days: 1, detail: 'Qui décide quoi, à quelle fréquence, avec quels chiffres aujourd’hui. On écrit la question en une phrase.', help: true },
    { id: 'users', phase: 'Cadrer', title: 'Entretiens avec les utilisateurs et le terrain', days: a.output === 'dash' ? 2 : 1, detail: 'Trois à six entretiens : vocabulaire, irritants, usages réels.', help: true },
    { id: 'inventory', phase: 'Données', title: `Cartographie des ${src > 1 ? `${src} sources` : 'sources'}`, days: Math.round(0.5 * src * v * 2) / 2 || 0.5, detail: 'Propriétaire, fraîcheur, granularité, clés de jointure, accès.', help: true },
    { id: 'quality', phase: 'Données', title: 'Audit de qualité', days: Math.round(1.5 * q * v * 2) / 2, detail: 'Complétude, doublons, valeurs aberrantes, ruptures de série : un score par jeu de données.', help: true },
    { id: 'prep', phase: 'Données', title: 'Préparation et modèle de données', days: Math.round(2 * q * v * Math.sqrt(src) * 2) / 2, detail: 'Nettoyage reproductible (Python ou SQL), modèle en étoile, documentation des règles.', help: true },
  ]
  if (a.goal === 'clean') S.push({ id: 'match', phase: 'Analyse', title: 'Rapprochement et dédoublonnage', days: Math.round(4 * q * v), detail: 'Règles métier, rapprochement flou, file de validation priorisée par enjeu.', help: true })
  if (a.goal === 'explain') S.push({ id: 'eda', phase: 'Analyse', title: 'Analyse exploratoire et tests', days: Math.round(3 * v), detail: 'Distributions, segments, corrélations, tests statistiques : ce qui est robuste, ce qui ne l’est pas.', help: true })
  if (a.goal === 'predict') S.push(
    { id: 'base', phase: 'Analyse', title: 'Modèle de référence naïf', days: 1, detail: 'La barre à battre : persistance, moyenne saisonnière.', help: true },
    { id: 'ml', phase: 'Analyse', title: 'Comparaison de modèles sur un banc d’essai', days: Math.round(5 * v), detail: 'Validation temporelle, métriques adaptées au coût de l’erreur, incertitude.', help: true },
  )
  if (a.goal === 'pilot' || a.output === 'dash') S.push(
    { id: 'kpi', phase: 'Analyse', title: 'Référentiel d’indicateurs', days: 2, detail: 'Définition, formule, source, cible et propriétaire de chaque indicateur, validés en atelier.', help: true },
    { id: 'maquette', phase: 'Restituer', title: 'Maquette et tests utilisateurs', days: 2, detail: 'Une page par décision, titres actifs, couleur réservée à l’écart. Itérations avec les utilisateurs.', help: true },
    { id: 'build', phase: 'Restituer', title: 'Construction du tableau de bord', days: Math.round(4 * v), detail: 'Power BI ou web, rafraîchissement automatique, droits d’accès.', help: true },
  )
  if (a.output === 'note') S.push({ id: 'note', phase: 'Restituer', title: 'Note de synthèse d’une page et support de comité', days: 2, detail: 'Le message d’abord, les preuves ensuite, les limites clairement dites.', help: true })
  if (a.output === 'model') S.push({ id: 'prod', phase: 'Restituer', title: 'Industrialisation du modèle', days: Math.round(6 * v), detail: 'Pipeline, suivi de l’erreur, alertes de dérive. Souvent avec l’équipe IT.', help: a.team !== 'none' })
  S.push(
    { id: 'handover', phase: 'Transmettre', title: 'Documentation et passation', days: a.team === 'none' ? 3 : 1.5, detail: 'Mode opératoire, code commenté, formation des équipes.', help: true },
    { id: 'run', phase: 'Transmettre', title: 'Suivi des premières semaines d’usage', days: 1, detail: 'Ce qui sert, ce qui ne sert pas : on ajuste.', help: a.team === 'none' },
  )
  return S
}

export default function Diagnostic() {
  const [a, setA] = useState<Ans>({ goal: 'pilot', sources: 3, quality: 'mixed', volume: 'm', output: 'dash', team: 'some', urgency: 'q' })
  const steps = useMemo(() => plan(a), [a])
  const [mine, setMine] = useState<Record<string, boolean>>({})
  const total = steps.reduce((s, x) => s + x.days, 0)
  const helped = steps.filter((s) => mine[s.id] ?? s.help)
  const helpDays = helped.reduce((s, x) => s + x.days, 0)
  const weeks = Math.ceil(total / (a.team === 'full' ? 7 : 4.5))
  const risk = a.urgency === 'asap' && weeks > 4
  const phases = Array.from(new Set(steps.map((s) => s.phase)))
  const subject = encodeURIComponent(`Diagnostic data · ${helped.length} étapes · ${fmt(helpDays, 1)} jours`)

  return (
    <div className="diag">
      <div className="diag__form">
        {Q.map((q) => (
          <div key={q.id} className="diag__q">
            <p className="mono">{q.q}</p>
            <div className="diag__opts" style={{ ['--n' as string]: q.opts.length }}>
              {q.opts.map((o) => <button key={o.id} type="button" className="chip" aria-pressed={a[q.id] === o.id} onClick={() => setA((x) => ({ ...x, [q.id]: o.id }))}>{o.label}</button>)}
            </div>
          </div>
        ))}
        <label className="ctl"><span className="ctl__row"><span>Nombre de sources de données</span><output className="ctl__val">{a.sources}</output></span>
          <input type="range" min={1} max={10} value={a.sources} onChange={(e) => setA((x) => ({ ...x, sources: +e.target.value }))} /></label>
      </div>

      <div className="diag__plan">
        <div className="diag__sum">
          <div><b>{fmt(total, 1)}</b><span>jours de travail</span></div>
          <div><b>{weeks}</b><span>semaines calendaires</span></div>
          <div><b>{helped.length}</b><span>étapes où je peux aider</span></div>
        </div>
        {risk && <p className="diag__warn">Échéance serrée : il faudra réduire le périmètre (un seul indicateur phare, une seule source) ou renforcer l’équipe.</p>}
        <div className="gantt" role="list">
          {(() => { let t = 0; return steps.map((s) => { const x = t; t += s.days; return (
            <label key={s.id} className={`gantt__row${(mine[s.id] ?? s.help) ? ' is-help' : ''}`} role="listitem">
              <input type="checkbox" checked={mine[s.id] ?? s.help} onChange={() => setMine((m) => ({ ...m, [s.id]: !(m[s.id] ?? s.help) }))} />
              <span className="gantt__txt"><span className="mono">{s.phase}</span><b>{s.title}</b><small>{s.detail}</small></span>
              <span className="gantt__track"><i style={{ left: `${(x / total) * 100}%`, width: `${Math.max(1.5, (s.days / total) * 100)}%` }} /></span>
              <span className="gantt__d mono">{fmt(s.days, 1)} j</span>
            </label>
          ) }) })()}
        </div>
        <p className="diag__legend mono">{phases.join(' → ')} · cochez les étapes à me confier</p>
        <div className="diag__cta">
          <p>Votre sélection : <b>{helped.length} étapes, {fmt(helpDays, 1)} jours</b>. Je vous réponds sous 48 h avec une proposition écrite.</p>
          <Link className="btn btn--ink" to={`/contact?sujet=diagnostic&objet=${subject}`}>Me confier ces étapes →</Link>
        </div>
      </div>
    </div>
  )
}
