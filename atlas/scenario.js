// Simulation, en TWh annuels. Le registre commercial reste inchangé pendant les scénarios.
let supply24, catalog={}, crisisEnergy='electric', cut=100, basis='supply', recipient='', story=null, step=0
let exposure=[],byCountry=new Map(),selecting=false,globalFrame=false
const energies=['electric','gas','crude','refined','coal']
const brief={electric:'Électricité',gas:'Gaz',crude:'Brut',refined:'Raffinés',coal:'Charbon'}
const energyNoun={electric:'d’électricité',gas:'de gaz naturel',crude:'de pétrole brut',refined:'de produits raffinés',coal:'de charbon'}
const riskPalette=['#ffdfaa','#ffb269','#f47b4d','#d54b3c','#93203b']
const colorRisk=x=>x==null?'#98abb5':x<=0?'#e7edea':riskPalette[x<5?0:x<10?1:x<25?2:x<50?3:4]
const riskPct=x=>x==null?'n.d.':x>0&&x<.1?'< 0,1 %':x>99.94&&x<99.999?'≈ 100 %':pct(x)
const rowLabel=(v)=>v==null?'Non renseigné':qty(v)
function buildSupply(){
 catalog={}
 const ins={}
 for(const k of Object.keys(areas)){
  catalog[k]=Object.fromEntries(energies.map(t=>[t,[]]))
  ins[k]=Object.fromEntries(energies.map(t=>[t,0]))
 }
 for(const [a,b,v] of trade)for(const [t,x] of Object.entries(v))ins[b][t]+=x
 for(const [a,b,v] of trade)for(const [t,x] of Object.entries(v)){
  if(x<=0)continue
  const [prod,imports,src]=supply24.totals[b]?.[t]||[]
  const reported=ins[b][t],known=imports>0
  // Ne jamais réaffecter aux partenaires identifiés des volumes d’origine inconnue.
  const inbound=known?imports:reported
  const adjust=known?Math.min(1,imports/reported):1
  const total=prod!=null&&imports!==0?prod+inbound:null
  const base=x*adjust
  catalog[a][t].push({k:b,prod,src,base,raw:x,adjust,inbound,total,known,reported,
   estimated:t==='electric'&&supply24.estimated.includes(a+b)})
 }
}
function calculate(k,t,fraction,denominator){
 return catalog[k][t].map(r=>{
  const loss=r.base*(fraction/100)
  const value=denominator==='imports'?r.inbound:r.total
  return {...r,loss,share:fraction===0?0:value>0?Math.min(1,r.base/value)*fraction:null}
 }).sort((a,b)=>(b.share??-1)-(a.share??-1)||b.loss-a.loss||b.base-a.base)
}
function updateSimulation(){
 exposure=calculate(country,crisisEnergy,cut,basis)
 byCountry=new Map(exposure.map(r=>[r.k,r]))
 if(!byCountry.has(recipient))recipient=''
}
function scenarioURL(){
 const hash=story?'recit/'+story.id+'/'+(step+1):'crise/'+country+'/'+crisisEnergy+'/'+cut+'/'+basis+(recipient?'/'+recipient:'')
 history.replaceState(null,'','#'+hash)
}
function restoreScenario(hash){
 const [kind,key,a,b,c,d]=hash.split('/')
 if(kind==='recit'&&stories.some(s=>s.id===key)){readStory(key,Number(a)-1);return true}
 if(kind!=='crise'||!Object.hasOwn(areas,key))return false
 startCrisis(key,energies.includes(a)?a:'',/^\d+$/.test(b)?Math.min(100,+b):100,c==='imports'?'imports':'supply',Object.hasOwn(areas,d)?d:'')
 return true
}
function startCrisis(k,energy='',portion=100,compare='supply',target='',tour=null,index=0){
 if(!Object.hasOwn(areas,k))return
 close();dismiss();shrinkSheet();hidePopup();loadId++
 story=tour;step=index;mode='crisis';view='prod';country=k;detail=null;partner='';fuel='';sites=[];showMenu=false
 selecting=false;globalFrame=false;collapsed=false;cut=portion;basis=compare
 const pool=energies.filter(f=>catalog[k][f].length)
 const best=pool.map(t=>[t,catalog[k][t].reduce((n,r)=>n+(r.total?r.base:0),0)]).sort((a,b)=>b[1]-a[1])[0]
 crisisEnergy=energy||({ESP:'electric',FRA:'electric',PRY:'electric',ZAF:'electric',DZA:'gas',NOR:'gas',RUS:'gas',QAT:'gas',USA:'gas',SAU:'crude',AUS:'coal'}[k]||best?.[0]||'electric')
 if(!energy&&pool.length&&!pool.includes(crisisEnergy))crisisEnergy=pool[0]
 recipient=target
 updateSimulation();scenarioURL();paint();fit()
}
function openSimulation(){
 startCrisis(country,crisisEnergy,cut,basis,recipient)
}
function pickOrigin(){
 selecting=true;globalFrame=true;recipient='';collapsed=false;shrinkSheet()
 paint();fit()
}
function inspectRisk(k){
 if(story)startCrisis(country,crisisEnergy,cut,basis,k)
 else{
  recipient=k===recipient?'':k
  selecting=false;globalFrame=false;collapsed=false;shrinkSheet()
  scenarioURL();paint();fit()
 }
 const body=$('#content'),card=$('.riskDetail')
 if(card&&card.getBoundingClientRect().bottom>body.getBoundingClientRect().bottom){
  body.scrollTop+=card.getBoundingClientRect().top-body.getBoundingClientRect().top-9
 }
}
function hitCrisis(k){
 if(!k){if(recipient&&!story)inspectRisk(recipient);return}
 if(selecting){startCrisis(k);return}
 if(story){if(byCountry.has(k))inspectRisk(k);return}
 if(byCountry.has(k)){inspectRisk(k);return}
 if(k===country){if(recipient)inspectRisk(recipient);else fit();return}
 startCrisis(k)
}
function exitLayer(){
 if(selecting||story){openSimulation();return}
 if(recipient){inspectRisk(recipient);return}
 selectCountry(country)
}
function methodText(){
 return `<h3>Simulateur de crise · 2024</h3>
 <p>Pour chaque client, on multiplie le flux annuel du fournisseur par le taux de coupure. On divise ce volume par la production locale de la même énergie et les importations brutes, additionnées. Pour l’électricité, on utilise la production nette. Pour les produits raffinés, on utilise les sorties de raffinerie. L’autre vue rapporte le volume aux seules importations.</p>
 <p>Il s’agit d’une exposition directe sur un an, à échanges constants. Les réexportations sont incluses. Stocks, substitutions, effets en cascade, variations de prix et saisonnalité sont exclus. Un impact de 20 % ne prédit donc pas une pénurie de 20 %.</p>
 <p>Les flux sont des estimations. Si la somme des flux bilatéraux dépasse le total des importations déclaré pour le pays, ces flux sont réduits au prorata. Dans le cas inverse, la part d’origine inconnue reste non attribuée. Sans total national positif, le mode « Imports » prend pour base les flux recensés. En l’absence de production ou en cas de bilan contradictoire, la part de l’approvisionnement est indiquée « n.d. ». Pour le brut, la somme des flux recensés complète la production si le total des imports est absent.</p>
 <p>Production et imports · <a target="_blank" rel="noopener" href="https://www.eia.gov/opendata/bulkfiles.php">EIA</a>, <a href="https://www.jodidata.org/oil/database/data-downloads.aspx" target="_blank" rel="noopener">JODI Oil</a> (12 mois disponibles), <a href="https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_gas/default/table" target="_blank" rel="noopener">Eurostat</a> et <a href="https://www.feda.ad/fitxers/documents/memoria-sostenibilitat-2024" target="_blank" rel="noopener">FEDA</a>. Les périmètres et pouvoirs calorifiques peuvent différer selon les sources. Les données commerciales 2024 sont détaillées dans Sources.</p>`
}
function crisisTools(){
 const top=$('#topTools')
 top.innerHTML=selecting?`<button data-sim="cancel" class="float">${icon('close')} Annuler</button><strong class="pickPrompt">Choisis un exportateur</strong>`:
 `<button class="float" data-sim="overview" aria-pressed="${globalFrame}">${icon('globe')}${globalFrame?'Recentrer':'Monde'}</button>
 <button class="float" data-sim="${story?'free':'pick'}">${story?icon('adjust')+' Simuler':icon('swap')+' Changer de pays'}</button>
 <button class="float method" data-sim="method" aria-label="Méthode de calcul">${icon('info')}</button>`
 const key=$('#riskKey')
 key.innerHTML=selecting?'Sélection sur la carte ou par recherche':`<div>${basis==='imports'?'Part des imports menacée':'Part de l’approvisionnement menacée'} (%)</div>
 <div class="riskScale">${['< 5','5–10','10–25','25–50','≥ 50'].map((x,i)=>`<span><i style="background:${riskPalette[i]}"></i>${x}</span>`).join('')}<span><i style="background:#98abb5"></i>n.d.</span></div>`
}
function simHead(label,extra){
 return `<div class="head simHead"><div><small>${label}</small><h1>${extra}</h1></div><button class="sheetToggle" data-go="size" aria-label="Agrandir ou réduire la fiche">${icon('up',17)}</button><button data-go="collapse" aria-label="Replier la fiche">${icon('minus')}</button><button data-sim="exit" aria-label="Quitter ${story?'le récit':'le simulateur'}">${icon('close')}</button></div>`
}
function crisisCard(){
 const top=$('#paneltop'),body=$('#content')
 if(story){storyCard(top,body);return}
 if(selecting){
  top.innerHTML=simHead('Simulation · 2024','Choisir un pays')
  body.innerHTML=`<p>Clique sur le pays dont tu veux couper les exportations ou utilise la recherche.</p>${['ESP','DZA','NOR','PRY','ZAF','FRA','USA','SAU','QAT','AUS'].map(k=>`<button class="partner" data-sim="switch" data-key="${k}">${flag(k)}${areas[k].n}</button>`).join('')}`
  return
 }
 top.innerHTML=simHead('Simulateur de crise · 2024',`<button class="origin" data-sim="pick" title="Changer de pays exportateur">${flag(country)}${areas[country].n} ${icon('down',18)}</button>`)
 body.innerHTML=`<div class="fuelChoices" aria-label="Énergie à couper">${energies.map(t=>`<button aria-label="${fn(t)}" data-sim="product" data-key="${t}" aria-pressed="${crisisEnergy===t}" style="--fuel:${fc(t)}" title="${fn(t)}">${icon(fi(t),19)}${brief[t]}</button>`).join('')}</div>
 <div class="cutRow"><label for="cutRange">Coupure des exportations</label><output id="cutValue" for="cutRange">${cut} %</output></div>
 <input id="cutRange" aria-label="Coupure des exportations" style="--level:${cut}%" type="range" min="0" max="100" step="1" value="${cut}">
 <div class="cutMarks">${[0,25,50,75,100].map(v=>`<button data-sim="amount" data-key="${v}">${v} %</button>`).join('')}</div>
 <div class="switch riskSwitch"><button data-sim="basis" data-key="supply" class="${basis==='supply'?'active':''}" aria-pressed="${basis==='supply'}">Approvisionnement</button><button data-sim="basis" data-key="imports" class="${basis==='imports'?'active':''}" aria-pressed="${basis==='imports'}">Imports</button></div>
 <div id="effects"></div>
 <button data-sim="pick" class="wide">${icon('globe')} Changer d’exportateur</button>
 <button data-sim="method" class="foot">Comprendre les calculs ${icon('info',16)}</button>`
 $('#cutRange').oninput=e=>applyCut(+e.target.value)
 effects()
}
function applyCut(value){
 cut=value
 const bar=$('#cutRange')
 bar.value=cut;bar.style.setProperty('--level',cut+'%');bar.setAttribute('aria-valuetext',cut+' %')
 $('#cutValue').textContent=cut+' %'
 updateSimulation();scenarioURL();effects();draw()
}
function riskDetail(r){
 const exp=areas[r.k].n
 return `<article class="riskDetail">
 <div class="between">${flag(r.k)}<strong>${exp}</strong><button data-sim="back" aria-label="Voir tous les clients">${icon('close')}</button></div>
 <div class="riskBig">${riskPct(r.share)}</div>
 <div>${basis==='imports'?'des importations':'de l’approvisionnement brut'} ${energyNoun[crisisEnergy]} ${r.share==null?'· bilan incomplet':'en jeu'}</div>
 <div class="balanceLine"><b style="width:${r.share||0}%;background:${colorRisk(r.share)}"></b></div>
 <div class="between">Volume menacé<b>${qty(r.loss)}</b></div>
 <div class="between">Flux avant coupure<b>${qty(r.base)}</b></div>
 <div class="between">Production locale<b>${rowLabel(r.prod)}</b></div>
 <div class="between">${r.known?'Imports totaux':'Imports recensés'}<b>${qty(r.inbound)}</b></div>
 <div class="between">Approvisionnement brut<b>${rowLabel(r.total)}</b></div>
 <p class="note">${r.src==='Eurostat'?'Eurostat et EIA':r.src||'Échanges recensés'} · 2024. ${r.k==='MAR'&&crisisEnergy==='gas'?'Passage à Tarifa selon Enagás. ':''}${r.adjust<.995?'Flux ajusté au total national. ':''}${r.estimated?'Flux électrique estimé par Comtrade. ':''}${r.total==null?'Bilan indisponible ou contradictoire. Consulte la part des imports.':!r.known?'Calcul limité aux flux recensés.':''}</p>
 <div class="detailLinks"><button data-sim="switch" data-key="${r.k}">Couper ses exports</button><button data-sim="country" data-key="${r.k}">Fiche pays</button></div></article>`
}
function effects(){
 const lost=sum(exposure.map(r=>r.loss)),n=exposure.length,unknown=exposure.filter(r=>r.share==null).length
 const maxShare=exposure.find(r=>r.share!=null)
 const html=n?`<div class="simSummary" aria-live="polite"><div><small>Volume menacé</small><strong>${qty(lost)}</strong></div><div><small>Pays touchés</small><strong>${cut?n:0}</strong></div></div>
 ${!cut?'<p>Les exportations sont rétablies. Augmente la coupure pour tester un scénario.</p>':''}
 ${recipient?riskDetail(byCountry.get(recipient)):''}
 <h3 class="riskHeading">Pays clients<small>${basis==='imports'?'% des imports':'% de l’approvisionnement'}</small></h3>
 ${unknown?`<p class="note">${unknown} bilan${unknown>1?'s':''} incomplet${unknown>1?'s':''}. ${!maxShare?'Tous les pourcentages disponibles portent sur les imports.':''}<button data-sim="basis" data-key="imports">Voir les imports</button></p>`:''}
 <div class="riskRows">${exposure.map(r=>`<button class="riskRow ${r.k===recipient?'chosen':''}" data-sim="focus" data-key="${r.k}">${flag(r.k)}<span>${areas[r.k].n}<i><em style="width:${r.share??0}%;background:${colorRisk(r.share)}"></em></i></span><small>${qty(r.loss)}</small><b>${riskPct(r.share)}</b></button>`).join('')}</div>
 <p class="note">Estimation 2024 sur un an, avant compensation par les stocks ou de nouveaux fournisseurs. ${basis==='imports'?'Les imports recensés sont utilisés si le total est inconnu.':'L’approvisionnement brut additionne production locale et importations.'}</p>`:
 `<div class="noTrade"><h3>Aucun flux renseigné</h3><p>Les sources 2024 ne documentent pas d’exportation ${energyNoun[crisisEnergy]} pour ce pays. L’exposition reste inconnue.</p>${energies.filter(t=>catalog[country][t].length).map(t=>`<button data-sim="product" data-key="${t}">${fn(t)} · ${catalog[country][t].length} pays</button>`).join('')}</div>`
 $('#effects').innerHTML=html
}
// Les étapes utilisent les mêmes calculs que l’exploration libre.
const stories=[
 {id:'iberie',origin:'ESP',product:'electric',title:'Le Portugal sans courant espagnol',subtitle:'Quand un seul fournisseur assure toutes les importations',source:'Eurostat · Électricité',url:'https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_eh/default/table',tint:'#125d79',
  chapters:[
   ['PRT',100,'imports','Un seul voisin','Les flux électriques entrants recensés au Portugal viennent tous d’Espagne. Si ces échanges s’arrêtent, quelle part de l’électricité disponible manque réellement à l’appel ?'],
   ['PRT',100,'supply','La production locale change tout','En ajoutant la production nationale aux importations, la part exposée tombe à environ un quart. Le Portugal dispose aussi de ses propres centrales, barrages et parcs éoliens.'],
   ['FRA',100,'supply','Une autre échelle','La France reçoit aussi du courant espagnol. Sa production intérieure beaucoup plus importante réduit le poids de ces achats dans son approvisionnement.'],
   ['PRT',50,'supply','Et si la coupure était partielle ?','Avec la moitié des exportations suspendues, l’exposition du Portugal est divisée par deux. Explore le scénario pour tester d’autres niveaux de coupure.']
  ]},
 {id:'mediterranee',origin:'DZA',product:'gas',title:'Le gaz qui traverse la Méditerranée',subtitle:'Espagne, Italie et France face à la même coupure',source:'Eurostat · Gaz naturel',url:'https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_gas/default/table',tint:'#984d2e',
  chapters:[
   ['ITA',100,'supply','Le poids des volumes','En 2024, l’Italie est la première destination du gaz algérien recensé dans l’atlas. Une interruption totale mettrait en jeu plus du tiers de son approvisionnement brut en gaz.'],
   ['ESP',100,'supply','Moins de gaz, plus de dépendance','L’Espagne reçoit un volume inférieur à celui de l’Italie. Sa production nationale de gaz est très faible et le gaz algérien pèse légèrement plus lourd dans son bilan.'],
   ['FRA',100,'supply','Des fournisseurs différents','La Norvège et les États-Unis fournissent aussi du gaz à la France. En proportion, le choc algérien y est plus faible. Les contrats et les capacités de transport détermineraient les remplacements possibles.']
  ]},
 {id:'afrique-australe',origin:'ZAF',product:'electric',title:'Des frontières sous tension',subtitle:'L’électricité sud-africaine chez ses voisins',source:'Stats SA · Production électrique',url:'https://www.statssa.gov.za/?p=19524',tint:'#7e3e52',
  chapters:[
   ['MOZ',100,'supply','Un grand client régional','Parmi les clients recensés de l’Afrique du Sud, le Mozambique achète le plus d’électricité. Le charbon domine le parc de production sud-africain, mais les échanges ne distinguent pas l’origine du courant.'],
   ['SWZ',100,'supply','Un petit réseau très exposé','L’Eswatini importe un volume bien plus faible. Rapporté à ses propres ressources électriques, ce flux représente pourtant presque la moitié de son approvisionnement brut.'],
   ['LSO',50,'supply','La moitié du flux en moins','Au Lesotho, réduire ces livraisons de moitié expose environ un cinquième de l’approvisionnement électrique. Les autres fournisseurs et les marges de production restent à examiner pour estimer une éventuelle pénurie.']
  ]},
 {id:'itaipu',origin:'PRY',product:'electric',title:'Itaipu, un barrage pour deux pays',subtitle:'Les échanges électriques du Paraguay au Brésil',source:'Itaipu · Rapport 2024, p. 37',url:'https://www.itaipu.gov.py/wp-content/uploads/2025/07/Memoria-Anual-ITAIPU-2024-Espanol.pdf#page=37',tint:'#12665e',
  chapters:[
   ['BRA',100,'imports','Une frontière sur le Paraná','Itaipu est un barrage partagé. En 2024, il couvrait 77,9 % de la demande électrique paraguayenne et 6,7 % de celle du Brésil. Ici, on isole uniquement les exportations du Paraguay vers le Brésil estimées par Comtrade.'],
   ['BRA',100,'supply','Le poids du parc brésilien','Les importations du Paraguay pèsent lourd dans les achats extérieurs du Brésil. Elles représentent pourtant moins de 2 % des ressources électriques brutes du pays. La part brésilienne d’Itaipu reste disponible dans cette simulation.'],
   ['ARG',100,'supply','De l’autre côté du fleuve','L’Argentine achète aussi de l’électricité au Paraguay. Les volumes sont différents, mais la part de leurs approvisionnements exposée est proche. Compare les deux pays sur la carte.']
  ]}
]
function storyMenu(){
 dialog('Récits de l’énergie',`<p class="storyIntro">Quatre itinéraires guidés sur la carte. Chaque étape simule une coupure à partir des échanges de 2024.</p>
 ${stories.map(s=>`<button class="storyPick" data-sim="read" data-key="${s.id}" style="--story:${s.tint}"><span class="cover">${icon(fi(s.product),26)}${flag(s.origin)}</span><span><small>${areas[s.origin].n} · ${s.chapters.length} étapes</small><strong>${s.title}</strong><span>${s.subtitle}</span></span></button>`).join('')}`)
}
function readStory(id,idx=0){
 const s=stories.find(x=>x.id===id)
 if(!s)return
 const i=Number.isInteger(idx)&&s.chapters[idx]?idx:0
 const [client,portion,compare]=s.chapters[i]
 startCrisis(s.origin,s.product,portion,compare,client,s,i)
}
function storyCard(top,body){
 const [client,portion,compare,title,text]=story.chapters[step],r=byCountry.get(client)
 const last=step===story.chapters.length-1
 const progress=story.chapters.map((c,i)=>`<button title="${c[3]}" aria-label="Étape ${i+1}" aria-current="${step===i?'step':'false'}" data-sim="page" data-key="${i}" class="${i<=step?'done':''}"></button>`).join('')
 top.innerHTML=simHead('Récit · '+(step+1)+' / '+story.chapters.length,title)+`<div class="progress">${progress}</div>`
 body.innerHTML=`<article class="chapter" style="--story:${story.tint}">
 <div class="storyLead">${flag(country)}${areas[country].n} · ${brief[crisisEnergy]} · −${portion} %</div>
 <div class="storyStat">${flag(client)}<div><strong>${areas[client].n}</strong><small>${compare==='imports'?'des imports menacés':'de l’approvisionnement menacé'}</small></div><b>${riskPct(r.share)}</b></div>
 <div class="storyMeter"><i style="width:${r.share}%;background:${colorRisk(r.share)}"></i></div>
 <p>${text}</p>
 <div class="storyNumbers"><div>Volume menacé<b>${qty(r.loss)}</b></div><div>${compare==='imports'?'Imports':'Approvisionnement'}<b>${qty(compare==='imports'?r.inbound:r.total)}</b></div></div>
 <p class="note">Scénario fictif · 2024 · <a target="_blank" rel="noopener" href="${story.url}">${story.source}</a></p>
 <button class="freePlay" data-sim="free">${icon('adjust',17)} Tester ma propre coupure</button></article>`
 top.insertAdjacentHTML('beforeend',`<div class="storyNav"><button data-sim="${step?'prev':'shelf'}">${step?'Précédent':'Tous les récits'}</button><button class="solid" data-sim="${last?'shelf':'next'}">${last?'Autres récits':'Suivant'}</button></div>`)
}
function simAction(action,key){
 listen('tick')
 switch(action){
 case 'method':dialog('Comment lire la carte ?',`<article>${methodText()}</article>`);return
 case 'amount':applyCut(+key);return
 case 'basis':basis=key;updateSimulation();scenarioURL();paint();return
 case 'product':startCrisis(country,key,cut,basis);return
 case 'focus':inspectRisk(key);return
 case 'back':inspectRisk(recipient);return
 case 'pick':pickOrigin();return
 case 'overview':globalFrame=!globalFrame;crisisTools();fit();return
 case 'exit':if(story||selecting)openSimulation();else selectCountry(country);return
 case 'country':selectCountry(key);return
 case 'switch':startCrisis(key,selecting?'':crisisEnergy);return
 case 'read':readStory(key);return
 case 'next':readStory(story.id,step+1);return
 case 'prev':readStory(story.id,step-1);return
 case 'page':readStory(story.id,+key);return
 case 'shelf':storyMenu();return
 case 'free':case 'cancel':openSimulation();return
 }
}
function riskFill(k){
 if(selecting)return energies.some(t=>catalog[k][t].length)?'#e5eee5':'#c6d3d4'
 if(country===k)return '#153c50'
 const r=byCountry.get(k)
 return !r||!cut?'#e9eee9':colorRisk(r.share)
}
function crisisBounds(){
 if(selecting||globalFrame)return [-170,-53,179,73]
 let pool=recipient?[byCountry.get(recipient)]:exposure
 if(!recipient&&exposure.length>5){
  const total=sum(exposure.map(r=>r.base))
  const main=exposure.filter(r=>r.base>=total*.01||r.base>=total*.002&&r.total&&r.base/r.total>.05)
  if(main.length&&sum(main.map(r=>r.base))>=total*.9)pool=main
 }
 if(!pool.length)return frameBoxes[country]||zones[country]?.[0]?.[1]||areas[country].box
 const pts=[country,...pool.map(r=>r.k)].map(k=>areas[k].center)
 const x=pts.map(p=>p[0]),y=pts.map(p=>p[1])
 let west=Math.min(...x),east=Math.max(...x),bottom=Math.min(...y),top=Math.max(...y)
 // Garde un peu de contexte autour des pays limitrophes et des petits territoires.
 const width=Math.max(15,east-west+8),height=Math.max(13,top-bottom+8)
 const cx=(east+west)/2,cy=(top+bottom)/2
 return [cx-width/2,cy-height/2,cx+width/2,cy+height/2]
}
function paintRisks(){
 if(selecting){labels(true,false);return}
 const [x,y]=project(...areas[country].center)
 const inFrame=(a,b)=>a>=0&&a<spaceW&&b>=0&&b<spaceH
 const projectClient=r=>project(...areas[r.k].center)
 const focus=byCountry.get(recipient)
 const data=focus?[focus,...exposure.filter(r=>r!==focus)]:exposure
 const maxLoss=Math.max(1,...data.map(r=>r.loss))
 const bySize=new Set(data.slice().sort((a,b)=>b.loss-a.loss).slice(0,12))
 const routes=focus?[focus]:data.filter((r,i)=>i<8||bySize.has(r))
 ctx.save()
 ctx.lineCap='round'
 if(cut)for(let r of routes){
  let [u,v]=projectClient(r)
  let dx=u-x,dy=v-y,z=dx<0?-.17:.17
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2+dy*z,(y+v)/2-dx*z,u,v)
  ctx.strokeStyle='#ffffffae';let sw=(focus?3:1.1)+Math.sqrt(r.loss/maxLoss)*2.3
  ctx.lineWidth=sw+1.6;ctx.stroke()
  ctx.lineWidth=sw;ctx.strokeStyle=focus?'#154055':r.share==null?'#667d87be':'#ad4337a8';ctx.stroke()
 }
 ctx.restore()
 if(focus){
  geographic();stroke(land[focus.k].p,'white',4);stroke(land[focus.k].p,'#70202a',1.8);flat()
 }
 if(inFrame(x,y)){circle(x,y,7,'#12384c','#fff',2);circle(x,y,2,'white')}
 for(let r of data){
  let [a,b]=projectClient(r)
  if(!inFrame(a,b))continue
  if(r.loss)circle(a,b,r===focus?6:3.8,r.share==null?'#506875':'#913033','white',1.4)
 }
 const badges=[]
 const W=spaceW,H=spaceH,compact=mobile()&&!collapsed
 const small=compact&&W<520,top=compact?56:64,bottom=H-(compact?69:90)
 const pad=compact?7:13
 const limit=compact?(small?6:9):18
 function badge(k,label,number,active,source){
  let [a,b]=project(...areas[k].center)
  if(!inFrame(a,b))return
  const size=small?12:14
  ctx.font='700 '+size+'px DM'
  let bw=Math.ceil(ctx.measureText(label).width+18+(number?ctx.measureText(number).width+12:0)),bh=small?25:30
  if(bw>W*.57){label=k;bw=Math.ceil(ctx.measureText(label+' '+number).width+28)}
  const step=bh+7
  const options=[[0,-step],[0,step],[-bw*.5-12,0],[bw*.5+12,0],[0,-2*step],[0,2*step],[bw*.6,-step],[-bw*.6,step],[-bw*.6,-step],[bw*.6,step]]
  let pos
  for(const [dx,dy] of options){
   let u=Math.min(W-pad-bw/2,Math.max(pad+bw/2,a+dx)),v=b+dy
   if(v-bh/2<top||v+bh/2>bottom)continue
   if(compact&&u+bw/2>W-55&&v>H-155)continue
   if(!mobile()&&u-bw/2<75&&v>H-260)continue
   if(badges.some(other=>Math.abs(u-other.u)<(bw+other.bw)/2+3&&Math.abs(v-other.v)<(bh+other.bh)/2+3))continue
   pos=[u,v];break
  }
  if(!pos)return
  const [u,v]=pos
  badges.push({u,v,bw,bh,label,number,size,source,active})
  targets.push({x:u,y:v,w:bw/2+2,h:bh/2+3,k})
  ctx.save()
  ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,v);ctx.lineWidth=1.2;ctx.strokeStyle=source?'#16384d':'#7b4545';ctx.stroke()
  ctx.restore()
 }
 function paintBadge({u,v,bw,bh,label,number,size,source,active}){
  ctx.save()
  ctx.font='700 '+size+'px DM'
  ctx.beginPath();ctx.roundRect(u-bw/2,v-bh/2,bw,bh,7)
  ctx.shadowColor='#172e492c';ctx.shadowBlur=6;ctx.shadowOffsetY=2
  ctx.fillStyle=source?'#15394d':'#ffffff';ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0
  ctx.lineWidth=active?2:1;ctx.strokeStyle=source?'#ffffff':active?'#a23226':'#1c344f29';ctx.stroke()
  ctx.textBaseline='middle';ctx.fillStyle=source?'#ffffff':'#1f3848';ctx.textAlign=number?'left':'center';ctx.fillText(label,number?u-bw/2+9:u,v+.6)
  if(number){ctx.fillStyle=cut?'#a72f23':'#547282';ctx.textAlign='right';ctx.fillText(number,u+bw/2-9,v+.6)}
  ctx.restore()
 }
 badge(country,areas[country].n,'',false,true)
 for(let r of data){
  if(badges.length>=limit)break
  if(focus&&r!==focus&&story)continue
  if(!cut&&!focus)continue
  badge(r.k,areas[r.k].n,cut?riskPct(r.share):'0 %',r===focus,false)
 }
 for(const b of badges)paintBadge(b)
 for(let r of data){const [a,b]=projectClient(r);if(inFrame(a,b))targets.push({x:a,y:b,k:r.k,w:6,h:6})}
}
