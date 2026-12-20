import type { ComponentType } from 'react'
import type { DemoKey } from '../data/projects'
import Cnpe from './Cnpe'
import Fleet from './Fleet'
import Matching from './Matching'
import Wind from './Wind'
import Parking from './Parking'
import Trajectory from './Trajectory'
import MathGame from './MathGame'
import Qdd from './Qdd'
import Tests from './Tests'
import Regression from './Regression'
import Sampling from './Sampling'

export const demos: Record<DemoKey, ComponentType> = {
  cnpe: Cnpe, fleet: Fleet, matching: Matching, wind: Wind, parking: Parking, trajectory: Trajectory, math: MathGame, qdd: Qdd, tests: Tests, regression: Regression, sampling: Sampling,
}
