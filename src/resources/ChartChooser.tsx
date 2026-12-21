import { useMemo, useRef, useState, type ReactNode } from 'react'
import { scrollToEl } from '../lib/motion'
import { FR_H, FR_W, REGIONS } from '../data/franceRegions'
import { gauss, rng } from '../lib/util'
import { onTabsKeyDown, tabProps } from '../lib/a11y'

// ────────────────────────────────────────────────────────────────
//  « Quel visuel choisir ? »
//  Deux entrées : un parcours guidé (trois questions) et un catalogue
//  de 32 graphiques, chacun avec ses usages, ses pièges et ses
//  réglages. Le contenu est rédigé avec mes mots, à partir de ma
//  pratique et de la méthode Storytelling with Data
//  (storytellingwithdata.com/chart-guide), qui reste la référence.
// ────────────────────────────────────────────────────────────────

type Goal = 'compare' | 'time' | 'part' | 'dist' | 'rel' | 'target' | 'geo' | 'flow'
type Ex = 'hbar' | 'group' | 'dot' | 'line' | 'small' | 'slope' | 'area' | 'stack100' | 'treemap' | 'waterfall' | 'hist' | 'box' | 'scatter' | 'bubble' | 'heat' | 'diverge' | 'bullet' | 'choro' | 'symbol' | 'sankey' | 'table' | 'kpi'
  | 'pie' | 'waffle' | 'unit' | 'gantt' | 'flow' | 'spider' | 'swarm' | 'bump' | 'stream' | 'alluvial'

type Fam = 'comparer' | 'evolution' | 'composition' | 'distribution' | 'relation' | 'ecart' | 'geo' | 'process'
const FAMS: { id: Fam | 'all'; label: string }[] = [
  { id: 'all', label: 'Tous' }, { id: 'comparer', label: 'Comparer' }, { id: 'evolution', label: 'Évolution' },
  { id: 'composition', label: 'Composition' }, { id: 'distribution', label: 'Distribution' }, { id: 'relation', label: 'Relation' },
  { id: 'ecart', label: 'Écart, chiffre' }, { id: 'geo', label: 'Géographie' }, { id: 'process', label: 'Processus, flux' },
]
type Tier = 1 | 2 | 3 | 4
const TIERS: Record<Tier, { label: string; hint: string }> = {
  1: { label: 'Le socle', hint: 'À maîtriser en premier : il couvre la majorité des besoins.' },
  2: { label: 'Utile', hint: 'Excellent dans son cas d’usage précis.' },
  3: { label: 'Avec précaution', hint: 'Puissant, mais facile à mal lire.' },
  4: { label: 'Rarement le meilleur', hint: 'Une alternative plus simple fait presque toujours mieux.' },
}
type Chart = { id: Ex; name: string; fam: Fam; tier: Tier; use: string; avoid: string; tips: string[]; alt: Ex[] }

