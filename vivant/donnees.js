// Textes de l'article. ^n renvoie à la n-ième source du chapitre ; la page calcule la numérotation générale.
const doi = d => 'https://doi.org/' + d;

const CHAPITRES = [
// ───────────── JOUR
{ id:'pygargue', mode:'jour', img:'pygargue', pos:'50% 35%', sec:'Éolien terrestre', nom:'Pygargue à queue blanche', lat:'Haliaeetus albicilla',
  titre:'La pale invisible',
  accroche:'Le pygargue repère un poisson depuis le ciel. Il peut pourtant ne pas voir une pale lancée à 270 km/h.',
  avant:[
    'Smøla est une île basse de la côte norvégienne, ventée toute l’année. On y trouve un parc éolien et une forte population de pygargues, le plus grand aigle d’Europe du Nord, dont l’envergure peut atteindre 2,40 m.',
    'Un rotor qui effectue douze tours par minute paraît lent. À l’extrémité d’une pale de 60 mètres, la vitesse atteint pourtant 75 mètres par seconde. À courte distance, l’image défile trop vite sur la rétine et les trois pales blanches se confondent en un disque presque transparent. C’est le flou de mouvement.',
    'L’hypothèse testée à Smøla est simple : si trois pales identiques s’effacent, une seule pale différente devrait rendre le rotor visible.'],
  jeu:'peinture', consigne:'Arrêtez le rotor, peignez une pale, relancez',
  fig:'Effet d’une pale contrastée sur la perception d’un rotor. La vitesse et le flou sont ceux d’un œil humain devant un écran. L’œil d’un rapace fonctionne autrement',
  apres:[
    'L’équipe de Roel May a peint en noir une pale sur quatre éoliennes et conservé quatre voisines blanches comme témoins. La mortalité annuelle a baissé de 72 % par rapport aux témoins, et plus aucun pygargue n’a été retrouvé mort sous les machines peintes, contre six auparavant^1.',
    'Le résultat a fait le tour du monde. Il repose pourtant sur quatre pales peintes et 42 oiseaux, une fois écartés les lagopèdes, qui heurtent surtout les mâts. Les auteurs eux-mêmes appellent à la prudence. Trois équipes ont refait l’expérience ailleurs.'],
  extra:'essais',
  fin:[
    'Trois essais sur quatre concluent à une forte baisse^1,2,3. Le quatrième, mené à Eemshaven sur quatorze éoliennes, ne trouve aucun effet^4. Les communautés d’oiseaux diffèrent : à Eemshaven, les 436 oiseaux ramassés appartenaient à 81 espèces.',
    'Une expérience française de 2026 éclaire cet écart. Des milans noirs et des pigeons ont été entraînés à signaler la rotation d’une éolienne miniature. Un même motif n’aide pas toutes les espèces. Au-dessous de cinq tours par minute, plus de la moitié des oiseaux ne détectaient pas le mouvement^5.'],
  sait:'Trois essais sur quatre mesurent une forte baisse de la mortalité',
  ignore:'Le motif efficace pour chaque espèce, et la raison de l’absence d’effet à Eemshaven',
  remede:'Peindre la pale au sol, avant le montage. L’opération devient coûteuse sur une machine déjà debout',
  force:'Prometteur', preuve:'Trois essais favorables, un essai nul, et des effectifs parfois très faibles',
  src:[['May et al., 2020, Ecology and Evolution (Smøla)',doi('10.1002/ece3.6592')],['El Ruedo, Cadix, 2026, Ecology and Evolution',doi('10.1002/ece3.74017')],['Simmons et al., 2026, Scientific Reports (Hopefield)',doi('10.1038/s41598-026-77065-9')],['Klop et al., 2025, Eemshaven','https://tethys.pnnl.gov/publications/onderzoek-zwarte-wiek-eemshaven'],['Blary et al., 2026, Journal of Applied Ecology (milans et pigeons)',doi('10.1111/1365-2664.70476')]] },

{ id:'vautour', mode:'jour', img:'vautour', pos:'50% 40%', sec:'Éolien terrestre', nom:'Vautour fauve', lat:'Gyps fulvus',
  titre:'Le temps de réaction',
  accroche:'À Cadix, des observateurs scrutent le ciel aux jumelles. Quand un vautour approche, ils arrêtent l’éolienne.',
  avant:[
    'Quatorze kilomètres d’eau séparent l’Europe de l’Afrique. Les grands planeurs évitent la mer, qui ne leur offre pas de courants ascendants. Ils se concentrent donc au-dessus de Tarifa, là où la traversée est la plus courte. Le vent y est excellent, et les parcs éoliens nombreux.',
    'Un vautour fauve pèse jusqu’à dix kilos pour 2,60 m d’envergure. Il bat peu des ailes et manœuvre lentement. Lorsqu’il cherche une carcasse, il regarde le sol.',
    'Depuis 2008, des ornithologues surveillent les abords des parcs et demandent l’arrêt des seules machines menacées. Un rotor ne s’immobilise pas instantanément. Tout dépend de l’anticipation.'],
  jeu:'stop', consigne:'Mesurez votre temps de réaction',
  fig:'Distance parcourue par l’extrémité d’une pale (75 m/s) pendant votre temps de réaction. Le ralentissement du rotor, bien plus long, n’est pas compté. Le ciel vide est la même photographie, dont l’oiseau a été effacé',
  apres:[
    'Dans 20 parcs, soit 269 éoliennes, la mortalité enregistrée des vautours fauves a chuté de 92,8 % en treize ans. Pour l’ensemble des oiseaux planeurs, la baisse est de 61,7 %. Dans le même temps, le nombre de vautours comptés dans le ciel a été multiplié par sept.',
    'Le coût est inférieur à 0,51 % de la production annuelle^1, soit l’équivalent de moins de deux jours de fonctionnement moyen.'],
  sait:'L’arrêt ciblé réduit fortement la mortalité des vautours, et plus modérément celle des autres planeurs, pour un coût très faible',
  ignore:'L’efficacité de la méthode sur les petits oiseaux, difficiles à détecter aux jumelles',
  remede:'Des observateurs formés sur les couloirs de migration, relayés par des systèmes de détection automatique',
  force:'Solide', preuve:'Treize ans de suivi sur 269 éoliennes, dans une seule région',
  src:[['Ferrer et al., 2022, Global Ecology and Conservation',doi('10.1016/j.gecco.2022.e02203')]] },

{ id:'plongeon', mode:'jour', img:'plongeon', pos:'50% 35%', sec:'Éolien en mer', nom:'Plongeon catmarin', lat:'Gavia stellata',
  titre:'L’absence',
  accroche:'Presque aucun cadavre à chercher. Et presque plus un oiseau.',
  avant:[
    'Le plongeon catmarin passe l’hiver et le début du printemps en mer du Nord, où il pêche en plongée. C’est l’un des oiseaux marins les plus farouches : un bateau à un kilomètre suffit parfois à le faire décoller.',
    'Face aux éoliennes, il ne se heurte pas aux pales. Il s’en va. Cet effet ne laisse aucune trace au pied des mâts. Pour le mesurer, il faut avoir compté les oiseaux avant la construction, puis recommencer après, depuis des avions et des bateaux, pendant des années.'],
  jeu:'mer', consigne:'Approchez-vous du parc éolien',
  fig:'Part des plongeons encore présents selon la distance au parc. Chaque vignette représente un pour cent des oiseaux, et leur position n’a pas de sens géographique. Valeur mesurée jusqu’à 1 km. Au-delà, courbe interpolée, calée pour qu’il manque en moyenne 52 % des oiseaux dans un rayon de 10 km, comme dans l’étude (moyenne pondérée par la surface, parc assimilé à un point)',
  apres:[
    'C’est le travail qu’ont mené Stefan Garthe et ses collègues dans la partie allemande de la mer du Nord. Dans les parcs et jusqu’à un kilomètre autour, 94 % des plongeons ont disparu. Dans un rayon de dix kilomètres, la perte moyenne est encore de 52 %^1.',
    'Une partie de ces oiseaux se regroupe plus loin. Personne ne peut encore affirmer qu’ils s’y nourrissent aussi bien.'],
  sait:'Les plongeons évitent les parcs jusqu’à une dizaine de kilomètres',
  ignore:'Le coût de ce déplacement en énergie, en survie et en reproduction',
  remede:'Le choix de l’emplacement, avant la construction. Aucun réglage ne corrige ensuite la fuite d’un oiseau devant une silhouette',
  force:'Solide', preuve:'Comptages avant et après construction, à l’échelle de la mer du Nord allemande',
  src:[['Garthe et al., 2023, Scientific Reports',doi('10.1038/s41598-023-31601-z')]] },

{ id:'myrtil', plein:1, mode:'jour', img:'myrtil', pos:'50% 40%', sec:'Solaire au sol', nom:'Myrtil', lat:'Maniola jurtina',
  titre:'Sous les panneaux, une prairie',
  accroche:'Pour ce papillon, l’essentiel ne se joue pas sur le panneau. Il se joue dans les fleurs qui poussent dessous.',
  avant:[
    'Un parc solaire au sol peut ressembler à une prairie : pas de labour, peu de passage, souvent peu de pesticides. Pour un papillon, c’est un habitat possible au milieu de terres cultivées.',
    'Mais l’herbe pousse et finit par ombrager les modules. Il faut donc faucher. Lorsque tout le parc est coupé le même jour, toutes les fleurs disparaissent le même jour, et avec elles la nourriture.'],
  jeu:'tondeuse', consigne:'Fauchez, mais gardez un refuge',
  fig:'Fauche d’une prairie avec zone refuge. La plage de 10 à 20 % non fauchés est celle testée dans douze prairies suisses, et non dans un parc solaire. La photographie montre une prairie fleurie ordinaire',
  apres:[
    'Dans quinze parcs solaires anglais, une équipe a compté 1 397 pollinisateurs, dont 899 papillons. À l’intérieur des parcs, le facteur dominant était le nombre d’espèces de fleurs. Dans le paysage, c’était la présence de haies^1.',
    'Un modèle appliqué aux parcs britanniques va dans le même sens. Un parc géré en prairie fleurie abriterait deux fois plus de bourdons qu’un parc où seules les bordures sont fleuries^2.',
    'Reste la fauche. Dans douze prairies suisses, la retarder d’un mois ou laisser 10 à 20 % de la surface debout a favorisé les papillons^3. En Belgique, la densité de papillons des prairies a doublé dans la bande laissée intacte. Le myrtil y volait plus vite et sur des trajets plus courts^4. Le refuge fonctionne, mais il est vite encombré.'],
  sait:'La diversité des fleurs entre les panneaux favorise les pollinisateurs',
  ignore:'Si ces parcs produisent de nouveaux papillons, ou s’ils attirent ceux des champs voisins',
  remede:'Une fauche tardive, qui laisse au moins 10 à 20 % de la prairie debout. Le pâturage est une autre voie',
  force:'Solide pour les fleurs, prometteur pour la fauche', preuve:'Les essais de fauche viennent de prairies agricoles, pas de parcs solaires',
  src:[['Blaydes et al., 2024, Ecological Solutions and Evidence',doi('10.1002/2688-8319.12307')],['Blaydes et al., 2022, Environmental Research Letters (bourdons)',doi('10.1088/1748-9326/ac5840')],['Bruppacher et al., 2016, Biological Conservation (fauche et papillons)',doi('10.1016/j.biocon.2016.02.018')],['Lebeau et al., 2015, PLoS ONE (bandes refuges, myrtil)',doi('10.1371/journal.pone.0134945')]] },

{ id:'saumon', mode:'jour', img:'saumon', pos:'70% 60%', sec:'Hydroélectricité', nom:'Saumon atlantique', lat:'Salmo salar',
  titre:'Douze bassins',
  accroche:'Il a traversé l’Atlantique. Il lui reste 3,60 mètres à monter.',
  avant:[
    'Le saumon naît en rivière, grandit en mer, puis revient se reproduire dans la rivière de sa naissance, qu’il reconnaît à son odeur. Au retour, il ne s’alimente plus. Il vit sur ses réserves.',
    'À Châtellerault, sur la Vienne, un barrage lui oppose 3,60 m de dénivelé. Un saumon peut franchir une chute en sautant. La grande alose, qui remonte les mêmes fleuves, ne saute pas. L’ouvrage a donc été conçu pour le moins bon sauteur : douze bassins successifs, séparés de 30 centimètres^1.'],
  jeu:'escalier', consigne:'Franchissez les douze bassins',
  fig:'Passe à poissons de Châtellerault : douze chutes de 30 cm. Le poisson photographié est un saumon chinook, une espèce du Pacifique, au pied d’un barrage. Le calcul sur plusieurs barrages applique à chacun le taux moyen mesuré chez les salmonidés (61,7 %) et suppose que les passages sont indépendants',
  apres:[
    'Toutes les passes ne se valent pas. Une synthèse de 65 études donne un taux moyen de franchissement vers l’amont de 42 %. Il atteint 62 % chez les saumons et leurs proches, mais à peine plus de 20 % chez les autres poissons^3.',
    'Encore faut-il que le poisson trouve l’entrée. À Golfech, sur la Garonne, quatre aloses équipées d’émetteurs ont passé au total 35 heures au pied de l’usine, dont dix minutes dans l’ascenseur à poissons. Aucune n’est montée^2. L’échantillon est minuscule, mais il montre où se situe la difficulté.',
    'Un poisson migrateur remonte le courant. Les ingénieurs créent donc à l’entrée de la passe un « débit d’attrait », plus fort que l’eau environnante, pour lui indiquer le chemin.'],
  sait:'Une passe peut fonctionner, mais son efficacité dépend beaucoup de l’espèce et de l’ouvrage',
  ignore:'Le nombre de poissons qui renoncent. Un compteur placé en haut ne voit que ceux qui ont réussi',
  remede:'Une entrée repérable, une passe dimensionnée pour l’espèce la moins agile et, parfois, la suppression d’un barrage',
  force:'Prometteur', preuve:'Une synthèse de 65 études, aux résultats très variables, et un suivi local de quatre poissons seulement',
  src:[['EDF, passe de Châtellerault','https://www.edf.fr/sites/groupe/files/Hydraulique/Vienne-Creuse/documents/panneau_pap.pdf'],['LIFE+ Alose, 2015, radiopistage à Golfech','https://www.lanuv.nrw.de/alosa-alosa-2011/includes/docs/download/Radiotelemetrische_Untersuchungen_zur_Wanderung_und_Fischpassnutzung_von_Maifischen_fr.pdf'],['Noonan et al., 2012, Fish and Fisheries (synthèse de 65 études)',doi('10.1111/j.1467-2979.2011.00445.x')]] },

{ id:'iberique', plein:1, mode:'jour', img:'iberique', pos:'28% 35%', sec:'Réseau électrique', nom:'Aigle ibérique', lat:'Aquila adalberti',
  titre:'Une question d’envergure',
  accroche:'Un moineau peut dormir sur un câble à 20 000 volts. Un aigle peut mourir sur le même poteau.',
  avant:[
    'Pour être électrocuté, un oiseau doit toucher deux éléments à la fois : deux câbles, ou un câble et une pièce reliée au sol. Le moineau posé sur un fil n’en touche qu’un. Le courant ne traverse pas son corps.',
    'L’aigle ibérique mesure environ deux mètres d’une aile à l’autre. Dans une plaine sans arbres, le poteau électrique est aussi son meilleur perchoir. Le danger apparaît lorsqu’il ouvre les ailes.'],
  jeu:'poteau', consigne:'Choisissez un oiseau, puis écartez les câbles',
  fig:'Envergures et écartement des câbles à la même échelle, vus de dessous. Schéma de principe : les distances réelles dépendent du type de poteau. Le contact entre un câble et une pièce reliée au sol, tout aussi mortel, n’est pas représenté. La buse photographiée est une buse à queue rousse',
  apres:[
    'En Andalousie, 158 aigles ibériques ont été retrouvés morts entre 1974 et 2009, dont près de quatre sur dix électrocutés. L’espèce est l’un des rapaces les plus rares du monde.',
    'En 1990, la région a rendu obligatoires des poteaux plus sûrs, et 6 560 supports ont été corrigés. Les électrocutions recensées ont reculé de 62 % dans toute l’Andalousie et de 97 % dans l’aire de Doñana, alors que le réseau s’étendait. La population d’aigles a recommencé à croître^1.'],
  sait:'La géométrie du poteau détermine presque tout le risque, et on sait la corriger',
  ignore:'Le nombre d’oiseaux qui meurent sous les poteaux que personne ne surveille',
  remede:'Écarter ou isoler les câbles, placer les isolateurs sous la traverse, et traiter d’abord les poteaux où les rapaces se posent',
  force:'Solide', preuve:'Trente-cinq ans de données et une chute nette des électrocutions après correction des poteaux',
  src:[['López-López et al., 2011, PLoS ONE',doi('10.1371/journal.pone.0017196')]] },

// ───────────── NUIT
{ id:'noctule', mode:'nuit', img:'noctule', pos:'60% 45%', sec:'Éolien terrestre', nom:'Noctule commune', lat:'Nyctalus noctula',
  titre:'Cinq mètres par seconde',
  accroche:'Trente grammes, le poids de six feuilles de papier. Elle chasse à hauteur de pale.',
  avant:[
    'La plupart des chauves-souris suivent les haies. La noctule chasse en plein ciel, vite et haut, là où tournent les rotors.',
    'Le choc direct tue. En 2008, une équipe canadienne a proposé une seconde cause : la chute brutale de pression derrière la pale léserait les poumons^4. Une modélisation de 2020 juge cet effet trop faible pour expliquer une part importante des morts^6. Le débat n’est pas clos.',
    'Une observation ouvre une solution. Les chauves-souris volent surtout par nuit calme, quand une éolienne produit peu. Par vent fort, l’éolienne produit et elles restent au gîte. Il suffit de relever la vitesse de vent à partir de laquelle la machine démarre. Cette mesure s’appelle le bridage.'],
  jeu:'bridage', consigne:'Relevez le seuil de démarrage',
  fig:'Mortalité évitée selon le seuil de démarrage, comparée à un démarrage dès 3 m/s, réglage d’origine courant. Valeur à 5 m/s mesurée (méta-analyse nord-américaine, intervalle de 54 à 69 %). Autres valeurs interpolées ou calculées',
  apres:[
    'Un seuil unique de 5 m/s évite donc environ six morts sur dix^3. Un réglage propre à chaque site fait mieux. En octobre 2026, le Muséum national d’Histoire naturelle a publié une évaluation menée dans les parcs français : le bridage y réduit la mortalité des chauves-souris de 83 à 84 %^1,2.',
    'Un peu moins de la moitié des parcs français sont équipés. Or l’indice national de la noctule commune a perdu 88 % entre 2006 et 2019^5. La part des éoliennes dans ce déclin n’est pas connue.',
    'La même étude pose une limite : ce bridage ne change rien pour les oiseaux qui migrent de nuit. Ils font l’objet d’un chapitre plus loin.'],
  sait:'Arrêter les éoliennes par nuit douce et peu ventée évite jusqu’à huit morts sur dix',
  ignore:'L’effectif réel des noctules et la part prélevée chaque année par les pales',
  remede:'Un bridage calé sur l’activité mesurée. Protéger 90 % de cette activité coûterait de 3,5 à 4,9 % de la production',
  force:'Solide', preuve:'Des essais convergents en Amérique du Nord et en France, sur de nombreux sites',
  src:[['Ravache et al., 2026, Journal of Applied Ecology',doi('10.1111/1365-2664.70591')],['Muséum national d’Histoire naturelle, octobre 2026','https://www.mnhn.fr/fr/actualites/comment-reduire-la-mortalite-des-chauves-souris-dans-les-parcs-eoliens'],['Méta-analyse nord-américaine, 2024',doi('10.1002/2688-8319.12371')],['Baerwald et al., 2008, Current Biology (barotraumatisme)',doi('10.1016/j.cub.2008.06.029')],['Vigie-Chiro, Muséum','https://www.mnhn.fr/fr/ou-et-comment-implanter-les-eoliennes-pour-epargner-les-chauves-souris'],['Lawson et al., 2020, PLoS ONE (barotraumatisme contesté)',doi('10.1371/journal.pone.0242485')]] },

{ id:'marsouin', mode:'nuit', img:'marsouin', pos:'60% 6%', sec:'Éolien en mer', nom:'Marsouin commun', lat:'Phocoena phocoena',
  titre:'Le rideau de bulles',
  accroche:'Il voit avec ses oreilles. À dix kilomètres de lui, un marteau frappe un pieu d’acier.',
  avant:[
    'La nuit, en mer du Nord, la vue ne sert presque à rien. Le marsouin s’en passe : il émet des clics et écoute leur écho. À l’approche d’un poisson, la cadence dépasse cent clics par seconde^3.',
    'Pour fixer une éolienne en mer, on enfonce souvent un pieu d’acier dans le fond à coups de marteau, des milliers de fois. L’eau transmet le son bien mieux que l’air. L’effet sur les marsouins a été mesuré jusqu’à 17 kilomètres^1.',
    'La parade tient à une propriété physique : une bulle de gaz disperse et absorbe le son.'],
  jeu:'bulles', consigne:'Dressez un rideau de bulles devant l’onde',
  fig:'Propagation des coups de battage, avec et sans rideau de bulles. Les deux pourcentages sont mesurés à 10 à 15 km du chantier. L’onde et les états intermédiaires sont schématiques',
  apres:[
    'Un tuyau percé est posé sur le fond et alimenté en air comprimé. Sur les sept premiers grands chantiers allemands, à une distance de 10 à 15 km, les détections de marsouins reculaient d’environ 50 % sans protection, contre 17 % avec^1.',
    'Le phénomène existe aussi sans intervention humaine. Dans une autre étude, le dérangement portait à 16 km par vent faible, contre 10 km par vent plus soutenu, quand les vagues chargent la surface en bulles^2.'],
  sait:'Le battage fait fuir les marsouins, et les bulles réduisent nettement la zone touchée',
  ignore:'L’effet d’une succession de chantiers sur la vie entière d’un animal',
  remede:'Un rideau de bulles, un démarrage progressif, ou des fondations posées sans battage',
  force:'Solide', preuve:'Suivi acoustique de sept grands chantiers, avec et sans protection',
  src:[['Brandt et al., 2018, Marine Ecology Progress Series',doi('10.3354/meps12560')],['Vent et bulles naturelles, 2016, Proc. of Meetings on Acoustics',doi('10.1121/2.0000421')],['Todd et al., 2009, ICES Journal of Marine Science (chasse de nuit)','https://academic.oup.com/icesjms/article/66/4/734/603648']] },

{ id:'rougegorge', plein:1, mode:'nuit', img:'rougegorge', pos:'45% 35%', sec:'Lumière et éolien en mer', nom:'Rouge-gorge familier', lat:'Erithacus rubecula',
  titre:'Éteindre',
  accroche:'Le rouge-gorge de votre jardin a peut-être traversé la mer du Nord. De nuit, seul, avec ses 18 grammes.',
  avant:[
    'La plupart des petits oiseaux migrent la nuit, quand l’air est plus stable et les rapaces moins actifs. Ils s’orientent grâce aux étoiles et au champ magnétique terrestre. C’est d’ailleurs chez le rouge-gorge que cette boussole interne a été mise en évidence, dans les années 1960.',
    'Une lumière intense perturbe cette navigation. Chaque 11 septembre, New York allume deux colonnes de projecteurs en mémoire des tours. Des chercheurs ont suivi sept de ces nuits au radar. Les oiseaux entrent dans le faisceau, ralentissent, crient et tournent. Leur densité peut y être vingt fois supérieure à celle des environs^1.'],
  jeu:'faisceaux', consigne:'Observez, puis éteignez',
  fig:'Oiseaux attirés par le Tribute in Light, New York. Total de 1,1 million mesuré sur sept nuits. Le défilement du compteur et les points lumineux sont une mise en scène. La version éteinte est une retouche de la photographie. Les oiseaux concernés sont des migrateurs nord-américains',
  apres:[
    'En sept nuits réparties sur sept ans, cette seule installation a perturbé 1,1 million d’oiseaux. L’étude apporte aussi une bonne nouvelle : dès l’extinction, la concentration et les comportements anormaux disparaissent^1.',
    'Les Pays-Bas appliquent un principe voisin aux éoliennes en mer. Les nuits de fort passage, annoncées par des modèles, les rotors du parc de Borssele descendent à deux tours par minute au plus. La mesure a été déclenchée trois fois en octobre 2023^3. En automne, la moitié des oiseaux y volent à moins de 170 mètres, dans la zone balayée par les pales^2.'],
  sait:'La lumière intense retient les migrateurs, et l’extinction les libère aussitôt',
  ignore:'Le nombre de collisions évitées en mer, où les corps ne peuvent pas être comptés',
  remede:'Éteindre ou ralentir pendant les quelques nuits de fort passage, que les radars météorologiques savent anticiper',
  force:'Solide pour l’attraction, incertain pour les collisions', preuve:'L’effet de l’extinction est mesuré au radar. Le nombre de morts évitées en mer ne l’est pas',
  src:[['Van Doren et al., 2017, PNAS',doi('10.1073/pnas.1708574114')],['Altitudes de vol en mer du Nord, 2024, Conservation Science and Practice',doi('10.1111/csp2.13114')],['Gouvernement néerlandais, décembre 2023','https://www.rijksoverheid.nl/actueel/nieuws/2023/12/13/windparken-op-de-noordzee-dit-najaar-3-keer-stilgezet-voor-veilige-vogeltrek']] },

{ id:'ephemere', mode:'nuit', img:'ephemere', pos:'50% 45%', sec:'Solaire', nom:'Éphémère', lat:'Ephemeroptera',
  titre:'Plus brillant que l’eau',
  accroche:'Au crépuscule, la femelle a quelques heures pour pondre dans une rivière. Elle choisit un panneau solaire.',
  avant:[
    'L’éphémère adulte ne se nourrit pas : ses pièces buccales ne fonctionnent plus. Après des mois, parfois deux ans, passés sous l’eau à l’état de larve, il lui reste une soirée ou deux pour se reproduire.',
    'Pour trouver l’eau, la femelle utilise un indice que nous ne voyons pas, la polarisation de la lumière, c’est-à-dire la direction dans laquelle elle vibre. Un plan d’eau renvoie une lumière polarisée de 30 à 70 %. Sous certains angles, un panneau solaire approche 100 %.',
    'À ses yeux, le panneau ressemble donc davantage à une rivière que la rivière elle-même. Les écologues parlent de piège écologique : un signal fiable depuis des millions d’années conduit soudain au mauvais endroit.'],
  jeu:'quadrillage', consigne:'Rompez le reflet en quatre traits',
  fig:'Fragmentation d’une surface réfléchissante. Le facteur de 10 à 26 est mesuré sur des surfaces d’essai. Votre tracé illustre le principe et ne prédit pas un nombre d’insectes',
  apres:[
    'Gábor Horváth et son équipe ont exposé des surfaces d’essai près d’un ruisseau hongrois. Découpées par des lignes blanches, elles attiraient de 10 à 26 fois moins d’insectes que les surfaces noires continues^1. L’aire réfléchissante est presque la même, mais elle ne ressemble plus à un plan d’eau.'],
  sait:'Des séparations blanches rendent les panneaux beaucoup moins attirants pour les insectes aquatiques',
  ignore:'L’effet de ces pontes perdues sur les populations d’une rivière',
  remede:'Éviter les berges, ou choisir des panneaux à bordures claires et peu réfléchissants',
  force:'Prometteur', preuve:'Une expérience de terrain nette, mais aucune mesure sur des centrales en service dans cette étude',
  src:[['Horváth et al., 2010, Conservation Biology',doi('10.1111/j.1523-1739.2010.01518.x')]] },

{ id:'anguille', plein:1, mode:'nuit', img:'anguille', pos:'40% 45%', sec:'Hydroélectricité', nom:'Anguille européenne', lat:'Anguilla anguilla',
  titre:'Vingt-huit sur trente',
  accroche:'Elle part se reproduire à plus de 5 000 kilomètres. Le premier obstacle est une turbine.',
  avant:[
    'Pendant dix ou vingt ans, l’anguille vit dans une mare, un fossé, un canal. Puis, une nuit d’automne, sa peau devient argentée, ses yeux s’agrandissent, elle cesse de se nourrir et descend vers la mer. Sa destination est la mer des Sargasses. La première preuve directe date de 2022, grâce à 26 anguilles équipées de balises aux Açores^2.',
    'Elle suit le courant. Dans une rivière équipée, l’essentiel du courant traverse la turbine. Une grille peut l’en détourner, à condition d’être bien réglée. Trop large, elle ne retient rien. Trop serrée, elle se colmate.'],
  jeu:'grille', consigne:'Cherchez le bon écartement',
  fig:'Trente anguilles devant une grille. Valeur à 20 mm mesurée à Pébernat, sur une grille inclinée munie d’une sortie. Autres écartements extrapolés à partir de la largeur des têtes, une limite puisque deux anguilles ont passé une grille plus étroite que leur tête',
  apres:[
    'À Pébernat, sur l’Ariège, la grille est posée en biais, avec un barreau tous les 20 millimètres et un passage de sortie à son extrémité. Sur 30 anguilles suivies par radio jusqu’à elle, 28 ont emprunté la sortie^1.',
    'Les deux autres ont traversé la grille. Leurs têtes mesuraient 23,7 et 25,8 millimètres de large, soit plus que l’écart entre deux barreaux. Un animal souple ne se réduit pas à une cote sur un plan.',
    'Chaque passage compte. L’arrivée de jeunes anguilles en mer du Nord représente 1,2 % du niveau des années 1960 et 1970, et 6,4 % dans le reste de l’Europe^3.'],
  sait:'Une grille fine, inclinée et munie d’une sortie guide la grande majorité des anguilles',
  ignore:'Le sort des survivantes une fois dans l’Atlantique',
  remede:'Une grille fine et inclinée, ou l’arrêt des turbines pendant les nuits de crue d’automne, quand les anguilles descendent',
  force:'Prometteur', preuve:'Un résultat très favorable, obtenu sur un seul site et trente anguilles',
  src:[['Pébernat, 2023, Knowledge and Management of Aquatic Ecosystems',doi('10.1051/kmae/2023020')],['Wright et al., 2022, Scientific Reports (Sargasses)',doi('10.1038/s41598-022-19248-8')],['Avis du CIEM, novembre 2026, repris par Coalition Clean Baltic','https://www.ccb.se/when-is-management-of-european-eel-going-to-catch-up-with-scientific-advice']] },

{ id:'renne', mode:'nuit', img:'renne', pos:'45% 45%', sec:'Réseau électrique', nom:'Renne', lat:'Rangifer tarandus',
  titre:'Une lumière hors de notre spectre',
  accroche:'Une ligne à haute tension ne bouge pas et ne menace personne. Les rennes la contournent quand même.',
  avant:[
    'L’évitement des lignes électriques par les rennes est documenté, parfois des années après la construction. Les explications évidentes, comme les engins ou le chantier, ne suffisent plus une fois les travaux terminés.',
    'En 2014, des chercheurs ont proposé une autre piste. Autour des câbles sous tension, l’air ionisé émet de brefs éclats ultraviolets : c’est l’effet couronne. Nous ne les percevons pas. L’œil du renne, lui, laisse passer les ultraviolets, et sa rétine devient plus sensible pendant la nuit polaire^1.',
    'Là où nous voyons un simple câble, il verrait une succession d’éclairs jusqu’à l’horizon.'],
  jeu:'uv', consigne:'Explorez la ligne en ultraviolet',
  fig:'Visualisation de l’hypothèse de Tyler et ses collègues. Les couleurs et la position des éclats sont fictives. Personne ne sait à quoi ressemble cette image pour un renne',
  apres:[
    'D’après les calculs publiés, l’œil du renne transmet environ quinze fois plus de cette lumière que le nôtre et pourrait la percevoir à plusieurs centaines de mètres^2. Un éclat qui se déplace par à-coups peut aussi donner l’illusion d’un mouvement, signal d’alarme pour une proie.',
    'Il s’agit d’une hypothèse cohérente, et non d’une démonstration. L’expérience décisive reste à faire : éteindre une ligne, et observer si les rennes reviennent.'],
  sait:'Le renne perçoit les ultraviolets, et les lignes à haute tension en émettent',
  ignore:'Si cette lumière explique l’évitement, ou si la piste, le bruit et la présence humaine suffisent',
  remede:'Des conducteurs qui limitent l’effet couronne, et donc les pertes d’énergie, et des tracés regroupés',
  force:'Hypothèse', preuve:'Le mécanisme est plausible, sans démonstration sur le terrain',
  src:[['Tyler et al., 2014, Conservation Biology',doi('10.1111/cobi.12262')],['Tyler et al., 2016, Wildlife Society Bulletin',doi('10.1002/wsb.620')]] },
];

