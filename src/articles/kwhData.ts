// Généalogie du kWh de 21 h 03, d'après le récit « Je suis un kilowattheure »
// (structure librement inspirée de « I, Pencil », Leonard E. Read, 1958).
export type Node = { t: string; d: string[]; pays?: string[]; metiers?: string[]; e?: Node[] }
export const TREE: Node = {
"t": "Le kWh de 21 h 03",
"d": [
"Je vaux 3,6 millions de joules. J'ai traversé six niveaux de tension et environ 700 kilomètres en un peu moins de quatre millisecondes pour finir sous votre casserole. Voici de qui je descends."
],
"e": [
{
"t": "Le fil qui m'a porté",
"d": [
"Avant d'être une énergie, je suis un trajet. On m'a fait descendre de 400 000 volts à 230, marche par marche, dans des machines que presque personne n'a jamais vues."
],
"e": [
{
"t": "Le transformateur de votre rue",
"d": [
"Je suis passé dans une boîte grise au bout du trottoir, celle que vous prenez pour un local à poubelles. Elle m'a divisé par 87."
],
"pays": [
"Japon",
"Chili",
"Guinée"
],
"e": [
{
"t": "L'acier électrique à grains orientés",
"d": [
"Mon cœur est fait de tôles de 0,23 mm laminées dans une poignée d'usines au monde. Leur orientation cristalline décide de ce que je perds en chaleur : un demi-pour-cent gaspillé ici, multiplié par des millions de machines, ce sont des centrales entières."
],
"pays": [
"Japon"
],
"metiers": [
"métallurgiste",
"lamineur"
]
},
{
"t": "Le cuivre des bobines",
"d": [
"Extrait à ciel ouvert dans le désert d'Atacama, à 3 000 mètres, par des camions de 400 tonnes qui consomment eux-mêmes une énergie qu'il a bien fallu produire ailleurs."
],
"pays": [
"Chili",
"Pérou"
],
"metiers": [
"mineur",
"affineur",
"conducteur d'engins"
]
},
{
"t": "L'huile diélectrique",
"d": [
"Trente litres d'huile minérale qui isolent et refroidissent à la fois. Elle vient d'un baril de pétrole, donc d'un forage, donc d'un géologue qui a lu une image sismique il y a quinze ans."
],
"pays": [
"Arabie saoudite",
"Pays-Bas"
],
"metiers": [
"géologue",
"chimiste",
"raffineur"
]
}
]
},
{
"t": "Le poste source, à 63 000 volts",
"d": [
"Un hectare de gravier et d'acier derrière un grillage. C'est ici que je quitte le réseau régional pour le vôtre : et ici qu'on me coupe, si besoin, en vingt millisecondes."
],
"pays": [
"Allemagne",
"Taïwan"
],
"e": [
{
"t": "Le disjoncteur haute tension",
"d": [
"Il éteint un arc électrique de plusieurs milliers d'ampères en soufflant du gaz. Le gaz en question, le SF6, est aussi le plus puissant gaz à effet de serre connu : 24 000 fois le CO₂. Toute une industrie cherche à s'en passer depuis dix ans."
],
"pays": [
"Allemagne",
"Suisse"
],
"metiers": [
"ingénieur haute tension",
"monteur"
]
},
{
"t": "L'automate de protection",
"d": [
"Une carte électronique qui décide, seule, de me sacrifier pour sauver le reste. Sa puce a été gravée à Hsinchu, son code relu par quelqu'un qui ne saura jamais quel quartier il a protégé."
],
"pays": [
"Taïwan",
"France"
],
"metiers": [
"développeur",
"automaticien",
"testeur"
]
},
{
"t": "La dalle de béton",
"d": [
"Trois cents mètres cubes coulés en 1974, dimensionnés pour cinquante ans. Le calcaire vient d'une carrière à quarante kilomètres, le clinker d'un four à 1 450 °C qui a émis, à lui seul, presque son poids en CO₂."
],
"pays": [
"France"
],
"metiers": [
"cimentier",
"carrier",
"génie civil"
]
}
]
},
{
"t": "La ligne à 400 000 volts et l'aiguilleur",
"d": [
"Sur 700 kilomètres, je n'étais qu'une onde dans un câble d'aluminium suspendu à 30 mètres. Quelqu'un, à cet instant, regardait un écran pour s'assurer que j'arrivais."
],
"pays": [
"Guinée",
"Norvège"
],
"e": [
{
"t": "Le pylône",
"d": [
"Cent tonnes d'acier galvanisé, boulonnées par des monteurs qui travaillent encordés. Le zinc du galvanisage vient d'Australie ; il me protégera de la rouille pendant soixante ans."
],
"pays": [
"Australie",
"France"
],
"metiers": [
"monteur de lignes",
"galvaniseur",
"géomètre"
]
},
{
"t": "Le conducteur en almélec",
"d": [
"Un alliage d'aluminium, donc de la bauxite de Guinée transformée en alumine, puis en aluminium dans une usine qui consomme à elle seule 15 % de mon existence pour produire mon support."
],
"pays": [
"Guinée",
"Islande",
"Norvège"
],
"metiers": [
"électrolyseur",
"câblier"
]
},
{
"t": "La salle de dispatching",
"d": [
"Ils sont une dizaine, jour et nuit, à tenir la fréquence entre 49,98 et 50,02 hertz. Ils ont regardé la météo de demain avant de décider quelle centrale démarrer ce soir. Et oui : quelqu'un a cultivé le café qu'ils boivent à 3 h du matin."
],
"pays": [
"France",
"Brésil"
],
"metiers": [
"dispatcheur",
"prévisionniste",
"météorologue",
"cueilleur de café"
]
}
]
}
]
},
{
"t": "La machine qui m'a fait naître",
"d": [
"À 21 h 03, quatre machines très différentes ont contribué à mon existence. Aucune ne savait laquelle de vos ampoules elle alimentait."
],
"e": [
{
"t": "Le réacteur nucléaire",
"d": [
"Soixante-huit pour cent de moi vient de la fission d'atomes déposés dans une roche il y a deux milliards d'années."
],
"pays": [
"Niger",
"Kazakhstan",
"Canada"
],
"e": [
{
"t": "Le minerai d'uranium",
"d": [
"Extrait à 500 mètres sous une steppe, dissous, séché, mis en fûts jaunes. Le mineur ne verra jamais d'électricité française."
],
"pays": [
"Kazakhstan",
"Niger",
"Canada"
],
"metiers": [
"mineur",
"hydrogéologue",
"transporteur"
]
},
{
"t": "L'enrichissement",
"d": [
"Des dizaines de milliers de centrifugeuses tournant à 1 500 tours par seconde pour faire passer un isotope de 0,7 % à 4 %. L'usine consomme, pour cela, l'équivalent d'une ville moyenne."
],
"pays": [
"France",
"Pays-Bas"
],
"metiers": [
"physicien",
"mécanicien de précision",
"douanier"
]
},
{
"t": "La cuve forgée",
"d": [
"Quatre cent trente tonnes d'acier forgées d'une pièce. Trois ou quatre forges au monde en sont capables. Celui qui a validé la coulée en 1978 est mort ; sa signature, elle, est encore dans le dossier."
],
"pays": [
"France",
"Japon"
],
"metiers": [
"forgeron",
"soudeur",
"contrôleur non destructif"
]
}
]
},
{
"t": "L'éolienne",
"d": [
"Vingt pour cent de moi vient du vent qui soufflait ce soir-là sur les Hauts-de-France, capté par une machine haute comme un immeuble de quarante étages."
],
"pays": [
"Chine",
"Danemark"
],
"e": [
{
"t": "L'aimant permanent",
"d": [
"Six cents kilos de néodyme et de dysprosium. Leur séparation chimique se fait à plus de 85 % dans une même région du monde : ma généalogie, ici, ne se ramifie pas : elle se resserre."
],
"pays": [
"Chine",
"Malaisie"
],
"metiers": [
"métallurgiste",
"chimiste des terres rares"
]
},
{
"t": "La pale de 80 mètres",
"d": [
"Fibre de verre, balsa et résine époxy, moulée d'un bloc, poncée à la main par des gens en combinaison intégrale. Puis convoyée de nuit sur des routes qu'on a dû élargir."
],
"pays": [
"Espagne",
"Équateur"
],
"metiers": [
"stratifieur",
"chauffeur de convoi exceptionnel",
"gendarme d'escorte"
]
},
{
"t": "La fondation",
"d": [
"Huit cents tonnes de béton et cinquante de ferraillage enfouies pour tenir une machine qui, par grand vent, tire comme un remorqueur."
],
"pays": [
"France"
],
"metiers": [
"ferrailleur",
"coffreur",
"géotechnicien"
]
}
]
},
{
"t": "Le barrage et la station de pompage",
"d": [
"Dix pour cent de moi vient d'une eau qui est tombée en neige il y a huit mois. C'est la seule partie de moi qu'on ait su stocker."
],
"pays": [
"France",
"Italie"
],
"e": [
{
"t": "Le béton de 1954",
"d": [
"Coulé par des ouvriers italiens, polonais et algériens venus vivre trois ans dans une vallée. Certains y sont morts ; leurs noms sont sur une plaque que personne ne lit."
],
"pays": [
"Italie",
"Pologne",
"Algérie"
],
"metiers": [
"mineur de fond",
"boiseur",
"maçon"
]
},
{
"t": "La turbine",
"d": [
"Un rotor usiné au centième de millimètre, équilibré comme une montre, et qui passe de zéro à pleine puissance en quatre-vingt-dix secondes. C'est cette réactivité, et non son énergie, qui m'a sauvé ce soir-là."
],
"pays": [
"Suisse",
"France"
],
"metiers": [
"usineur",
"hydraulicien",
"chef de quart"
]
},
{
"t": "La prévision de neige",
"d": [
"Quelqu'un a estimé, en mars, l'eau qui serait disponible en septembre. Sur cette estimation reposent des contrats, des prix et l'ordre dans lequel les machines seront appelées."
],
"pays": [
"France"
],
"metiers": [
"nivologue",
"hydrologue",
"modélisateur"
]
}
]
}
]
},
{
"t": "Le prix qui m'a désigné",
"d": [
"Rien de tout cela ne s'est mis en route par hasard. À midi la veille, un calcul a décidé quelle machine tournerait à 21 h 03 : et combien je coûterais."
],
"e": [
{
"t": "L'ordre de mérite",
"d": [
"Les machines sont classées par coût marginal croissant : celles dont le combustible est gratuit d'abord, les plus chères en dernier. On descend la pile jusqu'à couvrir la demande."
],
"pays": [
"Europe"
],
"e": [
{
"t": "La dernière machine appelée",
"d": [
"C'est une centrale à gaz près de Bayonne qui a fixé mon prix pour tout le monde, alors qu'elle n'a produit qu'un centième de moi. Toute ma valeur a été déterminée par la plus chère de mes origines."
],
"pays": [
"France",
"Norvège",
"États-Unis"
],
"metiers": [
"trader",
"exploitant de centrale",
"opérateur GNL"
]
},
{
"t": "La molécule de gaz",
"d": [
"Liquéfiée à –162 °C, transportée par un navire dont l'équipage philippin ne saura jamais dans quel four elle a fini. Elle a fixé mon prix ; c'est déjà beaucoup."
],
"pays": [
"Qatar",
"États-Unis",
"Philippines"
],
"metiers": [
"marin",
"cryogéniste",
"affréteur"
]
}
]
},
{
"t": "L'enchère européenne de midi",
"d": [
"Chaque jour à 12 h, un algorithme unique apparie l'offre et la demande de vingt-cinq pays et fixe 24 prix horaires. Il rend son verdict en moins d'une heure."
],
"pays": [
"Europe",
"Belgique"
],
"e": [
{
"t": "L'algorithme de couplage",
"d": [
"Il résout un problème d'optimisation gigantesque en tenant compte des capacités d'interconnexion. Il a été écrit par des gens qui n'ont jamais mis les pieds dans une centrale."
],
"pays": [
"Belgique",
"Allemagne"
],
"metiers": [
"chercheur opérationnel",
"développeur",
"régulateur"
]
},
{
"t": "Le câble d'interconnexion",
"d": [
"Une partie de moi a peut-être été produite en Espagne ou en Belgique. La physique se moque des frontières ; les règles de marché, elles, ont mis vingt ans à s'y adapter."
],
"pays": [
"Espagne",
"Belgique",
"Royaume-Uni"
],
"metiers": [
"navire câblier",
"juriste",
"négociateur"
]
}
]
},
{
"t": "Votre facture",
"d": [
"Sur les vingt-cinq centimes que je vous ai coûté, un tiers environ paie l'énergie. Le reste paie le fil, l'État, et la promesse qu'il y en aura encore demain."
],
"pays": [
"France"
],
"e": [
{
"t": "Le tarif d'acheminement",
"d": [
"Un prix administré, révisé tous les quatre ans après des mois d'audition, qui finance chaque pylône et chaque transformateur de cette page."
],
"pays": [
"France"
],
"metiers": [
"régulateur",
"économiste",
"comptable"
]
},
{
"t": "Le contrat de long terme",
"d": [
"Personne n'investit vingt ans à l'avance sur la foi d'un prix horaire. Il a donc fallu inventer des contrats : et donc des règles, et donc un arbitre. C'est le point exact où la main invisible a demandé de l'aide."
],
"pays": [
"France",
"Europe"
],
"metiers": [
"juriste",
"financier",
"fonctionnaire"
]
}
]
}
]
}
]
}