const CHARTS: Chart[] = [
  { id: 'hbar', name: 'Barres', fam: 'comparer', tier: 1,
    use: 'Comparer des catégories entre elles : sites, produits, équipes. Triées, elles donnent le classement sans effort.',
    avoid: 'Quand l’axe ne peut pas partir de zéro : la longueur de la barre mentirait.',
    tips: ['L’axe commence toujours à zéro.', 'Triez, sauf si les catégories ont un ordre naturel.', 'À l’horizontale, les libellés longs restent lisibles.', 'Des barres plus larges que les espaces qui les séparent.'],
    alt: ['dot', 'table'] },
  { id: 'group', name: 'Barres groupées', fam: 'comparer', tier: 2,
    use: 'Deux ou trois mesures par catégorie, toutes posées sur la même base.',
    avoid: 'Plus de trois séries : on ne sait plus quoi comparer à quoi.',
    tips: ['Choisissez ce qui doit être côte à côte : les séries ou les catégories.', 'Une série en couleur, les autres en gris.', 'Remplacez la légende par une étiquette sur le premier groupe.'],
    alt: ['dot', 'slope', 'small'] },
  { id: 'dot', name: 'Points (et haltères)', fam: 'comparer', tier: 2,
    use: 'Beaucoup de catégories, ou deux valeurs par catégorie (avant, après) reliées par un trait.',
    avoid: 'Un public qui attend une quantité absolue et ne lira que des barres.',
    tips: ['Contrairement aux barres, l’axe peut ne pas partir de zéro.', 'Le trait entre deux points montre l’écart, la couleur montre le sens.', 'Plusieurs dimensions sur une seule ligne : c’est son super-pouvoir.'],
    alt: ['hbar', 'slope'] },
  { id: 'line', name: 'Courbes', fam: 'evolution', tier: 1,
    use: 'Une ou plusieurs séries continues dans le temps : la pente se lit comme une vitesse.',
    avoid: 'Des catégories sans ordre : relier Belleville à Blayais n’a pas de sens.',
    tips: ['L’axe peut ne pas partir de zéro, mais restez honnête.', 'Étiquette au bout de la ligne plutôt qu’une légende.', 'Pointillés pour ce qui est projeté ou estimé.', 'Une couleur pour la série du message, gris pour le contexte.'],
    alt: ['slope', 'small', 'area'] },
  { id: 'slope', name: 'Pente', fam: 'evolution', tier: 2,
    use: 'Deux dates ou deux états : qui monte, qui descend, qui se croise.',
    avoid: 'Plus de deux points dans le temps, ou des dizaines de lignes qui s’emmêlent.',
    tips: ['Étiquettes et valeurs des deux côtés.', 'Couleur pour la hausse ou la baisse, ou pour le seul élément qui compte.'],
    alt: ['dot', 'line'] },
  { id: 'small', name: 'Petits multiples', fam: 'evolution', tier: 2,
    use: 'Plus de quatre séries : une petite courbe par série, même échelle, même format.',
    avoid: 'Des échelles différentes d’une case à l’autre sans le dire.',
    tips: ['Même axe partout, sinon la comparaison est fausse.', 'Ordonnez les cases par une logique (taille, tendance).', 'La couleur pour la case qui porte le message.'],
    alt: ['line', 'heat'] },
  { id: 'area', name: 'Aires', fam: 'evolution', tier: 3,
    use: 'L’évolution d’un total et de ses composantes, ou des valeurs d’ordres de grandeur très différents.',
    avoid: 'Lire précisément les couches du milieu : elles n’ont pas de base fixe.',
    tips: ['La composante clé tout en bas, posée sur l’axe.', 'Cinq couches au plus ; regroupez le reste.', 'Jamais d’aires superposées en transparence.'],
    alt: ['line', 'stack100'] },
  { id: 'stack100', name: 'Barres empilées', fam: 'composition', tier: 3,
    use: 'Le total et sa composition, ou des parts comparées entre groupes (version 100 %).',
    avoid: 'Comparer précisément les segments du milieu.',
    tips: ['La série importante sur la base commune.', 'Quatre ou cinq segments au plus.', 'Étiquettes directement dans les segments.'],
    alt: ['group', 'small', 'diverge'] },
  { id: 'pie', name: 'Camembert', fam: 'composition', tier: 4,
    use: 'Deux ou trois parts très différentes, quand le message est « c’est la moitié » ou « c’est presque tout ».',
    avoid: 'Des parts proches, plus de trois parts, ou plusieurs camemberts à comparer.',
    tips: ['Commencez à midi, dans le sens des aiguilles d’une montre.', 'Étiquettes à côté des parts, pas de légende.', 'Jamais de 3D ni de part éclatée.'],
    alt: ['hbar', 'waffle', 'stack100'] },
  { id: 'waffle', name: 'Gaufre (aire carrée)', fam: 'composition', tier: 2,
    use: 'Rendre une proportion concrète pour un public large : « 41 arrêts sur 100 ».',
    avoid: 'Beaucoup de catégories à comparer.',
    tips: ['10 × 10 carrés, un carré pour un pour cent.', 'Une couleur pour la part, gris pour le reste.', 'Le chiffre écrit en grand à côté.'],
    alt: ['kpi', 'pie'] },
  { id: 'unit', name: 'Unités', fam: 'composition', tier: 3,
    use: 'Compter des objets réels : un rond égale un réacteur, une personne, un site.',
    avoid: 'Des valeurs grandes ou décimales.',
    tips: ['Annoncez ce que vaut une unité.', 'Alignez en grille pour pouvoir compter.', 'Des formes simples plutôt que des icônes déformées.'],
    alt: ['waffle', 'hbar'] },
  { id: 'treemap', name: 'Carte proportionnelle', fam: 'composition', tier: 3,
    use: 'Une hiérarchie avec beaucoup d’éléments : parts et sous-parts.',
    avoid: 'Des comparaisons précises ou des petits éléments à lire.',
    tips: ['Une teinte par grande famille.', 'Étiquettes seulement sur les grands rectangles.', 'Triés par taille, du coin supérieur gauche.'],
    alt: ['hbar', 'stack100'] },
  { id: 'waterfall', name: 'Cascade', fam: 'composition', tier: 2,
    use: 'Expliquer le passage d’un début à une fin : ce qui s’ajoute, ce qui se retire.',
    avoid: 'Plus d’une dizaine d’étapes.',
    tips: ['Les totaux en gris neutre.', 'Ajouts et retraits en deux couleurs opposées.', 'La valeur de chaque mouvement sur sa barre.', 'En présentation, construisez-la barre par barre.'],
    alt: ['hbar', 'slope'] },
  { id: 'hist', name: 'Histogramme', fam: 'distribution', tier: 2,
    use: 'La forme d’une distribution : symétrique, étalée, à deux bosses, avec une queue.',
    avoid: 'Comparer finement plusieurs groupes : superposés, ils deviennent illisibles.',
    tips: ['Testez plusieurs largeurs de classes avant de choisir.', 'Barres jointives : c’est une variable continue.', 'Annotez la médiane ou le seuil qui compte.'],
    alt: ['box', 'dot'] },
  { id: 'box', name: 'Boîte à moustaches', fam: 'distribution', tier: 3,
    use: 'Comparer la dispersion de plusieurs groupes sur une même échelle.',
    avoid: 'Un public non initié, sans explication de la boîte.',
    tips: ['Légendez une boîte la première fois : médiane, quartiles, extrêmes.', 'Avec peu de données, montrez plutôt tous les points.', 'Les moyennes seules cachent les avis polarisés.'],
    alt: ['hist', 'dot'] },
  { id: 'scatter', name: 'Nuage de points', fam: 'relation', tier: 1,
    use: 'La relation entre deux mesures : corrélation, groupes, exceptions.',
    avoid: 'Des points ordonnés dans le temps : reliez-les plutôt.',
    tips: ['Une ligne de référence (moyenne, cible) découpe le nuage en zones.', 'Couleur pour les points qui demandent une action.', 'Annotez les quadrants au lieu de laisser deviner.'],
    alt: ['bubble', 'heat'] },
  { id: 'bubble', name: 'Bulles', fam: 'relation', tier: 4,
    use: 'Une troisième variable portée par la taille, pour un public à l’aise.',
    avoid: 'Comparer des tailles : l’œil lit mal les surfaces.',
    tips: ['La surface, pas le rayon, proportionnelle à la valeur.', 'Transparence pour les chevauchements.', 'Souvent, deux graphiques simples font mieux.'],
    alt: ['scatter', 'small'] },
  { id: 'heat', name: 'Carte de chaleur', fam: 'relation', tier: 2,
    use: 'Faire ressortir des motifs dans un tableau croisé : jour × heure, site × mois.',
    avoid: 'Une palette arc-en-ciel, qui invente des frontières.',
    tips: ['Une seule teinte, du clair au foncé.', 'Gardez les valeurs dans les cellules si on doit les lire.', 'Triez lignes et colonnes pour regrouper les motifs.'],
    alt: ['table', 'small'] },
  { id: 'table', name: 'Tableau', fam: 'ecart', tier: 1,
    use: 'Des lecteurs qui cherchent leur ligne, ou des unités différentes à afficher ensemble.',
    avoid: 'En présentation orale : chacun lit au lieu d’écouter.',
    tips: ['Bordures légères ou absentes, chiffres alignés à droite.', 'La couleur seulement sur les écarts.', 'Arrondissez : la troisième décimale ne décide rien.'],
    alt: ['heat', 'hbar'] },
  { id: 'kpi', name: 'Grand chiffre', fam: 'ecart', tier: 1,
    use: 'Un ou deux chiffres à retenir : parfois, aucun graphique n’est le meilleur graphique.',
    avoid: 'Un chiffre sans contexte : évolution, cible, comparaison.',
    tips: ['Le chiffre en très grand, une phrase en petit.', 'Ajoutez le repère : la cible ou l’an dernier.'],
    alt: ['bullet', 'waffle'] },
  { id: 'bullet', name: 'Puces (bullet)', fam: 'ecart', tier: 2,
    use: 'Un indicateur face à sa cible et à ses zones de performance, en très peu de place.',
    avoid: 'Un public qui ne connaît pas le format : expliquez-le une fois.',
    tips: ['La barre fine pour le réalisé, le trait pour la cible.', 'Des fonds gris pour les zones, pas des feux tricolores.', 'Remplace avantageusement la jauge en demi-cercle.'],
    alt: ['hbar', 'kpi'] },
  { id: 'diverge', name: 'Barres divergentes', fam: 'ecart', tier: 2,
    use: 'Des écarts positifs ou négatifs à une référence, ou des échelles d’accord (Likert).',
    avoid: 'Des valeurs toutes du même côté de la référence.',
    tips: ['Le neutre au centre, deux teintes opposées.', 'Plus la réponse est forte, plus la couleur est intense.', 'Triez par solde pour faire ressortir le message.'],
    alt: ['stack100', 'dot'] },
  { id: 'choro', name: 'Carte choroplèthe', fam: 'geo', tier: 3,
    use: 'Un taux par zone : par habitant, par kilomètre, facteur de charge.',
    avoid: 'Des quantités absolues : les grandes régions écrasent tout.',
    tips: ['Normalisez (par habitant, par surface).', 'Palette séquentielle, cinq classes au plus.', 'Demandez-vous si la géographie est vraiment le message.'],
    alt: ['symbol', 'hbar'] },
  { id: 'symbol', name: 'Symboles proportionnels', fam: 'geo', tier: 2,
    use: 'Une quantité par lieu : un cercle par site, une surface proportionnelle à la valeur.',
    avoid: 'Des lieux trop proches, dont les cercles se recouvrent.',
    tips: ['Surface proportionnelle, pas rayon.', 'Fond de carte très discret.', 'Légende de taille avec deux ou trois repères ronds.'],
    alt: ['choro', 'hbar'] },
  { id: 'sankey', name: 'Sankey', fam: 'process', tier: 3,
    use: 'Des flux : d’où vient l’énergie, où elle va, ce qui se perd en route.',
    avoid: 'Plus d’une quinzaine de nœuds, ou des flux qui se croisent partout.',
    tips: ['Couleur par origine ou par destination, pas les deux.', 'Regroupez les petits flux.', 'Annotez le flux qui porte le message.'],
    alt: ['waterfall', 'stack100'] },
  { id: 'gantt', name: 'Gantt', fam: 'process', tier: 2,
    use: 'Un planning : durées, chevauchements, jalons et retards.',
    avoid: 'Des centaines de tâches à l’écran : agrégez par lot.',
    tips: ['Une ligne « aujourd’hui » sépare le fait du reste à faire.', 'Le passé en clair, le retard en couleur.', 'Les jalons en losange, nommés.'],
    alt: ['table', 'flow'] },
  { id: 'flow', name: 'Logigramme', fam: 'process', tier: 2,
    use: 'Des étapes et des décisions : un processus, un circuit de validation.',
    avoid: 'Un schéma qui devient un plat de nouilles : découpez-le.',
    tips: ['Un seul sens de lecture.', 'Des formes cohérentes : losange pour une décision.', 'La couleur pour le chemin qui pose problème.'],
    alt: ['gantt', 'sankey'] },
  { id: 'spider', name: 'Radar', fam: 'comparer', tier: 4,
    use: 'Un profil sur plusieurs axes, quand la forme globale compte plus que les valeurs.',
    avoid: 'Comparer précisément, ou plus de deux séries superposées.',
    tips: ['Des barres ou des points font presque toujours mieux.', 'Si vous le gardez : axes dans un ordre logique, deux séries au plus.'],
    alt: ['dot', 'group', 'small'] },
  // Quatre formes popularisées par RAWGraphs, utiles quand les classiques ne suffisent plus.
  { id: 'swarm', name: 'Essaim (beeswarm)', fam: 'distribution', tier: 2,
    use: 'Voir chaque individu d’une distribution : un point par site, par client, par mesure, poussé de côté pour ne pas en cacher d’autres.',
    avoid: 'Des dizaines de milliers de points : passez à l’histogramme ou à la densité.',
    tips: ['L’axe de valeur est le seul qui compte : l’épaisseur montre la densité.', 'Colorez le groupe à comparer, le reste en gris.', 'Nommez directement les points extrêmes.'],
    alt: ['hist', 'box', 'dot'] },
  { id: 'bump', name: 'Classement (bump chart)', fam: 'evolution', tier: 2,
    use: 'Suivre un rang dans le temps : qui passe devant qui, d’une année à l’autre.',
    avoid: 'Quand l’écart entre valeurs compte : deux rangs voisins peuvent cacher un gouffre.',
    tips: ['Une ou deux lignes en couleur, les autres en gris.', 'Les noms à droite, au bout des lignes, pas de légende.', 'Montrez la valeur au survol ou dans un tableau à côté.'],
    alt: ['slope', 'line'] },
  { id: 'stream', name: 'Flux empilé (streamgraph)', fam: 'composition', tier: 3,
    use: 'Raconter l’ampleur et le rythme de plusieurs séries au fil du temps, quand l’allure globale compte plus que les valeurs.',
    avoid: 'Lire une valeur précise ou comparer deux couches : la base ondule, rien n’est aligné.',
    tips: ['Peu de couches, triées par date d’apparition.', 'Étiquetez dans les couches, à leur point le plus large.', 'Gardez une version en aires empilées ou en petits multiples pour l’analyse.'],
    alt: ['area', 'small', 'line'] },
  { id: 'alluvial', name: 'Alluvial', fam: 'process', tier: 3,
    use: 'Suivre des effectifs qui changent de catégorie d’une étape à l’autre : offres, statuts, segments de clientèle.',
    avoid: 'Plus de quatre étapes ou de six catégories : les rubans deviennent illisibles.',
    tips: ['Même ordre de catégories à chaque étape.', 'Colorez selon l’origine pour suivre un groupe.', 'Survolez ou sélectionnez un groupe pour isoler son parcours.'],
    alt: ['sankey', 'stack100', 'slope'] },
]
const byId = (id: Ex) => CHARTS.find((c) => c.id === id)!

const GOALS: { id: Goal; label: string; hint: string }[] = [
  { id: 'compare', label: 'Comparer des éléments', hint: 'sites, produits, régions' },
  { id: 'time', label: 'Montrer une évolution', hint: 'dans le temps' },
  { id: 'part', label: 'Montrer une composition', hint: 'la part d’un tout' },
  { id: 'dist', label: 'Montrer une distribution', hint: 'comment les valeurs se répartissent' },
  { id: 'rel', label: 'Montrer une relation', hint: 'entre deux ou trois variables' },
  { id: 'target', label: 'Montrer un écart', hint: 'à une cible, un budget, une moyenne' },
  { id: 'geo', label: 'Montrer une géographie', hint: 'où se passe quoi' },
  { id: 'flow', label: 'Montrer un flux ou un plan', hint: 'étapes, transferts, planning' },
]

