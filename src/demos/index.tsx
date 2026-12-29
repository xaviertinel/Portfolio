import type { DemoKey } from '../data/projects'
import { chargeable, type Chargeable } from '../lib/chargeable'

export const demos: Record<DemoKey, Chargeable<object>> = {
  cnpe: chargeable(() => import('./Cnpe').then((m) => m.default)),
  fleet: chargeable(() => import('./Fleet').then((m) => m.default)),
  matching: chargeable(() => import('./Matching').then((m) => m.default)),
  wind: chargeable(() => import('./Wind').then((m) => m.default)),
  parking: chargeable(() => import('./Parking').then((m) => m.default)),
  math: chargeable(() => import('./MathGame').then((m) => m.default)),
}
