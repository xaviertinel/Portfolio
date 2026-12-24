import { QuizPreview } from '../components/QuizPreview'

/** Le quiz est un site autonome (public/energie) : la page en montre l'aperçu, le clic l'ouvre en plein écran. */
export default function Quiz() {
  return (
    <>
      <QuizPreview />
      <h2 className="xt-h2">Un test pour rire, des chiffres pour de vrai</h2>
      <p>Le test n’a rien de scientifique : il vous attribue une énergie d’après votre réveil, votre batterie ou vos messages du dimanche soir. Les anecdotes, elles, sont sourcées une par une : RTE, EDF, CEA, BRGM, Ademe, Agence internationale de l’énergie.</p>
      <p>À la fin, votre énergie a droit à son dossier : comment elle marche, pourquoi elle compte, ses forces, ses faiblesses et ses émissions de CO₂ comparées aux autres.</p>
    </>
  )
}