type Q = { id: string; q: string; opts: { id: string; label: string }[] }
const FOLLOW: Record<Goal, Q[]> = {
  compare: [
    { id: 'n', q: 'Combien d’éléments ?', opts: [{ id: 'few', label: 'Moins de 7' }, { id: 'many', label: '7 à 30' }, { id: 'lots', label: 'Plus de 30' }] },
    { id: 's', q: 'Combien de mesures par élément ?', opts: [{ id: '1', label: 'Une' }, { id: '2', label: 'Deux ou trois' }, { id: 'exact', label: 'Il faut les valeurs exactes' }] },
  ],
  time: [
    { id: 'p', q: 'Combien de périodes ?', opts: [{ id: 'two', label: 'Deux (avant / après)' }, { id: 'many', label: 'Beaucoup' }] },
    { id: 's', q: 'Combien de séries ?', opts: [{ id: '1', label: 'Une à quatre' }, { id: 'many', label: 'Plus de quatre' }, { id: 'part', label: 'Des parts qui évoluent' }] },
  ],
  part: [
    { id: 'k', q: 'Qu’est-ce qui compte ?', opts: [{ id: 'simple', label: 'Une part simple' }, { id: 'build', label: 'Ce qui s’ajoute et se retire' }, { id: 'hier', label: 'Une hiérarchie' }, { id: 'compare', label: 'Comparer des compositions' }] },
  ],
  dist: [{ id: 'g', q: 'Combien de groupes ?', opts: [{ id: '1', label: 'Un seul' }, { id: 'many', label: 'Plusieurs à comparer' }] }],
  rel: [{ id: 'v', q: 'Combien de variables ?', opts: [{ id: '2', label: 'Deux' }, { id: '3', label: 'Trois' }, { id: 'grid', label: 'Deux catégories croisées' }] }],
  target: [{ id: 't', q: 'Quel type d’écart ?', opts: [{ id: 'pm', label: 'Positif ou négatif selon l’élément' }, { id: 'kpi', label: 'Un indicateur face à sa cible' }, { id: 'one', label: 'Un seul chiffre à retenir' }] }],
  geo: [{ id: 'm', q: 'La valeur est…', opts: [{ id: 'rate', label: 'Un taux (par zone)' }, { id: 'abs', label: 'Une quantité (par lieu)' }] }],
  flow: [{ id: 'f', q: 'Il s’agit…', opts: [{ id: 'qty', label: 'De quantités qui circulent' }, { id: 'steps', label: 'D’étapes et de décisions' }, { id: 'plan', label: 'D’un planning' }] }],
}

function recommend(goal: Goal, a: Record<string, string>): Ex[] {
  switch (goal) {
    case 'compare': return a.s === 'exact' ? ['table', 'heat'] : a.s === '2' ? ['dot', 'group'] : a.n === 'lots' ? ['dot', 'table'] : ['hbar', 'dot']
    case 'time': return a.p === 'two' ? ['slope', 'dot'] : a.s === 'many' ? ['small', 'heat'] : a.s === 'part' ? ['area', 'stack100'] : ['line', 'small']
    case 'part': return a.k === 'build' ? ['waterfall'] : a.k === 'hier' ? ['treemap', 'hbar'] : a.k === 'compare' ? ['stack100', 'small'] : ['hbar', 'waffle']
    case 'dist': return a.g === 'many' ? ['box', 'dot'] : ['hist', 'box']
    case 'rel': return a.v === '3' ? ['bubble', 'scatter'] : a.v === 'grid' ? ['heat', 'table'] : ['scatter']
    case 'target': return a.t === 'kpi' ? ['bullet', 'hbar'] : a.t === 'one' ? ['kpi', 'waffle'] : ['diverge', 'dot']
    case 'geo': return a.m === 'abs' ? ['symbol', 'hbar'] : ['choro', 'hbar']
    case 'flow': return a.f === 'steps' ? ['flow'] : a.f === 'plan' ? ['gantt'] : ['sankey', 'waterfall']
  }
}

/* ─────────── Vignettes : gris partout, une couleur ─────────── */
function Thumb({ id }: { id: Ex }) {
  const G = 'cct__g', A = 'cct__a'
  let b: ReactNode
  switch (id) {
    case 'hbar': b = <>{[44, 34, 26, 18].map((w, i) => <rect key={i} x={6} y={6 + i * 9} width={w} height={6} className={i ? G : A} />)}</>; break
    case 'group': b = <>{[0, 1, 2].map((i) => <g key={i}><rect x={8 + i * 18} y={40 - [26, 18, 30][i]} width={6} height={[26, 18, 30][i]} className={A} /><rect x={14 + i * 18} y={40 - [20, 24, 16][i]} width={6} height={[20, 24, 16][i]} className={G} /></g>)}</>; break
    case 'dot': b = <>{[[14, 40], [20, 32], [10, 48], [24, 38]].map(([a, c], i) => <g key={i}><line x1={a} x2={c} y1={8 + i * 9} y2={8 + i * 9} className="cct__l" /><circle cx={a} cy={8 + i * 9} r={2.6} className={G} /><circle cx={c} cy={8 + i * 9} r={2.6} className={A} /></g>)}</>; break
    case 'line': b = <><polyline points="4,34 16,30 28,32 40,22 56,24" className="cct__s" /><polyline points="4,30 16,24 28,20 40,14 56,8" className="cct__sa" /></>; break
    case 'slope': b = <><line x1={14} x2={46} y1={10} y2={22} className="cct__s" /><line x1={14} x2={46} y1={20} y2={30} className="cct__s" /><line x1={14} x2={46} y1={28} y2={10} className="cct__sa" /><circle cx={14} cy={28} r={2.4} className={A} /><circle cx={46} cy={10} r={2.4} className={A} /></>; break
    case 'small': b = <>{[0, 1, 2, 3].map((k) => <polyline key={k} transform={`translate(${(k % 2) * 28} ${Math.floor(k / 2) * 20})`} points={k === 3 ? '4,16 10,12 16,13 24,4' : '4,12 10,10 16,13 24,11'} className={k === 3 ? 'cct__sa' : 'cct__s'} />)}</>; break
    case 'area': b = <><path d="M4,40 L4,26 L20,22 L36,24 L56,14 L56,40 Z" className={G} /><path d="M4,40 L4,34 L20,32 L36,30 L56,26 L56,40 Z" className={A} /></>; break
    case 'stack100': b = <>{[0, 1, 2].map((i) => <g key={i}><rect x={6} y={8 + i * 11} width={[22, 16, 28][i]} height={8} className={A} /><rect x={6 + [22, 16, 28][i]} y={8 + i * 11} width={48 - [22, 16, 28][i]} height={8} className={G} /></g>)}</>; break
    case 'pie': b = <><circle cx={30} cy={22} r={16} className={G} /><path d="M30,22 L30,6 A16,16 0 1 1 15,27 Z" className={A} /></>; break
    case 'waffle': b = <>{Array.from({ length: 50 }, (_, i) => <rect key={i} x={6 + (i % 10) * 5} y={8 + Math.floor(i / 10) * 6} width={4} height={4.5} className={i >= 34 ? A : 'cct__e'} />)}</>; break
    case 'unit': b = <>{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={9 + (i % 8) * 6} cy={12 + Math.floor(i / 8) * 8} r={2.4} className={i >= 18 ? A : G} />)}</>; break
    case 'treemap': b = <><rect x={4} y={4} width={30} height={36} className={A} /><rect x={35} y={4} width={21} height={20} className={G} /><rect x={35} y={25} width={12} height={15} className={G} /><rect x={48} y={25} width={8} height={15} className={G} /></>; break
    case 'waterfall': b = <><rect x={4} y={14} width={8} height={26} className={G} /><rect x={14} y={8} width={8} height={6} className={A} /><rect x={24} y={8} width={8} height={10} className="cct__b" /><rect x={34} y={18} width={8} height={6} className="cct__b" /><rect x={44} y={24} width={8} height={16} className={G} /></>; break
    case 'hist': b = <>{[6, 12, 22, 30, 24, 14, 8, 4].map((h, i) => <rect key={i} x={6 + i * 6} y={40 - h} width={5.6} height={h} className={i === 3 ? A : G} />)}</>; break
    case 'box': b = <>{[0, 1].map((i) => <g key={i}><line x1={8} x2={52} y1={14 + i * 16} y2={14 + i * 16} className="cct__l" /><rect x={18 + i * 6} y={9 + i * 16} width={18} height={10} className={i ? A : G} /></g>)}</>; break
    case 'scatter': b = <>{[[8, 34], [14, 30], [20, 28], [24, 22], [30, 24], [36, 16], [42, 14], [48, 10], [16, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4} className={i === 8 ? A : G} />)}</>; break
    case 'bubble': b = <><circle cx={16} cy={28} r={8} className={G} /><circle cx={34} cy={18} r={11} className={A} opacity={0.7} /><circle cx={48} cy={30} r={5} className={G} /></>; break
    case 'heat': b = <>{Array.from({ length: 24 }, (_, i) => <rect key={i} x={6 + (i % 8) * 6} y={8 + Math.floor(i / 8) * 9} width={5.4} height={8} className={A} opacity={0.15 + ((i * 7) % 10) / 12} />)}</>; break
    case 'table': b = <>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={6} y={8 + i * 8} width={18} height={2.4} className={G} /><rect x={38} y={8 + i * 8} width={14} height={2.4} className={i === 2 ? A : G} /></g>)}<line x1={6} x2={54} y1={5} y2={5} className="cct__l" /></>; break
    case 'kpi': b = <><text x={30} y={28} textAnchor="middle" className="cct__t">92%</text><rect x={18} y={33} width={24} height={2.4} className={G} /></>; break
    case 'bullet': b = <>{[0, 1].map((i) => <g key={i}><rect x={6} y={10 + i * 15} width={48} height={10} className="cct__e" /><rect x={6} y={13 + i * 15} width={[34, 22][i]} height={4} className={i ? 'cct__b' : A} /><line x1={36} x2={36} y1={9 + i * 15} y2={21 + i * 15} className="cct__k" /></g>)}</>; break
    case 'diverge': b = <>{[12, -8, 18, -14].map((v, i) => <rect key={i} x={v > 0 ? 30 : 30 + v} y={7 + i * 9} width={Math.abs(v)} height={6} className={v > 0 ? A : 'cct__b'} />)}<line x1={30} x2={30} y1={4} y2={42} className="cct__k" /></>; break
    case 'choro': b = <><path d="M10,10 L28,6 L32,18 L18,24 Z" className={A} opacity={0.9} /><path d="M32,18 L50,12 L52,30 L36,34 Z" className={A} opacity={0.35} /><path d="M18,24 L32,18 L36,34 L20,40 Z" className={A} opacity={0.6} /></>; break
    case 'symbol': b = <><path d="M10,12 L30,6 L52,14 L48,38 L20,40 Z" className="cct__e" /><circle cx={24} cy={18} r={6} className={A} opacity={0.7} /><circle cx={40} cy={28} r={3.5} className={G} /><circle cx={30} cy={34} r={2.5} className={G} /></>; break
    case 'sankey': b = <><path d="M8,8 C30,8 30,14 52,14 L52,26 C30,26 30,20 8,20 Z" className={A} opacity={0.5} /><path d="M8,22 C30,22 30,30 52,30 L52,38 C30,38 30,32 8,32 Z" className={G} opacity={0.6} /></>; break
    case 'gantt': b = <><rect x={6} y={8} width={18} height={6} className={G} /><rect x={16} y={18} width={20} height={6} className={G} /><rect x={30} y={28} width={16} height={6} className={A} /><line x1={38} x2={38} y1={4} y2={40} className="cct__k" /></>; break
    case 'flow': b = <><rect x={4} y={16} width={14} height={10} rx={2} className={G} /><polygon points="30,12 38,21 30,30 22,21" className={A} /><rect x={42} y={16} width={14} height={10} rx={2} className={G} /><line x1={18} x2={22} y1={21} y2={21} className="cct__l" /><line x1={38} x2={42} y1={21} y2={21} className="cct__l" /></>; break
    case 'swarm': b = <>{[[10, 24], [16, 20], [16, 28], [22, 24], [22, 16], [22, 32], [28, 20], [28, 28], [34, 24], [34, 16], [40, 24], [46, 22], [52, 26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} className={i === 4 || i === 9 ? A : G} />)}</>; break
    case 'bump': b = <><polyline points="6,30 22,22 38,14 54,8" className="cct__sa" /><polyline points="6,8 22,14 38,22 54,22" className="cct__s" /><polyline points="6,20 22,30 38,30 54,32" className="cct__s" /></>; break
    case 'stream': b = <><path d="M4,22 C14,14 24,18 34,10 C44,6 50,14 56,16 L56,26 C50,24 44,30 34,30 C24,30 14,26 4,26 Z" className={A} opacity={0.7} /><path d="M4,26 C14,26 24,30 34,30 C44,30 50,24 56,26 L56,34 C50,36 44,40 34,40 C24,38 14,32 4,30 Z" className={G} /></>; break
    case 'alluvial': b = <><rect x={6} y={6} width={4} height={14} className={A} /><rect x={6} y={24} width={4} height={14} className={G} /><rect x={50} y={6} width={4} height={20} className={G} /><rect x={50} y={30} width={4} height={8} className={G} /><path d="M10,6 C30,6 30,6 50,6 L50,16 C30,16 30,20 10,20 Z" className={A} opacity={0.5} /><path d="M10,24 C30,24 30,16 50,16 L50,26 C30,26 30,38 10,38 Z" className={G} opacity={0.5} /></>; break
    case 'spider': b = <><polygon points="30,6 46,16 42,36 18,36 14,16" className="cct__e" /><polygon points="30,12 40,18 36,30 22,32 20,18" className={A} opacity={0.6} /></>; break
  }
  return <svg viewBox="0 0 60 44" className="cct" aria-hidden="true">{b}</svg>
}

