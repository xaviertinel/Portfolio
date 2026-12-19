import { useMemo, useState } from 'react'
import { norm } from '../lib/util'

// Base des données ouvertes : les sources que j'ouvre en premier.
// Les « logos » sont des monogrammes générés : aucune image tierce n'est chargée.

type Src = { n: string; by: string; url: string; tags: string[]; scope: 'France' | 'Europe' | 'Monde'; fmt: string; what: string; star?: boolean }
const S: Src[] = [
  { n: 'éCO2mix', by: 'RTE', url: 'https://www.rte-france.com/eco2mix', tags: ['Électricité', 'Temps réel', 'Carbone'], scope: 'France', fmt: 'Web, CSV, API', what: 'Consommation, production par filière, échanges et CO₂, au quart d’heure.', star: true },
  { n: 'ODRÉ', by: 'Open Data Réseaux Énergies', url: 'https://odre.opendatasoft.com', tags: ['Électricité', 'Gaz', 'Infrastructures'], scope: 'France', fmt: 'API, CSV', what: 'Le portail des gestionnaires de réseaux : production, consommation, registre des installations.', star: true },
  { n: 'Agence ORE', by: 'Gestionnaires de distribution', url: 'https://www.agenceore.fr', tags: ['Électricité', 'Gaz', 'Territoires'], scope: 'France', fmt: 'API, CSV', what: 'Consommations locales d’électricité et de gaz, jusqu’à l’adresse et la maille IRIS.' },
  { n: 'Enedis Open Data', by: 'Enedis', url: 'https://data.enedis.fr', tags: ['Électricité', 'Réseau', 'Territoires'], scope: 'France', fmt: 'API, CSV', what: 'Courbes de charge agrégées, raccordements, production locale, véhicules électriques.' },
  { n: 'Open data EDF', by: 'EDF', url: 'https://opendata.edf.fr', tags: ['Électricité', 'Production'], scope: 'France', fmt: 'API, CSV', what: 'Production des centrales, indisponibilités, tarifs réglementés.' },
  { n: 'GRDF Open Data', by: 'GRDF', url: 'https://opendata.grdf.fr', tags: ['Gaz', 'Territoires'], scope: 'France', fmt: 'API, CSV', what: 'Consommation de gaz, biométhane injecté, réseau de distribution.' },
  { n: 'data.gouv.fr', by: 'Etalab', url: 'https://www.data.gouv.fr', tags: ['Généraliste'], scope: 'France', fmt: 'Tous formats', what: 'Le portail national : plus de 50 000 jeux de données publics.', star: true },
  { n: 'Fichier des bornes de recharge (IRVE)', by: 'Etalab, transport.data.gouv', url: 'https://www.data.gouv.fr/fr/datasets/fichier-consolide-des-bornes-de-recharge-pour-vehicules-electriques/', tags: ['Mobilité', 'Électricité', 'Infrastructures'], scope: 'France', fmt: 'CSV, GeoJSON', what: 'Tous les points de recharge publics, consolidés quotidiennement.' },
  { n: 'SDES', by: 'Ministère de la Transition écologique', url: 'https://www.statistiques.developpement-durable.gouv.fr', tags: ['Énergie', 'Transport', 'Environnement'], scope: 'France', fmt: 'CSV, XLSX', what: 'Bilan énergétique de la France, parc automobile, logement, environnement.' },
  { n: 'Base Empreinte', by: 'ADEME', url: 'https://base-empreinte.ademe.fr', tags: ['Carbone'], scope: 'France', fmt: 'CSV, API', what: 'Les facteurs d’émission officiels pour tout bilan carbone.', star: true },
  { n: 'Data ADEME', by: 'ADEME', url: 'https://data.ademe.fr', tags: ['Bâtiment', 'Énergie', 'Déchets'], scope: 'France', fmt: 'API, CSV', what: 'Diagnostics de performance énergétique (DPE), aides, déchets.' },
  { n: 'Météo-France, données publiques', by: 'Météo-France', url: 'https://meteo.data.gouv.fr', tags: ['Météo', 'Climat'], scope: 'France', fmt: 'API, CSV', what: 'Observations des stations, normales climatiques, projections.' },
  { n: 'Géorisques', by: 'Ministère de la Transition écologique', url: 'https://www.georisques.gouv.fr', tags: ['Risques', 'Géographie'], scope: 'France', fmt: 'API', what: 'Inondation, séismes, installations classées, sols pollués, par adresse.' },
  { n: 'Hub’Eau', by: 'OFB, BRGM', url: 'https://hubeau.eaufrance.fr', tags: ['Eau', 'Environnement'], scope: 'France', fmt: 'API', what: 'Débits des rivières, nappes, qualité de l’eau : utile pour le refroidissement des centrales.' },
  { n: 'ASNR, avis d’incidents', by: 'Autorité de sûreté nucléaire et de radioprotection', url: 'https://www.asnr.fr', tags: ['Nucléaire', 'Sûreté'], scope: 'France', fmt: 'Web', what: 'Événements significatifs, inspections, décisions par installation.' },
  { n: 'CRE', by: 'Commission de régulation de l’énergie', url: 'https://www.cre.fr', tags: ['Régulation', 'Prix'], scope: 'France', fmt: 'PDF, XLSX', what: 'Délibérations, tarifs réglementés, observatoires des marchés.' },
  { n: 'transport.data.gouv.fr', by: 'Ministère des Transports', url: 'https://transport.data.gouv.fr', tags: ['Transport', 'Mobilité'], scope: 'France', fmt: 'GTFS, API', what: 'Horaires de tous les réseaux de transport, vélos, covoiturage, recharge.' },
  { n: 'SNCF Open Data', by: 'SNCF', url: 'https://ressources.data.sncf.com', tags: ['Transport', 'Ferroviaire'], scope: 'France', fmt: 'API, CSV', what: 'Régularité, fréquentation des gares, lignes, objets trouvés.' },
  { n: 'Île-de-France Mobilités', by: 'IDFM', url: 'https://data.iledefrance-mobilites.fr', tags: ['Transport', 'Mobilité'], scope: 'France', fmt: 'API, GTFS', what: 'Offre et validations du réseau francilien, temps réel.' },
  { n: 'INSEE', by: 'INSEE', url: 'https://www.insee.fr/fr/statistiques', tags: ['Démographie', 'Économie', 'Territoires'], scope: 'France', fmt: 'CSV, API', what: 'Population, revenus, logement, emploi, jusqu’au carreau de 200 m.' },
  { n: 'Sirene', by: 'INSEE', url: 'https://www.sirene.fr', tags: ['Économie', 'Entreprises'], scope: 'France', fmt: 'API, CSV', what: 'Toutes les entreprises et tous leurs établissements.' },
  { n: 'IGN Géoservices', by: 'IGN', url: 'https://geoservices.ign.fr', tags: ['Géographie'], scope: 'France', fmt: 'SIG, API', what: 'Contours administratifs, bâtiments (BD TOPO), relief, orthophotos.' },
  { n: 'Base Adresse Nationale', by: 'Etalab', url: 'https://adresse.data.gouv.fr', tags: ['Géographie'], scope: 'France', fmt: 'API', what: 'Géocodage gratuit de toutes les adresses françaises.' },
  { n: 'Demandes de valeurs foncières (DVF)', by: 'DGFiP', url: 'https://app.dvf.etalab.gouv.fr', tags: ['Immobilier', 'Économie'], scope: 'France', fmt: 'CSV', what: 'Toutes les ventes immobilières depuis 2014, avec prix et surface.' },
  { n: 'Webstat', by: 'Banque de France', url: 'https://webstat.banque-france.fr', tags: ['Économie', 'Finance'], scope: 'France', fmt: 'API, CSV', what: 'Taux, crédit, inflation, balance des paiements.' },
  { n: 'CITEPA', by: 'CITEPA', url: 'https://www.citepa.org', tags: ['Carbone', 'Climat'], scope: 'France', fmt: 'XLSX', what: 'L’inventaire officiel des émissions françaises, par secteur.' },
  { n: 'ENTSO-E Transparency', by: 'Réseaux européens d’électricité', url: 'https://transparency.entsoe.eu', tags: ['Électricité', 'Prix', 'Temps réel'], scope: 'Europe', fmt: 'API, CSV', what: 'Production, consommation, échanges et prix de toute l’Europe.', star: true },
  { n: 'ENTSOG Transparency', by: 'Réseaux européens de gaz', url: 'https://transparency.entsog.eu', tags: ['Gaz', 'Infrastructures'], scope: 'Europe', fmt: 'API', what: 'Flux aux frontières, capacités, stockages de gaz.' },
  { n: 'Eurostat, énergie', by: 'Commission européenne', url: 'https://ec.europa.eu/eurostat/web/energy', tags: ['Énergie', 'Prix'], scope: 'Europe', fmt: 'API, CSV', what: 'Bilans énergétiques et prix pour tous les États membres.' },
  { n: 'Agence européenne de l’environnement', by: 'AEE', url: 'https://www.eea.europa.eu/en/datahub', tags: ['Environnement', 'Carbone', 'Air'], scope: 'Europe', fmt: 'API, CSV', what: 'Qualité de l’air, émissions, intensité carbone de l’électricité.' },
  { n: 'Copernicus, ERA5', by: 'ECMWF', url: 'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels', tags: ['Météo', 'Climat', 'Vent'], scope: 'Monde', fmt: 'NetCDF, API', what: 'Réanalyse météo horaire mondiale depuis 1940 : vent, rayonnement, température.', star: true },
  { n: 'Copernicus Land', by: 'Commission européenne', url: 'https://land.copernicus.eu', tags: ['Géographie', 'Environnement'], scope: 'Europe', fmt: 'SIG', what: 'Occupation des sols (Corine Land Cover), imperméabilisation, forêts.' },
  { n: 'PVGIS', by: 'Centre commun de recherche (JRC)', url: 'https://re.jrc.ec.europa.eu/pvg_tools/fr/', tags: ['Solaire'], scope: 'Europe', fmt: 'API', what: 'Productible photovoltaïque de n’importe quel toit, heure par heure.' },
  { n: 'data.europa.eu', by: 'Union européenne', url: 'https://data.europa.eu', tags: ['Généraliste'], scope: 'Europe', fmt: 'Tous formats', what: 'Le portail européen, qui agrège les portails nationaux.' },
  { n: 'Open Power System Data', by: 'Consortium de recherche', url: 'https://open-power-system-data.org', tags: ['Électricité', 'Recherche'], scope: 'Europe', fmt: 'CSV', what: 'Séries horaires nettoyées et parc de centrales, prêts pour la modélisation.' },
  { n: 'Ember', by: 'Ember', url: 'https://ember-energy.org/data/', tags: ['Électricité', 'Carbone'], scope: 'Monde', fmt: 'CSV, API', what: 'Mix électrique et intensité carbone de plus de 200 pays.', star: true },
  { n: 'AIE, données et statistiques', by: 'Agence internationale de l’énergie', url: 'https://www.iea.org/data-and-statistics', tags: ['Énergie', 'Prospective'], scope: 'Monde', fmt: 'Web, XLSX', what: 'Bilans mondiaux, investissements, scénarios (une partie en accès libre).' },
  { n: 'IRENA', by: 'Agence internationale des énergies renouvelables', url: 'https://www.irena.org/Data', tags: ['Renouvelables', 'Coûts'], scope: 'Monde', fmt: 'XLSX', what: 'Capacités installées et coûts des renouvelables, pays par pays.' },
  { n: 'Statistical Review of World Energy', by: 'Energy Institute', url: 'https://www.energyinst.org/statistical-review', tags: ['Énergie'], scope: 'Monde', fmt: 'XLSX', what: 'La référence annuelle depuis 1952 : production, consommation, réserves.' },
  { n: 'EIA Open Data', by: 'U.S. Energy Information Administration', url: 'https://www.eia.gov/opendata/', tags: ['Énergie', 'Prix'], scope: 'Monde', fmt: 'API', what: 'Données américaines et internationales, prix du pétrole et du gaz.' },
  { n: 'Our World in Data, énergie', by: 'Université d’Oxford', url: 'https://ourworldindata.org/energy', tags: ['Énergie', 'Carbone'], scope: 'Monde', fmt: 'CSV, GitHub', what: 'Séries longues, propres et sourcées, prêtes à l’emploi.' },
  { n: 'Global Energy Monitor', by: 'GEM', url: 'https://globalenergymonitor.org', tags: ['Infrastructures', 'Carbone'], scope: 'Monde', fmt: 'XLSX', what: 'Toutes les centrales à charbon, à gaz, solaires et éoliennes du monde.' },
  { n: 'Global Wind Atlas', by: 'DTU, Banque mondiale', url: 'https://globalwindatlas.info', tags: ['Vent', 'Renouvelables'], scope: 'Monde', fmt: 'SIG', what: 'Vitesse et puissance du vent à 250 m de résolution.' },
  { n: 'Global Solar Atlas', by: 'Solargis, Banque mondiale', url: 'https://globalsolaratlas.info', tags: ['Solaire', 'Renouvelables'], scope: 'Monde', fmt: 'SIG', what: 'Rayonnement et productible photovoltaïque partout sur Terre.' },
  { n: 'NASA POWER', by: 'NASA', url: 'https://power.larc.nasa.gov', tags: ['Météo', 'Solaire'], scope: 'Monde', fmt: 'API', what: 'Rayonnement, température et vent journaliers depuis 1981.' },
  { n: 'Open-Meteo', by: 'Open-Meteo', url: 'https://open-meteo.com', tags: ['Météo', 'Vent'], scope: 'Monde', fmt: 'API', what: 'Prévisions et historique, sans clé d’API, idéal pour prototyper.' },
  { n: 'NOAA NCEI', by: 'NOAA', url: 'https://www.ncei.noaa.gov', tags: ['Climat', 'Météo'], scope: 'Monde', fmt: 'API, CSV', what: 'Archives climatiques mondiales, stations, océans.' },
  { n: 'Climate TRACE', by: 'Coalition Climate TRACE', url: 'https://climatetrace.org', tags: ['Carbone'], scope: 'Monde', fmt: 'API, CSV', what: 'Émissions par installation, estimées par satellite et IA.' },
  { n: 'EDGAR', by: 'Centre commun de recherche (JRC)', url: 'https://edgar.jrc.ec.europa.eu', tags: ['Carbone', 'Air'], scope: 'Monde', fmt: 'CSV, NetCDF', what: 'Émissions de gaz à effet de serre et de polluants, pays et grille.' },
  { n: 'Global Carbon Budget', by: 'Global Carbon Project', url: 'https://globalcarbonbudget.org', tags: ['Carbone', 'Climat'], scope: 'Monde', fmt: 'XLSX', what: 'Le bilan mondial annuel du CO₂ : émissions, puits, budget restant.' },
  { n: 'Banque mondiale', by: 'World Bank', url: 'https://data.worldbank.org', tags: ['Économie', 'Développement'], scope: 'Monde', fmt: 'API, CSV', what: 'Indicateurs de développement, accès à l’électricité, PIB.' },
  { n: 'OCDE Data Explorer', by: 'OCDE', url: 'https://data-explorer.oecd.org', tags: ['Économie'], scope: 'Monde', fmt: 'API, CSV', what: 'Statistiques comparées des pays de l’OCDE.' },
  { n: 'OpenStreetMap', by: 'Fondation OSM', url: 'https://www.openstreetmap.org', tags: ['Géographie', 'Infrastructures'], scope: 'Monde', fmt: 'PBF, API', what: 'La carte libre : lignes électriques, postes, éoliennes, bornes, routes.' },
  { n: 'Electricity Maps', by: 'Electricity Maps', url: 'https://www.electricitymaps.com/data-portal', tags: ['Électricité', 'Carbone', 'Temps réel'], scope: 'Monde', fmt: 'CSV', what: 'Intensité carbone horaire de l’électricité par pays (historique gratuit).' },
  { n: 'Zenodo', by: 'CERN', url: 'https://zenodo.org', tags: ['Recherche'], scope: 'Monde', fmt: 'Tous formats', what: 'Les données qui accompagnent les publications scientifiques.' },
  { n: 'Kaggle Datasets', by: 'Kaggle', url: 'https://www.kaggle.com/datasets', tags: ['Machine learning'], scope: 'Monde', fmt: 'CSV', what: 'Des milliers de jeux de données prêts pour l’apprentissage automatique.' },
  { n: 'Hugging Face Datasets', by: 'Hugging Face', url: 'https://huggingface.co/datasets', tags: ['Machine learning', 'IA'], scope: 'Monde', fmt: 'Parquet', what: 'Jeux de données pour l’IA : textes, images, séries temporelles.' },
  { n: 'UCI Machine Learning Repository', by: 'Université de Californie', url: 'https://archive.ics.uci.edu', tags: ['Machine learning', 'Recherche'], scope: 'Monde', fmt: 'CSV', what: 'Les jeux de données classiques, dont la consommation électrique d’un foyer.' },
  { n: 'Google Dataset Search', by: 'Google', url: 'https://datasetsearch.research.google.com', tags: ['Généraliste'], scope: 'Monde', fmt: 'Moteur', what: 'Le moteur de recherche des jeux de données publiés sur le web.' },
]

