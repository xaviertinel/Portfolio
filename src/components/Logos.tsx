import { Link } from 'react-router-dom'
import { orgs, pub, tools, type OrgKey, type ToolKey } from '../data/tools'
import { projects } from '../data/projects'

/** Projet mené avec cette organisation, s'il y en a un sur le site. */
export const projectOf = (id: OrgKey) => projects.find((p) => p.org === id)

/**
 * Logo d'organisation, en niveaux de gris par défaut, en couleur au survol.
 * Cliquable : vers le projet mené avec elle quand il existe, sinon vers son site.
 * `target="site"` force le site officiel ; `link={false}` quand il est déjà dans un lien.
 */
export function OrgLogo({ id, className = '', size = 28, link = true, target = 'project' }: { id: OrgKey; className?: string; size?: number; link?: boolean; target?: 'project' | 'site' }) {
  const o = orgs[id]
  const img = o.logo
    ? <img className={`org-logo ${className}`} src={pub(o.logo)} alt={o.name} loading="lazy" decoding="async" style={{ height: size * (o.h ?? 1) }} />
    : <span className={`org-logo org-logo--txt ${className}`} style={{ fontSize: size * 0.55 }}>{o.name}</span>
  if (!link) return img
  const p = target === 'project' ? projectOf(id) : undefined
  if (p) {
    return <Link className="org-link" to={`/projets/${p.slug}`} data-cursor="Projet →" title={`Le projet mené avec ${o.name} : ${p.short}`}>{img}</Link>
  }
  return (
    <a className="org-link" href={o.url} target="_blank" rel="noreferrer" data-cursor="Site ↗" title={`${o.name} (site officiel)`}>
      {img}
    </a>
  )
}

/** Pastille d'outil : icône officielle + nom, cliquable vers la documentation officielle. */
export function ToolBadge({ id, showLabel = true, link = true }: { id: ToolKey; showLabel?: boolean; link?: boolean }) {
  const t = tools[id]
  const inner = (
    <>
      {t.svg && <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.svg.path} /></svg>}
      {t.img && <img src={pub(t.img)} alt="" aria-hidden="true" />}
      {t.text && <span className="tool-badge__txt" aria-hidden="true">{t.text}</span>}
      {showLabel ? <span>{t.label}</span> : <span className="sr-only">{t.label}</span>}
    </>
  )
  const style = t.svg ? ({ ['--brand' as string]: `#${t.svg.hex}` }) : undefined
  if (link && t.url) {
    return <a className="tool-badge" href={t.url} target="_blank" rel="noreferrer" title={t.label} style={style}>{inner}</a>
  }
  return <span className="tool-badge" title={t.label} style={style}>{inner}</span>
}

export function ToolRow({ ids, showLabel = true, link = true }: { ids: ToolKey[]; showLabel?: boolean; link?: boolean }) {
  return (
    <ul className="tool-row">
      {ids.map((id) => <li key={id}><ToolBadge id={id} showLabel={showLabel} link={link} /></li>)}
    </ul>
  )
}