/* ─────────── Exemples interactifs ─────────── */
const VW = 520, VH = 240
const CATS = ['Nord', 'Est', 'Ouest', 'Sud', 'Centre', 'Alpes', 'Littoral']

function Example({ ex, seed }: { ex: Ex; seed: number }) {
  const [sorted, setSorted] = useState(true)
  const [hl, setHl] = useState(0)
  const [bins, setBins] = useState(14)
  const [trend, setTrend] = useState(true)
  const r = useMemo(() => rng(seed), [seed])
  const vals = useMemo(() => CATS.map((n) => ({ n, v: Math.round(20 + r() * 80), w: Math.round(20 + r() * 80) })), [r])
  const blue = 'var(--blue)', gold = 'var(--gold)', grey = '#b8bdc3', good = 'var(--good)', bad = 'var(--bad)'
  let body: ReactNode = null, ctl: ReactNode = null

  if (ex === 'hbar' || ex === 'dot' || ex === 'group') {
    const d = sorted ? [...vals].sort((a, b) => b.v - a.v) : vals
    body = d.map((x, i) => {
      const y = 14 + i * 31
      return (
        <g key={x.n}>
          <text x={70} y={y + 14} textAnchor="end" className="cc__lbl">{x.n}</text>
          {ex === 'hbar' && <rect x={80} y={y} height={20} width={x.v * 4} fill={i === 0 && sorted ? blue : grey} rx={2} />}
          {ex === 'group' && <><rect x={80} y={y} height={10} width={x.v * 4} fill={blue} /><rect x={80} y={y + 10} height={10} width={x.w * 4} fill={gold} /></>}
          {ex === 'dot' && <><line x1={80 + Math.min(x.v, x.w) * 4} x2={80 + Math.max(x.v, x.w) * 4} y1={y + 10} y2={y + 10} stroke={grey} strokeWidth={3} /><circle cx={80 + x.v * 4} cy={y + 10} r={6} fill={blue} /><circle cx={80 + x.w * 4} cy={y + 10} r={6} fill={gold} /></>}
          <text x={86 + Math.max(x.v, ex === 'hbar' ? 0 : x.w) * 4} y={y + 14} className="cc__val">{x.v}</text>
        </g>
      )
    })
    ctl = <button type="button" className="chip" aria-pressed={sorted} onClick={() => setSorted((s) => !s)}>Trier</button>
  } else if (ex === 'line' || ex === 'small' || ex === 'area') {
    const series = [0, 1, 2, 3].map((k) => Array.from({ length: 24 }, (_, i) => 40 + k * 12 + Math.sin(i / 3 + k) * 14 + i * (k === 0 ? 2 : 0.5) + gauss(r) * 3))
    if (ex === 'small') body = series.map((s, k) => (
      <g key={k} transform={`translate(${(k % 2) * 260} ${Math.floor(k / 2) * 120})`}>
        <text x={8} y={16} className="cc__lbl">{CATS[k]}</text>
        <polyline fill="none" stroke={k === hl ? blue : '#6b7280'} strokeWidth={2} points={s.map((v, i) => `${10 + i * 10},${110 - v}`).join(' ')} />
      </g>
    ))
    else if (ex === 'area') {
      let acc = Array(24).fill(0)
      body = series.slice(0, 3).map((s, k) => {
        const lo = acc, hi = acc.map((a, i) => a + s[i] / 3); acc = hi
        const pts = hi.map((v, i) => `${20 + i * 21},${VH - 20 - v * 1.7}`).concat(lo.map((v, i) => `${20 + i * 21},${VH - 20 - v * 1.7}`).reverse())
        return <polygon key={k} points={pts.join(' ')} fill={k === 0 ? blue : k === 1 ? gold : grey} opacity={0.85} />
      })
    } else body = series.map((s, k) => (
      <polyline key={k} fill="none" stroke={k === hl ? blue : grey} strokeWidth={k === hl ? 3 : 1.5} points={s.map((v, i) => `${20 + i * 21},${VH - 20 - v * 1.6}`).join(' ')} />
    ))
    if (ex !== 'area') ctl = <>{[0, 1, 2, 3].map((k) => <button key={k} type="button" className="chip" aria-pressed={hl === k} onClick={() => setHl(k)}>{CATS[k]}</button>)}</>
  } else if (ex === 'slope') {
    body = vals.map((x, i) => (
      <g key={x.n} onMouseEnter={() => setHl(i)}>
        <line x1={120} x2={400} y1={VH - 20 - x.v * 2} y2={VH - 20 - x.w * 2} stroke={i === hl ? (x.w > x.v ? good : bad) : grey} strokeWidth={i === hl ? 3 : 1.5} />
        <text x={112} y={VH - 16 - x.v * 2} textAnchor="end" className="cc__lbl">{x.n} {x.v}</text>
        <text x={408} y={VH - 16 - x.w * 2} className="cc__lbl">{x.w}</text>
      </g>
    ))
    ctl = <span className="mono cc__hint">Survolez une ligne</span>
  } else if (ex === 'stack100') {
    body = vals.slice(0, 5).map((x, i) => {
      const parts = [x.v, x.w, 60], tot = parts.reduce((a, b) => a + b, 0)
      let off = 80
      return <g key={x.n}><text x={72} y={30 + i * 42} textAnchor="end" className="cc__lbl">{x.n}</text>
        {parts.map((p, k) => { const w = (p / tot) * 400; const el = <rect key={k} x={off} y={16 + i * 42} width={w} height={24} fill={[blue, gold, grey][k]} />; off += w; return el })}</g>
    })
  } else if (ex === 'treemap') {
    const items = [{ n: 'Nucléaire', v: 67 }, { n: 'Hydraulique', v: 12 }, { n: 'Éolien', v: 9 }, { n: 'Solaire', v: 5 }, { n: 'Gaz', v: 4 }, { n: 'Bioénergies', v: 3 }]
    let x = 0
    body = items.map((it, i) => {
      const w = (it.v / 100) * VW
      const el = i < 2 ? <g key={it.n}><rect x={x} y={0} width={w - 2} height={VH} fill={i === 0 ? blue : gold} /><text x={x + 8} y={20} className="cc__in">{it.n} {it.v} %</text></g> : null
      x += i < 2 ? w : 0
      return el
    })
    const restW = VW - x, small = items.slice(2), tot = small.reduce((a, b) => a + b.v, 0)
    let y = 0
    body = [...(body as ReactNode[]), ...small.map((it) => { const h = (it.v / tot) * VH; const el = <g key={it.n}><rect x={x} y={y} width={restW} height={h - 2} fill={grey} /><text x={x + 6} y={y + 16} className="cc__in cc__in--dark">{it.n} {it.v} %</text></g>; y += h; return el })]
    ctl = <span className="mono cc__hint">Mix de production 2024, ordres de grandeur (RTE)</span>
  } else if (ex === 'waterfall') {
    const steps = [{ n: '2023', v: 320, t: 1 }, { n: 'Disponibilité', v: 35 }, { n: 'Fin des contrôles', v: 12 }, { n: 'Modulation', v: -6 }, { n: '2024', v: 361, t: 1 }]
    let acc = 0
    body = steps.map((s, i) => {
      const y0 = (v: number) => VH - 30 - ((v - 250) / 130) * (VH - 50)
      let top: number, bot: number
      if (s.t) { top = y0(s.v); bot = y0(250); acc = s.v } else { top = y0(Math.max(acc, acc + s.v)); bot = y0(Math.min(acc, acc + s.v)); acc += s.v }
      return <g key={s.n}><rect x={30 + i * 96} y={top} width={70} height={bot - top} fill={s.t ? '#6b7280' : s.v > 0 ? good : bad} /><text x={65 + i * 96} y={top - 5} textAnchor="middle" className="cc__val">{s.t ? s.v : (s.v > 0 ? '+' : '') + s.v}</text><text x={65 + i * 96} y={VH - 12} textAnchor="middle" className="cc__lbl">{s.n}</text></g>
    })
    ctl = <span className="mono cc__hint">Production nucléaire, TWh (illustratif)</span>
  } else if (ex === 'hist' || ex === 'box') {
    const groups = [0, 1, 2].map((g) => Array.from({ length: 400 }, () => 50 + g * 8 + gauss(r) * (10 + g * 4) + (g === 2 && r() < 0.15 ? 30 : 0)))
    if (ex === 'hist') {
      const xs = groups[0], b = Array(bins).fill(0), lo = 10, hi = 100
      xs.forEach((v) => { const k = Math.floor(((v - lo) / (hi - lo)) * bins); if (k >= 0 && k < bins) b[k]++ })
      const mx = Math.max(...b), w = (VW - 40) / bins
      body = b.map((c, i) => <rect key={i} x={20 + i * w} y={VH - 20 - (c / mx) * (VH - 40)} width={w - 1} height={(c / mx) * (VH - 40)} fill={blue} />)
      ctl = <label className="mono cc__hint">Classes <input type="range" min={5} max={40} value={bins} onChange={(e) => setBins(+e.target.value)} /></label>
    } else body = groups.map((g, k) => {
      const s = [...g].sort((a, b) => a - b), q = (p: number) => s[Math.floor(p * (s.length - 1))]
      const x = (v: number) => 40 + ((v - 0) / 140) * (VW - 60), y = 40 + k * 70
      return <g key={k}><text x={34} y={y + 5} textAnchor="end" className="cc__lbl">{CATS[k]}</text>
        <line x1={x(q(0.05))} x2={x(q(0.95))} y1={y} y2={y} stroke="#6b7280" />
        <rect x={x(q(0.25))} y={y - 14} width={x(q(0.75)) - x(q(0.25))} height={28} fill={k === 2 ? gold : 'var(--blue-tint)'} stroke={blue} />
        <line x1={x(q(0.5))} x2={x(q(0.5))} y1={y - 14} y2={y + 14} stroke={blue} strokeWidth={3} /></g>
    })
  } else if (ex === 'scatter' || ex === 'bubble') {
    const pts = Array.from({ length: 60 }, () => { const a = r() * 100; return { a, b: a * 0.7 + gauss(r) * 12 + 10, c: 3 + r() * 14 } })
    body = <>{pts.map((p, i) => <circle key={i} cx={30 + p.a * 4.6} cy={VH - 20 - p.b * 2} r={ex === 'bubble' ? p.c : 4} fill={blue} opacity={ex === 'bubble' ? 0.35 : 0.75} />)}
      {trend && <line x1={30} x2={490} y1={VH - 20 - 10 * 2} y2={VH - 20 - 80 * 2} stroke={gold} strokeWidth={2.5} strokeDasharray="6 4" />}</>
    ctl = <button type="button" className="chip" aria-pressed={trend} onClick={() => setTrend((t) => !t)}>Tendance</button>
  } else if (ex === 'heat') {
    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
    body = days.map((d, j) => <g key={d}><text x={28} y={20 + j * 30} textAnchor="end" className="cc__lbl">{d}</text>
      {Array.from({ length: 24 }, (_, h) => { const v = 0.3 + 0.35 * Math.sin(((h - 7) / 24) * Math.PI * 2) * (j < 5 ? 1 : 0.6) + 0.25 * (h === 19 ? 1 : 0) + r() * 0.1; return <rect key={h} x={34 + h * 20} y={6 + j * 30} width={19} height={28} fill={`color-mix(in oklab, var(--blue) ${Math.round(Math.max(5, Math.min(100, v * 100)))}%, #fff)`} /> })}</g>)
    ctl = <span className="mono cc__hint">Consommation par jour et par heure (illustratif)</span>
  } else if (ex === 'diverge') {
    body = vals.map((x, i) => { const d = x.v - 55; return <g key={x.n}><text x={160} y={24 + i * 31} textAnchor="end" className="cc__lbl">{x.n}</text>
      <rect x={d >= 0 ? 300 : 300 + d * 3} y={10 + i * 31} width={Math.abs(d) * 3} height={20} fill={d >= 0 ? good : bad} /><text x={d >= 0 ? 306 + d * 3 : 294 + d * 3} y={24 + i * 31} textAnchor={d >= 0 ? 'start' : 'end'} className="cc__val">{d > 0 ? '+' : ''}{d}</text></g> })
    body = <>{body}<line x1={300} x2={300} y1={4} y2={VH - 4} stroke="#2b2c30" /></>
  } else if (ex === 'bullet') {
    body = vals.slice(0, 4).map((x, i) => { const y = 20 + i * 52; return <g key={x.n}><text x={80} y={y + 18} textAnchor="end" className="cc__lbl">{x.n}</text>
      <rect x={90} y={y} width={400} height={28} fill="#eceef1" /><rect x={90} y={y} width={240} height={28} fill="#dfe2e6" />
      <rect x={90} y={y + 9} width={x.v * 4} height={10} fill={x.v >= 60 ? blue : bad} /><line x1={90 + 60 * 4} x2={90 + 60 * 4} y1={y + 3} y2={y + 25} stroke="#2b2c30" strokeWidth={3} /></g> })
  } else if (ex === 'kpi') {
    body = <g><text x={VW / 2} y={100} textAnchor="middle" className="cc__big">92,4 %</text><text x={VW / 2} y={140} textAnchor="middle" className="cc__lbl">Disponibilité du parc, novembre</text><text x={VW / 2} y={175} textAnchor="middle" className="cc__val" fill={good}>▲ +1,8 pt vs cible de 90,6 %</text></g>
  } else if (ex === 'choro' || ex === 'symbol') {
    const vs = Object.entries(REGIONS)
    const mx = Math.max(...vs.map(([, x]) => x.wind))
    return (
      <div className="cc__ex">
        <svg viewBox={`-10 -10 ${FR_W + 20} ${FR_H + 20}`} className="cc__map" role="img" aria-label="Exemple de carte">
          {vs.map(([n, x]) => <path key={n} d={x.d} fill={ex === 'choro' ? `color-mix(in oklab, var(--blue) ${Math.round(10 + (x.solar / 4500) * 90)}%, #fff)` : '#eceef1'} stroke="#fff" strokeWidth={1.5} />)}
          {ex === 'symbol' && vs.map(([n, x]) => { const bb = x.d.match(/M(-?\d+),(-?\d+)/); if (!bb) return null; return <circle key={n} cx={+bb[1] + 30} cy={+bb[2] + 30} r={4 + Math.sqrt(x.wind / mx) * 30} fill={blue} opacity={0.5} stroke={blue} /> })}
        </svg>
        <p className="mono cc__hint">{ex === 'choro' ? 'Solaire installé par région, fin 2024 (ODRÉ)' : 'Éolien installé par région, fin 2024 (ODRÉ) · position approximative'}</p>
      </div>
    )
  } else if (ex === 'sankey') {
    const src = [{ n: 'Nucléaire', v: 362, c: blue }, { n: 'Renouvelables', v: 150, c: good }, { n: 'Fossiles', v: 25, c: '#6b7280' }]
    const dst = [{ n: 'Consommation', v: 449 }, { n: 'Exportations', v: 89 }]
    const tot = 537, k = (VH - 30) / tot
    let ys = 10, yd = 10
    const yd0 = [10, 10 + dst[0].v * k + 10]
    const offs = [0, 0]
    body = <>{src.map((s) => {
      const h = s.v * k, y = ys; ys += h + 6
      const shareExp = s.v / tot * dst[1].v, shareCons = s.v - shareExp
      const parts = [shareCons, shareExp].map((pv, j) => { const hh = pv * k; const y1 = y + (j ? shareCons * k : 0); const y2 = yd0[j] + offs[j]; offs[j] += hh
        return <path key={j} d={`M110,${y1} C260,${y1} 260,${y2} 410,${y2} L410,${y2 + hh} C260,${y2 + hh} 260,${y1 + hh} 110,${y1 + hh} Z`} fill={s.c} opacity={0.35} /> })
      return <g key={s.n}><rect x={100} y={y} width={10} height={h} fill={s.c} /><text x={94} y={y + h / 2 + 4} textAnchor="end" className="cc__lbl">{s.n}</text>{parts}</g>
    })}{dst.map((d, j) => { const h = d.v * k; const y = j ? yd0[1] : yd; return <g key={d.n}><rect x={410} y={y} width={10} height={h} fill="#2b2c30" /><text x={426} y={y + h / 2 + 4} className="cc__lbl">{d.n}</text></g> })}</>
    ctl = <span className="mono cc__hint">Électricité française 2024, TWh, ordres de grandeur (RTE)</span>
  } else if (ex === 'table') {
    return (
      <div className="cc__ex">
        <table className="cc__table"><thead><tr><th>Site</th><th>Disponibilité</th><th>Écart à la cible</th></tr></thead>
          <tbody>{vals.map((x) => <tr key={x.n}><td>{x.n}</td><td><span className="cc__cellbar" style={{ width: `${x.v}%` }} />{x.v} %</td><td style={{ color: x.v >= 55 ? 'var(--good)' : 'var(--bad)' }}>{x.v >= 55 ? '▲' : '▼'} {Math.abs(x.v - 55)} pt</td></tr>)}</tbody></table>
      </div>
    )
  }
  else if (ex === 'pie') {
    const parts = [{ n: 'Nucléaire', v: 67 }, { n: 'Renouvelables', v: 28 }, { n: 'Fossiles', v: 5 }]
    if (sorted) {
      let a0 = -Math.PI / 2
      body = <g transform={`translate(${VW / 2 - 60} ${VH / 2})`}>{parts.map((p, i) => {
        const a1 = a0 + (p.v / 100) * Math.PI * 2, R = 100, am = (a0 + a1) / 2
        const d = `M0,0 L${R * Math.cos(a0)},${R * Math.sin(a0)} A${R},${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${R * Math.cos(a1)},${R * Math.sin(a1)} Z`
        a0 = a1
        return <g key={p.n}><path d={d} fill={i === 0 ? blue : grey} stroke="#fff" strokeWidth={2} /><text x={(R + 14) * Math.cos(am)} y={(R + 14) * Math.sin(am) + 4} textAnchor={Math.cos(am) >= 0 ? 'start' : 'end'} className="cc__lbl">{p.n} {p.v} %</text></g>
      })}</g>
    } else body = parts.map((p, i) => <g key={p.n}><text x={110} y={60 + i * 50} textAnchor="end" className="cc__lbl">{p.n}</text><rect x={120} y={44 + i * 50} width={p.v * 5} height={24} fill={i === 0 ? blue : grey} /><text x={126 + p.v * 5} y={60 + i * 50} className="cc__val">{p.v} %</text></g>)
    ctl = <><button type="button" className="chip" aria-pressed={sorted} onClick={() => setSorted(true)}>Camembert</button><button type="button" className="chip" aria-pressed={!sorted} onClick={() => setSorted(false)}>En barres</button><span className="mono cc__hint">Mix 2024, ordres de grandeur (RTE)</span></>
  } else if (ex === 'waffle' || ex === 'unit') {
    const k = ex === 'waffle' ? 41 : 18
    const n = ex === 'waffle' ? 100 : 57, cols = ex === 'waffle' ? 10 : 19, s = ex === 'waffle' ? 19 : 22
    body = <g transform={`translate(${ex === 'waffle' ? 40 : 30} 14)`}>{Array.from({ length: n }, (_, i) => {
      const x = (i % cols) * (s + 3), y = Math.floor(i / cols) * (s + 3), on = i < k
      return ex === 'waffle' ? <rect key={i} x={x} y={y} width={s} height={s} rx={2} fill={on ? blue : '#e3e4e6'} /> : <circle key={i} cx={x + s / 2} cy={y + s / 2} r={s / 2 - 1} fill={i >= 57 - 25 ? blue : '#d5d7da'} />
    })}{ex === 'waffle' && <><text x={260} y={90} className="cc__big" style={{ fill: 'var(--blue)' }}>41</text><text x={262} y={120} className="cc__lbl">arrêts sur 100 dépassent leur durée</text></>}</g>
    if (ex === 'unit') { body = <>{body}<text x={30} y={VH - 14} className="cc__lbl">1 rond = 1 réacteur · en bleu, les 25 réacteurs de 1 300 MW et plus (EDF)</text></> }
  } else if (ex === 'gantt') {
    const T = [{ n: 'Études', s: 0, e: 3 }, { n: 'Achats', s: 2, e: 6 }, { n: 'Formation', s: 5, e: 8, late: 1.5 }, { n: 'Travaux', s: 8, e: 11 }]
    const x = (m: number) => 110 + m * 34
    body = <>{T.map((t, i) => <g key={t.n}><text x={100} y={40 + i * 46} textAnchor="end" className="cc__lbl">{t.n}</text><rect x={x(t.s)} y={24 + i * 46} width={x(t.e) - x(t.s)} height={24} rx={3} fill={t.late ? blue : grey} />{t.late && <rect x={x(t.e)} y={24 + i * 46} width={t.late * 34} height={24} rx={3} fill={bad} opacity={0.4} />}</g>)}
      <line x1={x(6.5)} x2={x(6.5)} y1={10} y2={VH - 20} stroke={gold} strokeWidth={2} /><text x={x(6.5)} y={VH - 6} textAnchor="middle" className="cc__val">aujourd’hui</text></>
  } else if (ex === 'flow') {
    const B = [{ x: 20, t: 'Demande de travaux' }, { x: 150, t: 'Pièce en stock ?' }, { x: 300, t: 'Réserver' }, { x: 300, t: 'Commander', y: 150 }, { x: 430, t: 'Intervention' }]
    body = <>{B.map((b, i) => <g key={i}>{i === 1 ? <polygon points={`${b.x + 55},${70} ${b.x + 110},${100} ${b.x + 55},${130} ${b.x},${100}`} fill="#fff" stroke={blue} strokeWidth={2} /> : <rect x={b.x} y={(b.y ?? 75)} width={90} height={50} rx={6} fill={i === 3 ? 'var(--blue-tint)' : '#f1f2f4'} stroke={i === 3 ? blue : '#c9ccd1'} />}<text x={b.x + (i === 1 ? 55 : 45)} y={(b.y ?? 75) + 29} textAnchor="middle" className="cc__lbl">{b.t}</text></g>)}
      <path d="M110,100 L150,100 M260,100 L300,100 M390,100 L430,100 M205,130 L205,175 L300,175 M390,175 L475,175 L475,125" fill="none" stroke="#6b7280" strokeWidth={1.5} markerEnd="url(#cc-arr)" />
      <defs><marker id="cc-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#6b7280" /></marker></defs>
      <text x={272} y={94} className="cc__val">oui</text><text x={210} y={160} className="cc__val">non</text></>
  } else if (ex === 'swarm') {
    // Essaim : chaque point est poussé verticalement jusqu'à ne plus en chevaucher aucun.
    const groups = [0, 1, 2].map((g) => Array.from({ length: 46 }, () => 50 + g * 9 + gauss(r) * 14))
    const R = 4.2, x0 = 70, sx = 3.7
    body = <>{[20, 40, 60, 80, 100].map((t) => <text key={t} x={x0 + t * sx} y={VH - 4} textAnchor="middle" className="cc__val">{t} {t === 100 ? 'min' : ''}</text>)}{groups.map((vs, g) => {
      const cy = 45 + g * 72, placed: [number, number][] = []
      const pts = [...vs].sort((a, b) => a - b).map((v) => {
        const x = x0 + v * sx
        let dy = 0
        for (let k = 0; k < 60; k++) {
          dy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (R * 0.9)
          if (placed.every(([px, py]) => (px - x) ** 2 + (py - (cy + dy)) ** 2 >= (2 * R) ** 2)) break
        }
        placed.push([x, cy + dy])
        return [x, cy + dy] as const
      })
      return <g key={g}><text x={x0 - 12} y={cy + 4} textAnchor="end" className="cc__lbl">{CATS[g]}</text>
        {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={R - 0.6} fill={g === hl ? blue : grey} />)}</g>
    })}</>
    ctl = <>{[0, 1, 2].map((g) => <button key={g} type="button" className="chip" aria-pressed={hl === g} onClick={() => setHl(g)}>{CATS[g]}</button>)}<span className="mono cc__hint">Délai de réponse par site, données fictives</span></>
  } else if (ex === 'bump') {
    // Classement : le rang seul, ou la valeur réelle pour voir ce que le rang cache.
    const yrs = ['2020', '2021', '2022', '2023', '2024', '2025']
    const v = CATS.slice(0, 5).map((_, k) => yrs.map((_, i) => k === 4 ? 30 + i * 9 : 46 + k * 4 + Math.sin(i * 0.9 + k * 1.7) * 9))
    const rank = yrs.map((_, i) => [...v.keys()].sort((a, b) => v[b][i] - v[a][i]))
    const X = (i: number) => 60 + i * 76
    const Y = (k: number, i: number) => sorted ? 24 + rank[i].indexOf(k) * 44 : VH - 20 - (v[k][i] - 20) * 2.3
    body = <>{yrs.map((y, i) => <text key={y} x={X(i)} y={VH - 2} textAnchor="middle" className="cc__lbl">{y}</text>)}
      {v.map((_, k) => { const on = k === 4; const pts = yrs.map((_, i) => `${X(i)},${Y(k, i)}`).join(' '); return <g key={k}>
        <polyline points={pts} fill="none" stroke={on ? blue : grey} strokeWidth={on ? 4 : 2.5} strokeLinejoin="round" />
        {yrs.map((_, i) => <circle key={i} cx={X(i)} cy={Y(k, i)} r={on ? 6 : 4} fill={on ? blue : grey} />)}
        <text x={X(5) + 12} y={Y(k, 5) + 4} className="cc__lbl" fill={on ? blue : undefined}>{CATS[k]}</text></g> })}</>
    ctl = <><button type="button" className="chip" aria-pressed={sorted} onClick={() => setSorted(true)}>Rangs</button><button type="button" className="chip" aria-pressed={!sorted} onClick={() => setSorted(false)}>Valeurs</button><span className="mono cc__hint">Ventes par région, données fictives</span></>
  } else if (ex === 'stream') {
    // Flux empilé : base centrée (ondule) ou base à zéro (aires empilées classiques).
    const n = 48, names = ['Web', 'Téléphone', 'Agence', 'Courrier']
    const layers = [0, 1, 2, 3].map((k) => Array.from({ length: n }, (_, i) => Math.max(1, 12 + 11 * Math.sin(i / 6.5 + k * 1.3) + (k === 0 ? i * 0.45 : 0) - (k === 3 ? i * 0.15 : 0))))
    const tot = Array.from({ length: n }, (_, i) => layers.reduce((a, l) => a + l[i], 0))
    const max = Math.max(...tot), sy = (VH - 40) / max, X = (i: number) => 20 + i * ((VW - 40) / (n - 1))
    let acc = tot.map((t) => (sorted ? (max - t) / 2 : 0))
    const cols = [blue, gold, '#8a93a0', '#c7ccd2']
    body = layers.map((l, k) => {
      const lo = acc, hi = acc.map((a, i) => a + l[i]); acc = hi
      const pts = hi.map((y, i) => `${X(i)},${VH - 20 - y * sy}`).concat(lo.map((y, i) => `${X(i)},${VH - 20 - y * sy}`).reverse())
      // Étiquette directe, au point où la couche est la plus épaisse.
      const w = l.indexOf(Math.max(...l)), mid = VH - 20 - ((lo[w] + hi[w]) / 2) * sy
      return <g key={k}><polygon points={pts.join(' ')} fill={cols[k]} opacity={0.85} />
        <text x={X(Math.min(n - 6, Math.max(4, w)))} y={mid + 4} textAnchor="middle" className="cc__lbl" style={{ fill: k === 0 ? '#fff' : '#2b2c30' }}>{names[k]}</text></g>
    })
    ctl = <><button type="button" className="chip" aria-pressed={sorted} onClick={() => setSorted(true)}>Base centrée</button><button type="button" className="chip" aria-pressed={!sorted} onClick={() => setSorted(false)}>Base à zéro</button><span className="mono cc__hint">Demandes par canal, données fictives</span></>
  } else if (ex === 'alluvial') {
    // Alluvial : effectifs par offre sur trois années, rubans colorés par offre de départ.
    const st = ['2023', '2024', '2025'], cat = ['Essentiel', 'Confort', 'Premium']
    const F = [[[50, 14, 6], [8, 30, 4], [2, 4, 22]], [[42, 12, 6], [8, 34, 6], [2, 6, 24]]] // F[étape][de][vers], totaux conservés
    const cols = [blue, gold, '#8a93a0']
    const size = (s: number) => s === 0 ? F[0].map((row) => row.reduce((a, b) => a + b, 0)) : F[s - 1][0].map((_, j) => F[s - 1].reduce((a, row) => a + row[j], 0))
    const k = (VH - 40) / 140, gap = 10, X = (s: number) => 70 + s * 190
    const top = (s: number) => { const sz = size(s); let y = 10; return sz.map((v) => { const t = y; y += v * k + gap; return t }) }
    body = <>{[0, 1].map((s) => {
      const t0 = top(s), t1 = top(s + 1), o0 = size(s).map(() => 0), o1 = size(s + 1).map(() => 0)
      return F[s].map((row, a) => row.map((f, b) => {
        const h = f * k, y1 = t0[a] + o0[a], y2 = t1[b] + o1[b]; o0[a] += h; o1[b] += h
        // Couleur : l'offre d'où part le ruban ; le choix d'une offre isole ses rubans.
        const c = cols[a]
        const on = hl === a || hl > 2
        return <path key={`${s}${a}${b}`} d={`M${X(s) + 8},${y1} C${X(s) + 95},${y1} ${X(s + 1) - 95},${y2} ${X(s + 1)},${y2} L${X(s + 1)},${y2 + h} C${X(s + 1) - 95},${y2 + h} ${X(s) + 95},${y1 + h} ${X(s) + 8},${y1 + h} Z`} fill={c} opacity={on ? 0.55 : 0.12} />
      }))
    })}
    {st.map((y, s) => <g key={y}>{size(s).map((v, j) => <g key={j}><rect x={X(s)} y={top(s)[j]} width={8} height={v * k} fill="#2b2c30" />{s === 0 && <text x={X(s) - 6} y={top(s)[j] + (v * k) / 2 + 4} textAnchor="end" className="cc__lbl">{cat[j]}</text>}{s === 2 && <text x={X(s) + 14} y={top(s)[j] + (v * k) / 2 + 4} className="cc__lbl">{cat[j]} · {v}</text>}</g>)}<text x={X(s) + 4} y={VH - 2} textAnchor="middle" className="cc__lbl">{y}</text></g>)}</>
    ctl = <>{cat.map((c, j) => <button key={c} type="button" className="chip" aria-pressed={hl === j} onClick={() => setHl(j)}>{c}</button>)}<button type="button" className="chip" aria-pressed={hl > 2} onClick={() => setHl(9)}>Tout</button><span className="mono cc__hint">Clients par offre, données fictives</span></>
  } else if (ex === 'spider') {
    const ax = ['Sûreté', 'Coût', 'Délai', 'Qualité', 'Moral', 'Stock']
    const A = [80, 55, 62, 74, 48, 70], Bv = [72, 68, 50, 66, 60, 58]
    if (sorted) {
      const c = [VW / 2, VH / 2], R = 95, pt = (v: number, i: number) => [c[0] + (v / 100) * R * Math.sin((i / 6) * Math.PI * 2), c[1] - (v / 100) * R * Math.cos((i / 6) * Math.PI * 2)]
      body = <>{[25, 50, 75, 100].map((g) => <polygon key={g} points={ax.map((_, i) => pt(g, i).join(',')).join(' ')} fill="none" stroke="#e3e4e6" />)}
        {ax.map((a, i) => { const [x, y] = pt(118, i); return <text key={a} x={x} y={y + 4} textAnchor="middle" className="cc__lbl">{a}</text> })}
        <polygon points={Bv.map((v, i) => pt(v, i).join(',')).join(' ')} fill={grey} opacity={0.35} stroke={grey} /><polygon points={A.map((v, i) => pt(v, i).join(',')).join(' ')} fill={blue} opacity={0.2} stroke={blue} strokeWidth={2} /></>
    } else body = ax.map((a, i) => <g key={a}><text x={100} y={30 + i * 34} textAnchor="end" className="cc__lbl">{a}</text><rect x={110} y={18 + i * 34} width={A[i] * 3.6} height={11} fill={blue} /><rect x={110} y={29 + i * 34} width={Bv[i] * 3.6} height={11} fill={grey} /><text x={116 + Math.max(A[i], Bv[i]) * 3.6} y={34 + i * 34} className="cc__val">{A[i] - Bv[i] > 0 ? '+' : ''}{A[i] - Bv[i]}</text></g>)
    ctl = <><button type="button" className="chip" aria-pressed={sorted} onClick={() => setSorted(true)}>Radar</button><button type="button" className="chip" aria-pressed={!sorted} onClick={() => setSorted(false)}>En barres</button><span className="mono cc__hint">Site A (bleu) face au site B</span></>
  }
  return (
    <div className="cc__ex">
      <svg viewBox={`0 0 ${VW} ${VH}`} className="cc__svg" role="img" aria-label="Exemple interactif">{body}</svg>
      {ctl && <div className="cc__ctl">{ctl}</div>}
    </div>
  )
}


