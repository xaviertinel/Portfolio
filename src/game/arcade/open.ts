// Ouvre l'arcade. À part, pour que les pages ne chargent pas les jeux eux-mêmes.
const EVT = 'xt:arcade'

export function openArcade(next?: number) { window.dispatchEvent(new CustomEvent(EVT, { detail: next })) }

// Les mini-jeux partout : le black-out à la lampe torche n'est plus proposé.
export const prefersArcade = () => true