// Carte du monde en points, grille 52 x 33 (1 = terre émergée)
export const MAP_ROWS: string[] = ["0000000000001110011110000000000000000000000000000000", "0000000000011111111100000000000000000000000000000000", "0000000000111111111111000000000000000000000000000000", "0000000000111111111110000011000000000010000000000000", "0000000000111111111110000010000000000001000000000000", "0000001000010011111110000010000000000001000000000000", "0000000111110001111110000000000010000111100010000000", "0000001011101000111110000000000010001111110000000000", "0000000111011000111110000000000000111111111111000000", "1111111111110100011100000001100001111111111111111100", "1111111111110110111000000011110111111111111111111111", "1111111111110110110001000111111111111111111111111100", "1111111111000100010000000111111111111111111111101000", "0100111111100110000000010110111111111111111110010000", "0000011111111111000000010111111111111111111110010000", "0000001111111111000000001111111111111111111110000000", "0000001111111110000000001111001111111111111100000000", "0000001111111000000000010111111011111111111000000000", "0000000111111000000000011100011111111111110100000000", "0000000111000000000000111111111011111111110000000000", "0000000001001000000000111111111110111011100000000000", "0000000000110000000000111111111100010011000000000000", "0000000000001110000000111111111100010000001000000000", "0000000000000111100000000111111000000000100000000000", "0000000000001111111000000011110000000001000011100000", "0000000000000111111000000011110000000000000000000000", "0000000000000011110000000011110000000000001111000000", "0000000000000011100000000011100000000000011111100000", "0000000000000011100000000001100000000000011111100000", "0000000000000111000000000000000000000000000001000000", "0000000000000110000000000000000000000000000001000100", "0000000000000100000000000000000000000000000000000000", "0000000000000101000000000000000000000000000000000000"]