/* ─────────── Fiche détaillée ─────────── */
function TierMeter({ t }: { t: Tier }) {
  return (
    <span className={`cc-tier cc-tier--${t}`} title={TIERS[t].hint}>
      {[1, 2, 3, 4].map((k) => <i key={k} className={k <= 5 - t ? 'is-on' : ''} />)}
      <span>{TIERS[t].label}</span>
    </span>
  )
}

function Fiche({ id, msg, onPick, label }: { id: Ex; msg: string; onPick: (id: Ex) => void; label?: string }) {
  const c = byId(id)
  return (
    <article className="cc-fiche" key={id}>
      <header className="cc-fiche__head">
        <div>
          <p className="mono cc-fiche__k">{label ?? FAMS.find((f) => f.id === c.fam)?.label}</p>
          <h4 className="cc-fiche__name">{c.name}</h4>
        </div>
        <TierMeter t={c.tier} />
      </header>
      <div className="cc-fiche__body">
        <div className="cc-fiche__ex">
          {msg.trim() && <p className="cc-fiche__msg">{msg.trim()}</p>}
          <Example ex={c.id} seed={7} />
        </div>
        <div className="cc-fiche__cols">
          <section><h5 className="mono">Quand l’utiliser</h5><p>{c.use}</p></section>
          <section><h5 className="mono is-bad">Quand l’éviter</h5><p>{c.avoid}</p></section>
          <section className="cc-fiche__tips"><h5 className="mono">Pour bien le faire</h5><ul>{c.tips.map((t) => <li key={t}>{t}</li>)}</ul></section>
          <section><h5 className="mono">Alternatives</h5>
            <div className="cc-fiche__alt">{c.alt.map((a) => <button key={a} type="button" className="cc-alt" onClick={() => onPick(a)}><Thumb id={a} /><span>{byId(a).name}</span></button>)}</div>
          </section>
        </div>
      </div>
    </article>
  )
}

