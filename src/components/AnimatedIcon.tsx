import { ArrowRight, Check, Copy, DownloadSimple } from '@phosphor-icons/react'
import { lazy, Suspense, useCallback, useEffect, useRef } from 'react'
import { ExtraGuard } from './Secours'
import type { AnimHandle, AnimKind } from './animated/AnimatedImpl'

// ────────────────────────────────────────────────────────────────
//  Accents animés (lucide-animated, MIT). Réservés à quelques
//  interactions phares : copier l'e-mail, le CV, l'appel à l'action
//  principal. Jamais en boucle : survol, focus ou clic seulement.
//  Le module motion est chargé après coup ; en attendant, l'icône
//  Phosphor équivalente s'affiche, à la même taille.
// ────────────────────────────────────────────────────────────────

const Impl = lazy(() => import('./animated/AnimatedImpl'))
const STATIC = { arrow: ArrowRight, check: Check, copy: Copy, download: DownloadSimple }

export function AnimatedIcon({ kind, size = 18, play, ctl }: { kind: AnimKind; size?: number; play?: boolean; ctl?: React.RefObject<AnimHandle> }) {
  const own = useRef<AnimHandle>(null)
  const ref = ctl ?? own
  useEffect(() => { if (play) ref.current?.startAnimation() }, [play, ref])
  const S = STATIC[kind]
  return (
    <span className="anim-ico" aria-hidden="true" style={{ width: size, height: size }}>
      <ExtraGuard fallback={<S size={size} weight="regular" />}>
      <Suspense fallback={<S size={size} weight="regular" />}>
        <Impl ref={ref} kind={kind} size={size} />
      </Suspense>
      </ExtraGuard>
    </span>
  )
}

/** Branche l'animation sur le survol et le focus de l'élément hôte (bouton, lien). */
export function useAnimHost() {
  const ref = useRef<AnimHandle>(null)
  const start = useCallback(() => ref.current?.startAnimation(), [])
  const stop = useCallback(() => ref.current?.stopAnimation(), [])
  return { ref, host: { onMouseEnter: start, onMouseLeave: stop, onFocus: start, onBlur: stop } }
}
