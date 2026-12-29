import type { IconName } from '../components/Icon'
import type { ToolKey } from './tools'
import type { VividName } from '../components/Fluent'

// ────────────────────────────────────────────────────────────────
//  CONTENU DU SITE : tout le texte modifiable est ici.
//  Dates et titres : ils doivent rester identiques au CV.
// ────────────────────────────────────────────────────────────────

export const site = {
  name: 'Xavier Tinel',
  first: 'Xavier',
  last: 'Tinel',
  role: 'Ingénieur créatif',
  fields: 'Data & IA, design UX et stratégie',
  /** Le poste, en petit sur l'accueil. « Ingénieur créatif » reste le titre. */
  job: 'Consultant senior, énergie et transport',
  promise: 'Je transforme les données de terrain en décisions claires.',
  city: 'Paris',
  timeZone: 'Europe/Paris',
  email: 'tejada.xavier@gmail.com',
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/xavier-tinel/' },
    { label: 'GitHub', url: 'https://github.com/xaviertinel' },
  ],

  manifesto:
    "Un réseau électrique produit des *millions* de mesures par jour. Un comité de direction en lit *une* *page.* Mon travail se joue entre les deux : écouter le terrain, construire le modèle, chiffrer l'incertitude, puis ne garder que ce qui *change* *la* *décision.*",

  /** Quatre chiffres pour me présenter. */
  kpis: [
    { value: 4, suffix: '\u00a0ans', label: "de conseil, dans l'énergie et le transport surtout" },
    { value: 2, suffix: '', label: 'grandes écoles : CentraleSupélec et ESCP' },
    { value: 3, suffix: '', label: 'langues : français, espagnol, anglais' },
    { value: 5, suffix: '', label: 'projets à essayer sur ce site' },
  ],

  /** Méthode : trois étapes, ce qu'un employeur ou un client veut savoir, rien de plus. */
  method: [
    { title: 'Le terrain', icon: 'people', text: "J'écoute les équipes là où elles travaillent. On fixe ensemble la décision à prendre, les données utiles et le délai." },
    { title: 'Le modèle', icon: 'trend', text: 'Je commence par la solution la plus simple, puis je mesure sa fiabilité. Vous savez ce que vaut chaque résultat.' },
    { title: 'La synthèse', icon: 'idea', text: "Une page claire pour décider, un outil que l'équipe utilise, et un code documenté pour continuer sans moi." },
  ] as { title: string; icon: VividName; text: string }[],

  /** Accroche de la page À propos, mots-clés en gras. */
  lead: "Je travaille là où la stratégie rencontre la donnée. Je suis consultant chez BearingPoint, dans l’énergie et le transport, après un stage de data scientist R&D chez EDF Renouvelables.",

  /** Recommandations publiques (LinkedIn) */
  quotes: [
    { text: "Solides compétences scientifiques et qualités rédactionnelles, qui soulignent ses capacités à communiquer et à synthétiser son travail. Une attitude positive et le sens du travail en équipe.", by: 'Wassim B. M.', role: 'Recommandation LinkedIn, projets d’études' },
    { text: 'A very open-minded person, with very good team spirit and seriousness.', by: 'Matthieu C.', role: 'Recommandation LinkedIn' },
  ],

  faq: [
    { q: 'Que faites-vous au quotidien ?', a: "Je construis des outils de données et d'IA avec les équipes de terrain, surtout dans l'énergie et le transport." },
    { q: 'Quelles langues parlez-vous ?', a: 'Français et espagnol, mes deux langues maternelles, et anglais professionnel.' },
    { q: 'Les démos utilisent-elles des données clients ?', a: 'Non. Les démos utilisent des données publiques (sources citées) ou fictives, signalées sur chaque projet.' },
    { q: 'Comment ce site est-il fait ?', a: "En React et TypeScript, avec l'aide de l'IA pour le code." },
  ],

  skills: [
    { label: 'Data science', icon: 'spark', demo: 'prediction-eolienne',
      pitch: 'Je transforme des données brutes en **prévisions** et en **décisions chiffrées**.',
      items: ['Statistiques', 'Économétrie', 'Monte Carlo', 'Prévision', 'IA générative'] },
    { label: 'Qualité des données', icon: 'db', demo: 'rapprochement-inventaire-ia',
      pitch: 'Je rends des bases **fiables** avant de les faire parler : doublons, trous, incohérences.',
      items: ['Nettoyage', 'Fiabilisation', 'Rapprochement', 'Gouvernance'] },
    { label: 'Visualisation', icon: 'bars', demo: 'data-visualisation-nucleaire',
      pitch: 'Je fais des **tableaux de bord** que les directions ouvrent vraiment.',
      items: ['Power BI', 'Excel avancé', 'Data storytelling', 'Indicateurs'] },
    { label: 'Stratégie', icon: 'target', demo: 'cout-borne-recharge',
      pitch: 'J’éclaire des **choix d’investissement** et des **arbitrages** avec des critères clairs.',
      items: ['Business case', 'Analyse multicritère', 'Aide à la décision', 'Benchmark'] },
    { label: 'Énergie', icon: 'bolt', demo: 'prediction-eolienne',
      pitch: 'Je connais les **métiers**, les **données** et les **enjeux** de la transition.',
      items: ['Trajectoire bas carbone', 'Mobilité électrique', 'TCO', 'Veille'] },
    { label: 'Transmission', icon: 'team', demo: '',
      pitch: 'J’encadre une consultante, j’anime des **ateliers** et je suis **mentor** d’étudiants.',
      items: ['Ateliers', 'Mentorat', 'Documentation', 'Passation'] },
  ] as { label: string; icon: IconName; demo: string; pitch: string; items: string[] }[],

  stack: ['excel', 'powerbi', 'python', 'sql'] as ToolKey[],

  /** Parcours antichronologique */
  experience: [
    {
      title: 'Consultant senior, équipe Énergie et Transport', org: 'BearingPoint',
      date: '2022 · aujourd’hui', place: 'Paris, La Défense', current: true, tags: ['energie', 'transport', 'data'],
      points: [
        "Des missions dans l'énergie, le transport et le secteur public",
        'Outils de données et d’IA construits avec les équipes de terrain',
        'Newsletter hebdomadaire « Sustainability in utilities »',
        'Livre blanc « Impact des EnR sur le vivant »',
        'Entretiens de recrutement',
      ],
    },
    {
      title: 'Mission BearingPoint, mobilité électrique interne', org: 'Enedis',
      date: '2025 · aujourd’hui', place: 'Paris, La Défense', current: true, tags: ['energie', 'transport', 'data'],
      points: ['Passage de la flotte à l’électrique', 'Statistiques sur les usages des véhicules', 'Modèle de coût complet', 'Application pour les agents'],
    },
    {
      title: 'Mission BearingPoint, inventaire et comptabilité', org: 'Opérateur d’énergie, à l’international',
      date: '2024 · aujourd’hui', place: 'International', current: true, tags: ['energie', 'data'],
      points: ['Rapprochement de l’inventaire physique et de la comptabilité', "Contribution au plan d'investissement", 'Encadrement d’une consultante'],
    },
    {
      title: 'Mission BearingPoint, indicateurs de maintenance', org: 'EDF, production nucléaire',
      date: 'janvier · avril 2026', place: 'Val d’Europe', tags: ['energie', 'data'],
      points: ['Indicateurs définis en atelier avec le terrain', 'Préparation des données en SQL', 'Tableaux de bord Power BI'],
    },
    {
      title: 'Mission BearingPoint, prévision régionale', org: 'Enedis, Picardie',
      date: '2024 · 2025', place: 'France', tags: ['energie', 'data'],
      points: ['Modèle économétrique régional', 'Prévision de consommation à 2030'],
    },
    {
      title: 'Data scientist R&D, stage de fin d’études', org: 'EDF Renouvelables (EDF power solutions)',
      date: 'janvier · juillet 2022', place: 'Paris, La Défense', tags: ['energie', 'data'],
      points: ['Étude de la ressource en vent par machine learning, en Python', 'Données en SQL et sur AWS, restitution dans Tableau', 'Bibliothèque de code documentée'],
    },
  ],

  education: [
    { title: 'Ingénieur, cursus Centrale Paris', org: 'CentraleSupélec', date: '2017 · 2021', note: 'Mention Environnement et production durable, avec AgroParisTech' },
    { title: 'Master in Management, double diplôme', org: 'ESCP', date: '2018 · 2022', note: 'Économie de l’environnement et finance durable, à Turin et à Londres' },
    { title: 'Double licence de mathématiques et de mécanique', org: 'Sorbonne Université', date: '2014 · 2017', note: '' },
  ],

  certifications: [
    { name: "Politique et économie de l'énergie internationale", org: 'Sciences Po' },
    { name: 'Données et gouvernance urbaine', org: 'Sciences Po' },
    { name: "L'énergie au 21ᵉ siècle", org: 'Mines Paris' },
    { name: 'Modèles graphiques probabilistes', org: 'Stanford University' },
    { name: 'Aléatoire et probabilités (1 et 2)', org: 'École polytechnique' },
    { name: 'Python avancé, pandas pour la data science', org: 'Python Software Foundation, LinkedIn' },
    { name: "Excel TCD, cas réels de l'industrie", org: 'Microsoft' },
    { name: 'Altruisme efficace', org: 'Princeton University' },
  ],

  languages: [
    { name: 'Français', level: 'Langue maternelle', flag: 'fr' as const },
    { name: 'Espagnol', level: 'Langue maternelle, double nationalité', flag: 'es' as const },
    { name: 'Anglais', level: 'Professionnel', flag: 'gb' as const },
  ],

  engagement: [
    { name: "Cœur d'Artichaud", role: 'Co-fondateur, projet terminé', text: 'Maraudes végétales : des invendus 100 % végétaux distribués aux personnes sans abri et à leurs animaux.' },
    { name: 'Pacte européen pour le climat', role: 'Ambassadeur', text: 'Réseau de la Commission européenne : ateliers et prises de parole sur la transition.' },
    { name: 'Campus animaliste', role: 'Co-fondateur', text: 'Structuration, trésorerie, chaîne vidéo et outils numériques de l’association.' },
    { name: 'Association Socrate', role: 'Parrain, 2010 · 2013', text: "Trois années d'accompagnement d'élèves en difficulté scolaire." },
  ],

  passions: [
    { name: 'Cause animale', text: "Soins aux animaux sauvages à l'école vétérinaire d'Alfort." },
    { name: 'Judo et escalade', text: 'Discipline, résilience, lecture de l’adversaire ou de la voie : des réflexes qui servent aussi en mission.' },
    { name: 'Jeux de stratégie', text: "D'où Math Rush, et les mini-jeux de ce site." },
    { name: 'Lecture et guitare', text: 'Une bibliothèque de 54 livres commentés, à parcourir sur ce site.' },
  ],
}