/* ─────────── Atelier : désencombrer pas à pas ─────────── */
const AT = [
  { n: 'Magasin Nord', v: 12.4 }, { n: 'Magasin Est', v: 8.1 }, { n: 'Magasin Ouest', v: 19.6 },
  { n: 'Magasin Sud', v: 9.3 }, { n: 'Magasin Centre', v: 10.8 }, { n: 'Magasin Littoral', v: 7.2 },
]
const STEPS = [
  { id: 'clean', label: 'Retirer cadre, grille et ombres', why: 'Chaque élément qui n’apporte pas d’information coûte de l’attention.' },
  { id: 'sort', label: 'Trier les barres', why: 'L’ordre fait le travail de comparaison à la place du lecteur.' },
  { id: 'color', label: 'Une seule couleur, pour le message', why: 'Le gris met en contexte, la couleur désigne.' },
  { id: 'labels', label: 'Étiqueter directement', why: 'Plus d’allers-retours vers un axe ou une légende.' },
  { id: 'title', label: 'Un titre qui dit la conclusion', why: 'Le lecteur sait quoi chercher avant de regarder.' },
  { id: 'context', label: 'Dire quoi, où, quand, et d’où ça vient', why: 'Une ligne de contexte sous le titre, la source et l’auteur en pied : le graphique tient debout même partagé seul.' },
] as const
type StepId = typeof STEPS[number]['id']
const RAINBOW = ['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47']

