import { lazy } from 'react'
import type { ComponentType } from 'react'
import type { DemoKey } from '../data/projects'
const Cnpe = lazy(() => import('./Cnpe'))
const Fleet = lazy(() => import('./Fleet'))
const Matching = lazy(() => import('./Matching'))
const Wind = lazy(() => import('./Wind'))
const Parking = lazy(() => import('./Parking'))
const Carbon = lazy(() => import('./Carbon'))
const MathGame = lazy(() => import('./MathGame'))
const Qdd = lazy(() => import('./Clean'))
const Tests = lazy(() => import('./Proof'))
const Regression = lazy(() => import('./Tender'))
const Sampling = lazy(() => import('./Routes'))

export const demos: Record<DemoKey, ComponentType> = {
  cnpe: Cnpe, fleet: Fleet, matching: Matching, wind: Wind, parking: Parking, trajectory: Carbon, math: MathGame, qdd: Qdd, tests: Tests, regression: Regression, sampling: Sampling,
}