const hue = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7)
const mono = (s: string) => s.replace(/^(l’|la |le |les |l')/i, '').split(/[\s,-]+/).filter((w) => /^[A-Za-zÀ-ÿ]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

type Sort = 'star' | 'az' | 'org'
export const OPEN_DATA_COUNT = S.length

export default function OpenData() {
  const [q, setQ] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [scope, setScope] = useState<'Tout' | Src['scope']>('Tout')
  const [sort, setSort] = useState<Sort>('star')
  const allTags = useMemo(() => Array.from(new Set(S.flatMap((s) => s.tags))).sort((a, b) => a.localeCompare(b)), [])
  const list = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean)
    return S.map((s) => {
      const hay = norm(`${s.n} ${s.by} ${s.what} ${s.tags.join(' ')} ${s.fmt}`)
      return { s, hit: words.filter((w) => hay.includes(w)).length }
    }).filter(({ s, hit }) => (!words.length || hit > 0) && (scope === 'Tout' || s.scope === scope) && tags.every((t) => s.tags.includes(t)))
      .sort((a, b) => b.hit - a.hit || (sort === 'az' ? a.s.n.localeCompare(b.s.n) : sort === 'org' ? a.s.by.localeCompare(b.s.by) : Number(!!b.s.star) - Number(!!a.s.star)))
  }, [q, tags, scope, sort])

  return (
    <div className="odb">
      <div className="odb__tools">
        <input className="field odb__search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Que cherchez-vous ? ex. : vent horaire, bornes, prix gaz…" aria-label="Rechercher une source" />
        <div className="seg" role="group" aria-label="Périmètre">
          {(['Tout', 'France', 'Europe', 'Monde'] as const).map((s) => <button key={s} type="button" className="seg__btn" aria-pressed={scope === s} onClick={() => setScope(s)}>{s}</button>)}
        </div>
        <select className="field" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Trier">
          <option value="star">Essentiels d’abord</option><option value="az">Nom (A → Z)</option><option value="org">Producteur</option>
        </select>
      </div>
      <div className="odb__tags">
        {allTags.map((t) => <button key={t} type="button" className="chip" aria-pressed={tags.includes(t)} onClick={() => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))}>{t}</button>)}
        {(tags.length > 0 || q) && <button type="button" className="link-arrow" onClick={() => { setTags([]); setQ('') }}>Tout effacer</button>}
      </div>
      <p className="mono odb__count">{list.length} source{list.length > 1 ? 's' : ''} sur {S.length}</p>
      <ul className="odb__list">
        {list.map(({ s }) => (
          <li key={s.n}>
            <a className="odb__row" href={s.url} target="_blank" rel="noreferrer" data-cursor="Ouvrir">
              <span className="odb__logo" style={{ background: `oklch(0.55 0.13 ${hue(s.by)})` }} aria-hidden="true">{mono(s.n)}</span>
              <span className="odb__main">
                <b>{s.n}{s.star && <span className="odb__star" title="Essentiel">★</span>}</b>
                <span className="odb__by mono">{s.by} · {s.scope} · {s.fmt}</span>
                <span className="odb__what">{s.what}</span>
              </span>
              <span className="odb__tagcol">{s.tags.map((t) => <span key={t} className="odb__tag">{t}</span>)}</span>
              <span className="mono odb__go">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
