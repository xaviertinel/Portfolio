import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useT } from '../lib/i18n'
import { coarse, reduced } from '../lib/motion'

/** Une lettre pour une lettre : sans accent, en minuscule, apostrophes unifiées. */
const flat = (s: string) => [...s].map((c) => (c === '’' ? "'" : c === '\u00a0' ? ' ' : c.normalize('NFD')[0].toLowerCase())).join('')

/** La fin d'une phrase proposée, si le visiteur est en train d'en écrire le début. */
export function completion(value: string, options: string[]): string {
  if (value.trim().length < 3) return ''
  const v = flat(value)
  // Débuts possibles : tout le message, puis chaque mot récent (« Bonjour, j'ai un p… »).
  const starts = [0]
  for (let i = 1; i < v.length; i++) if (/[\s,.!?]/.test(v[i - 1]) && !/\s/.test(v[i])) starts.push(i)
  for (const at of starts) {
    const tail = v.slice(at)
    if (tail.length < 3) break
    for (const o of options) if (o.length > tail.length && flat(o).startsWith(tail)) return o.slice(tail.length)
  }
  return ''
}

/**
 * Zone de message qui montre des exemples en gris. Vide : ils s'écrivent et s'effacent tour à tour.
 * Dès les premières lettres, la suite probable s'affiche. Tabulation (ou le bouton, au doigt) garde le texte.
 */
export function SmartMessage({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: string[]; label: string }) {
  const { t } = useT()
  const area = useRef<HTMLTextAreaElement>(null)
  const ghostBox = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  const [n, setN] = useState(0)
  const [off, setOff] = useState(false)
  const touch = coarse()
  const key = options.join('|')
  const full = options[k % options.length] ?? ''

  useEffect(() => { setK(0); setN(reduced() ? 999 : 0); setOff(false) }, [key])
  useEffect(() => {
    if (value || reduced()) return
    // On écrit, on laisse lire, on efface, on passe au suivant.
    let i = 0, back = false, id = 0
    const tick = () => {
      if (!back) { i++; setN(i); if (i >= full.length) { if (options.length < 2) return; back = true; id = window.setTimeout(tick, 2600); return } id = window.setTimeout(tick, 34) }
      else { i -= 2; setN(Math.max(0, i)); if (i <= 0) { setK((x) => (x + 1) % options.length); return } id = window.setTimeout(tick, 14) }
    }
    id = window.setTimeout(tick, 300)
    return () => window.clearTimeout(id)
  }, [full, value, key]) // eslint-disable-line react-hooks/exhaustive-deps

  const rest = value && !off ? completion(value, options) : ''
  const shown = value ? rest : full.slice(0, n)
  const can = !off && (value ? !!rest : !!full)
  const accept = () => { onChange(value ? value + rest : full); area.current?.focus() }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Tab' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && can) { e.preventDefault(); accept() }
    // Échap rend à Tabulation son rôle normal : passer au champ suivant.
    if (e.key === 'Escape') setOff(true)
  }
  return (
    <div className="smart" data-no-tr="">
      <div ref={ghostBox} className="smart__ghost" aria-hidden="true"><span>{value}</span><em>{shown}</em></div>
      <textarea ref={area} className="smart__in" rows={6} value={value} aria-label={label} data-lenis-prevent=""
        onChange={(e) => { setOff(false); onChange(e.target.value) }} onKeyDown={onKey} onScroll={(e) => { if (ghostBox.current) ghostBox.current.scrollTop = e.currentTarget.scrollTop }} />
      {can && (
        <button type="button" className="smart__tab" onClick={accept} tabIndex={touch ? 0 : -1}>
          {!touch && <kbd>Tab</kbd>} {t(value ? 'Compléter' : 'Garder ce texte')}
        </button>
      )}
    </div>
  )
}
