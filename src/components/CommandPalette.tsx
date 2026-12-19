import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { projects } from '../data/projects'
import { articles } from '../data/articles'
import { site } from '../data/site'
import { cvUrl, CV_FILENAME } from '../lib/assets'
import { lockScroll } from '../lib/motion'
import { norm } from '../lib/util'
import { useGame } from '../game/Game'
import { NAV } from './Header'

const EVT = 'xt:palette'
export const openPalette = () => window.dispatchEvent(new Event(EVT))

type Item = { id: string; group: string; label: string; hint?: string; run?: () => void; answer?: ReactNode; keywords?: string }

/** Questions fréquentes : réponses immédiates, sans serveur. */
const FAQ: { q: string; a: string; k: string }[] = [
  { q: 'Qui est Xavier en une phrase ?', a: "Ingénieur CentraleSupélec et ESCP, consultant en stratégie et data scientist dans l'énergie depuis 2021 : il transforme des données volumineuses en décisions.", k: 'qui profil resume bio' },
  { q: 'Quelles compétences techniques ?', a: 'Python (pandas, scikit-learn), SQL, Power BI, Tableau, Excel avancé, statistiques, Monte Carlo, économétrie, machine learning.', k: 'competences stack python sql power bi' },
  { q: 'Est-il disponible ?', a: `${site.status}. Écrivez à ${site.email}, réponse sous 48 h.`, k: 'disponible disponibilite recrutement cdi mission freelance' },
  { q: 'Quels clients ?', a: 'EDF (nucléaire), Enedis, la CRE et la DGEC, EDF Power Solutions et l’ONEE au Maroc, via BearingPoint.', k: 'clients references entreprises' },
  { q: 'Les démos utilisent-elles des données clients ?', a: 'Non. Toutes les démos tournent sur des données synthétiques, générées dans votre navigateur.', k: 'donnees confidentialite demo client' },
  { q: 'Quelles langues ?', a: 'Français et espagnol (langues maternelles), anglais courant professionnel.', k: 'langues anglais espagnol' },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const [answer, setAnswer] = useState<Item | null>(null)
  const [toast, setToast] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const nav = useNavigate()
  const game = useGame()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o) }
      if (e.key === 'Escape') setOpen(false)
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener(EVT, onOpen)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(EVT, onOpen) }
  }, [])
  useEffect(() => {
    lockScroll(open)
    if (open) { setQ(''); setSel(0); setAnswer(null); setTimeout(() => input.current?.focus(), 30) }
  }, [open])

  const go = (to: string) => () => { nav(to); setOpen(false) }
  const items = useMemo<Item[]>(() => [
    ...FAQ.map((f) => ({ id: `faq-${f.q}`, group: 'Questions', label: f.q, answer: f.a, keywords: f.k })),
    { id: 'home', group: 'Pages', label: 'Accueil', run: go('/') },
    ...NAV.map((n) => ({ id: n.to, group: 'Pages', label: n.label, hint: n.hint, run: go(n.to) })),
    ...projects.map((p) => ({ id: p.slug, group: 'Projets', label: p.short, hint: p.client, run: go(`/projets/${p.slug}`), keywords: `${p.title} ${p.tools.join(' ')} ${p.kind}` })),
    ...articles.map((a) => ({ id: a.slug, group: 'Articles', label: a.title, hint: a.kind, run: go(`/articles/${a.slug}`) })),
    {
      id: 'mail', group: 'Actions', label: 'Copier mon adresse e-mail', hint: site.email,
      run: () => { navigator.clipboard?.writeText(site.email); setToast('Adresse copiée'); setTimeout(() => setToast(''), 1600) },
    },
    { id: 'cv', group: 'Actions', label: 'Télécharger le CV (PDF)', run: () => { const a = document.createElement('a'); a.href = cvUrl; a.download = CV_FILENAME; a.click(); setOpen(false) } },
    { id: 'game', group: 'Actions', label: game.on ? 'Quitter le mode jeu' : 'Activer le mode jeu : chasse aux kWh', run: () => { game.toggle(); setOpen(false) } },
  ], [game.on])

  const list = useMemo(() => {
    const n = norm(q.trim())
    if (!n) return items
    return items.filter((i) => norm(`${i.label} ${i.hint ?? ''} ${i.keywords ?? ''} ${i.group}`).includes(n))
  }, [q, items])

  const run = (i: Item) => (i.answer ? setAnswer(i) : i.run?.())
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(list.length - 1, s + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)) }
    if (e.key === 'Enter' && list[sel]) run(list[sel])
  }

  if (!open) return null
  let lastGroup = ''
  return (
    <div className="palette" role="dialog" aria-modal="true" aria-label="Recherche et questions" onClick={() => setOpen(false)}>
      <div className="palette__box" onClick={(e) => e.stopPropagation()} data-lenis-prevent>
        <div className="palette__bar">
          <span className="mono palette__prompt">›</span>
          <input ref={input} className="palette__input" value={q} placeholder="Chercher un projet, une page, poser une question…"
            onChange={(e) => { setQ(e.target.value); setSel(0); setAnswer(null) }} onKeyDown={onKey} aria-label="Rechercher" />
          <kbd className="mono">ESC</kbd>
        </div>
        {answer ? (
          <div className="palette__answer">
            <p className="mono palette__group">Réponse</p>
            <p className="palette__q">{answer.label}</p>
            <p>{answer.answer}</p>
            <button type="button" className="btn btn--line btn--sm" onClick={() => setAnswer(null)}>← Retour</button>
          </div>
        ) : (
          <ul className="palette__list" role="listbox">
            {list.length === 0 && <li className="palette__empty">Rien trouvé. Essayez « Python », « EDF » ou « disponible ».</li>}
            {list.map((i, k) => {
              const head = i.group !== lastGroup ? (lastGroup = i.group) : null
              return (
                <li key={i.id}>
                  {head && <p className="mono palette__group">{head}</p>}
                  <button type="button" role="option" aria-selected={k === sel} className="palette__item"
                    onMouseEnter={() => setSel(k)} onClick={() => run(i)}>
                    <span>{i.label}</span>
                    {i.hint && <span className="mono palette__hint">{i.hint}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <p className="palette__foot mono"><span>↑↓ naviguer</span><span>↵ ouvrir</span><span>{toast}</span></p>
      </div>
    </div>
  )
}