function Atelier() {
  const [on, setOn] = useState<Record<StepId, boolean>>({ clean: false, sort: false, color: false, labels: false, title: false, context: false })
  const n = Object.values(on).filter(Boolean).length
  const data = on.sort ? [...AT].sort((a, b) => b.v - a.v) : AT
  const W = 520, H = 250, left = on.labels ? 120 : 110, x = (v: number) => left + (v / 22) * (W - left - 50)
  const worst = AT.reduce((a, b) => (b.v > a.v ? b : a))
  return (
    <div className="cc-at">
      <ol className="cc-at__steps">
        {STEPS.map((s, i) => (
          <li key={s.id}>
            <button type="button" className="cc-at__step" aria-pressed={on[s.id]} onClick={() => setOn((o) => ({ ...o, [s.id]: !o[s.id] }))}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              <b>{s.label}</b>
              <small>{s.why}</small>
            </button>
          </li>
        ))}
        <li className="cc-at__ctl">
          <button type="button" className="chip" onClick={() => setOn({ clean: true, sort: true, color: true, labels: true, title: true, context: true })}>Tout appliquer</button>
          <button type="button" className="chip" onClick={() => setOn({ clean: false, sort: false, color: false, labels: false, title: false, context: false })}>Revenir au départ</button>
        </li>
      </ol>
      <figure className={`cc-at__fig${on.clean ? '' : ' is-raw'}`}>
        <p className="mono cc-at__count">{n} / {STEPS.length} réflexes appliqués</p>
        {on.title
          ? <p className="cc-at__title">Le magasin Ouest met <b>deux fois plus de temps</b> que les autres à réapprovisionner</p>
          : <p className="cc-at__title is-raw">Délai moyen de réapprovisionnement par magasin (jours)</p>}
        {on.context && <p className="cc-at__sub">Délai moyen entre la commande et la mise en rayon, en jours, pour les 6 magasins du réseau, de janvier à juin.</p>}
        <svg viewBox={`0 0 ${W} ${H}`} className="cc__svg" role="img"
          aria-label={on.context ? `Barres horizontales : le magasin Ouest met ${worst.v.toLocaleString('fr-FR')} jours à réapprovisionner, les cinq autres entre 7 et 12 jours.` : 'Graphique en cours de désencombrement'}>
          {!on.clean && <rect x={0} y={0} width={W} height={H} fill="#f2f2f2" stroke="#bfbfbf" />}
          {!on.clean && [0, 5, 10, 15, 20].map((t) => <line key={t} x1={x(t)} x2={x(t)} y1={10} y2={H - 26} stroke="#d0d0d0" />)}
          {!on.labels && [0, 5, 10, 15, 20].map((t) => <text key={t} x={x(t)} y={H - 10} textAnchor="middle" className="cc__val">{t}</text>)}
          {data.map((d, i) => {
            const y = 16 + i * 36, hot = d.n === worst.n
            const fill = on.color ? (hot ? 'var(--blue)' : '#c3c5c8') : RAINBOW[AT.indexOf(d)]
            return (
              <g key={d.n} className="cc-at__row" style={{ transform: `translateY(${y}px)` }}>
                <text x={left - 8} y={17} textAnchor="end" className={on.color && hot ? 'cc__lbl cc-at__hot' : 'cc__lbl'}>{d.n}</text>
                <rect x={left} y={0} width={x(d.v) - left} height={24} fill={fill} className="cc-at__bar" style={on.clean ? undefined : { filter: 'drop-shadow(2px 2px 1px rgba(0,0,0,.25))' }} />
                {on.labels && <text x={x(d.v) + 6} y={17} className={on.color && hot ? 'cc__val cc-at__hot' : 'cc__val'}>{d.v.toLocaleString('fr-FR')} j</text>}
              </g>
            )
          })}
          {!on.labels && !on.color && (
            <g transform={`translate(${W - 120} 18)`}>
              <rect x={-6} y={-10} width={118} height={AT.length * 13 + 8} fill="#fff" stroke="#bfbfbf" />
              {AT.map((d, i) => <g key={d.n} transform={`translate(0 ${i * 13})`}><rect width={8} height={8} y={-7} fill={RAINBOW[i]} /><text x={12} className="cc__val">{d.n}</text></g>)}
            </g>
          )}
        </svg>
        <figcaption className="mono">{on.context ? 'Source : outil de gestion des stocks, données fictives · Graphique : Xavier Tinel' : 'Données fictives'}</figcaption>
      </figure>
    </div>
  )
}

