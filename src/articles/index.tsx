import type { ComponentType } from 'react'
import { VivantPreview } from '../components/VivantPreview'
import { AtlasPreview } from '../components/AtlasPreview'
import { KwhPreview } from '../components/KwhPreview'
import { QuizPreview } from '../components/QuizPreview'

/** Chaque article tient en un grand aperçu ; un clic l'ouvre en plein écran. */
export const articlePreviews: Record<string, ComponentType> = {
  'impact-energie-vivant': VivantPreview,
  'carte-monde-energie': AtlasPreview,
  'je-suis-un-kwh': KwhPreview,
  'quiz-type-energie': QuizPreview,
}
