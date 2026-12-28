// Images de la boîte à idées : une seule collection à la fois, toutes libres de droits.
// Pour en changer, il suffit de modifier COLLECTION.
export type IdeaId = 'jeu' | 'outil' | 'article' | 'projet' | 'defi' | 'betise'
export type Collection = { id: string; name: string; by: string; url: string; works: Record<IdeaId, string>; pos?: Partial<Record<IdeaId, string>> }

export const COLLECTIONS: Collection[] = [
  { id: 'met', name: 'Metropolitan Museum', by: 'du Metropolitan Museum de New York', url: 'https://www.metmuseum.org/art/collection/search?showOnly=openAccess',
    works: { jeu: 'Les joueurs de cartes, Paul Cézanne', outil: 'Armure pour homme et cheval', article: 'Le cœur des Andes, Frederic Edwin Church', projet: 'La moisson, Pieter Bruegel', defi: 'Washington traversant le Delaware, Emanuel Leutze', betise: 'Hippopotame, Égypte ancienne' }, pos: { outil: '20% 50%', projet: '70% 60%' } },
  { id: 'rijks', name: 'Rijksmuseum', by: 'du Rijksmuseum d’Amsterdam', url: 'https://www.rijksmuseum.nl/en/collection',
    works: { jeu: 'Paysage d’hiver aux patineurs, Hendrick Avercamp', outil: 'La laitière, Johannes Vermeer', article: 'La femme en bleu lisant une lettre, Johannes Vermeer', projet: 'Le moulin de Wijk, Jacob van Ruisdael', defi: 'Le coup de vent, Willem van de Velde', betise: 'Le cygne menacé, Jan Asselijn' }, pos: { article: '50% 40%', outil: '50% 35%', projet: '75% 50%' } },
  { id: 'nga', name: 'National Gallery', by: 'de la National Gallery de Washington', url: 'https://www.nga.gov/open-access-images.html',
    works: { jeu: 'Bonne brise, Winslow Homer', outil: 'Charbonniers au clair de lune, J. M. W. Turner', article: 'La liseuse, Jean-Honoré Fragonard', projet: 'Le pont japonais, Claude Monet', defi: 'Watson et le requin, John Singleton Copley', betise: 'Forêt tropicale avec singes, Henri Rousseau' }, pos: { article: '50% 30%', projet: '50% 10%' } },
  { id: 'chicago', name: 'Art Institute of Chicago', by: 'de l’Art Institute of Chicago', url: 'https://www.artic.edu/collection?is_public_domain=1',
    works: { jeu: 'Un dimanche à la Grande Jatte, Georges Seurat', outil: 'Le filet à harengs, Winslow Homer', article: 'Rue de Paris, temps de pluie, Gustave Caillebotte', projet: 'La chambre à Arles, Vincent van Gogh', defi: 'Le panier de pommes, Paul Cézanne', betise: 'Au Moulin Rouge, Henri de Toulouse-Lautrec' }, pos: { article: '75% 50%', jeu: '80% 50%', betise: '80% 40%' } },
  { id: 'cleveland', name: 'Cleveland Museum of Art', by: 'du Cleveland Museum of Art', url: 'https://www.clevelandart.org/art/collection/search?filter-open-access=true',
    works: { jeu: 'Combat chez Sharkey, George Bellows', outil: 'Fontaine de table gothique, France', article: 'Tête symbolique, Odilon Redon', projet: 'Motif textile, William Morris', defi: 'Le tigre et le buffle, Henri Rousseau', betise: 'Cercueil de chat, Égypte ancienne' }, pos: { betise: '50% 12%', article: '50% 30%', defi: '40% 85%', jeu: '40% 30%' } },
  { id: 'an2000', name: 'En l’an 2000', by: 'des cartes « En l’an 2000 », dessinées vers 1900', url: 'https://commons.wikimedia.org/wiki/Category:En_L%27An_2000',
    works: { jeu: 'Croquet sous l’eau, Jean-Marc Côté', outil: 'Le tailleur mécanique, Villemard', article: 'Le théâtre chez soi, Albert Robida', projet: 'Le fermier électrique, Jean-Marc Côté', defi: 'Pompiers volants, Villemard', betise: 'L’élevage automatique, Jean-Marc Côté' }, pos: { jeu: '20% 50%', projet: '85% 50%', defi: '60% 40%' } },
  { id: 'estampes', name: 'Estampes japonaises', by: 'des maîtres de l’estampe japonaise', url: 'https://commons.wikimedia.org/wiki/Category:Ukiyo-e',
    works: { jeu: 'Les chats du Tokaido, Utagawa Kuniyoshi', outil: 'Averse sur le pont, Utagawa Hiroshige', article: 'Le Fuji rouge, Katsushika Hokusai', projet: 'La Grande Vague, Katsushika Hokusai', defi: 'Musashi et la baleine, Utagawa Kuniyoshi', betise: 'Takiyasha et le squelette, Utagawa Kuniyoshi' }, pos: { outil: '50% 70%', article: '75% 50%', projet: '25% 50%', betise: '62% 50%', jeu: '30% 50%', defi: '20% 50%' } },
  { id: 'fsa', name: 'L’Amérique des années 1930', by: 'de la Library of Congress, l’Amérique des années 1930 et 1940', url: 'https://www.loc.gov/pictures/collection/fsa/',
    works: { jeu: 'Nuit de neige, Marion Post Wolcott', outil: 'Tourneuse, Howard R. Hollem', article: 'Gare de Chicago, Jack Delano', projet: 'Soudeur, Alfred T. Palmer', defi: 'Tempête de poussière, Arthur Rothstein', betise: 'La route et le nuage, Arthur Rothstein' }, pos: { defi: '45% 55%' } },
  { id: 'highsmith', name: 'Carol M. Highsmith', by: 'de Carol M. Highsmith, Library of Congress', url: 'https://www.loc.gov/pictures/collection/highsm/',
    works: { jeu: 'Reno la nuit', outil: 'Néon de motel, Pasadena', article: 'Coupole de la Library of Congress', projet: 'Escalier Art déco, Saint-Louis', defi: 'Monument Valley', betise: 'Lampe d’Aladin, Las Vegas' }, pos: { outil: '50% 30%', defi: '55% 60%' } },
  { id: 'gorski', name: 'Prokoudine-Gorski', by: 'de Sergueï Prokoudine-Gorski, couleurs d’avant 1915', url: 'https://www.loc.gov/pictures/collection/prok/',
    works: { jeu: 'Trois paysannes', outil: 'Travaux des champs', article: 'Léon Tolstoï', projet: 'Mosaïques de Samarcande', defi: 'Monastère sur le lac Seliger', betise: 'Marchand de melons, Samarcande' }, pos: { article: '50% 25%', jeu: '50% 55%', outil: '55% 60%' } },
]
export const COLLECTION = 'met'
