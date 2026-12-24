const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
const paths={
 alert:'M10 4a2.25 2.25 0 0 1 4 0l8 14a2 2 0 0 1-2 3H4a2 2 0 0 1-2-3ZM12 9v4M12 17v.2',
 book:'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1Zm0 0v14',
 adjust:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 swap:'M4 8h16l-4-4M20 16H4l4 4',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',
 chart:'M4 20v-6h3v6ZM10.5 20V9h3v11ZM17 20V4h3v16Z',
 ship:'M3 17l-1-5 10-4 10 4-1 5M6 10V5h12v5M10 5V2h4v3M12 9v8M2 21q3 2 5-1 5 4 10 0 2 3 5 1',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
 expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 menu:'M3 5h18M3 12h18M3 19h18',target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5M12 18v5M1 12h5M18 12h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',close:'M5 5l14 14M19 5L5 19',
 down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',up:'M6 15l6-6 6 6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
 layers:'M2 8l10-6 10 6-10 6ZM2 12l10 6 10-6M2 16l10 6 10-6',
 pin:'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
 electric:'M13 2L4 14h7l-1 8 10-13h-8Z',
 wind:'M12 4a3 3 0 1 1 3 4H4M17 11a3 3 0 1 1 3 4H2M11 20a2 2 0 1 0-2-2H5',
 turbine:'M12 13v9M12 9v-7l-2 5 2 2 8 5-4-5h-4L4 15l6-1 2-5',
 solar:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5 20 20M4 20l1.5-1.5M18.5 5.5 20 4',
 nuclear:'M12 12h.1M6 2c-5 2 3 21 11 20S12 0 6 2ZM18 2c5 2-3 21-11 20S12 0 18 2ZM1 12c0-6 22-6 22 0s-22 6-22 0Z',
 hydro:'M2 6q2 2 5 0t5 0 5 0 5 0M2 12q2 2 5 0t5 0 5 0 5 0M2 18q2 2 5 0t5 0 5 0 5 0',
 gas:'M13 2c-1 6-10 8-8 15 2 7 12 7 14 0 2-5-2-7-2-10l-2 3q1-5-2-8ZM12 14q-6 6 0 8 6-2 0-8Z',
 oil:'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z',
 coal:'M2 17l5-12 9-2 6 12-6 6-10-1ZM7 5l4 7 5-9M11 12l5 9M11 12l-9 5',
 bio:'M5 18Q0 6 21 3q1 19-16 15ZM3 21l12-11',
 geo:'M2 20h20L15 9H9ZM9 6q-3-3 0-5M15 6q-3-3 0-5',
 check:'M4 13l5 5L20 6',balance:'M3 6h18M12 3v18M6 21h12M6 6l-4 9h8ZM18 6l-4 9h8Z',
}
function icon(k,s=18){return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]||paths.electric}"/></svg>`}
$$('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon,20))
const fuels={wind:['Éolien','#00a690'],solar:['Solaire','#f3ab0d'],gas:['Gaz naturel','#f26c43'],nuclear:['Nucléaire','#8855cf'],hydro:['Hydraulique','#2583e7'],coal:['Charbon','#4b5868'],oil:['Autres fossiles','#a4624a'],bio:['Bioénergies','#79aa3d'],geo:['Autres renouvelables','#ca699d'],green:['Renouv. et autres','#009978'],crude:['Pétrole brut','#b25b3c'],refined:['Produits raffinés','#d6824b'],electric:['Électricité','#1389ac'],thermal:['Combustibles','#ce744e'],other:['Autres','#758592']}
const fc=k=>fuels[k][1],fn=k=>fuels[k][0],fi=k=>({green:'bio',refined:'oil',crude:'oil'}[k]||k)
const types=Object.keys(fuels).slice(0,9),flows=['crude','gas','refined','coal','electric']
const safe=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-’']/g,' ')
const fmt=(v,n=1)=>v==null||!isFinite(v)?'—':Math.abs(v)>0&&Math.abs(v)<.001?'< 0,001':(+v).toLocaleString('fr-FR',{maximumFractionDigits:n===0?0:Math.abs(v)<.1?Math.max(n,3):Math.abs(v)<1?Math.max(n,2):n})
const pct=v=>v==null?'—':(v>0&&v<.1?'< 0,1':fmt(v))+' %'
const qty=v=>v==null?'—':fmt(v)+' TWh', signed=v=>(v>0?'+':'')+fmt(v)
const sum=a=>a.reduce((p,c)=>p+c,0), ratio=(a,b)=>a!=null&&b?a/b*100:null
const flag=k=>`<img class="flag" alt="" src="vendor/flags/4x3/${areas[k].iso2.toLowerCase()}.svg">`
const json=async file=>{const r=await fetch('data/'+file+'.json?v=18');if(!r.ok)throw Error(file);return r.json()}
const region={Europe:'Europe',Asia:'Asie',Africa:'Afrique','North America':'Amérique du Nord','South America':'Amérique du Sud',Oceania:'Océanie'}
let areas,base,stats,trade,passes,country='ESP',view='prod',mode='country',fuel='',direction='both',partner='',selected=null,sites=[],siteError=false,siteReady=false,detail=null,collapsed=false,segment=0
let relief=true,bounds=true,places=true,showSites=true,showHist=true,showMenu=false,rankKey='g',legendOpen=false
let lastFocus,soundOn=false
const sounds=new Map()
function listen(name){
 if(!soundOn||!navigator.userActivation?.hasBeenActive)return
 if(!sounds.has(name))sounds.set(name,new Audio('vendor/'+name+'.ogg'))
 const a=sounds.get(name);a.volume=.16;a.currentTime=0;a.play().catch(()=>{})
}
const mobile=()=>innerWidth<=780
function dialog(title,html){
 lastFocus=document.activeElement;$('#modalTitle').textContent=title;$('#modalBody').innerHTML=html;$('#modalBody').scrollTop=0;$('#modal').showModal()
}
function close(){if($('#modal').open)$('#modal').close()}
$('#close').onclick=close
$('#modal').onclick=e=>{if(e.target===$('#modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
const zones={UMI:[['Midway',[-177.41,28.18,-177.34,28.24]],['Wake',[166.61,19.26,166.67,19.32]]],PCN:[['Pitcairn',[-130.125,-25.083,-130.086,-25.052]],['Henderson',[-128.36,-24.42,-128.28,-24.31]]],MHL:[['Kwajalein',[167.69,8.69,167.79,8.78]],['Majuro',[171,7.05,171.42,7.19]]],KIR:[['Tarawa',[172.89,1.3,173.21,1.63]],['Kiritimati',[-157.6,1.7,-157.15,2.1]]],ESP:[['Péninsule',[-9.35,35.9,3.38,43.86]],['Baléares',[1.1,38.5,4.35,40.1]],['Canaries',[-18.2,27.5,-13.3,29.45]]],USA:[['Continent',[-125,24,-66,50]],['Alaska',[-169,52,-130,71]],['Hawaï',[-161,18,-154,23]]],FRA:[['Métropole',[-5.2,41.25,9.7,51.25]],['Corse',[8.45,41.27,9.65,43.05]],['Guyane',[-54.6,2,-51.5,5.9]],['Antilles',[-62,14,-60,16.7]],['La Réunion',[55.2,-21.4,55.86,-20.8]],['Mayotte',[45,-13.1,45.35,-12.63]]],PRT:[['Continent',[-9.55,36.9,-6.15,42.2]],['Madère',[-17.3,32.55,-16.2,33.2]],['Açores',[-31.4,36.9,-24.95,39.8]]]}
const getSites=()=>sites.filter(s=>(!fuel||view==='flows'||s[2]===fuel)&&(showHist||s[11]!=='WRI'))
function links(k,side,product=''){
 let l=[]
 for(let [a,b,t] of trade){
  if((side==='in'?b:a)!==k)continue
  let items=Object.entries(t).filter(([f])=>!product||product===f).sort((a,b)=>b[1]-a[1])
  if(items.length)l.push({k:side==='in'?a:b,items,total:sum(items.map(x=>x[1])),side})
 }
 return l.sort((a,b)=>b.total-a.total)
}
function splitBar(arr){let total=sum(arr.map(p=>p[1]));return `<div class="stack">${arr.map(([k,v])=>`<span style="flex:${v};background:${fc(k)}" title="${fn(k)} · ${pct(ratio(v,total))}"></span>`).join('')}</div>`}
function spark(pts){
 let ext=d3.extent(pts,d=>d[1]),x=d3.scaleLinear().domain([0,pts.length-1]).range([2,123]),y=d3.scaleLinear().domain(ext).range([44,6])
 let line=d3.line().x((_,i)=>x(i)).y(d=>y(d[1])).curve(d3.curveMonotoneX)(pts)
 return `<div class="spark" title="${pts.map(([yr,v])=>yr+' · '+qty(v)).join('&#10;')}"><svg viewBox="0 0 130 54"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#02ae90" stop-opacity=".24"/><stop offset="1" stop-color="#02ae90" stop-opacity="0"/></linearGradient></defs><path fill="url(#fade)" d="${line}V54H2Z"/><path d="${line}" stroke="#009f85" stroke-width="2.3" fill="none"/><circle cx="123" cy="${y(pts.at(-1)[1])}" r="3.6" fill="#009f85"/></svg><div class="between"><small>${pts[0][0]}</small><small>${pts.at(-1)[0]}</small></div></div>`
}
function profile(d){
 const sources=types.filter(k=>d[k]>0).sort((a,b)=>d[b]-d[a])
 let lead=sources[0],most=links(country,'in'),dependency=most[0],part=dependency?ratio(dependency.total,sum(most.map(m=>m.total))):null
 return (lead?`<p><b>${fn(lead)}</b> en tête du mix électrique avec ${pct(ratio(d[lead],d.g))} de la production en ${d.year}.</p>`:'')+(dependency?`<p>Premier fournisseur en 2024 · <b>${areas[dependency.k].n}</b> (${pct(part)} des importations énergétiques recensées). <br>Principal produit fourni · <b>${fn(dependency.items[0][0])}</b>.</p>`:'')
}
function compare(d){
 const p=d.primary, rate=ratio(p?.prod,p?.use)
 return `<section class="summary"><h3>Profil énergétique</h3>${profile(d)}${rate!=null?`<p>Selon l’EIA, la production nationale couvre <b>${pct(rate)}</b> de la consommation d’énergie primaire en ${p.year}.${rate>100?' Le pays produit davantage que ses besoins annuels.':''}</p>`:''}
 ${d.clean!=null?`<p>En ${d.year}, <b>${pct(ratio(d.clean,d.g))}</b> de l’électricité est bas carbone, contre ${pct(ratio(stats.WLD.clean,stats.WLD.g))} dans le monde en ${stats.WLD.year}.</p>`:''}
 ${d.co2!=null?`<div class="between"><span>Intensité carbone</span><strong>${fmt(d.co2,0)} gCO₂e/kWh</strong></div>`:''}
 ${d.cap!=null?`<div class="between"><span>Puissance installée</span><strong>${fmt(d.cap,2)} GW</strong></div>`:''}</section>`
}
function balance(d){
 const b=d.bal
 if(!b)return d.imp!=null?`<section><h3>Solde électrique · ${d.year}</h3><b>${signed(-d.imp)} TWh</b> · exportations moins importations</section>`:''
 let [y,im,ex]=b,net=ex-im
 return `<section class="balance"><h3>Balance électrique <small>${y}</small></h3>
 <div class="between"><div><span class="dot imp"></span>Imports <b>${qty(im)}</b></div><div>Exports <b>${qty(ex)}</b><span class="dot exp"></span></div></div>
 ${im+ex?`<div class="stack"><span style="flex:${im};background:#71829f"></span><span style="flex:${ex};background:var(--mint)"></span></div>`:''}
 <div class="between"><span>${net>0?'Exportateur net':net<0?'Importateur net':'Solde nul'}</span><b>${signed(net)} TWh</b></div></section>`
}
function focusFuel(d){
 if(!fuel||!types.includes(fuel))return ''
 const cap=d.gw?.[fuel],v=d[fuel], n=getSites().length
 return '<div class="focusFuel" style="--fuel:'+fc(fuel)+'"><button class="focusClear" data-fuel="" aria-label="Toutes les filières">'+icon('close',16)+'</button><strong>'+icon(fi(fuel),18)+fn(fuel)+' · '+d.year+'</strong><div>'+(v!=null?qty(v)+' produits':'Production non ventilée')+(cap>0?' · '+fmt(cap,2)+' GW installés':'')+'</div>'+(siteReady?'<button data-go="sites">'+(n?fmt(n,0)+' site'+(n>1?'s':'')+' dans le registre '+icon('right',14):'Aucun site recensé pour cette filière')+'</button>':'')+'</div>'
}
function power(d){
 if(!d.g)return limited(d)
 const rows=types.filter(k=>d[k]>0).sort((a,b)=>d[b]-d[a]).map(k=>[k,d[k]])
 let last=d.years.at(-2),delta=last?.[1]?(d.g/last[1]-1)*100:null,split=rows.slice(0,5)
 const row=([k,v])=>`<button class="fuelRow ${fuel===k?'isOn':''}" data-fuel="${k}" aria-pressed="${fuel===k}" style="--fuel:${fc(k)}"><span>${icon(fi(k),18)}${fn(k)}</span><i><em style="width:${v/rows[0][1]*100}%"></em></i><span>${fmt(v)}</span><b>${pct(ratio(v,d.g))}</b></button>`
 return `<section class="hero"><div><h4>Production électrique · ${d.year}</h4>
 <div class="num">${fmt(d.g)} <span>TWh</span></div><div class="trend">${delta!==null?`<strong class="${delta<0?'neg':''}">${signed(delta)} %</strong> vs ${last[0]}`:''} <button data-go="rankYear" title="Sur ${d.rankCount} pays et territoires renseignés">${d.rank}${d.rank===1?'er':'e'} sur ${d.rankCount}</button></div></div>${d.years.length>1?spark(d.years.slice(-11)):''}</section>
 <div class="quickMix">${rows.slice(0,4).map(([k,v])=>`<button style="--fuel:${fc(k)}" class="${fuel===k?'isOn':''}" data-fuel="${k}"><span>${icon(k,15)}${({hydro:'Hydro',gas:'Gaz',geo:'Autres',oil:'Fossiles',bio:'Bio'})[k]||fn(k)}</span>${pct(ratio(v,d.g))}</button>`).join('')}</div>
 <div class="kpis"><div><small>Demande</small><b>${qty(d.d)}</b></div><div><small>Renouvelables</small><b>${pct(ratio(d.renew,d.g))}</b></div><div><small>Bas carbone</small><b>${pct(ratio(d.clean,d.g))}</b></div></div>
 <section class="mix"><h3>Mix électrique <small>TWh &nbsp; / &nbsp; part</small></h3>
 ${splitBar(rows)}${focusFuel(d)}
 <div class="fuelList">${split.map(row).join('')}${rows.length>5?`<details ${rows.slice(5).some(([k])=>fuel===k)?'open':''}><summary>Autres filières (${rows.length-5})${icon('down',15)}</summary>${rows.slice(5).map(row).join('')}</details>`:''}</div></section>
 ${balance(d)}${compare(d)}${siteList(d)}`
}
function siteList(d){return d.sites?`<button class="wide" data-go="sites">${icon('list')} ${fuel?'Voir les sites de la sélection':d.sites===1?'Voir le site':'Voir les '+fmt(d.sites,0)+' sites'} ${icon('right',16)}</button><p class="note">Registre partiel${d.legacy?' dont '+fmt(d.legacy,0)+' fiches historiques WRI':''}. La puissance des sites recensés peut différer du total national.</p>`:''}
function supplemental(d){
 if(d.local){
  let [title,n,info,src,href]=d.local
  return '<section><h4>'+title+'</h4><div class="num local">'+n+'</div><p>'+info+'</p><a class="source" href="'+href+'" target="_blank" rel="noopener">'+src+' ↗</a></section>'
 }
 if(d.un){
  const u=d.un, a=Object.entries(u).filter(([k,v])=>fuels[k]&&v>0).sort((a,b)=>b[1]-a[1])
  return '<section><h4>Production électrique · ONU 2023</h4><div class="num">'+fmt(u.g,3)+' <span>TWh</span></div>'+splitBar(a)+a.map(([k,v])=>'<div class="row"><i style="background:'+fc(k)+'"></i><span>'+fn(k)+'</span><b>'+fmt(v,3)+' TWh</b></div>').join('')+'<p class="note">'+(u.estimated?'Estimations incluses. ':'')+'Les arrondis par filière peuvent différer du total officiel.</p></section>'
 }
 const s=d.supp
 if(!s?.g)return d.unsd?`<section><h3>Approvisionnement par habitant</h3><div class="num">${fmt(d.unsd)} <span>MWh/hab.</span></div><small>Estimation · ONU 2022</small></section>`:''
 const a=types.filter(k=>s[k]>0).map(k=>[k,s[k]]).sort((a,b)=>b[1]-a[1])
 return `<section><h3>Production électrique nette <small>EIA · 2024</small></h3><div class="num">${fmt(s.g,3)} <span>TWh</span></div>${splitBar(a)}${a.map(([k,v])=>`<div class="row"><i style="background:${fc(k)}"></i><span>${fn(k)}</span><b>${pct(ratio(v,s.g))}</b></div>`).join('')}</section>`
}
function limited(d){
 let primary=d.primary, iea=d.iea
 const arr=d.sites?Array.from(d3.rollup(sites,v=>d3.sum(v,s=>s[4]),s=>s[2])).sort((a,b)=>b[1]-a[1]):[]
 return supplemental(d)+`<section><h3>${d.sites?'Sites de production':'Données disponibles'}</h3>${d.sites?`<div class="num">${fmt(d.sites,0)} <span>${d.sites===1?'site recensé':'sites recensés'}</span></div>${arr.map(([k,v])=>`<button class="wide" data-fuel="${k}">${icon(k)} ${fn(k)} <b>${v?fmt(v,3)+' MW':'Puissance inconnue'}</b></button>`).join('')}`:''}<p>${!d.sites?'Aucune installation ni production annuelle documentée dans les sources consultées.':d.supp?.g?'Source complémentaire de l’EIA.':'Les puissances recensées ne couvrent pas nécessairement toutes les installations.'}</p></section>
 ${d.unsd&&d.un?'<p>Approvisionnement en énergie par habitant · ONU 2022<br><b>'+fmt(d.unsd)+' MWh/hab.</b></p>':''}${siteList(d)}${primary||iea?`<section><h3>Énergie primaire</h3><b>${qty(primary?.use??iea.supplyPJ/3.6)} · ${primary?.year||iea.year}</b></section>`:''}
 ${balance(d)}${d.flows?'<button class="wide" data-view="flows">Voir les échanges documentés</button>':''}`
}
function ieaUse(d){
 const {year,mix}=d.supply
 const legend={COAL:['coal','Charbon'],NATGAS:['gas','Gaz naturel'],MTOTOIL:['crude','Pétrole'],GEOTHERM:['green','Solaire, éolien et autres'],COMRENEW:['bio','Bioénergies et déchets'],HYDRO:['hydro','Hydraulique'],NUCLEAR:['nuclear','Nucléaire']}
 const a=Object.entries(mix).map(([m,v])=>[legend[m][0],v,legend[m][1]]).sort((a,b)=>b[1]-a[1]),total=sum(a.map(v=>v[1]))
 const pop=year==2025?d.pop||d.pop24:d.pop24,pc=pop?total*1e6/pop:null
 const fr=stats.FRA,frcap=sum(Object.values(fr.supply.mix))*1e6/(fr.pop||fr.pop24)
 return `<section><h4>Approvisionnement primaire · AIE ${year}</h4>
 <div class="num">${fmt(pc??total)} <span>${pc?'MWh/hab.':'TWh'}</span></div>
 ${pc?`<span class="accent">${pct(ratio(pc,frcap))} du niveau français (${fr.supply.year})</span>`:''}</section>
 <section><h3>Mix énergétique <small>${qty(total)}</small></h3>${splitBar(a)}
 ${a.map(([k,v,name])=>`<div class="row"><i style="background:${fc(k)}"></i><span>${name}</span><span>${qty(v)}</span><b>${pct(ratio(v,total))}</b></div>`).join('')}
 <p class="note">Énergies avant transformation, bioénergies et déchets inclus. La somme couvre les sources détaillées par l’AIE.</p></section>
 ${balance(d)}
 ${d.primary?`<section class="summary"><h3>Bilan primaire EIA <small>${d.primary.year}</small></h3><div class="between">Production<b>${qty(d.primary.prod)}</b></div><div class="between">Consommation<b>${qty(d.primary.use)}</b></div><div class="between">Taux de couverture<b>${pct(ratio(d.primary.prod,d.primary.use))}</b></div><p class="note">Ce bilan suit les conventions de l’EIA. Le traitement de la biomasse et de l’électricité renouvelable diffère de celui de l’AIE.</p></section>`:''}`
}
function use(d){
 if(d.supply)return ieaUse(d)
 let p=d.primary,fr=stats.FRA,pc=p&&d.pop24?p.use*1e6/d.pop24:null,fcap=fr.primary.use*1e6/fr.pop24
 if(!p){
 const iea=d.iea
 if(iea)return `<section><h3>Approvisionnement en énergie · ${iea.year}</h3><div class="num">${qty(iea.supplyPJ/3.6)}</div>${iea.mix.map(m=>`<p class="between">${m.label}<b>${pct(m.share)}</b></p>`).join('')}<small>AIE</small></section>`
 return '<section><h3>Consommation</h3><p>Le bilan primaire n’est pas publié séparément pour ce territoire dans les séries retenues.</p></section>'+limited(d)
 }
 let rows=['crude','gas','green','nuclear','coal'].filter(k=>p[k]>0).map(k=>[k,p[k]]).sort((a,b)=>b[1]-a[1])
 return `<section><h4>Énergie primaire · EIA ${p.year}</h4><div class="num">${fmt(pc??p.use)} <span>${pc?'MWh/hab.':'TWh'}</span></div>${pc?`<span class="accent">${pct(ratio(pc,fcap))} du niveau français</span>`:''}</section>
 <section class="summary"><h3>Autonomie énergétique</h3><div class="between">Production primaire<b>${qty(p.prod)}</b></div><div class="between">Consommation primaire<b>${qty(p.use)}</b></div>
 ${p.prod!=null?`<div class="meter"><i style="width:${Math.min(100,ratio(p.prod,p.use))}%"></i></div><div class="between">Couverture des besoins<b>${pct(ratio(p.prod,p.use))}</b></div>`:''}</section>
 <section><h3>Mix de consommation</h3>${splitBar(rows)}${rows.map(([k,v])=>`<div class="row"><i style="background:${fc(k)}"></i><span>${k==='crude'?'Pétrole et liquides':fn(k)}</span><span>${qty(v)}</span><b>${pct(ratio(v,p.use))}</b></div>`).join('')}<p class="note">Toutes énergies, avant transformation. Les renouvelables et autres incluent les ajustements du bilan de l’EIA.</p></section>${balance(d)}${compare(d)}`
}
function commerce(d){
 const incoming=links(country,'in',fuel),outgoing=links(country,'out',fuel)
 const list=(a,title)=>`<section><h3>${title}<small>${a.length} partenaire${a.length===1?'':'s'}</small></h3>${a.length?a.map(({k,total,items},i)=>`${i===5?'<details><summary>Autres partenaires '+icon('down')+'</summary>':''}<button class="partner ${partner===k?'isOn':''}" data-partner="${k}">${flag(k)}<span>${areas[k].n}<small>${items.map(([t,v])=>fn(t)+' '+fmt(v)).join(' · ')} TWh</small></span><b>${qty(total)}</b></button>`).join('')+(a.length>5?'</details>':''):'<p>Aucun flux renseigné pour cette sélection.</p>'}</section>`
 let im=sum(incoming.map(x=>x.total)),ex=sum(outgoing.map(x=>x.total))
 return `<section class="commerce"><h3>Échanges documentés <small>2024 · TWh</small></h3><div class="switch">${[['in','Imports'],['out','Exports'],['both','Les deux']].map(([s,n])=>`<button class="${direction===s?'active':''}" data-side="${s}">${n}</button>`).join('')}</div>
 <div class="between"><span>Imports <b>${im?'≈ '+qty(im):'n.d.'}</b></span><span>Exports <b>${ex?'≈ '+qty(ex):'n.d.'}</b></span></div>
 ${im+ex?`<div class="stack"><span style="flex:${im};background:#71829f"></span><span style="flex:${ex};background:var(--mint)"></span></div>`:''}
 <p class="note">Volumes estimés. Les lignes montrent les deux principales énergies par partenaire, jusqu’à huit pays par sens. Sélectionnez un partenaire pour isoler ses flux.</p>
 ${partner?`<button class="wide" data-country="${partner}">Explorer ${areas[partner].n} ${icon('right')}</button>`:''}</section>
 ${direction!=='out'?list(incoming,'Fournisseurs'):''}${direction!=='in'?list(outgoing,'Clients'):''}${balance(d)}`
}
function content(){
 let d=stats[country], a=areas[country]
 $('#paneltop').innerHTML=`<div class="head">${flag(country)}<div><h1>${a.n}</h1><small>${region[a.zone]||a.zone} · ${country}</small></div><button class="sheetToggle" data-go="size" aria-label="Agrandir ou réduire la fiche">${icon('up',17)}</button><button data-go="collapse" aria-label="Replier la fiche">${icon('minus',19)}</button><button data-go="world" aria-label="Fermer la fiche">${icon('close',19)}</button></div>
 <div class="tabs">${[['prod','Production'],['use','Consommation'],['flows','Échanges']].map(([k,t])=>`<button data-view="${k}" class="${view===k?'active':''}">${t}</button>`).join('')}<button class="cutTab" data-go="crisis" title="Simuler une coupure des exportations">${icon('alert',16)}Crise</button></div>`
 $('#content').innerHTML=(view==='prod'?power(d):view==='use'?use(d):commerce(d))+`<button class="foot" data-go="info">Sources et méthode ${icon('info',15)}</button>`
}
function legend(){
 if(mode==='crisis'){$('#legend').hidden=true;return}
 const d=stats[country],tradeView=view==='flows',world=mode==='world'
 $('#legend').hidden=mode==='pass'||(!world&&!tradeView&&!showSites)
 const keys=tradeView?flows:types.filter(k=>world||sites.some(s=>s[2]===k)||(!siteReady&&d[k]>0)||fuel===k)
 const label=k=>tradeView?fn(k):({oil:'Fioul et autres',geo:'Géothermie'}[k]||fn(k))
 $('#legend').innerHTML=world?`<strong>Part d’électricité bas carbone</strong><div class="ramp"></div><div class="between"><span>0 %</span><span>50 %</span><span>100 %</span></div><small>Dernière année disponible · gris si absente</small>`:
 `<button class="legendHead" data-go="legend">${fuel?`<i style="color:${fc(fuel)}">${icon(fi(fuel),17)}</i>${label(fuel)}`:tradeView?'Flux par énergie':'Sites par filière'}${icon(legendOpen?'down':'up',16)}</button><div class="legendItems ${legendOpen?'open':''}">${['',...keys].map(k=>`<button data-fuel="${k}" class="${fuel===k?'active':''}" aria-pressed="${fuel===k}" style="--fuel:${fcSafe(k)}">${k?icon(fi(k),18):icon('layers',17)} ${k?({hydro:'Hydro',gas:'Gaz',oil:'Fioul',bio:'Bioénergie',geo:'Géothermie',crude:'Brut',refined:'Raffinés'}[k]||label(k)):'Toutes'}</button>`).join('')}</div>`
}
function fcSafe(k){return fuels[k]?.[1]||'#173346'}
function paint(reset=true){
 document.body.dataset.mode=mode
 document.body.classList.toggle('reading',mode==='crisis'&&!!story)
 $('#riskKey').hidden=mode!=='crisis'
 $('#search').placeholder=mode==='crisis'?'Exportateur':'Rechercher un pays'
 document.body.classList.toggle('collapsed',collapsed)
 $('#panel').hidden=mode==='world'||collapsed
 $('#reopen').hidden=mode==='world'||!collapsed
 $('#reopen').innerHTML=mode==='pass'?'Fiche technique':flag(country)+areas[country].n+icon('up')
 $('#mapTitle').hidden=mode!=='world'
 $('#mapTitle').innerHTML='Électricité bas carbone<small>Part du nucléaire et des renouvelables dans la production électrique</small>'
 const scroll=$('#content').scrollTop;if(mode==='country')content()
 if(mode==='pass')passCard()
 if(mode==='crisis')crisisCard()
 $('#content').scrollTop=reset?0:scroll
 $$('#mainnav button').forEach(b=>b.classList.toggle('active',b.dataset.go===(mode==='crisis'?story?'stories':'crisis':mode==='pass'?'pass':'map')))
 toolsBar();legend();draw()
}
function toolsBar(){
 if(mode==='crisis'){crisisTools();return}
 const all=mode==='world',show=mode==='country'&&view!=='flows'
 const switcher=(id,label,state)=>`<button data-layer="${id}" aria-pressed="${state}">${label}<i class="toggle ${state?'on':''}"></i></button>`
 $('#topTools').innerHTML=`${!all?`<button class="float" data-go="world">${icon('globe')} Monde</button>`:''}
 ${show?`<button class="float count" data-go="sites" ${siteReady||siteError?'':'disabled'}>${icon('pin')} ${siteError?'Réessayer':siteReady?(getSites().length?fmt(getSites().length,0)+' site'+(getSites().length!==1?'s':''):'Aucun site recensé'):'Chargement…'}${icon('down',15)}</button>`:''}
 <button class="float layers" data-go="layers" aria-label="Calques" title="Calques">${icon('layers',20)}</button>
 ${showMenu?`<div class="float layerMenu">${switcher('relief','Relief',relief)}${switcher('places','Villes',places)}${switcher('bounds','Frontières régionales',bounds)+switcher('sound','Sons de la carte',soundOn)}${show?switcher('showSites','Sites de production',showSites)+switcher('history','Sites historiques WRI',showHist):''}</div>`:''}
 ${show&&zones[country]?`<div class="float zoneSelector"><select aria-label="Zone géographique" id="zone">${zones[country].map(([n],i)=>`<option value="${i}" ${i===segment?'selected':''}>${n}</option>`).join('')}</select>${icon('down',15)}</div>`:''}`
 const z=$('#zone');if(z)z.onchange=()=>{segment=+z.value;selected=null;hidePopup();fit()}
}
let passage=null,loadId=0
function passCard(){
 let c=passage
 $('#paneltop').innerHTML=`<div class="head"><div><small>Fiche technique</small><h1>${c.name}</h1></div><button data-go="collapse" aria-label="Replier">${icon('minus')}</button><button data-go="world" aria-label="Fermer">${icon('close')}</button></div>`
 $('#content').innerHTML=`<section><h4>Transit pétrolier · 2024</h4><div class="num">${fmt(c.flow)} <span>Mb/j</span></div><p>${c.text}</p><p>Environ ${pct(c.world)} de la production mondiale et ${pct(c.maritime)} du trafic maritime pétrolier.</p></section><section><h3>Principaux exportateurs</h3>${c.exports.join(', ')}<h3>Principaux importateurs</h3>${c.imports.join(', ')}</section><section><h3>Repères historiques</h3>${[...c.events].reverse().map(([date,event])=>`<div class="event"><b>${date}</b><p>${event}</p></div>`).join('')}</section><button class="wide" data-go="pass">Autres passages ${icon('ship')}</button>`
}
function hidePopup(){selected=null;$('#popup').hidden=true}
function siteName(s){return safe(s[3].replace(/ (nuclear power plant|hydroelectric plant|solar (farm|project|power plant)|power (station|plant)|wind (farm|project|power plant))$/i,''))}
function siteInfo(s){
 const k=s[2],f=fc(k),src=s[11],isOsm=src.startsWith('OSM'),wri=src==='WRI',press=src.startsWith('https://'),historic=s[13],coincident=getSites().filter(o=>o[0]===s[0]&&o[1]===s[1]),nextSite=coincident[(coincident.indexOf(s)+1)%coincident.length]
 const url=wri?'https://github.com/wri/global-power-plant-database':isOsm?'https://www.openstreetmap.org/way/'+src.slice(3):press?src:'https://www.gem.wiki/'+src
 const label=wri?'WRI · archive 2021':isOsm?'OpenStreetMap':press?'Source locale':'Global Energy Monitor'
 const kind={oil:'Fioul et autres',geo:'Géothermie'}[k]||fn(k)
 const tech={Onshore:'terrestre',Offshore:'en mer',PV:'photovoltaïque','Assumed PV':'photovoltaïque présumé','combined cycle':'cycle combiné','pressurized water reactor':'eau pressurisée','boiling water reactor':'eau bouillante','conventional storage':'réservoir','run-of-river':'au fil de l’eau','pumped storage':'pompage-turbinage'}[s[9]]
 $('#popup').hidden=false
 $('#popup').innerHTML=`<div class="between"><b style="color:${f}">${icon(fi(k))} ${kind}${tech?' · '+tech:''}</b><button data-go="hide" aria-label="Fermer le détail">${icon('close')}</button></div><h2>${siteName(s)}</h2>
 ${s[7]?`<small>${safe(s[7])} · ${areas[country].n}</small>`:''}
 <div class="between">Puissance <strong>${s[4]?fmt(s[4],3)+(s[12]==='MWp/dc'?' MWc':' MW'):'Non renseignée'}</strong></div>
 ${s[6]?`<div class="between">Mise en service <strong>${s[6]}</strong></div>`:''}
 ${s[5]>1?`<div class="between">Unités ou phases <strong>${s[5]}</strong></div>`:''}
 ${historic?`<div class="between"><span>${historic[3]||'Production'} ${historic[0]}</span> <a href="${safe(historic[2]||'https://github.com/wri/global-power-plant-database')}" target="_blank" rel="noopener">${fmt(historic[1]/1000,3)} TWh</a></div>`:'<small>Production annuelle non renseignée</small>'}
 ${s[8]?`<p>Exploitant · ${safe(s[8])}</p>`:''}
 ${coincident.length>1?`<button data-index="${sites.indexOf(nextSite)}">Site suivant au même endroit (${coincident.length}) ${icon('right',13)}</button>`:''}
 <small>${s[10]?'Position approximative · ':''}${s[1].toFixed(s[10]?2:4)}°, ${s[0].toFixed(s[10]?2:4)}°</small>
 <a href="${safe(url)}" target="_blank" rel="noopener">${label}</a>`
}
function inspectSite(s,recenter=true){
 if(!s)return
 listen('select');close();$('#panel').classList.remove('larger');$('main').classList.remove('larger');selected=s;showSites=true
 if(fuel&&fuel!==s[2])fuel=''
 siteInfo(s);toolsBar();legend()
 if(recenter)fly(s[0],s[1],Math.max(cam.k,Math.min(850,homeK*2.7)))
 else draw()
}
function siteDialog(){
 if(siteError){selectCountry(country);return}
 dialog('Sites de production',`<div class="input">${icon('search')}<input id="siteQ" type="search" placeholder="Nom, localité ou exploitant" aria-label="Rechercher un site"></div><div class="chips">${['',...types.filter(t=>sites.some(s=>s[2]===t))].map(k=>`<button data-sitefuel="${k}" class="${fuel===k?'active':''}">${k?fn(k):'Toutes'}</button>`).join('')}</div><div id="siteRows"></div>`)
 let limit=60,withOutput=false
 const available=sites.filter(s=>s[13]).length
 if(available){
  $('#siteRows').insertAdjacentHTML('beforebegin','<label class="known"><input type="checkbox" id="known"> Production annuelle renseignée ('+fmt(available,0)+')</label>')
  $('#known').onchange=e=>{withOutput=e.currentTarget.checked;limit=60;update()}
 }
 function update(){
 const q=norm($('#siteQ').value)
 const found=sites.map((s,i)=>[s,i]).filter(([s])=>(!withOutput||s[13])&&(!fuel||fuel===s[2])&&(showHist||s[11]!=='WRI')&&norm(s[3]+' '+s[7]+' '+s[8]).includes(q))
 $('#siteRows').innerHTML=`<p>${!found.length?'Aucun site recensé pour cette sélection.':fmt(found.length,0)+' site'+(found.length===1?'':'s')+' · par puissance installée'}</p>`+found.slice(0,limit).map(([s,i])=>`<button class="partner" data-index="${i}"><i style="color:${fc(s[2])}">${icon(fi(s[2]),21)}</i><span>${siteName(s)}<small>${fn(s[2])} ${s[7]?'· '+safe(s[7]):''} ${s[11]==='WRI'?'· Archive':''}</small>${s[13]?'<small class="accent">'+(s[13][3]||'Production')+' '+s[13][0]+' · '+fmt(s[13][1]/1000,3)+' TWh</small>':''}</span><b>${s[4]?fmt(s[4],3)+(s[12]==='MWp/dc'?' MWc':' MW'):'—'}</b></button>`).join('')+(found.length>limit?'<button class="wide" id="more">Afficher plus</button>':'')
 if($('#more'))$('#more').onclick=()=>{limit+=100;update()}
 }
 $('#siteQ').oninput=()=>{limit=60;update()}
 $$('[data-sitefuel]').forEach(n=>n.onclick=()=>{fuel=n.dataset.sitefuel;showSites=true;hidePopup();$$('[data-sitefuel]').forEach(b=>b.classList.toggle('active',b===n));paint(false);update()})
 update();$('#siteQ').focus()
}
function ranking(year){
 if(year)rankKey='g'
 const opts={g:'Production',wind:'Éolien',solar:'Solaire',nuclear:'Nucléaire',hydro:'Hydraulique',clean:'Bas carbone',co2:'Intensité carbone',use:'Énergie primaire'}
 dialog(year?'Production électrique · '+year:'Classement mondial',`<div class="chips">${Object.entries(opts).map(([k,t])=>`<button data-rank="${k}" class="${rankKey===k?'active':''}">${t}</button>`).join('')}</div><div id="ranking"></div>`)
 function show(){
 const metric=d=>year?d.years?.find(([y])=>y===year)?.[1]:rankKey==='clean'?ratio(d.clean,d.g):rankKey==='use'?d.primary?.use:d[rankKey]
 const list=Object.keys(areas).filter(k=>metric(stats[k])!=null).sort((a,b)=>(metric(stats[b])-metric(stats[a]))*(rankKey==='co2'?-1:1))
 $('#ranking').innerHTML='<p>'+(year?'Production en '+year+' · ':'Dernière année disponible par pays · ')+list.length+' résultats</p>'+list.map((k,i)=>`<button data-country="${k}" class="partner ${k===country?'isOn':''}"><small>${i+1}</small>${flag(k)}<span>${areas[k].n}<small>${year||(rankKey==='use'?stats[k].primary.year:stats[k].year)}</small></span><b>${rankKey==='clean'?pct(metric(stats[k])):rankKey==='co2'?fmt(metric(stats[k]))+' gCO₂e/kWh':qty(metric(stats[k]))}</b></button>`).join('')
 }
 if(year)$('#modalBody .chips').hidden=true
 $$('[data-rank]').forEach(b=>b.onclick=()=>{rankKey=b.dataset.rank;$$('[data-rank]').forEach(x=>x.classList.toggle('active',x===b));show()});show()
}
function sources(){
 dialog('Sources et méthode',`<article><p>Energy Atlas est un projet indépendant. Chaque série précise son année. Les territoires aux données partielles restent accessibles.</p>
 <h3>Électricité</h3><p><a href="https://ember-energy.org/data/yearly-electricity-data/">Ember, Yearly Electricity Data</a> · production annuelle par filière, demande, intensité carbone et renouvelables. Le bas carbone regroupe le nucléaire et les renouvelables. Le rang de la fiche porte sur les pays et territoires renseignés la même année. Le classement général utilise la dernière observation de chaque pays.</p>
 <p>Pour 16 territoires, la production par source provient de l’<a href="https://unstats.un.org/unsd/energystats/pubs/yearbook/2023/t33.pdf">Annuaire des statistiques énergétiques de l’ONU 2023, tableau 33</a>. La rubrique « Combustibles » inclut tous les combustibles utilisés pour produire de l’électricité. Pour 5 autres territoires, production nette selon l’EIA en 2024. Les chiffres locaux de périmètre plus restreint sont identifiés et sourcés sur chaque fiche.</p>
 <h3>Énergie primaire et balance électrique</h3><p><a href="https://www.eia.gov/opendata/bulkfiles.php">EIA, International Energy Statistics</a> · les imports et exports de la balance sont les échanges bruts d’électricité. Les chiffres de consommation incluent toutes les énergies avant transformation. L’autonomie divise la production primaire par la consommation primaire. Référence démographique 2024 de <a href="https://ourworldindata.org/energy">Our World in Data</a>. Approvisionnement par source de l’<a href="https://api.iea.org/stats/indicator/TESbySource">AIE</a> en priorité, population 2024 ou 2025. Les valeurs par habitant de certains micro-États proviennent de l’<a href="https://data.un.org/_Docs/SYB/CSV/SYB68_263_202511_Production%2C%20Trade%20and%20Supply%20of%20Energy.csv">ONU, édition 2025</a>. 1 TWh = 3 600 TJ.</p>
 <h3>Installations</h3><p><a href="https://globalenergymonitor.org/projects/global-integrated-power-tracker/">Global Energy Monitor, Global Integrated Power Tracker</a>, août 2026. Unités déclarées en service regroupées par identifiant de site et filière. Première mise en service connue, position d’une unité représentative. Seuils variables, notamment 10 MW pour l’éolien et 30 MW pour l’hydraulique. Les petites installations et les toitures sont peu couvertes. Le solaire peut être déclaré en courant continu ou alternatif.</p>
 <p>Compléments et productions historiques du <a href="https://github.com/wri/global-power-plant-database">World Resources Institute, Global Power Plant Database</a>, archive 2021. Rapprochements par localisation, filière et puissance. Des doublons ou des changements de statut sont possibles. Les MW mesurent la puissance et les TWh la production annuelle. Aucune production locale déduite des MW. Les relevés des exploitants et régulateurs sont accessibles en cliquant sur la production annuelle. La production brute inclut l’électricité utilisée sur place. À Itaipu, la production est celle du barrage binational et la puissance indiquée correspond à la part de chaque pays.</p>
 <p>GEM et WRI · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Données solaires intégrant TransitionZero Solar Asset Mapper, août 2025, <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. Compléments ponctuels © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> (ODbL), via <a href="https://openinframap.org/stats">Open Infrastructure Map</a> (CC BY). Les sources locales figurent sur les fiches.</p>
 <h3>Échanges internationaux en 2024</h3><p><a href="https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37">CEPII, BACI HS22, version 202601</a> · estimations en TWh selon les <a href="https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html">pouvoirs calorifiques du GIEC</a>. Pétrole brut 42,3 GJ/t, produits raffinés 40,2, gaz naturel 48, charbon 18,9 à 26,7. Quantités manquantes et valeurs unitaires aberrantes exclues. Le gaz est complété par les <a href="https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_gas/default/table">déclarations Eurostat</a> lorsque les origines identifiées représentent au moins 70 % du total et par les flux de gazoducs nord-américains de l’<a href="https://www.eia.gov/naturalgas/annual/pdf/nga24.pdf">EIA</a> (conversion indicative de 1 036 Btu par pied cube). Pour le Maroc, le flux gazier retenu est celui mesuré à Tarifa par <a href="https://www.enagas.es/content/dam/enagas/es/ficheros/sala-de-comunicacion/publicaciones/informe-sistema-gasista/informe-sistema-gasista-2024.pdf#page=49">Enagás</a> (9,703 TWh) pour éviter de compter deux fois le gaz regazéifié en Espagne. Les échanges d’électricité proviennent d’<a href="https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_eh/default/table">Eurostat</a> et de déclarations d’exportation en MWh, dont des estimations, d’<a href="https://comtradeplus.un.org/">UN Comtrade</a>. Ces échanges partiels peuvent inclure des réexportations. Les lignes relient des partenaires commerciaux et ne retracent pas les itinéraires physiques.</p>
 ${methodText()}<h3>Carte et routes</h3><p><a href="https://www.naturalearthdata.com/">Natural Earth</a> à 1:10 millions, relief, profondeurs, villes et limites indicatives. <a href="https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/">EIA, passages stratégiques</a>, repères historiques 2024. Drapeaux par flag-icons. Typographie DM Sans. Sons de l’interface par <a href="https://cc0-sounds.exi.software/collection/kenney_interfacesounds/">Kenney, Interface Sounds</a> (CC0), activables dans les calques.</p></article>`)
 $$('#modalBody a').forEach(n=>{n.target='_blank';n.rel='noopener'})
}
function search(){
 let q=norm($('#search').value.trim()),langs=new Intl.DisplayNames(['en','es'],{type:'region'})
 const matches=k=>[k,areas[k].iso2].some(v=>norm(v)===q)
 const r=Object.keys(areas).filter(k=>norm([areas[k].n,k,areas[k].iso2,langs.of(areas[k].iso2),k==='ESP'?'España':''].join(' ')).includes(q)).sort((a,b)=>+matches(b)-matches(a)||+norm(areas[b].n).startsWith(q)-norm(areas[a].n).startsWith(q)||areas[a].n.localeCompare(areas[b].n,'fr'))
 $('#results').innerHTML=(!q?'<button data-go="world">'+icon('globe')+' Vue mondiale</button>':'')+r.map(k=>`<button data-country="${k}">${flag(k)}${areas[k].n}<small>${k}</small></button>`).join('')||'<p>Aucun pays trouvé</p>'
 $('#results').hidden=false;$('#results').scrollTop=0
}
function dismiss(){ $('#results').hidden=true;$('#search').value='';$('#search').blur();$('#mainnav').classList.remove('open');$('#navBtn').setAttribute('aria-expanded','false') }
$('#search').onfocus=()=>{if(areas)search()}
$('#search').onclick=()=>{if(areas)search()}
$('#search').oninput=()=>{if(areas)search()}
$('#searchBox').onsubmit=e=>{e.preventDefault();$('#results button')?.click()}
$('#searchBox').onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();let b=$$('#results button');b[Math.max(0,Math.min(b.length-1,b.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)))]?.focus()}}
$('#searchBox').onfocusout=()=>setTimeout(()=>{if(!$('#searchBox').contains(document.activeElement))$('#results').hidden=true},150)
$('#mainnav').insertAdjacentHTML('beforeend','<button class="mobileSources" data-go="info">'+icon('info')+' Sources</button>')
$('#navBtn').onclick=e=>{e.stopPropagation();$('#navBtn').setAttribute('aria-expanded',$('#mainnav').classList.toggle('open'))}
$('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('full');resize()}}
$('#brand').dataset.go='world';$('#info').dataset.go='info'
function setFuel(k){
 listen('tick')
 fuel=fuel===k?'':k;partner='';showSites=true;legendOpen=false;hidePopup();paint(false)
 if(view==='flows')fit()
}
function shrinkSheet(){
 $('#panel').classList.remove('larger');$('main').classList.remove('larger')
}
function world(){
 history.replaceState(null,'','#monde')
 shrinkSheet();loadId++;mode='world';view='prod';fuel='';partner='';detail=null;collapsed=false;showMenu=false;hidePopup();paint();fit()
}
async function selectCountry(k){
 if(!Object.hasOwn(areas,k))return
 listen('open');const id=++loadId
 close();dismiss();hidePopup()
 $('#panel').classList.remove('larger');$('main').classList.remove('larger');country=k;mode='country';view='prod';sites=[];fuel='';direction='both';partner='';collapsed=false;showMenu=false;showSites=true;siteReady=false;siteError=false;legendOpen=false;segment=0;detail=null
 history.replaceState(null,'','#'+k)
 paint();fit()
 json('land/'+k).then(d=>{if(id===loadId){detail=d;prepareDetail();draw()}}).catch(()=>{})
 try{const data=stats[k].sites?await json('sites/'+k):[]
 if(id!==loadId)return
 sites=data;siteReady=true
 }catch{if(id!==loadId)return;siteError=true}
 toolsBar();legend();if(!stats[k].g||fuel)content();draw()
}
function choosePass(i){
 close();shrinkSheet();showMenu=false;loadId++;passage=passes[i];mode='pass';collapsed=false;detail=null;hidePopup();paint();fit()
}
function changeView(v){
 listen('tick')
 view=v;fuel='';partner='';direction='both';hidePopup();showMenu=false;paint();fit()
}
function action(g){
 switch(g){
 case 'info':sources();break
 case 'crisis':if(mode==='crisis')openSimulation();else if(mode==='world'){startCrisis(country);pickOrigin()}else startCrisis(country,view==='flows'?fuel:'');break
 case 'stories':storyMenu();break
 case 'map':if(mode!=='country')selectCountry(country);else if(view==='flows')changeView('prod');else fit();break
 case 'world':world();break
 case 'rank':ranking();break
 case 'rankYear':ranking(stats[country].year);break
 case 'pass':dialog('Passages stratégiques',passes.map((p,i)=>`<button class="partner" data-pass="${i}">${icon('ship')}<span>${p.name}</span><b>${fmt(p.flow)} Mb/j</b></button>`).join(''));break
 case 'size':$('#panel').classList.toggle('larger');document.querySelector('main').classList.toggle('larger',$('#panel').classList.contains('larger'));fit();break
 case 'collapse':shrinkSheet();collapsed=!collapsed;paint(false);fit();break
 case 'legend':legendOpen=!legendOpen;legend();break
 case 'layers':showMenu=!showMenu;toolsBar();break
 case 'hide':hidePopup();draw();break
 case 'sites':siteDialog();break
 }
}
$('#reopen').dataset.go='collapse'
document.addEventListener('click',e=>{
 if(!areas)return
 const b=e.target.closest('button'),d=b?.dataset
 if(!e.target.closest('#searchBox')||b)dismiss()
 if(showMenu&&!e.target.closest('#topTools')){showMenu=false;toolsBar()}
 if(!b)return
 if(d.country){
  if(mode==='crisis'&&b.closest('#results'))startCrisis(d.country)
  else selectCountry(d.country)
 }
 else if(d.sim)simAction(d.sim,d.key)
 else if(d.go)action(d.go)
 else if(d.pass!=null)choosePass(+d.pass)
 else if(d.view)changeView(d.view)
 else if(d.side){direction=d.side;partner='';paint();fit()}
 else if(d.partner){partner=partner===d.partner?'':d.partner;paint(false);fit()}
 else if(d.fuel!=null)setFuel(d.fuel)
 else if(d.index!=null)inspectSite(sites[+d.index])
 else if(d.layer){
 switch(d.layer){
 case 'sound':soundOn=!soundOn;listen('tick');break
 case 'relief':relief=!relief;break
 case 'places':places=!places;break
 case 'bounds':bounds=!bounds;break
 case 'showSites':showSites=!showSites;hidePopup();break
 case 'history':showHist=!showHist;hidePopup();paint(false);return}
 toolsBar();legend();draw()
 }
})
document.addEventListener('keydown',e=>{
 if($('#modal').open)return
 if(e.key==='Escape'){if(!$('#results').hidden)dismiss();else if(selected){hidePopup();draw()}else if(showMenu){showMenu=false;toolsBar()}else if(mode==='crisis')exitLayer();else if(fuel)setFuel('');else action('world')}
 if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();$('#search').focus()}
})
