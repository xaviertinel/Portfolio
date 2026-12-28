// Habillage des livres choisi par Xavier, un par un, dans la page « Choisir mes couvertures ».
// Images dans public/livres : <img>-dos.webp (tranche) et <img>.webp (face).
export type Habit = { img: string; /** épaisseur, hauteur, largeur (cm) */ t: number; h: number; l: number; relie: boolean; /** couleur des pages */ tranche: string; /** couleur de la page quand le livre est ouvert */ fond: string; encre: string; credit?: string }

export const couvertures: Record<string, Habit> = {
  "Fondation": {
    "img": "fondation",
    "t": 4.3,
    "h": 27.84,
    "l": 19.49,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#566f7c",
    "encre": "#fffaf0",
    "credit": "L’infini des univers, Thomas Wright"
  },
  "La couleur tombée du ciel": {
    "img": "la-couleur-tombee-du-ciel",
    "t": 3.75,
    "h": 23.24,
    "l": 14.41,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#3f3b3b",
    "encre": "#fffaf0",
    "credit": "La grande comète de 1881, Étienne Léopold Trouvelot"
  },
  "Urbanisme": {
    "img": "urbanisme",
    "t": 3.71,
    "h": 24.44,
    "l": 16.3,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#ae7f20",
    "encre": "#fffaf0"
  },
  "Le Portrait de Dorian Gray": {
    "img": "le-portrait-de-dorian-gray",
    "t": 3.82,
    "h": 24.74,
    "l": 16.82,
    "relie": true,
    "tranche": "#ffffff",
    "fond": "#495e4f",
    "encre": "#fffaf0",
    "credit": "Autoportrait, Stanisław Ignacy Witkiewicz"
  },
  "Ceux qui partent d'Omelas": {
    "img": "ceux-qui-partent-d-omelas",
    "t": 3,
    "h": 23.09,
    "l": 15.24,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#a5b5b8",
    "encre": "#17140f"
  },
  "Steak Machine": {
    "img": "steak-machine",
    "t": 3.51,
    "h": 22.16,
    "l": 14.77,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#ac2f2f",
    "encre": "#fffaf0"
  },
  "Liar Game": {
    "img": "liar-game",
    "t": 3.2,
    "h": 24.57,
    "l": 16.46,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#323232",
    "encre": "#fffaf0"
  },
  "La Libération animale": {
    "img": "la-liberation-animale",
    "t": 4.84,
    "h": 25.46,
    "l": 16.8,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#568751",
    "encre": "#fffaf0"
  },
  "La Planète des singes": {
    "img": "la-planete-des-singes",
    "t": 3.82,
    "h": 24.44,
    "l": 16.13,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#896340",
    "encre": "#fffaf0"
  },
  "Communion": {
    "img": "communion",
    "t": 4.02,
    "h": 20.8,
    "l": 13.31,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#8f485f",
    "encre": "#fffaf0"
  },
  "De la tranquillité de l'âme": {
    "img": "de-la-tranquillite-de-l-ame",
    "t": 3.1,
    "h": 23.84,
    "l": 15.89,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#bfb190",
    "encre": "#17140f"
  },
  "Une chambre à soi": {
    "img": "une-chambre-a-soi",
    "t": 3.1,
    "h": 20.35,
    "l": 12.41,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#ceac78",
    "encre": "#17140f",
    "credit": "Intérieur, Strandgade 30, Vilhelm Hammershøi"
  },
  "Antifragile": {
    "img": "antifragile",
    "t": 5.55,
    "h": 25.92,
    "l": 17.28,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#3e3e3e",
    "encre": "#fffaf0"
  },
  "À quoi pensent les poissons ?": {
    "img": "a-quoi-pensent-les-poissons",
    "t": 4.26,
    "h": 24.16,
    "l": 15.95,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#327b9a",
    "encre": "#fffaf0"
  },
  "Hygiène de l'assassin": {
    "img": "hygiene-de-l-assassin",
    "t": 3.31,
    "h": 24.52,
    "l": 15.94,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#cec6b0",
    "encre": "#17140f",
    "credit": "L’effroi, Adrien Tournachon"
  },
  "L'Anomalie": {
    "img": "l-anomalie",
    "t": 4.43,
    "h": 22.47,
    "l": 15.73,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#404667",
    "encre": "#fffaf0"
  },
  "Risibles amours": {
    "img": "risibles-amours",
    "t": 3.76,
    "h": 25.97,
    "l": 18.18,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#cd6052",
    "encre": "#fffaf0"
  },
  "Orgueil et Préjugés": {
    "img": "orgueil-et-prejuges",
    "t": 4.4,
    "h": 26.13,
    "l": 17.51,
    "relie": true,
    "tranche": "#e8c676",
    "fond": "#889271",
    "encre": "#17140f"
  },
  "Stupeur et Tremblements": {
    "img": "stupeur-et-tremblements",
    "t": 3.36,
    "h": 20.1,
    "l": 12.06,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#d7ceb9",
    "encre": "#17140f"
  },
  "Le Monde sans fin": {
    "img": "le-monde-sans-fin",
    "t": 3.64,
    "h": 24.3,
    "l": 16.04,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#4f89c3",
    "encre": "#fffaf0",
    "credit": "Charbonniers au clair de lune, J. M. W. Turner"
  },
  "Le bonheur était pour demain": {
    "img": "le-bonheur-etait-pour-demain",
    "t": 3.75,
    "h": 24.07,
    "l": 16.13,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#ad9357",
    "encre": "#17140f",
    "credit": "Little Nemo, les ballons, Winsor McCay"
  },
  "Baise-moi": {
    "img": "baise-moi",
    "t": 3.57,
    "h": 24.8,
    "l": 16.62,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#353535",
    "encre": "#fffaf0"
  },
  "Bullshit Jobs": {
    "img": "bullshit-jobs",
    "t": 4.37,
    "h": 24.66,
    "l": 16.52,
    "relie": true,
    "tranche": "#e8c676",
    "fond": "#877716",
    "encre": "#fffaf0"
  },
  "The Precipice": {
    "img": "the-precipice",
    "t": 4.61,
    "h": 25.94,
    "l": 16.86,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#233958",
    "encre": "#fffaf0",
    "credit": "La Terre vue d’Apollo 17, NASA, Apollo 17"
  },
  "Les Hauts de Hurlevent": {
    "img": "les-hauts-de-hurlevent",
    "t": 4.6,
    "h": 27.35,
    "l": 19.14,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#535953",
    "encre": "#fffaf0"
  },
  "Bonjour tristesse": {
    "img": "bonjour-tristesse",
    "t": 3.35,
    "h": 22.15,
    "l": 14.62,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#7aabbe",
    "encre": "#17140f"
  },
  "Uzumaki": {
    "img": "uzumaki",
    "t": 6,
    "h": 21.59,
    "l": 14.68,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#9c2025",
    "encre": "#fffaf0"
  },
  "Les Mille et Une Nuits": {
    "img": "les-mille-et-une-nuits",
    "t": 5.6,
    "h": 25.69,
    "l": 15.41,
    "relie": true,
    "tranche": "#ffffff",
    "fond": "#7a3266",
    "encre": "#fffaf0"
  },
  "Double assassinat dans la rue Morgue": {
    "img": "double-assassinat-dans-la-rue-morgue",
    "t": 3.9,
    "h": 23.67,
    "l": 15.62,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#404652",
    "encre": "#fffaf0"
  },
  "L'Œil le plus bleu": {
    "img": "l-oeil-le-plus-bleu",
    "t": 3.5,
    "h": 24.61,
    "l": 16.41,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#4974c0",
    "encre": "#fffaf0"
  },
  "Le Horla": {
    "img": "le-horla",
    "t": 3.1,
    "h": 20.42,
    "l": 12.66,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#3f3b3b",
    "encre": "#fffaf0",
    "credit": "Le voile de l’esprit, William Hope"
  },
  "Death Note": {
    "img": "death-note",
    "t": 3.38,
    "h": 24.09,
    "l": 15.9,
    "relie": true,
    "tranche": "#c9a24a",
    "fond": "#373737",
    "encre": "#fffaf0"
  },
  "The Promised Neverland": {
    "img": "the-promised-neverland",
    "t": 3.35,
    "h": 19.47,
    "l": 13.24,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#cb6221",
    "encre": "#fffaf0"
  },
  "Kaiji": {
    "img": "kaiji",
    "t": 3.67,
    "h": 20.93,
    "l": 12.56,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#b3911d",
    "encre": "#17140f"
  },
  "Thermae Romae": {
    "img": "thermae-romae",
    "t": 3.19,
    "h": 23.2,
    "l": 16.24,
    "relie": true,
    "tranche": "#e8c676",
    "fond": "#c87a69",
    "encre": "#17140f",
    "credit": "Le siècle d’Auguste, Jean-Léon Gérôme"
  },
  "La Voie du tablier": {
    "img": "la-voie-du-tablier",
    "t": 3.13,
    "h": 25.32,
    "l": 17.72,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#4b425b",
    "encre": "#fffaf0"
  },
  "Ippo": {
    "img": "ippo",
    "t": 5.4,
    "h": 18.84,
    "l": 12.43,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#d44946",
    "encre": "#fffaf0"
  },
  "JoJo's Bizarre Adventure": {
    "img": "jojo-s-bizarre-adventure",
    "t": 3.47,
    "h": 24.13,
    "l": 14.96,
    "relie": true,
    "tranche": "#e8b21a",
    "fond": "#552987",
    "encre": "#fffaf0"
  },
  "Attack on Titan": {
    "img": "attack-on-titan",
    "t": 3.77,
    "h": 24.8,
    "l": 16.37,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#a78a56",
    "encre": "#17140f"
  },
  "Spy x Family": {
    "img": "spy-x-family",
    "t": 3.58,
    "h": 20.4,
    "l": 12.24,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#459781",
    "encre": "#fffaf0"
  },
  "Parasyte": {
    "img": "parasyte",
    "t": 3.69,
    "h": 21.91,
    "l": 14.02,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#98bf9e",
    "encre": "#17140f",
    "credit": "Photogramme à la main, László Moholy-Nagy"
  },
  "The Planiverse": {
    "img": "the-planiverse",
    "t": 3.75,
    "h": 24.31,
    "l": 16.04,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#3062bb",
    "encre": "#fffaf0"
  },
  "Madame Bovary": {
    "img": "madame-bovary",
    "t": 4.68,
    "h": 25.66,
    "l": 16.93,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#d79b8a",
    "encre": "#17140f",
    "credit": "La liseuse, Jean-Honoré Fragonard"
  },
  "Des souris et des hommes": {
    "img": "des-souris-et-des-hommes",
    "t": 3.24,
    "h": 19.63,
    "l": 12.56,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#a1522a",
    "encre": "#fffaf0"
  },
  "Frankenstein": {
    "img": "frankenstein",
    "t": 3.89,
    "h": 25.75,
    "l": 18.03,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#423875",
    "encre": "#fffaf0"
  },
  "Lettres à Lou": {
    "img": "lettres-a-lou",
    "t": 5.03,
    "h": 25.39,
    "l": 17.01,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#4b6480",
    "encre": "#fffaf0"
  },
  "Blackwater": {
    "img": "blackwater",
    "t": 3.47,
    "h": 26.49,
    "l": 21.72,
    "relie": true,
    "tranche": "#ffffff",
    "fond": "#36635b",
    "encre": "#fffaf0",
    "credit": "L’esprit des eaux, Theodor Kittelsen"
  },
  "Axiomatique": {
    "img": "axiomatique",
    "t": 4.5,
    "h": 28.0,
    "l": 19.6,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#afd92a",
    "encre": "#17140f"
  },
  "home body": {
    "img": "home-body",
    "t": 3.14,
    "h": 24.31,
    "l": 16.53,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#e28260",
    "encre": "#17140f"
  },
  "I, Pencil": {
    "img": "i-pencil",
    "t": 3.25,
    "h": 25.04,
    "l": 17.53,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#459c8b",
    "encre": "#fffaf0"
  },
  "Lettres à Joséphine": {
    "img": "lettres-a-josephine",
    "t": 3.0,
    "h": 24.78,
    "l": 17.35,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#387359",
    "encre": "#fffaf0"
  },
  "Zen, saké, haïku": {
    "img": "zen-sake-haiku",
    "t": 3.2,
    "h": 22.43,
    "l": 15.25,
    "relie": true,
    "tranche": "#ffffff",
    "fond": "#aab68d",
    "encre": "#17140f",
    "credit": "Le marcheur, Kamisaka Sekka"
  },
  "Les Cyniques grecs": {
    "img": "les-cyniques-grecs",
    "t": 4.9,
    "h": 23.1,
    "l": 13.86,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#b9552a",
    "encre": "#fffaf0"
  },
  "Lait et miel": {
    "img": "lait-et-miel",
    "t": 3.44,
    "h": 20.69,
    "l": 12.41,
    "relie": false,
    "tranche": "#ffffff",
    "fond": "#459a88",
    "encre": "#fffaf0"
  }
}