/* ─────────── Composant principal ─────────── */
/** Nombre de colonnes pour des rangées pleines : 10 au plus, sans orpheline en bout de grille. */
function cols(n: number) {
  if (n <= 10) return Math.max(1, n)
  for (let c = 10; c >= 5; c--) if (n % c === 0) return c
  return Math.ceil(n / Math.ceil(n / 10))
}

/** La phrase du message : facultative, elle s'affiche en titre de l'exemple. */
function MsgField({ msg, setMsg }: { msg: string; setMsg: (v: string) => void }) {
  return (
    <label className="cc-msg">
      <span className="mono">Votre message en une phrase (facultatif)</span>
      <input value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={140} placeholder="Ex. : Le magasin Ouest met deux fois plus de temps à réapprovisionner" />
    </label>
  )
}

export default function ChartChooser() {
  const [mode, setMode] = useState<'guide' | 'cat' | 'atelier'>('guide')
  const [goal, setGoal] = useState<Goal | null>(null)
  const [ans, setAns] = useState<Record<string, string>>({})
  const [step, setStep] = useState(0)
  const [fam, setFam] = useState<Fam | 'all'>('all')
  const [sel, setSel] = useState<Ex>('hbar')
  const [msg, setMsg] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const qs = goal ? FOLLOW[goal] : []
  const total = goal ? 1 + qs.length : 3
  const done = !!goal && step > qs.length
  const recs = done ? recommend(goal!, ans) : []
  const list = fam === 'all' ? CHARTS : CHARTS.filter((c) => c.fam === fam)
  const open = (id: Ex) => { setSel(id); setMode('cat'); setFam('all') }
  // Chaque écran du questionnaire commence en haut de l'outil.
  const top = () => window.requestAnimationFrame(() => {
    const el = root.current
    if (!el) return
    const y = el.getBoundingClientRect().top
    const head = document.querySelector('.header')?.getBoundingClientRect().height ?? 64
    if (y < head || y > head + 40) scrollToEl(el, -(head + 8))
  })
  const go = (n: number) => { setStep(n); top() }
  const restart = () => { setGoal(null); setAns({}); go(0) }
  const q = step > 0 && !done ? qs[step - 1] : null

  return (
    <div className="cc" ref={root}>
      <div className="cc-tabs" role="tablist" aria-label="Mode" onKeyDown={onTabsKeyDown}>
        {([['guide', 'Guide'], ['cat', 'Catalogue'], ['atelier', 'Atelier']] as const).map(([k, l]) => (
          <button key={k} type="button" {...tabProps(`cc-${k}`, mode === k, 'cc-panel')} onClick={() => setMode(k)}>{l}{k === 'cat' && <small> {CHARTS.length}</small>}</button>
        ))}
      </div>

      <div className="tabpanel" role="tabpanel" id="cc-panel" aria-labelledby={`tab-cc-${mode}`}>
      {mode === 'guide' && !done && (
        <div className="ccw" key={step}>
          <div className="ccw__bar">
            {step > 0 ? <button type="button" className="ccw__back mono" onClick={() => go(step - 1)}>← Retour</button> : <span />}
            <span className="ccw__dots" aria-label={`Question ${step + 1} sur ${total}`}>{Array.from({ length: total }, (_, k) => <i key={k} className={k < step ? 'is-done' : k === step ? 'is-cur' : ''} />)}</span>
          </div>
          {step === 0 ? (
            <>
              <p className="ccw__q">Que voulez-vous montrer ?</p>
              <div className="ccw__goals">
                {GOALS.map((g) => <button key={g.id} type="button" className="cc__opt" aria-pressed={goal === g.id} onClick={() => { setGoal(g.id); setAns({}); go(1) }}><b>{g.label.replace(/^Montrer /, '').replace(/^./, (c) => c.toUpperCase())}</b><small>{g.hint}</small></button>)}
              </div>
            </>
          ) : q && (
            <>
              <p className="ccw__q">{q.q}</p>
              <div className="ccw__opts">
                {q.opts.map((o) => <button key={o.id} type="button" className="cc__opt" aria-pressed={ans[q.id] === o.id} onClick={() => { setAns((a) => ({ ...a, [q.id]: o.id })); go(step + 1) }}><b>{o.label}</b></button>)}
              </div>
            </>
          )}
        </div>
      )}
      {mode === 'guide' && done && recs[0] && (
        <div className="ccw ccw--res">
          <div className="ccw__bar">
            <button type="button" className="ccw__back mono" onClick={() => go(qs.length)}>← Retour</button>
            <button type="button" className="ccw__back mono" onClick={restart}>Recommencer</button>
          </div>
          <MsgField msg={msg} setMsg={setMsg} />
          <Fiche id={recs[0]} msg={msg} onPick={open} label="Recommandation" />
          {recs[1] && <p className="cc-also mono">Autre option solide : <button type="button" onClick={() => open(recs[1])}>{byId(recs[1]).name} →</button></p>}
        </div>
      )}

      {mode === 'cat' && (
        <>
          <MsgField msg={msg} setMsg={setMsg} />
          <Fiche id={sel} msg={msg} onPick={setSel} />
          <div className="cc-cat__bar">
            <div className="cc-cat__fams">{FAMS.map((f) => <button key={f.id} type="button" className="chip" aria-pressed={fam === f.id} onClick={() => setFam(f.id)}>{f.label}</button>)}</div>
            <ul className="cc-cat__legend">{([1, 2, 3, 4] as Tier[]).map((t) => <li key={t}><TierMeter t={t} /></li>)}</ul>
          </div>
          <div className="cc-cat" style={{ ['--n' as string]: cols(list.length) }}>
            {list.map((c) => (
              <button key={c.id} type="button" className={`cc-card cc-card--t${c.tier}`} aria-pressed={sel === c.id} onClick={() => setSel(c.id)}>
                <Thumb id={c.id} />
                <b>{c.name}</b>
                <small className="mono">{TIERS[c.tier].label}</small>
              </button>
            ))}
          </div>
        </>
      )}

      {mode === 'atelier' && <Atelier />}
      </div>

      <p className="cc__src">Fiches rédigées avec mes mots, d’après ma pratique et le <a href="https://www.storytellingwithdata.com/chart-guide" target="_blank" rel="noreferrer">guide des graphiques de Storytelling with Data</a> (Cole Nussbaumer Knaflic et son équipe), qui reste la référence à lire. Exemples : données publiques RTE et ODRÉ, ou fictives.</p>
    </div>
  )
}