// [colonne, ligne, rayon d'allumage] pour chaque pays cité
export const PLACES: Record<string, [number, number, number]> = {"France": [27, 9, 1.6], "Espagne": [26, 10, 1.5], "Belgique": [26, 5, 1.2], "Pays-Bas": [26, 5, 1.2], "Allemagne": [26, 5, 1.5], "Royaume-Uni": [26, 5, 1.4], "Suisse": [27, 9, 1.2], "Italie": [27, 9, 1.5], "Pologne": [26, 5, 1.4], "Norvège": [26, 4, 1.6], "Suède": [26, 4, 1.5], "Danemark": [26, 5, 1.2], "Islande": [21, 2, 1.2], "Europe": [26, 5, 4.0], "Chine": [40, 10, 4.0], "Japon": [45, 10, 1.5], "Taïwan": [42, 13, 1.0], "Malaisie": [40, 18, 1.3], "Kazakhstan": [35, 8, 3.0], "Inde": [36, 14, 2.6], "Philippines": [43, 16, 1.3], "Qatar": [32, 13, 1.0], "Arabie saoudite": [31, 13, 2.3], "Niger": [26, 15, 2.0], "Guinée": [23, 17, 1.4], "Algérie": [25, 12, 2.3], "Chili": [14, 27, 2.2], "Pérou": [14, 22, 1.8], "Brésil": [16, 23, 3.4], "Équateur": [12, 20, 1.2], "Australie": [44, 24, 3.4], "États-Unis": [10, 9, 3.6], "Canada": [11, 5, 3.8]}
