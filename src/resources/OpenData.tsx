import { useState } from 'react'
import { Solar, type SolarName } from '../components/Solar'
import { useT } from '../lib/i18n'

// Mes sources de données ouvertes, par ordre alphabétique, avec un seul filtre.

const THEMES = ['Énergie', 'Climat', 'Transport', 'Territoires', 'Économie', 'IA et recherche'] as const
type Theme = (typeof THEMES)[number]
type Src = { n: string; url: string; what: string; t: Theme[] }

const S: Src[] = ([
  { n: 'éCO2mix', url: 'https://www.rte-france.com/eco2mix', what: 'Consommation, production par filière, échanges et CO₂, au quart d’heure.', t: ['Énergie', 'Climat'] },
  { n: 'ODRÉ', url: 'https://odre.opendatasoft.com', what: 'Le portail des gestionnaires de réseaux : production, consommation, registre des installations.', t: ['Énergie'] },
  { n: 'Agence ORE', url: 'https://www.agenceore.fr', what: 'Consommations locales d’électricité et de gaz, jusqu’à l’adresse et la maille IRIS.', t: ['Énergie', 'Territoires'] },
  { n: 'Enedis Open Data', url: 'https://data.enedis.fr', what: 'Courbes de charge agrégées, raccordements, production locale, véhicules électriques.', t: ['Énergie', 'Territoires'] },
  { n: 'Open data EDF', url: 'https://opendata.edf.fr', what: 'Production des centrales, indisponibilités, tarifs réglementés.', t: ['Énergie'] },
  { n: 'GRDF Open Data', url: 'https://opendata.grdf.fr', what: 'Consommation de gaz, biométhane injecté, réseau de distribution.', t: ['Énergie', 'Territoires'] },
  { n: 'data.gouv.fr', url: 'https://www.data.gouv.fr', what: 'Le portail national : plus de 50 000 jeux de données publics.', t: ['IA et recherche'] },
  { n: 'Fichier des bornes de recharge (IRVE)', url: 'https://www.data.gouv.fr/fr/datasets/fichier-consolide-des-bornes-de-recharge-pour-vehicules-electriques/', what: 'Tous les points de recharge publics, consolidés quotidiennement.', t: ['Énergie', 'Transport'] },
  { n: 'SDES', url: 'https://www.statistiques.developpement-durable.gouv.fr', what: 'Bilan énergétique de la France, parc automobile, logement, environnement.', t: ['Énergie', 'Climat', 'Transport'] },
  { n: 'Base Empreinte', url: 'https://base-empreinte.ademe.fr', what: 'Les facteurs d’émission officiels pour tout bilan carbone.', t: ['Climat'] },
  { n: 'Data ADEME', url: 'https://data.ademe.fr', what: 'Diagnostics de performance énergétique (DPE), aides, déchets.', t: ['Énergie', 'Territoires'] },
  { n: 'Météo-France, données publiques', url: 'https://meteo.data.gouv.fr', what: 'Observations des stations, normales climatiques, projections.', t: ['Climat'] },
  { n: 'Géorisques', url: 'https://www.georisques.gouv.fr', what: 'Inondation, séismes, installations classées, sols pollués, par adresse.', t: ['Territoires'] },
  { n: 'Hub’Eau', url: 'https://hubeau.eaufrance.fr', what: 'Débits des rivières, nappes, qualité de l’eau : utile pour le refroidissement des centrales.', t: ['Climat'] },
  { n: 'ASNR, avis d’incidents', url: 'https://www.asnr.fr', what: 'Événements significatifs, inspections, décisions par installation.', t: ['Énergie'] },
  { n: 'CRE', url: 'https://www.cre.fr', what: 'Délibérations, tarifs réglementés, observatoires des marchés.', t: ['Énergie', 'Économie'] },
  { n: 'transport.data.gouv.fr', url: 'https://transport.data.gouv.fr', what: 'Horaires de tous les réseaux de transport, vélos, covoiturage, recharge.', t: ['Transport'] },
  { n: 'SNCF Open Data', url: 'https://ressources.data.sncf.com', what: 'Régularité, fréquentation des gares, lignes, objets trouvés.', t: ['Transport'] },
  { n: 'Île-de-France Mobilités', url: 'https://data.iledefrance-mobilites.fr', what: 'Offre et validations du réseau francilien, temps réel.', t: ['Transport'] },
  { n: 'INSEE', url: 'https://www.insee.fr/fr/statistiques', what: 'Population, revenus, logement, emploi, jusqu’au carreau de 200 m.', t: ['Territoires', 'Économie'] },
  { n: 'Sirene', url: 'https://www.data.gouv.fr/datasets/base-sirene-des-entreprises-et-de-leurs-etablissements-siren-siret', what: 'Toutes les entreprises et tous leurs établissements.', t: ['Économie'] },
  { n: 'IGN Géoservices', url: 'https://geoservices.ign.fr', what: 'Contours administratifs, bâtiments (BD TOPO), relief, orthophotos.', t: ['Territoires'] },
  { n: 'Base Adresse Nationale', url: 'https://adresse.data.gouv.fr', what: 'Géocodage gratuit de toutes les adresses françaises.', t: ['Territoires'] },
  { n: 'Demandes de valeurs foncières (DVF)', url: 'https://app.dvf.etalab.gouv.fr', what: 'Toutes les ventes immobilières depuis 2014, avec prix et surface.', t: ['Territoires', 'Économie'] },
  { n: 'Webstat', url: 'https://webstat.banque-france.fr', what: 'Taux, crédit, inflation, balance des paiements.', t: ['Économie'] },
  { n: 'CITEPA', url: 'https://www.citepa.org', what: 'L’inventaire officiel des émissions françaises, par secteur.', t: ['Climat'] },
  { n: 'ENTSO-E Transparency', url: 'https://transparency.entsoe.eu', what: 'Production, consommation, échanges et prix de toute l’Europe.', t: ['Énergie', 'Économie'] },
  { n: 'ENTSOG Transparency', url: 'https://transparency.entsog.eu', what: 'Flux aux frontières, capacités, stockages de gaz.', t: ['Énergie'] },
  { n: 'Eurostat, énergie', url: 'https://ec.europa.eu/eurostat/web/energy', what: 'Bilans énergétiques et prix pour tous les États membres.', t: ['Énergie', 'Économie'] },
  { n: 'Agence européenne de l’environnement', url: 'https://www.eea.europa.eu/en/datahub', what: 'Qualité de l’air, émissions, intensité carbone de l’électricité.', t: ['Climat'] },
  { n: 'Copernicus, ERA5', url: 'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels', what: 'Réanalyse météo horaire mondiale depuis 1940 : vent, rayonnement, température.', t: ['Climat'] },
  { n: 'Copernicus Land', url: 'https://land.copernicus.eu', what: 'Occupation des sols (Corine Land Cover), imperméabilisation, forêts.', t: ['Climat', 'Territoires'] },
  { n: 'PVGIS', url: 'https://re.jrc.ec.europa.eu/pvg_tools/fr/', what: 'Productible photovoltaïque de n’importe quel toit, heure par heure.', t: ['Énergie'] },
  { n: 'data.europa.eu', url: 'https://data.europa.eu', what: 'Le portail européen, qui agrège les portails nationaux.', t: ['IA et recherche'] },
  { n: 'Open Power System Data', url: 'https://open-power-system-data.org', what: 'Séries horaires nettoyées et parc de centrales, prêts pour la modélisation.', t: ['Énergie', 'IA et recherche'] },
  { n: 'Ember', url: 'https://ember-energy.org/data/', what: 'Mix électrique et intensité carbone de plus de 200 pays.', t: ['Énergie', 'Climat'] },
  { n: 'AIE, données et statistiques', url: 'https://www.iea.org/data-and-statistics', what: 'Bilans mondiaux, investissements, scénarios (une partie en accès libre).', t: ['Énergie'] },
  { n: 'IRENA', url: 'https://www.irena.org/Data', what: 'Capacités installées et coûts des renouvelables, pays par pays.', t: ['Énergie'] },
  { n: 'Statistical Review of World Energy', url: 'https://www.energyinst.org/statistical-review', what: 'La référence annuelle depuis 1952 : production, consommation, réserves.', t: ['Énergie'] },
  { n: 'EIA Open Data', url: 'https://www.eia.gov/opendata/', what: 'Données américaines et internationales, prix du pétrole et du gaz.', t: ['Énergie', 'Économie'] },
  { n: 'Our World in Data, énergie', url: 'https://ourworldindata.org/energy', what: 'Séries longues, propres et sourcées, prêtes à l’emploi.', t: ['Énergie', 'Climat'] },
  { n: 'Global Energy Monitor', url: 'https://globalenergymonitor.org', what: 'Toutes les centrales à charbon, à gaz, solaires et éoliennes du monde.', t: ['Climat'] },
  { n: 'Global Wind Atlas', url: 'https://globalwindatlas.info', what: 'Vitesse et puissance du vent à 250 m de résolution.', t: ['Énergie', 'Climat'] },
  { n: 'Global Solar Atlas', url: 'https://globalsolaratlas.info', what: 'Rayonnement et productible photovoltaïque partout sur Terre.', t: ['Énergie'] },
  { n: 'NASA POWER', url: 'https://power.larc.nasa.gov', what: 'Rayonnement, température et vent journaliers depuis 1981.', t: ['Énergie', 'Climat'] },
  { n: 'Open-Meteo', url: 'https://open-meteo.com', what: 'Prévisions et historique, sans clé d’API, idéal pour prototyper.', t: ['Climat'] },
  { n: 'NOAA NCEI', url: 'https://www.ncei.noaa.gov', what: 'Archives climatiques mondiales, stations, océans.', t: ['Climat'] },
  { n: 'Climate TRACE', url: 'https://climatetrace.org', what: 'Émissions par installation, estimées par satellite et IA.', t: ['Climat'] },
  { n: 'EDGAR', url: 'https://edgar.jrc.ec.europa.eu', what: 'Émissions de gaz à effet de serre et de polluants, pays et grille.', t: ['Climat'] },
  { n: 'Global Carbon Budget', url: 'https://globalcarbonbudget.org', what: 'Le bilan mondial annuel du CO₂ : émissions, puits, budget restant.', t: ['Climat'] },
  { n: 'Banque mondiale', url: 'https://data.worldbank.org', what: 'Indicateurs de développement, accès à l’électricité, PIB.', t: ['Économie'] },
  { n: 'OCDE Data Explorer', url: 'https://data-explorer.oecd.org', what: 'Statistiques comparées des pays de l’OCDE.', t: ['Économie'] },
  { n: 'OpenStreetMap', url: 'https://www.openstreetmap.org', what: 'La carte libre : lignes électriques, postes, éoliennes, bornes, routes.', t: ['Territoires'] },
  { n: 'Electricity Maps', url: 'https://www.electricitymaps.com/data-portal', what: 'Intensité carbone horaire de l’électricité par pays (historique gratuit).', t: ['Énergie', 'Climat'] },
  { n: 'Zenodo', url: 'https://zenodo.org', what: 'Les données qui accompagnent les publications scientifiques.', t: ['IA et recherche'] },
  { n: 'Kaggle Datasets', url: 'https://www.kaggle.com/datasets', what: 'Des milliers de jeux de données prêts pour l’apprentissage automatique.', t: ['IA et recherche'] },
  { n: 'Hugging Face Datasets', url: 'https://huggingface.co/datasets', what: 'Jeux de données pour l’IA : textes, images, séries temporelles.', t: ['IA et recherche'] },
  { n: 'UCI Machine Learning Repository', url: 'https://archive.ics.uci.edu', what: 'Les jeux de données classiques, dont la consommation électrique d’un foyer.', t: ['IA et recherche'] },
  { n: 'Google Dataset Search', url: 'https://datasetsearch.research.google.com', what: 'Le moteur de recherche des jeux de données publiés sur le web.', t: ['IA et recherche'] },
] as Src[]).sort((a, b) => a.n.localeCompare(b.n, 'fr'))

