import { en } from './en'
import { enRetours } from './retours-en'
import { enFaits } from './faits'

/** Les textes courants, chargés avant le premier affichage pour un visiteur de cette langue. */
const dict: Record<string, string> = { ...en, ...enRetours, ...enFaits }
export default dict
