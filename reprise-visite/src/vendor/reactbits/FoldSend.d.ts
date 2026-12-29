// Composant React Bits (DavidHDev/react-bits, MIT + Commons Clause), copié tel quel ; seuls les textes sont traduits.
import type { ComponentType } from 'react'
declare const FoldSend: ComponentType<{
  onSend?: () => Promise<unknown> | unknown; onSuccess?: () => void; onError?: (e: unknown) => void
  label?: string; pendingLabel?: string; successLabel?: string; retryLabel?: string; background?: string; color?: string
  successColor?: string; errorColor?: string; width?: number; height?: number; radius?: number; disabled?: boolean; className?: string
}>
export default FoldSend
