import { useMemo, useState } from 'react'
import { aiAvailable, askAI } from '../lib/ai'
import { Icon } from '../components/Icon'

// Améliorateur de prompt. Version locale : une grille de bonnes pratiques
// (rôle, contexte, tâche, format, contraintes, exemples, critères de réussite)
// qui diagnostique et restructure. Avec le relais IA, une réécriture complète.

type Check = { id: string; label: string; tip: string; test: (p: string) => boolean }
const CHECKS: Check[] = [
  { id: 'task', label: 'Une tâche claire', tip: 'Commencez par un verbe d’action : rédige, analyse, compare, résume.', test: (p) => /\b(r[ée]dige|[ée]cris|analyse|compare|r[ée]sume|explique|propose|liste|classe|traduis|corrige|g[ée]n[èe]re|cr[ée]e|calcule|write|analy[sz]e|summari[sz]e|explain|create)\b/i.test(p) },
  { id: 'context', label: 'Du contexte', tip: 'Pour qui, pourquoi, dans quelle situation. Le modèle ne connaît pas votre entreprise.', test: (p) => p.length > 160 || /\b(contexte|pour (un|une|des|mon|ma|mes)|je suis|nous sommes|notre|mon entreprise|afin de|parce que|because|context)\b/i.test(p) },
  { id: 'audience', label: 'Un public cible', tip: 'Précisez le lecteur : un comité de direction ne lit pas comme un technicien.', test: (p) => /\b(public|lecteur|destin[ée]|audience|client|direction|comit[ée]|d[ée]butant|expert|manager|enfant)/i.test(p) },
  { id: 'format', label: 'Un format de sortie', tip: 'Liste, tableau, e-mail, 200 mots, JSON… Dites-le explicitement.', test: (p) => /\b(tableau|liste|puces|json|markdown|e-?mail|paragraphe|mots|lignes|format|titre|sections?|table|bullet)\b/i.test(p) },
  { id: 'constraints', label: 'Des contraintes', tip: 'Ton, longueur, ce qu’il faut éviter, les sources à utiliser.', test: (p) => /\b(ton|maximum|max|au plus|moins de|[ée]vite|sans|ne pas|uniquement|seulement|longueur|style|vouvoie|tutoie)\b/i.test(p) },
  { id: 'example', label: 'Un exemple', tip: 'Un exemple du résultat attendu vaut mieux qu’une longue description.', test: (p) => /\b(exemple|par ex|comme ceci|voici un|e\.g\.|example)\b/i.test(p) || /["«].{12,}["»]/.test(p) },
  { id: 'success', label: 'Un critère de réussite', tip: 'Comment saurez-vous que la réponse est bonne ? Dites-le au modèle.', test: (p) => /\b(crit[èe]re|r[ée]ussi|objectif|doit permettre|l'id[ée]e est|bonne r[ée]ponse|v[ée]rifie|success)\b/i.test(p) },
  { id: 'steps', label: 'Un raisonnement guidé', tip: 'Pour une tâche complexe, demandez de raisonner par étapes ou de poser des questions d’abord.', test: (p) => /\b([ée]tape|step|d'abord|ensuite|puis|questions? (avant|d'abord)|r[ée]fl[ée]chis)\b/i.test(p) },
]

function rewrite(p: string, missing: Check[]) {
  const has = (id: string) => !missing.some((m) => m.id === id)
  const lines = [
    '# Rôle',
    'Tu es un expert du sujet, rigoureux et pédagogue.',
    '',
    '# Contexte',
    has('context') ? '(repris de votre demande ci-dessous)' : '[Qui êtes-vous, pour quel projet, pourquoi maintenant ?]',
    has('audience') ? '' : 'Public : [à qui s’adresse le résultat ?]',
    '',
    '# Tâche',
    p.trim(),
    '',
    '# Format attendu',
    has('format') ? '(précisé ci-dessus)' : '[ex. : une liste de 5 points, puis un tableau récapitulatif]',
    '',
    '# Contraintes',
    has('constraints') ? '(précisées ci-dessus)' : '[ex. : 200 mots maximum, ton professionnel, pas de jargon]',
    'Si une information te manque, pose-moi tes questions avant de répondre.',
    has('example') ? '' : '\n# Exemple\n[Collez ici un exemple de bon résultat]',
    '',
    '# Critère de réussite',
    has('success') ? '(précisé ci-dessus)' : '[ex. : je dois pouvoir envoyer le texte tel quel à mon directeur]',
  ]
  return lines.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n')
}

const SAMPLE = 'fais moi un résumé du rapport sur la consommation électrique'

export default function PromptImprover() {
  const [p, setP] = useState(SAMPLE)
  const [ai, setAi] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const res = useMemo(() => CHECKS.map((c) => ({ ...c, ok: c.test(p) })), [p])
  const missing = res.filter((r) => !r.ok)
  const score = Math.round(((res.length - missing.length) / res.length) * 100)
  const out = ai || rewrite(p, missing)

  const improve = async () => {
    setBusy(true)
    try {
      const t = await askAI({
        task: 'prompt',
        system: 'Tu es expert en ingénierie de prompts. Réécris le prompt de l’utilisateur en appliquant les bonnes pratiques : rôle, contexte, tâche précise, format de sortie, contraintes, exemple si utile, critère de réussite, invitation à poser des questions. Garde la langue de l’utilisateur. Réponds uniquement avec le prompt amélioré, prêt à copier.',
        messages: [{ role: 'user', content: p }], maxTokens: 900,
      })
      setAi(t)
    } catch { setAi('') } finally { setBusy(false) }
  }

  return (
    <div className="prompt">
      <label className="prompt__in">
        <span className="mono">Votre prompt</span>
        <textarea value={p} onChange={(e) => { setP(e.target.value); setAi('') }} rows={5} maxLength={4000} />
      </label>
      <div className="prompt__score">
        <div className="prompt__gauge" style={{ ['--v' as string]: `${score}%` }}><b>{score}</b><span>/100</span></div>
        <ul className="prompt__checks">
          {res.map((r) => <li key={r.id} className={r.ok ? 'is-ok' : 'is-ko'}><Icon name={r.ok ? 'check' : 'plus'} size={18} weight="regular" /><b>{r.label}</b>{!r.ok && <small>{r.tip}</small>}</li>)}
        </ul>
      </div>
      <div className="prompt__out">
        <div className="prompt__bar">
          <span className="mono">{ai ? 'Réécrit par l’IA' : 'Version structurée'} · remplacez les [crochets]</span>
          <div className="btn-row">
            {aiAvailable() && <button type="button" className="btn btn--line btn--sm" onClick={improve} disabled={busy}>{busy ? 'Réécriture…' : 'Réécrire avec l’IA ✦'}</button>}
            <button type="button" className="btn btn--ink btn--sm" onClick={() => { navigator.clipboard?.writeText(out); setCopied(true); window.setTimeout(() => setCopied(false), 1200) }}>{copied ? 'Copié' : 'Copier'}</button>
          </div>
        </div>
        <pre className="prompt__pre">{out}</pre>
      </div>
      <p className="prompt__src">Grille construite à partir des guides publics d’<a href="https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview" target="_blank" rel="noreferrer">Anthropic</a>, d’<a href="https://platform.openai.com/docs/guides/prompt-engineering" target="_blank" rel="noreferrer">OpenAI</a> et de <a href="https://ai.google.dev/gemini-api/docs/prompting-strategies" target="_blank" rel="noreferrer">Google</a>. Rien n’est envoyé{aiAvailable() ? ', sauf si vous cliquez sur « Réécrire avec l’IA »' : ''}.</p>
    </div>
  )
}
