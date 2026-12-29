// Composant React Bits (DavidHDev/react-bits, MIT + Commons Clause), copié tel quel ; seuls les textes sont traduits.
import type { ComponentType, ReactNode, CSSProperties } from 'react'
declare const SpecularButton: ComponentType<{
  children?: ReactNode; size?: 'sm' | 'md' | 'lg'; radius?: number; tint?: string; tintOpacity?: number; textColor?: string
  lineColor?: string; baseColor?: string; intensity?: number; idleIntensity?: number; autoAnimate?: boolean
  followMouse?: boolean; onClick?: () => void; className?: string; style?: CSSProperties; [k: string]: unknown
}>
export default SpecularButton
