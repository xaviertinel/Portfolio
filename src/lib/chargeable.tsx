import { lazy, useState, type ComponentType } from 'react'

export type Chargeable<P> = ComponentType<P> & { preload: () => Promise<void> }

/**
 * Composant dans son propre fichier, chargé seulement quand on en a besoin.
 * Déjà chargé (voir preload), il s'affiche d'un coup, sans écran d'attente : la page ne saute pas.
 */
export function chargeable<P extends object = object>(load: () => Promise<ComponentType<P>>): Chargeable<P> {
  let Ready: ComponentType<P> | null = null
  let wait: Promise<void> | null = null
  const preload = () => (wait ??= load().then((C) => { Ready = C }, (e) => { wait = null; throw e }))
  const Later = lazy(() => preload().then(() => ({ default: Ready! }))) as unknown as ComponentType<P>
  const Page = (props: P) => {
    // Le choix est figé à l'arrivée : changer en route remonterait la page à zéro.
    const [C] = useState<ComponentType<P>>(() => Ready ?? Later)
    return <C {...props} />
  }
  return Object.assign(Page, { preload })
}
