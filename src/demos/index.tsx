import type { ComponentType } from 'react'
import type { DemoKey } from '../data/projects'
import Cnpe from './Cnpe'
import Fleet from './Fleet'
import Matching from './Matching'
import Wind from './Wind'
import Parking from './Parking'
import MathGame from './MathGame'

export const demos: Record<DemoKey, ComponentType> = {
  cnpe: Cnpe, fleet: Fleet, matching: Matching, wind: Wind, parking: Parking, math: MathGame,
}
