import { es } from './es'
import { esRetours } from './retours-es'
import { esFaits } from './faits'

/** Les textes courants, chargés avant le premier affichage pour un visiteur de cette langue. */
const dict: Record<string, string> = { ...es, ...esRetours, ...esFaits }
export default dict
