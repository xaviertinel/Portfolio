import type { ComponentType } from 'react'
import type { DemoKey } from '../data/projects'
import Cnpe from './Cnpe'
import Fleet from './Fleet'
import Matching from './Matching'
import Wind from './Wind'
import Parking from './Parking'
import Carbon from './Carbon'
import MathGame from './MathGame'
import Qdd from './Clean'
import Tests from './Proof'
import Regression from './Tender'
import Sampling from './Routes'

export const demos: Record<DemoKey, ComponentType> = {
  cnpe: Cnpe, fleet: Fleet, matching: Matching, wind: Wind, parking: Parking, trajectory: Carbon, math: MathGame, qdd: Qdd, tests: Tests, regression: Regression, sampling: Sampling,
}
