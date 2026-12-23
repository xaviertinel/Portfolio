import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { projects } from '../data/projects'
import { articles } from '../data/articles'
import { site } from '../data/site'
import { lockScroll } from '../lib/motion'
import { norm } from '../lib/util'
import { useGame } from '../game/Game'
import { openArcade } from '../game/arcade/Arcade'
import { NAV } from './Header'
import { useModal } from '../lib/a11y'
import { Fluent } from './Fluent'

const EVT = 'xt:palette'
export const openPalette = () => window.dispatchEvent(new Event(EVT))

type Item = { id: string; group: string; label: string; hint?: string; run?: () => void; answer?: ReactNode; keywords?: string }

/** Questions fréquentes : réponses immédiates, sans serveur. */
const FAQ: { q: string; a: string; k: string }[] = [
  { q: 'Qui est Xavier en une phrase ?', a: "Ingénieur Centrale Paris, cinq ans de conseil en stratégie et de data science dans l'énergie et le transport : il transforme des données volumineuses en décisions.", k: 'qui profil resume bio' },
  { q: 'Quelles compétences techniques ?', a: 'Python (pandas, scikit-learn, LightGBM), SQL, Power BI, Tableau, statistiques, Monte Carlo, économétrie, machine learning, datavisualisation.', k: 'competences stack python sql power bi' },
  { q: 'Est-il disponible ?', a: `Le plus simple : écrire à ${site.email}, réponse sous 48 h.`, k: 'disponible disponibilite recrutement cdi mission freelance' },
  { q: 'Quels clients ?', a: 'EDF (nucléaire et renouvelables), Enedis, la CRE et la DGEC, SNCF Réseau, l’aéroport de La Réunion, Île-de-France Mobilités et l’ONEE au Maroc.', k: 'clients references entreprises' },
  { q: 'Les démos utilisent-elles des données clients ?', a: 'Non. Les démos utilisent des données publiques (sources citées) ou fictives, signalées sur chaque projet.', k: 'donnees confidentialite demo client' },
  { q: 'Quelles langues ?', a: 'Français et espagnol (langues maternelles, double nationalité), anglais courant.', k: 'langues anglais espagnol' },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const [answer, setAnswer] = useState<Item | null>(null)
  const [toast, setToast] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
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
    if (open) { setQ(''); setSel(0); setAnswer(null) }
  }, [open])
  // Modèle « dialog » : focus sur le champ, Tab piégé, page inerte, focus rendu à la fermeture.
  useModal(open, box, () => setOpen(false))
  // L'option active reste visible quand on la parcourt au clavier.
  useEffect(() => { listRef.current?.querySelector(`#pal-opt-${sel}`)?.scrollIntoView({ block: 'nearest' }) }, [sel])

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
    { id: 'cv', group: 'Actions', label: 'Télécharger le CV (PDF)', run: go('/cv') },
    { id: 'game', group: 'Actions', label: game.on ? 'Quitter le jeu' : 'Jouer : cinq mini-jeux', run: () => { if (game.on) game.toggle(); else openArcade(); setOpen(false) } },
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
    if (e.key === 'Home' && e.ctrlKey) { e.preventDefault(); setSel(0) }
    if (e.key === 'End' && e.ctrlKey) { e.preventDefault(); setSel(list.length - 1) }
    if (e.key === 'Enter' && list[sel]) run(list[sel])
  }

  if (!open) return null
  let lastGroup = ''
  return (
    <div ref={box} className="palette" role="dialog" aria-modal="true" aria-label="Recherche et questions" onClick={() => setOpen(false)}>
      <div className="palette__box" onClick={(e) => e.stopPropagation()} data-lenis-prevent>
        <div className="palette__bar">
          <span className="mono palette__prompt">›</span>
          <input ref={input} className="palette__input" value={q} placeholder="Chercher un projet, une page, poser une question…"
            onChange={(e) => { setQ(e.target.value); setSel(0); setAnswer(null) }} onKeyDown={onKey} aria-label="Rechercher"
            data-autofocus role="combobox" aria-autocomplete="list" aria-expanded={!answer} aria-controls="pal-list"
            aria-activedescendant={!answer && list[sel] ? `pal-opt-${sel}` : undefined} />
          <kbd className="mono" aria-hidden="true">ESC</kbd>
        </div>
        {answer ? (
          <div className="palette__answer">
            <p className="mono palette__group">Réponse</p>
            <p className="palette__q">{answer.label}</p>
            <p>{answer.answer}</p>
            <button type="button" className="btn btn--line btn--sm" autoFocus onClick={() => { setAnswer(null); input.current?.focus() }}>← Retour</button>
          </div>
        ) : (
          <ul ref={listRef} id="pal-list" className="palette__list" role="listbox" aria-label="Résultats">
            {list.length === 0 && <li role="none" className="palette__empty"><Fluent name="search" size={44} /><span>Rien trouvé. Essayez « Python », « EDF » ou « disponible ».</span></li>}
            {list.map((i, k) => {
              const head = i.group !== lastGroup ? (lastGroup = i.group) : null
              return (
                <li key={i.id} role="none">
                  {head && <p className="mono palette__group" aria-hidden="true">{head}</p>}
                  <button type="button" role="option" id={`pal-opt-${k}`} tabIndex={-1} aria-selected={k === sel} className="palette__item"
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
