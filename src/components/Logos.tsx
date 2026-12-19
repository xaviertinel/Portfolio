import { orgs, pub, tools, type OrgKey, type ToolKey } from '../data/tools'

/** Logo d'organisation, en niveaux de gris par défaut, en couleur au survol. */
export function OrgLogo({ id, className = '', size = 28 }: { id: OrgKey; className?: string; size?: number }) {
  const o = orgs[id]
  return (
    <img className={`org-logo ${className}`} src={pub(o.logo)} alt={o.name} loading="lazy" decoding="async"
      style={{ height: size * (o.h ?? 1) }} />
  )
}

/** Pastille d'outil : icône officielle + nom. */
export function ToolBadge({ id, showLabel = true }: { id: ToolKey; showLabel?: boolean }) {
  const t = tools[id]
  return (
    <span className="tool-badge" title={t.label} style={t.svg ? ({ ['--brand' as string]: `#${t.svg.hex}` }) : undefined}>
      {t.svg && (
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.svg.path} /></svg>
      )}
      {t.img && <img src={pub(t.img)} alt="" aria-hidden="true" />}
      {t.text && <span className="tool-badge__txt" aria-hidden="true">{t.text}</span>}
      {showLabel ? <span>{t.label}</span> : <span className="sr-only">{t.label}</span>}
    </span>
  )
}

export function ToolRow({ ids, showLabel = true }: { ids: ToolKey[]; showLabel?: boolean }) {
  return (
    <ul className="tool-row">
      {ids.map((id) => <li key={id}><ToolBadge id={id} showLabel={showLabel} /></li>)}
    </ul>
  )
}