// Celles que j'ouvre en premier.
const TOP = ['éCO2mix', 'data.gouv.fr', 'AIE, données et statistiques', 'Hugging Face Datasets', 'NASA POWER', 'Kaggle Datasets', 'INSEE', 'OpenStreetMap', 'Base Empreinte']
const ICON: Record<Theme, SolarName> = { Énergie: 'bolt', Climat: 'leaf', Transport: 'car', Territoires: 'map', Économie: 'chart', 'IA et recherche': 'magic' }
const bare = (s: string) => s.replace(/\.$/, '')

export default function OpenData() {
  const { t } = useT()
  const [theme, setTheme] = useState<Theme | 'Tout'>('Tout')
  const [all, setAll] = useState(false)
  const on = (s: Src) => theme === 'Tout' || s.t.includes(theme)
  const top = TOP.map((n) => S.find((s) => s.n === n)).filter((s): s is Src => !!s && on(s)), rest = S.filter((s) => !TOP.includes(s.n) && on(s))
  return (
    <div className="odt">
      <div className="odt__f" role="group" aria-label={t('Thème')}>
        {(['Tout', ...THEMES] as const).map((x) => <button key={x} type="button" aria-pressed={theme === x} onClick={() => setTheme(x)}>{x !== 'Tout' && <Solar name={ICON[x]} size={20} />}<span>{x}</span></button>)}
      </div>
      <ul className="odt__top">
        {top.map((s) => <li key={s.n}><a href={s.url} target="_blank" rel="noreferrer"><Solar name={ICON[theme === 'Tout' ? s.t[0] : theme]} size={28} /><b>{s.n}</b><span data-no-tr>{bare(t(s.what))}</span></a></li>)}
      </ul>
      {all || theme !== 'Tout'
        ? rest.length > 0 && <ul className="odt__all">{rest.map((s) => <li key={s.n}><a href={s.url} target="_blank" rel="noreferrer"><b>{s.n}</b><span data-no-tr>{bare(t(s.what))}</span></a></li>)}</ul>
        : <button type="button" className="btn btn--line odt__more" onClick={() => setAll(true)}>Voir toutes les autres</button>}
    </div>
  )
}