// Les quatre essais de pale peinte : pays, site, effet, note
const ESSAIS = [
  ['Norvège','Smøla, 2020, pale noire. 4 machines peintes, 42 oiseaux',-72,'intervalle à 95 % : 62 à 79'],
  ['Espagne','Cadix, 2026, pale noire. 4 machines peintes sur 20',-74],
  ['Afrique du Sud','Hopefield, 2026, bandes rouges',-83,'médiane, intervalle large'],
  ['Pays-Bas','Eemshaven, 2025, pale noire. 14 machines, 436 oiseaux',0],
];

const ATLAS = [
 {p:'cigogne',a:'j',s:'Réseau',e:'mixte',n:'Cigogne blanche',l:'Portugal',c:'1 348',u:'nids sur des pylônes à très haute tension',t:'Au Portugal, le réseau à très haute tension sert aussi de site de nidification. Un seul pylône a porté jusqu’à 21 nids. En contrepartie, les cigognes causent en moyenne un quart des défauts du réseau de transport, surtout la nuit, quand elles y dorment.',r:'Déplacer les nids mal placés et installer des plateformes a réduit les pannes alors que le nombre de nids triplait',src:[['Moreira et al., 2018',doi('10.1111/1365-2664.13149')],['Moreira et al., 2022',doi('10.1016/j.jenvman.2022.116897')]]},
 {p:'baleine',a:'j',s:'Éolien en mer',e:'moins',n:'Baleine à bosse',l:'Golfe d’Exmouth, Australie',c:'< 100 m',u:'portée des sons échangés entre la mère et son petit',t:'La baleine à bosse est connue pour la portée de son chant. Avec son baleineau, elle émet au contraire des sons très faibles, audibles à moins de cent mètres, sans doute pour rester discrète face aux orques. Un bruit modéré suffit à les couvrir.',r:'Intégrer les zones de mise bas aux calendriers de chantier et de trafic',src:[['Videsen et al., 2017',doi('10.1111/1365-2435.12871')]]},
 {p:'orang',a:'j',s:'Bioénergies',e:'moins',n:'Orang-outan de Bornéo',l:'Kinabatangan, Malaisie',c:'17 sur 32',u:'îlots de forêt disparus en quatre ans',t:'Dans les plantations de palmiers à huile subsistent des îlots de forêt que les orangs-outans utilisent comme relais. Au moins huit femelles y ont vécu plus de dix ans. Entre 2008 et 2012, plus de la moitié des îlots suivis ont été abattus.',r:'Conserver et relier ces îlots. L’huile de palme sert aussi à l’alimentation et aux cosmétiques, pas seulement aux carburants',src:[['Ancrenaz et al., 2021','https://www.frontiersin.org/journals/forests-and-global-change/articles/10.3389/ffgc.2021.560944/full']]},
 {p:'phoque',a:'j',s:'Énergies marines',e:'mixte',n:'Phoque veau-marin',l:'Mer du Nord et Irlande du Nord',c:'25 km',u:'distance de fuite pendant le battage des pieux',t:'Le phoque veau-marin fuit le battage, puis revient. Certains individus longent ensuite les éoliennes en service une à une, selon un trajet régulier. Les fondations agissent comme un récif et concentrent probablement leurs proies.',r:'Limiter le bruit pendant la construction, et surveiller les hydroliennes, dont il évite aussi le son',src:[['Russell et al., 2014',doi('10.1016/j.cub.2014.06.033')],['Russell et al., 2016',doi('10.1111/1365-2664.12678')],['Hastie et al., 2017',doi('10.1111/1365-2664.12981')]]},
 {p:'brebis',a:'j',s:'Solaire',e:'plus',n:'Brebis',l:'Centrale agrivoltaïque, France',c:'24',u:'brebis équipées de capteurs par INRAE',t:'La brebis entretient la végétation et trouve de l’ombre sous les modules. INRAE a équipé 24 animaux de capteurs : aux heures chaudes, ils se tiennent sous les tables. La production d’herbe peut toutefois baisser à l’échelle de la parcelle.',r:'Relever le bord bas des panneaux pour éviter les blessures, et prévoir des allées de circulation',src:[['INRAE','https://www.inrae.fr/actualites/etude-confirme-effets-positifs-panneaux-photovoltaiques-paturage-ovin'],['Andrew et al., 2021 (Oregon)','https://www.frontiersin.org/journals/sustainable-food-systems/articles/10.3389/fsufs.2021.659175/full']]},
 {p:'bourdon',a:'j',s:'Solaire',e:'plus',n:'Bourdon terrestre',l:'Royaume-Uni',c:'× 2',u:'bourdons dans une centrale gérée en prairie fleurie',t:'D’après un modèle appliqué aux centrales britanniques, une gestion en prairie fleurie doublerait le nombre de bourdons et de nids par rapport à de simples bordures. Les grands parcs fleuris pourraient aussi alimenter les cultures voisines en pollinisateurs.',r:'Semer des fleurs locales sur toute la surface plutôt qu’en bordure',src:[['Blaydes et al., 2022',doi('10.1088/1748-9326/ac5840')]]},
 {p:'flamant',a:'j',s:'Stockage',e:'moins',n:'Flamant des Andes',l:'Salar d’Atacama, Chili',c:'− 12 %',u:'environ, en onze ans, dans ce salar',t:'Le lithium des batteries s’extrait en pompant une saumure sous le désert. En surface, les flamants filtrent des algues microscopiques dans quelques centimètres d’eau. Leur nombre recule là où l’exploitation s’étend. Une partie des oiseaux a pu se déplacer vers d’autres lagunes.',r:'Suivre conjointement l’eau, les pompages et les oiseaux de tous les salars, et recycler les batteries',src:[['Gutiérrez et al., 2022','https://pmc.ncbi.nlm.nih.gov/articles/PMC8905151/']]},
 {p:'outarde',a:'j',s:'Réseau',e:'moins',n:'Grande outarde',l:'Plaines de Madrid, Espagne',c:'− 9,6 %',u:'de collisions après la pose de spirales sur les câbles',t:'La grande outarde peut dépasser quinze kilos et manœuvre difficilement en vol. Des spirales accrochées aux câbles réduisent les collisions, mais faiblement. C’est l’un des rares essais comparatifs sur le sujet.',r:'Baliser les câbles, enterrer les tronçons les plus dangereux, éviter les plaines à outardes',src:[['Barrientos et al., 2012',doi('10.1371/journal.pone.0032569')]]},
 {p:'tetras',a:'j',s:'Éolien terrestre',e:'moins',n:'Grand tétras',l:'Allemagne, Autriche, Suède',c:'650 m',u:'portée approximative de l’évitement',t:'L’espèce est si discrète qu’on la suit à ses crottes. Autour des éoliennes en forêt, les indices de présence diminuent jusqu’à environ 650 mètres. Le bruit, l’ombre des pales, les pistes et la fréquentation agissent ensemble, ce qui empêche d’isoler une cause.',r:'Écarter les machines et les pistes des places de chant',src:[['Coppes et al., 2020','https://www.sciencedirect.com/science/article/pii/S0006320720301889']]},
 {p:'fuligule',a:'j',s:'Solaire',e:'moins',n:'Fuligule de Baer',l:'Huaibei, Chine',c:'22',u:'observations avant les panneaux flottants, zéro après',t:'D’anciens terrains miniers effondrés sont devenus des étangs, puis un site d’hivernage pour l’un des canards les plus menacés au monde. Une partie a été couverte de panneaux flottants. Sur les cinq zones suivies, l’espèce a disparu des relevés.',r:'Conserver de l’eau libre, et renoncer aux sites où hiverne une espèce menacée',src:[['Étude de Huaibei, Ecosystem Health and Sustainability','https://spj.science.org/doi/10.34133/ehs.0403']]},
 {p:'paruline',a:'j',s:'Solaire',e:'moins',n:'Petits migrateurs',l:'Ivanpah, désert des Mojaves',c:'700 h',u:'de vidéo pour moins de quinze oiseaux touchés',t:'À Ivanpah, des milliers de miroirs concentrent le soleil au sommet d’une tour. Un oiseau qui traverse le flux peut y brûler ses plumes. En 700 heures d’images, les chercheurs ont pourtant surtout observé des insectes.',r:'Disperser l’orientation des miroirs au repos, pour éviter un point de concentration dans le ciel',src:[['Diehl et al., 2016, PLoS ONE',doi('10.1371/journal.pone.0158115')]],ph:'Paruline à croupion jaune, un migrateur nord-américain'},
 {p:'seiche',a:'j',s:'Énergies marines',e:'mixte',n:'Seiche commune',l:'Estuaire de la Rance, Bretagne',c:'10 ans',u:'pour retrouver un écosystème riche après le chantier',t:'De 1963 à 1966, l’estuaire de la Rance a été isolé de la mer pour construire l’usine marémotrice. Presque toute la vie marine du bassin a disparu. Dix ans plus tard, un écosystème riche s’était reconstitué, seiches comprises. Il dépend désormais du rythme de l’usine.',r:'Ne plus fermer un estuaire pendant un chantier, et adapter la conduite des vannes aux zones de reproduction',src:[['Desroy et Retière','https://paralia.fr/Files/04_24_2p_desroy.pdf']]},
 {p:'tortue',a:'j',s:'Éolien en mer',e:'mixte',n:'Tortue caouanne',l:'Façade atlantique des États-Unis',c:'≈ 1',u:'tortue par km² en juin dans une concession au large de New York',t:'La tortue caouanne se repose et respire en surface, sur la route des navires. En combinant des observations par bateau, par avion et par satellite, des chercheurs ont cartographié sa densité mois par mois sur 29 concessions éoliennes.',r:'Adapter les rotations et la vitesse des navires à cette carte saisonnière',src:[['Frontiers in Marine Science, 2025',doi('10.3389/fmars.2025.1602182')]]},
 {p:'gibbon',a:'j',s:'Réseau',e:'moins',n:'Gibbon de Java',l:'Parc de Halimun Salak, Indonésie',c:'3',u:'mâles adultes électrocutés sur une même route',t:'En lisière de forêt, un câble nu ressemble à une liane. Sur une même route, trois mâles adultes ont été électrocutés. L’espèce est classée en danger.',r:'Isoler les câbles en lisière de forêt et installer des ponts de corde',src:[['Journal of Threatened Taxa, 2022',doi('10.11609/jott.7758.14.5.20964-20969')]]},
 {p:'raie',a:'j',s:'Réseau',e:'mixte',n:'Raies',l:'Détroit de Long Island, États-Unis',c:'× 2',u:'de distance parcourue au-dessus d’un câble sous-marin',t:'Les raies détectent le champ électrique de leurs proies enfouies. Au-dessus d’un câble à courant continu, elles ont parcouru 3,2 km, contre 1,7 km dans l’enclos témoin. Ce comportement ressemble à une recherche de nourriture. On ignore s’il leur coûte.',r:'Enfouir davantage les câbles et rapprocher les conducteurs pour que leurs champs se compensent',src:[['Hutchison et al., 2020','https://www.nature.com/articles/s41598-020-60793-x']],ph:'Raie bouclée. L’étude portait sur une cousine américaine'},

 {p:'grandduc',a:'n',s:'Réseau',e:'moins',n:'Grand-duc d’Europe',l:'Alpes italiennes',c:'17 %',u:'des jeunes à l’envol tués par électrocution',t:'Le grand-duc chasse dans les vallées, où passent aussi les lignes. Dans une population des Alpes italiennes, on estime que 17 % des jeunes meurent électrocutés. Les territoires proches des lignes sont abandonnés plus souvent.',r:'Isoler en priorité les poteaux situés à moins de 200 mètres des nids',src:[['Sergio et al., 2004',doi('10.1111/j.0021-8901.2004.00946.x')]]},
 {p:'pipistrelle',a:'n',s:'Solaire',e:'moins',n:'Pipistrelles',l:'Sud-ouest de l’Angleterre',c:'6 sur 8',u:'groupes de chauves-souris moins actifs dans les parcs solaires',t:'Des chercheurs ont comparé dix-neuf parcs solaires à dix-neuf parcelles voisines sans panneaux, à l’aide d’enregistreurs d’ultrasons. Six groupes de chauves-souris sur huit étaient moins actifs dans les parcs. La cause reste à préciser.',r:'Conserver et planter des haies, et relier le parc aux terrains de chasse voisins',src:[['Tinsley et al., 2023',doi('10.1111/1365-2664.14474')]],ph:'Pipistrelle commune'},
 {p:'renard',a:'n',s:'Solaire',e:'plus',n:'Renard nain de San Joaquin',l:'Californie, États-Unis',c:'6',u:'centrales solaires fréquentées par ce renard menacé',t:'Ce renard menacé pèse environ deux kilos. Les clôtures de certaines centrales ont été relevées juste assez pour le laisser passer, mais pas le coyote, son principal prédateur. Sa survie y est comparable à celle des renards suivis à l’extérieur.',r:'Adapter la hauteur du bas de clôture à la faune locale, une mesure simple et peu coûteuse',src:[['Cypher et al., 2021','https://doaj.org/article/6cbc9445626f444f8fdc23911b4b90ee']]},
 {p:'crapaud',a:'n',s:'Géothermie',e:'moins',n:'Crapaud de Dixie Valley',l:'Nevada, États-Unis',c:'4,2 m',u:'distance médiane à l’eau',t:'L’espèce n’existe que dans un seul marais, alimenté par des sources chaudes. C’est cette chaleur que recherche la géothermie. Si un forage modifiait le débit ou la température des sources, elle n’aurait aucun habitat de remplacement.',r:'Comprendre la circulation souterraine de l’eau avant de forer',src:[['USGS, télémétrie 2018 et 2019','https://www.usgs.gov/data/dixie-valley-toad-radio-telemetry-data-churchill-county-nevada-2018-2019'],['Forrest et al., 2023',doi('10.7589/JWD-D-22-00049')]]},
 {p:'homard',a:'n',s:'Réseau',e:'moins',n:'Homard européen',l:'Laboratoire, Écosse',c:'2,8 mT',u:'champ magnétique appliqué pendant tout le développement',t:'Des femelles portant leurs œufs ont été exposées en laboratoire à un champ comparable à celui d’un câble sous-marin, dans un scénario fort et continu. Les larves étaient plus petites, plus souvent déformées, et nageaient moins bien. En mer, l’exposition réelle est probablement plus faible.',r:'Enfouir les câbles, car le champ s’affaiblit fortement avec la distance',src:[['Harsanyi et al., 2022',doi('10.3390/jmse10050564')]]},
 {p:'tourteau',a:'n',s:'Énergies marines',e:'plus',n:'Tourteau',l:'Lysekil, Suède',c:'≈ × 5',u:'tourteaux sur les socles percés de trous',t:'Des chercheurs ont percé des cavités dans les socles en béton de machines houlomotrices. Les tourteaux y étaient environ cinq fois plus nombreux que sur les socles lisses. On ignore si la population augmente ou si elle se concentre.',r:'Prévoir des cavités dès le moulage des fondations',src:[['Langhamer et Wilhelmsson, 2009','https://pubmed.ncbi.nlm.nih.gov/19560811/']]},
 {p:'puffin',a:'n',s:'Lumière',e:'moins',n:'Puffin cendré',l:'Tenerife, Canaries',c:'9 880',u:'oiseaux de mer échoués en neuf ans à cause des lumières',t:'Lors de son premier vol, le jeune puffin doit rejoindre l’océan de nuit. Les éclairages côtiers le désorientent et il s’échoue en ville. À Tenerife, des habitants participent au sauvetage : 95 % des oiseaux recueillis sont relâchés.',r:'Réduire l’éclairage du littoral pendant les quelques nuits d’envol',src:[['Rodríguez et Rodríguez, 2009',doi('10.1111/j.1474-919x.2009.00925.x')]]},
 {p:'sphinx',a:'n',s:'Lumière',e:'moins',n:'Papillons de nuit',l:'Laboratoire et Costa Rica',c:'180°',u:'demi-tour sur le dos au-dessus d’une lampe',t:'On a longtemps pensé que les papillons de nuit confondaient la lampe avec la Lune. Des caméras ultrarapides ont montré en 2024 un autre mécanisme : ils orientent leur dos vers la lumière, comme vers le ciel. Près d’une ampoule, ce réflexe les fait tourner sans fin.',r:'Éclairer moins, vers le bas et moins longtemps',src:[['Fabian et al., 2024, Nature Communications',doi('10.1038/s41467-024-44785-3')]],ph:'Grand sphinx de la vigne, collection du Muséum de Toulouse'},
 {p:'lucane',a:'n',s:'Bioénergies',e:'moins',n:'Coléoptères du bois mort',l:'Sud de la Suède',c:'39',u:'espèces sorties de branches de chêne destinées au chauffage',t:'Le bois coupé pour le chauffage sèche plusieurs mois en tas, et des coléoptères y pondent. De branches de chêne ainsi stockées, des chercheurs ont vu émerger 3 528 insectes, dont six espèces de la liste rouge.',r:'Enlever le bois avant la ponte, ou laisser sur place la couche supérieure, la plus colonisée',src:[['Hedin et al., 2008',doi('10.1080/02827580802269991')]],ph:'Lucane cerf-volant, un habitué du vieux chêne'},
 {p:'roussette',a:'n',s:'Réseau',e:'moins',n:'Roussette à tête grise',l:'Côte est de l’Australie',c:'2',u:'animaux menacés morts sur une même ligne',t:'Une note de terrain australienne de 2025 décrit une chouette puissante retrouvée morte sur une ligne, une roussette dans les serres. L’ordre des événements n’a pas pu être établi. Le cas est unique, et il rappelle que les électrocutions passent souvent inaperçues.',r:'Écarter et isoler les câbles près des dortoirs et des arbres fruitiers',src:[['Pacific Conservation Biology, 2025',doi('10.1071/pc24087')]]},
];

