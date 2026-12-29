import type { IconName } from '../components/Icon'
import type { OrgKey, ToolKey } from './tools'
/** Starter pack : cinq objets qui me représentent. x / y = position sur la photo, en %.
 *  tools / orgs : logos affichés sous le texte (outils, établissements des certificats). */
export type PackItem = { id: string; name: string; x: number; y: number; what: string; why: string; tag: string; icon: IconName; tools?: ToolKey[]; orgs?: OrgKey[] }

export const starterPack: PackItem[] = [
  {
    id: 'casque', tag: 'Le terrain', icon: 'factory', name: 'Le casque de chantier', x: 20, y: 27,
    what: 'Celui qu’on enfile avant d’entrer sur un site industriel.',
    why: 'Je construis mes indicateurs avec les équipes qui s’en serviront : dans l’énergie comme dans le transport. Un indicateur que le terrain ne reconnaît pas ne sert à rien.',
  },
  {
    id: 'voiture', tag: 'Énergie et transport', icon: 'car', name: 'La voiture électrique', x: 58, y: 18,
    what: 'Une miniature de voiture électrique.',
    why: 'J’ai travaillé dans l’énergie et dans le transport. La mobilité électrique est à la jonction des deux : j’y ai consacré trois ans de recherche, financés par le crédit d’impôt recherche, pour électrifier une flotte d’intervention. Avec un même but : moins de carbone.',
  },
  {
    id: 'clavier', tag: 'Data science', icon: 'code', name: 'Le clavier', x: 84, y: 40,
    what: 'Mon principal outil de travail.',
    why: 'C’est avec lui que j’analyse les données, que j’entraîne les modèles et que je livre les tableaux de bord.',
    tools: ['python', 'pandas', 'sklearn', 'sql', 'powerbi', 'excel'],
  },
  {
    id: 'livre', tag: 'Curiosité', icon: 'books', name: 'Le livre de maths', x: 45, y: 77,
    what: 'The Planiverse, d’A. K. Dewdney : la physique d’un monde à deux dimensions, calculée avec rigueur.',
    why: 'J’aime les mathématiques et je continue d’apprendre. Mes certificats viennent de Stanford, de l’École polytechnique, de Sciences Po, de Mines Paris et de Princeton.',
    orgs: ['stanford', 'polytechnique', 'sciencespo', 'mines', 'princeton'],
  },
  {
    id: 'lapin', tag: 'Engagement', icon: 'heart', name: 'Le bébé lapin en peluche', x: 85, y: 82,
    what: 'Une petite peluche de jeune lapin.',
    why: "Mon engagement pour la cause animale et le vivant : bénévolat de soins aux animaux sauvages à l'école vétérinaire d'Alfort, co-fondation de l'association Cœur d'Artichaud (maraudes pour les animaux de ville) et réflexions sur l'impact des énergies renouvelables sur la biodiversité.",
  },
]
