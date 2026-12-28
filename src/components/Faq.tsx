import { useState } from 'react'

/** Accordéon de questions : une réponse ouverte à la fois. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="faq">
      {items.map((f, i) => (
        <div key={f.q} className={`faq__item${open === i ? ' is-open' : ''}`}>
          <button type="button" className="faq__q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span>{f.q}</span><span className="faq__plus" aria-hidden="true" />
          </button>
          <div className="faq__a"><div><p>{f.a}</p></div></div>
        </div>
      ))}
    </div>
  )
}
