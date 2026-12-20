import { Fragment, type ReactNode } from 'react'

// Texte enrichi léger : **mot** devient un mot-clé surligné, et les chiffres
// (« 1 600 », « 3,2 Md€ », « 15 % ») ressortent en gras. Rien d'autre.

const NUM = /(\d[\d\u00a0\u202f ]*(?:[.,]\d+)?(?:\s?(?:%|M€|Md€|k€|€|km|kWh|GW|MW|TWh|ans?|mois|Ko|°C))?\+?)/g

function nums(text: string, key: string): ReactNode[] {
  return text.split(NUM).map((part, i) =>
    i % 2 ? <b key={`${key}-${i}`} className="rich__n">{part.trim()}{/\s$/.test(part) ? ' ' : ''}</b> : <Fragment key={`${key}-${i}`}>{part}</Fragment>)
}

export function Rich({ text, numbers = true }: { text: string; numbers?: boolean }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((p, i) =>
        i % 2
          ? <mark key={i} className="rich__k">{p}</mark>
          : numbers ? <Fragment key={i}>{nums(p, String(i))}</Fragment> : <Fragment key={i}>{p}</Fragment>)}
    </>
  )
}

/** Retire le balisage pour les usages en texte brut (attributs, meta). */
export const plain = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '$1')
