import { tools, type ToolKey } from '../data/tools'

/** Pastille d'outil : son nom, sans logo. */
export function ToolBadge({ id }: { id: ToolKey }) {
  return <span className="tool-badge"><span>{tools[id]}</span></span>
}

export function ToolRow({ ids }: { ids: ToolKey[]; showLabel?: boolean; link?: boolean }) {
  return (
    <ul className="tool-row">
      {ids.map((id) => <li key={id}><ToolBadge id={id} /></li>)}
    </ul>
  )
}
