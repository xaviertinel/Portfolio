import type { IconName } from '../components/Icon'
/**
 * Extrait des essais de décembre 2026, huit lignes par famille. Le détail complet est dans le rapport.
 * Fichier produit par le même script que le rapport : ne pas modifier les chiffres à la main.
 * r : résultat ramené sur 10. c : coût en tokens par rapport à la demande brute, réflexion comprise, en %.
 * Deux modèles (Haiku et Sonnet) en moyenne, sauf calculs et documents : Haiku seul.
 */
export type Row = { n: string; r: number; c: number; v: 'oui' | 'choix' | 'non' }
export type Family = { id: string; icon: IconName; name: string; base: number; note: string; rows: Row[] }
export const FAMILIES: Family[] = [
  { id: 'textes', icon: 'pen', name: 'Textes et conseils', base: 2.4, note: 'Sans technique : 2,4 sur 10, le trait noir', rows: [
    { n: 'Cadre complet, avec crainte et interdits', r: 7.5, c: 103, v: 'oui' },
    { n: 'Lecteur, but, faits et action attendue', r: 6.6, c: 87, v: 'oui' },
    { n: 'Lecteur, but, faits et support', r: 6.3, c: 93, v: 'oui' },
    { n: 'Lecteur, but et faits', r: 5.6, c: 72, v: 'oui' },
    { n: 'Relecture à la place du lecteur', r: 5.8, c: 193, v: 'choix' },
    { n: 'Les mêmes, dictés en vrac', r: 5.4, c: 85, v: 'choix' },
    { n: '« Pose-moi trois questions »', r: 5.2, c: 243, v: 'choix' },
    { n: 'Support seul', r: 2.6, c: -11, v: 'non' },
  ] },
  { id: 'calculs', icon: 'calc', name: 'Calculs et logique', base: 10, note: 'Résultats presque égaux : regardez le coût', rows: [
    { n: 'Demander seulement le résultat', r: 10, c: -3, v: 'oui' },
    { n: 'Réponse d’abord, calcul ensuite', r: 10, c: 11, v: 'choix' },
    { n: 'Calcul présenté en tableau', r: 10, c: 28, v: 'choix' },
    { n: 'Lister les données d’abord', r: 9.7, c: 14, v: 'non' },
    { n: 'Décomposer les multiplications', r: 9.7, c: 34, v: 'non' },
    { n: 'Une opération par ligne', r: 10, c: 47, v: 'non' },
    { n: 'Ordre de grandeur, puis calcul', r: 10, c: 104, v: 'non' },
    { n: 'Refaire le calcul à l’envers', r: 10, c: 118, v: 'non' },
  ] },
  { id: 'formats', icon: 'grid', name: 'Formats et tri', base: 0, note: 'Entre parenthèses : la note sans technique', rows: [
    { n: 'Une seule consigne pour 60 messages (9)', r: 10, c: -38, v: 'oui' },
    { n: 'Règles de classement écrites (9)', r: 10, c: 94, v: 'oui' },
    { n: 'JSON avec clés et formats précis (0)', r: 10, c: 10, v: 'oui' },
    { n: 'Champs et dates imposés (0)', r: 10, c: 16, v: 'oui' },
    { n: 'Trois puces pour un résumé (4)', r: 10, c: 1, v: 'oui' },
    { n: 'Deux exemples de réponse (0)', r: 10, c: 31, v: 'choix' },
    { n: 'Rôle de spécialiste (9)', r: 9.2, c: 37, v: 'non' },
    { n: '« Réponds en JSON », sans détail (0)', r: 0.5, c: 8, v: 'non' },
  ] },
  { id: 'documents', icon: 'doc', name: 'Documents et pièges', base: 10, note: 'Résultats presque égaux : regardez le coût', rows: [
    { n: 'Toutes les questions en un message', r: 10, c: -24, v: 'oui' },
    { n: '« Réponds en quelques mots »', r: 10, c: -18, v: 'oui' },
    { n: 'Quelques mots, ou « non précisé »', r: 10, c: -14, v: 'oui' },
    { n: 'Document entre balises', r: 10, c: 3, v: 'choix' },
    { n: 'Citer la phrase utile', r: 10, c: 21, v: 'choix' },
    { n: 'Question répétée deux fois', r: 10, c: 10, v: 'non' },
    { n: '« Garde la dernière information »', r: 10, c: 23, v: 'non' },
    { n: '« Attention, il y a un piège »', r: 10, c: 28, v: 'non' },
  ] },
]
