import { MotionConfig } from 'motion/react'
import { forwardRef } from 'react'
import { ArrowRightIcon } from './arrow-right'
import { CheckIcon } from './check'
import { CopyIcon } from './copy'
import { DownloadIcon } from './download'

export type AnimKind = 'arrow' | 'check' | 'copy' | 'download'
export type AnimHandle = { startAnimation: () => void; stopAnimation: () => void }

const C = { arrow: ArrowRightIcon, check: CheckIcon, copy: CopyIcon, download: DownloadIcon }

/** Chargé à la demande : motion ne pèse pas sur le premier affichage. */
const AnimatedImpl = forwardRef<AnimHandle, { kind: AnimKind; size: number }>(({ kind, size }, ref) => {
  const I = C[kind]
  return (
    <MotionConfig reducedMotion="user">
      <I ref={ref} size={size} className="anim-ico" />
    </MotionConfig>
  )
})
export default AnimatedImpl
