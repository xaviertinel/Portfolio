import type { ReactNode } from 'react'
import { Back } from './Back'

export type Choice = { id: string; label: string; hint?: string; art?: ReactNode }

/** Une question par écran : on touche une réponse, la suivante arrive. */
export function Guide({ q, hint, opts, step, total, onPick, onBack, big }: { q: string; hint?: string; opts: Choice[]; step: number; total: number; onPick: (id: string) => void; onBack: () => void; big?: boolean }) {
  return (
    <section className={`gd${big ? ' gd--big' : ''}`} key={q}>
      <header className="gd__bar">
        {step > 0 && <Back onClick={onBack}>Retour</Back>}
        <span className="gd__dots" role="img" aria-label={`${step + 1} / ${total}`}>{Array.from({ length: total }, (_, k) => <i key={k} className={k < step ? 'is-done' : k === step ? 'is-cur' : ''} />)}</span>
      </header>
      <div className="gd__q"><h2>{q}</h2>{hint && <p>{hint}</p>}</div>
      <div className="gd__opts" data-n={opts.length}>
        {opts.map((o) => <button key={o.id} type="button" onClick={() => onPick(o.id)}>{o.art}<b>{o.label}</b>{o.hint && <span>{o.hint}</span>}</button>)}
      </div>
    </section>
  )
}
