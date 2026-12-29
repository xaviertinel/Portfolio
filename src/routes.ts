import { chargeable } from './lib/chargeable'
import { demos } from './demos'
import { getProject } from './data/projects'

// Une page, un fichier : le visiteur ne charge que ce qu'il ouvre.
export const Home = chargeable(() => import('./pages/Home').then((m) => m.default))
export const Work = chargeable(() => import('./pages/Work').then((m) => m.default))
export const ProjectDetail = chargeable(() => import('./pages/ProjectDetail').then((m) => m.default))
export const Resources = chargeable(() => import('./pages/Resources').then((m) => m.default))
export const ResourceDetail = chargeable(() => import('./pages/Resources').then((m) => m.ResourceDetail))
export const Articles = chargeable(() => import('./pages/Articles').then((m) => m.default))
export const ArticleDetail = chargeable(() => import('./pages/Articles').then((m) => m.ArticleDetail))
export const About = chargeable(() => import('./pages/About').then((m) => m.default))
export const Contact = chargeable(() => import('./pages/Contact').then((m) => m.default))
export const Fun = chargeable(() => import('./pages/Fun').then((m) => m.default))
export const Ideas = chargeable(() => import('./pages/Ideas').then((m) => m.default))
export const Cv = chargeable(() => import('./pages/Cv').then((m) => m.default))
export const Library = chargeable(() => import('./pages/Library').then((m) => m.default))
export const Legal = chargeable(() => import('./pages/Legal').then((m) => m.default))
export const NotFound = chargeable(() => import('./pages/NotFound').then((m) => m.default))

const SIMPLE: Record<string, { preload: () => Promise<void> }> = {
  '': Home, fun: Fun, idees: Ideas, 'a-propos': About, recruteurs: About, contact: Contact, prestations: Contact, missions: Contact,
  cv: Cv, bibliotheque: Library, 'mentions-legales': Legal, 'livre-d-or': Fun,
}

/** Charge d'avance les fichiers d'une adresse du site (sans le préfixe /Portfolio). */
export async function preloadPath(pathname: string): Promise<void> {
  const [, a = '', b] = pathname.split('/')
  if (a === 'projets') {
    if (!b) return Work.preload()
    const p = getProject(b)
    await Promise.all([ProjectDetail.preload(), p && demos[p.demo].preload()])
  } else if (a === 'ressources') {
    if (!b) return Resources.preload()
    const [, m] = await Promise.all([ResourceDetail.preload(), import('./pages/Resources')])
    await m.NODES[b]?.preload()
  } else if (a === 'articles') {
    await Promise.all([Articles.preload(), b && ArticleDetail.preload()])
  } else await (SIMPLE[a] ?? NotFound).preload()
}

/** Dès qu'on vise un lien interne (souris, doigt ou clavier), sa page commence à se charger. */
export function preloadOnIntent() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const on = (e: Event) => {
    const a = e.target instanceof Element ? e.target.closest('a') : null
    if (!a || a.target === '_blank' || a.origin !== window.location.origin || !a.pathname.startsWith(`${base}/`)) return
    preloadPath(a.pathname.slice(base.length)).catch(() => {})
  }
  const types = ['pointerover', 'touchstart', 'focusin'] as const
  types.forEach((t) => document.addEventListener(t, on, { passive: true }))
  return () => types.forEach((t) => document.removeEventListener(t, on))
}
