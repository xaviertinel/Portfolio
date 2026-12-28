const canvas=$('#map'),ctx=canvas.getContext('2d')
let w,h,dpr,cam={x:0,y:0,k:0,ratio:1},homeK=1,frame,clock=0,centerX,centerY,spaceW,spaceH
let land={},water=[],lakes=[],rivers=[],hill,high=new Map(),detailed,admin,markers=[],targets=[],pointer,over='',ready=false
const glyph=Object.fromEntries(Object.entries(paths).map(([k,p])=>[k,new Path2D(p)]))
function path(ls,closed=false){
 let p=new Path2D()
 for(const line of ls){if(!line.length)continue;p.moveTo(...line[0]);for(let i=1;i<line.length;i++)p.lineTo(...line[i]);if(closed)p.closePath()}
 return p
}
function geometry(polys){
 let p=path(polys.flat(),true)
 let x=180,y=90,u=-180,v=-90
 for(const lines of polys)for(const [a,b] of lines[0]){x=Math.min(x,a);y=Math.min(y,b);u=Math.max(u,a);v=Math.max(v,b)}
 return {p,box:[x,y,u,v]}
}
function prepareDetail(){detailed=geometry(detail.shape);admin=path(detail.borders)}
function limits(){
 spaceW=w;spaceH=h
 if(mode!=='world'&&!collapsed){
  const panel=$('#panel').getBoundingClientRect()
  if(mobile())spaceH=panel.top-canvas.getBoundingClientRect().top
  else spaceW=panel.left
 }
 centerX=spaceW/2;centerY=spaceH/2
}
const project=(x,y)=>[(x-cam.x)*cam.k+centerX,(cam.y-y)*cam.k*cam.ratio+centerY]
const invert=(x,y)=>[(x-centerX)/cam.k+cam.x,cam.y-(y-centerY)/(cam.k*cam.ratio)]
function zoomTo(next,animate=true){
 cancelAnimationFrame(clock)
 if(!animate||!cam.k||matchMedia('(prefers-reduced-motion: reduce)').matches){cam=next;draw();return}
 const a={...cam},t0=performance.now(),duration=550,delta=Math.abs(next.x-a.x)
 function tick(t){
  let q=Math.min(1,(t-t0)/duration),s=d3.easeCubicInOut(q)
  cam={x:a.x+(next.x-a.x)*s,y:a.y+(next.y-a.y)*s,k:a.k*Math.pow(next.k/a.k,s)/(1+Math.min(3,delta/26)*Math.sin(s*Math.PI)),ratio:a.ratio+(next.ratio-a.ratio)*s}
  draw()
  if(q<1)clock=requestAnimationFrame(tick)
 }
 clock=requestAnimationFrame(tick)
}
function fly(x,y,k){zoomTo({x,y,k,ratio:cam.ratio})}
const frameBoxes={GIB:[-5.369,36.106,-5.336,36.157],VCT:[-61.48,12.53,-61.1,13.4],GNQ:[8.4,.85,11.38,3.8],CPV:[-25.46,14.7,-22.6,17.3],WLF:[-176.26,-13.42,-176.11,-13.18],COK:[-157.8,-19.93,-157.66,-19.78],VUT:[166.5,-19.6,169.6,-13],TCA:[-72.55,21.5,-71.55,21.95],VAT:[12.449,41.899,12.459,41.907],SMR:[12.38,43.89,12.5,43.991],IDN:[95,-11,141,6],PHL:[117,5,127,19],JPN:[129,30,146,45.6],CAN:[-141,42,-52,74],GBR:[-8,49.8,2,59.2],NZL:[166,-47.5,179,-34],CYP:[32,34.4,34.7,35.8],SOM:[41,-2,51.5,12],DNK:[8,54.4,13,57.8],NOR:[4,57.8,31,71],GRC:[19.4,34.7,28.2,41.8],MYS:[99,1,119,7.5],RUS:[25,41,180,76],ITA:[6.5,36.4,18.6,47.1],AUS:[113,-44,154,-10.7],CHL:[-76,-56,-66,-17],TZA:[29,-12,41,-.9],ARG:[-74,-55,-53,-22],CHN:[73,18,135,54],IND:[68,8,97,36],GRL:[-74,59,-11,83],EGY:[24,21,37,32],IRL:[-10.5,51.4,-5.7,55.6]}
function visibleLinks(){
 let a=[...(direction==='out'?[]:links(country,'in',fuel).slice(0,partner?500:8)),...(direction==='in'?[]:links(country,'out',fuel).slice(0,partner?500:8))]
 return a.filter(d=>!partner||d.k===partner)
}
function fit(ani=true){
 if(!ready)return
 limits()
 let box,margin=mobile()?18:52,top=mobile()?79:75,bot=mobile()?53:Math.max(76,$("#legend").offsetHeight+32)
 if(mode==='crisis'){
  box=crisisBounds();top=mobile()?65:82;bot=mobile()?73:99;margin=mobile()?35:84
 }
 else if(mode==='world'){box=[-171,-56,179,77];margin=16;bot=80;top=95}
 else if(mode==='pass'){
  let [x,y]=passage.position
  box=[x-6,y-4,x+6,y+4]
 }else if(view==='flows'){
  let pts=[country,...visibleLinks().map(d=>d.k)].map(k=>areas[k].center)
  if(pts.length>1){
   let xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
   box=[Math.min(...xs)-4,Math.min(...ys)-6,Math.max(...xs)+4,Math.max(...ys)+6]
  }else box=areas[country].box
 }else{
  box=zones[country]?.[segment]?.[1]||frameBoxes[country]||areas[country].box
  if(!zones[country]&&!frameBoxes[country]){
   let [l,t,r,b]=box
   for(const p of base[country])for(const [x,y] of p[0]){
    if(x>box[0]-Math.max(1.5,(box[2]-box[0])*.65)&&x<box[2]+Math.max(1.5,(box[2]-box[0])*.65)&&y>box[1]-Math.max(1,(box[3]-box[1])*.6)&&y<box[3]+Math.max(1,(box[3]-box[1])*.6)){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
   }
   box=[l,t,r,b]
  }
 }
 if(spaceH<350){bot=mode==='crisis'&&spaceH>210?68:42;top=53;margin=18}
 if(mobile()&&spaceH>=300&&mode==='country'&&view!=='flows'&&zones[country]&&!collapsed){
  top=spaceH<380?73:84;bot=spaceH<380?55:60
 }
 let [x1,y1,x2,y2]=box,y=(y1+y2)/2,ratio=1/Math.max(.5,Math.cos(y*Math.PI/180))
 if(x2-x1>90)ratio=1.09
 let k=Math.min(26000,Math.max(60,spaceW-2*margin)/Math.max(x2-x1,.002),Math.max(60,spaceH-top-bot)/Math.max(.002,(y2-y1)*ratio))
 homeK=k
 zoomTo({x:(x1+x2)/2,y:y+(top-bot)/(2*k*ratio),k,ratio},ani)
}
function resize(){
 let rect=canvas.getBoundingClientRect()
 w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,2)
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 fit(false)
}
function draw(){if(!ready||frame)return;frame=requestAnimationFrame(render)}
function geographic(){ctx.setTransform(dpr*cam.k,0,0,-dpr*cam.k*cam.ratio,dpr*(centerX-cam.x*cam.k),dpr*(centerY+cam.y*cam.k*cam.ratio))}
function flat(){ctx.setTransform(dpr,0,0,dpr,0,0)}
function fill(p,c){ctx.fillStyle=c;ctx.fill(p,'evenodd')}
function stroke(p,c,width){ctx.lineWidth=width/(cam.k*Math.sqrt(cam.ratio));ctx.strokeStyle=c;ctx.stroke(p)}
function visible([x,y,a,b]){let [l,t]=invert(0,0),[r,f]=invert(w,h);return !(x>r||a<l||y>t||b<f)}
function getImage(file){
 const img=new Image()
 img.onload=draw;img.src='data/'+file+'.webp';return img
}
function shade(){
 if(!relief||!hill?.naturalWidth||cam.k>2300)return
 ctx.save()
 ctx.scale(1,-1)
 ctx.globalCompositeOperation='multiply';ctx.globalAlpha=cam.k<18?.22:.295
 if(cam.k<19)ctx.drawImage(hill,-180,-90,360,180)
 else for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  const x=i*60-180,y=90-j*60,key=i+'-'+j
  if(!visible([x,y-60,x+60,y]))continue
  if(!high.has(key)&&cam.k>24)high.set(key,getImage('hill'+key))
  const img=high.get(key)
  if(img?.naturalWidth)ctx.drawImage(img,x,-y,60,60)
  else ctx.drawImage(hill,i*600,j*600,600,600,x,-y,60,60)
 }
 ctx.restore()
 if(high.size>9)high.delete(high.keys().next().value)
}
let inView=[]
function render(){
 frame=0;limits();flat()
 const world=mode==='world',flowsOn=mode==='country'&&view==='flows',focus=mode==='country'&&!flowsOn
 let sea=ctx.createLinearGradient(0,0,w,h);sea.addColorStop(0,'#cfeaf4');sea.addColorStop(1,'#b7deef');ctx.fillStyle=sea;ctx.fillRect(0,0,w,h)
 geographic();ctx.lineJoin='round'
 if(relief&&cam.k<180&&cam.k>w/355)for(let level of water)for(let [box,p] of level)if(visible(box)){fill(p,'#409cc412');stroke(p,'#e1f3f847',.9)}
 inView=Object.entries(land).filter(([k,l])=>visible(l.box))
 const flow=flowsOn?visibleLinks():[],partners=new Set(flow.map(f=>f.k))
 for(let [k,l] of inView){
  const p=k===country&&detail?detailed.p:l.p,d=stats[k]
  let c=world?(d.g&&d.clean!=null?d3.interpolateRgbBasis(['#dbaf7f','#f3e7cb','#90d9c2','#097c76'])(d.clean/d.g):'#e2e8e8'):k===country&&mode==='country'?'#fffffb':partners.has(k)?'#8bd8cb':focus?'#e5ece5':'#f0f2eb'
  fill(p,mode==='crisis'?riskFill(k):c)
 }
 if(cam.k>w/355)shade()
 if(cam.k<850){
  for(const [b,p] of rivers)if(visible(b)&&cam.k>10)stroke(p,'#84bad392',.9)
  for(const [b,p] of lakes)if(visible(b))fill(p,'#a8d1de')
 }
 if(focus&&detail&&bounds){ctx.setLineDash([3.5/cam.k,2.4/cam.k]);stroke(admin,'#838e8e87',.9);ctx.setLineDash([])}
 for(let [k,l] of inView){
  let p=k===country&&detail?detailed.p:l.p
  if(k===over&&k!==country)fill(p,'#127b7629')
  if(mode==='crisis'){stroke(p,'#fffefa',k===country||k===recipient?1.8:1);continue}
  stroke(p,world?'#ffffffb0':'#899b9dbe',world?.7:1)
 }
 if(mode==='country'){
  let p=detail?detailed.p:land[country].p
  if(flowsOn)fill(p,'#16384e')
  stroke(p,'#ffffffcd',4.4);stroke(p,'#244c56',1.85)
 }
 flat();markers=[];targets=[];blocked=[]
 if(mode==='country'&&view!=='flows'&&showSites)drawSites()
 if(flowsOn)drawFlows(flow)
 if(mode==='pass')drawPassages()
 if(mode==='crisis')paintRisks();else labels(world,flowsOn)
 if(selected&&!$('#popup').hidden){
  let [x,y]=project(...selected),r=$('#popup').getBoundingClientRect()
  $('#popup').style.left=Math.max(10,Math.min(spaceW-r.width-12,x+24+r.width<spaceW?x+24:x-r.width-24))+'px'
  $('#popup').style.top=Math.max(12,Math.min(spaceH-r.height-12,y-r.height*.55))+'px'
 }
 const unit=111.2*Math.cos(cam.y*Math.PI/180)/cam.k
 let best=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000,2000,5000].filter(n=>n<unit*85).at(-1)
 $('#scale').innerHTML=best?(best<1?fmt(best*1000)+' m':fmt(best,0)+' km')+`<i style="width:${best/unit}px"></i>`:''
}
function circle(x,y,r,color,border,line=1.5){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
 if(border){ctx.lineWidth=line;ctx.strokeStyle=border;ctx.stroke()}
}
function symbol(x,y,r,k,c,active=false){
 ctx.save();ctx.shadowColor='#12283655';ctx.shadowBlur=5;ctx.shadowOffsetY=2
 if(active)circle(x,y,r+5,'#132f46','#fff',2)
 circle(x,y,r,c,'#fff',2)
 ctx.restore()
 ctx.save();ctx.translate(x-r*.615,y-r*.615);ctx.scale(r*1.23/24,r*1.23/24);ctx.strokeStyle='white';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=2.3;ctx.stroke(glyph[k==='wind'?'turbine':k]||glyph.electric);ctx.restore()
}
let blocked=[]
const room=(x,y,r)=>!blocked.some(([a,b,s,t])=>Math.abs(a-x)<s+r&&Math.abs(b-y)<t+r)
function drawSites(){
 let dots=[],pins=[],grid=new Map(),r=mobile()?11:14
 const data=getSites().map(s=>[s,...project(...s)]).filter(([s,x,y])=>x>-25&&x<spaceW+25&&y>-25&&y<spaceH+25)
 for(let [s,x,y] of data){
  let step=mobile()?8:cam.k<homeK*1.3?7:4;let cell=(Math.round(x/step))+','+(Math.round(y/step))
  if(grid.has(cell)&&s!==selected)continue
  grid.set(cell,true);dots.push([s,x,y])
 }
 const chosen=new Set(),max=Math.min(58,Math.max(10,Math.floor(spaceW*spaceH/17400)))
 const ideal=[...dots].sort((a,b)=>{let strength=s=>s[4]/({wind:100,solar:115,gas:570,oil:480,hydro:450,bio:95,coal:700,geo:45,nuclear:500}[s[2]]||1);return strength(b[0])-strength(a[0])})
 for(const dot of ideal){
  let [s,x,y]=dot
  if(chosen.size>=max)break
  if(x<r||x>spaceW-r||y<r||y>spaceH-r||s===selected||!room(x,y,r*1.9))continue
  if(s[11]==='WRI'&&data.length>120)continue
  chosen.add(s);pins.push(dot);blocked.push([x,y,r+4,r+4])
 }
 for(let i=dots.length-1;i>=0;i--){
  let [s,x,y]=dots[i]
  if(chosen.has(s)||s===selected)continue
  const rad=Math.min(mobile()?4:6,(mobile()?1.4:1.75)+Math.sqrt(s[4]||1)*.147)
  const c=fc(s[2])
  circle(x,y,rad,s[11]==='WRI'?'#ffffff':c+'ea',s[11]==='WRI'?c:'#fff',1)
  markers.push({x,y,r:Math.max(rad+2,6),s})
 }
 for(let [s,x,y] of pins){
  symbol(x,y,r,s[2],fc(s[2]));markers.push({x,y,r:r+3,s})
 }
 if(selected){
  const [x,y]=project(...selected);symbol(x,y,r+2,selected[2],fc(selected[2]),true)
 }
}
function textMap(text,x,y,font,color,outline='#fff',align='center',thick=3){
 ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=font;ctx.lineJoin='round'
 if(outline){ctx.lineWidth=thick;ctx.strokeStyle=outline;ctx.strokeText(text,x,y)}
 ctx.fillStyle=color;ctx.fillText(text,x,y);ctx.restore()
}
const ocean=[[-13.2,39.2,'OCÉAN ATLANTIQUE'],[3.1,38.2,'Mer Méditerranée'],[-5.8,45.1,'Golfe de Gascogne'],[-32,24,'OCÉAN ATLANTIQUE'],[83,-15,'OCÉAN INDIEN'],[-138,8,'OCÉAN PACIFIQUE'],[151,19,'OCÉAN PACIFIQUE'],[14,38,'Méditerranée'],[-85,17,'Mer des Caraïbes'],[3,56,'Mer du Nord'],[34,43,'Mer Noire']]
function labels(world,flowsOn){
 if(!places)return
 let entries=Array.from(inView).sort((a,b)=>{let big=([k])=>k===country?1e6:stats[k].pop||0;return big(b)-big(a)})
 for(let [k,l] of entries){
  if(k===country&&mode==='country'||flowsOn)continue
  let [x,y]=project(...areas[k].center),label=areas[k].n.toUpperCase()
  if(x<8||x>spaceW||y<20||y>spaceH-20||world&&y<83&&x<370)continue
  const font=cam.k<7?11:13,half=label.length*(font*.37+1)
  if(x+half>spaceW||x<half||(l.box[2]-l.box[0])*cam.k<half*1.25||!room(x,y,half*.7))continue
  ctx.letterSpacing='1.5px'
  textMap(label,x,y,'640 '+font+'px DM','#364c5bc9','#ffffffa8')
  ctx.letterSpacing='0px';blocked.push([x,y,half,13])
 }
 if(!world&&!flowsOn&&cam.k>4){
  const show=mode==='country'
  for(let k of [country,...entries.map(d=>d[0]).filter(k=>k!==country)]){
   let own=show&&k===country
   let count=0
   for(let [a,b,n,pop,cap] of areas[k].towns){
    const [x,y]=project(a,b)
    if(x<10||x>spaceW-15||y<26||y>spaceH-26||!own&&pop<80000)continue
    if(show&&count>(own?(mobile()?5:12):4)*Math.max(1,cam.k/homeK))break
    let size=own?cap?17:pop>550000?14:12:12,half=size*n.length*.26
    if(!own&&cam.k<15&&!cap)continue
    if(!own&&x>spaceW-54)continue
    let pos=[[half+7,-1],[-half-6,-1],[0,14],[0,-14]].find(([dx,dy])=>x+dx+half<spaceW&&x+dx-half>0&&!blocked.some(([a,b,r,t])=>Math.abs(a-x-dx)<r+half+4&&Math.abs(b-y-dy)<t+9))
    if(!pos&&own&&(cap||count<3))pos=[half+8,-2]
    if(!pos)continue
    let tx=x+pos[0],ty=y+pos[1]
    circle(x,y,cap?4:2.6,own?'#1e374b':'#667884','#fff',1.25)
    textMap(n,tx,ty,(own?cap?760:650:530)+' '+size+'px DM',own?'#203448':'#5f7381','#fffffff0','center',3.6)
    count++;blocked.push([tx,ty,half+8,12])
   }
  }
 }
 for(const [lon,lat,s] of ocean){
  const [x,y]=project(lon,lat)
  if(x<79||y<70||y>spaceH-58||x>spaceW-79||!room(x,y,45))continue
  ctx.letterSpacing='1px';textMap(s,x,y,'italic 14px Georgia','#396e8dbc',null);ctx.letterSpacing='0px'
 }
}
function drawFlows(list){
 let [x,y]=project(...areas[country].center),max=d3.max(list,p=>p.items[0][1])||1
 for(const {k,items,side} of list){
  let [u,v]=project(...areas[k].center)
  for(const [i,[t,val]] of items.slice(0,partner?5:2).entries()){
   const z=(side==='in'?1:-1)*(.18+i*.06)
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2-(v-y)*z,(y+v)/2+(u-x)*z,u,v)
   ctx.lineWidth=Math.max(.85,7*Math.sqrt(val/max)*Math.min(1,Math.sqrt(homeK/cam.k)));ctx.strokeStyle=fc(t)+'e5';ctx.stroke()
  }
 }
 for(const {k,items} of list){
  let [a,b]=project(...areas[k].center),label=areas[k].n
  circle(a,b,5,fc(items[0][0]),'white')
  if(room(a,b-14,22)){textMap(label,a,b-15,'bold 13px DM','#213f53');blocked.push([a,b-15,label.length*3.6,9])}
  targets.push({x:a,y:b,k})
 }
 circle(x,y,8,'#143347','white',2)
 textMap(areas[country].n,x,y+21,'bold 16px DM','#183449');blocked.push([x,y,65,28])
}
function drawPassages(){
 passes.forEach((v,i)=>{
  let [x,y]=project(...v.position)
  symbol(x,y,v===passage?19:14,'ship','#124a61');targets.push({x,y,i})
  textMap(v.name,x,y-34,'bold 16px DM','#17324f');blocked.push([x,y,85,40])
 })
}
const pick=(x,y)=>{
 let best=Infinity,found
 for(const m of markers){
  const dist=Math.hypot(m.x-x,m.y-y)
  if(dist<m.r&&dist/(m.r+1)<best){best=dist/(m.r+1);found=m}
 }
 if(found)return found
 for(const p of targets)if(p.w?Math.abs(p.x-x)<p.w&&Math.abs(p.y-y)<p.h:Math.hypot(p.x-x,p.y-y)<17)return p
 const [a,b]=invert(x,y)
 for(const [k,l] of inView){
  const [xmin,ymin,xmax,ymax]=l.box
  if(a<xmin||a>xmax||b<ymin||b>ymax)continue
  const test=detail&&k===country?detailed.p:l.p
  if(ctx.isPointInPath(test,a*dpr,b*dpr,'evenodd'))return {k}
 }
}
function point(e){let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
let moved=false,start=[],pointers=new Map(),pinch=0
function scaleBy(f,x=centerX,y=centerY){
 cancelAnimationFrame(clock)
 const [a,b]=invert(x,y),k=Math.min(110000,Math.max(Math.min(spaceW/390,spaceH/170),cam.k*f))
 cam={x:a-(x-centerX)/k,y:b+(y-centerY)/(k*cam.ratio),k,ratio:cam.ratio};draw()
}
canvas.onpointerdown=e=>{
 if(!ready)return
 cancelAnimationFrame(clock);canvas.setPointerCapture(e.pointerId)
 let p=point(e);start=p;moved=false;pointers.set(e.pointerId,p);canvas.style.cursor='grabbing'
 if(pointers.size===2){let [a,b]=[...pointers.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=true}
}
canvas.onpointermove=e=>{
 if(!ready)return
 let p=point(e),[x,y]=p,prev=pointers.get(e.pointerId)
 if(!prev){
  const hit=pick(x,y)
  canvas.style.cursor=hit?'pointer':'grab'
  if(over!==hit?.k){over=hit?.k;draw()}
  return
 }
 pointers.set(e.pointerId,p)
 if(pointers.size===2){
  let [a,b]=[...pointers.values()],len=Math.hypot(a[0]-b[0],a[1]-b[1])
  if(pinch>0)scaleBy(len/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2)
  pinch=len;return
 }
 if(Math.hypot(start[0]-x,start[1]-y)>3)moved=true
 if(moved){cam.x-=(x-prev[0])/cam.k;cam.y=Math.min(88,Math.max(-80,cam.y+(y-prev[1])/(cam.k*cam.ratio)));draw()}
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 if(!ready)return
 pointers.delete(e.pointerId);canvas.style.cursor='grab'
 if(moved)return
 const hit=pick(...point(e));dismiss()
 if(mode==='crisis'){hitCrisis(hit?.k);return}
 if(hit?.s)inspectSite(hit.s,false)
 else if(hit?.i!=null)choosePass(hit.i)
 else if(hit?.k&&(country!==hit.k||mode!=='country'||view==='flows'))selectCountry(hit.k)
 else{hidePopup();draw()}
}
canvas.addEventListener('wheel',e=>{e.preventDefault();if(ready)scaleBy(Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.0038),...point(e))},{passive:false})
$('#plus').onclick=()=>scaleBy(1.5)
$('#minus').onclick=()=>scaleBy(.67)
$('#fit').onclick=()=>{hidePopup();fit()}
let bottomY
$('#paneltop').onpointerdown=e=>{bottomY=e.clientY;if(!e.target.closest('button'))$('#paneltop').setPointerCapture(e.pointerId)}
$('#paneltop').onpointerup=e=>{if(mobile()&&!e.target.closest('button')){$('#panel').classList.toggle('larger',Math.abs(e.clientY-bottomY)<15?!$('#panel').classList.contains('larger'):e.clientY<bottomY);document.querySelector('main').classList.toggle('larger',$('#panel').classList.contains('larger'));fit()}}
window.addEventListener('resize',resize)
function registerTools(){
 if(!document.modelContext?.registerTool)return
 const lifecycle=new AbortController()
 window.addEventListener('pagehide',()=>lifecycle.abort(),{once:true})
 try{
  Promise.resolve(document.modelContext.registerTool({
   name:'select_country_energy',description:'Ouvrir la fiche et les sites énergétiques d’un pays par code ISO à deux lettres.',
   inputSchema:{type:'object',properties:{country:{type:'string',enum:Object.values(areas).map(d=>d.iso2)}},required:['country'],additionalProperties:false},
   async execute(args){
    const k=Object.keys(areas).find(k=>areas[k].iso2===args?.country)
    if(!k)throw new Error('Choisissez le code ISO d’un pays de la carte.')
    await selectCountry(k)
    if(country!==k||siteError)throw new Error('Sélection interrompue.')
    return {country:areas[k].n,view:'production',sites:sites.length}
   }
  },{signal:lifecycle.signal})).catch(console.warn)
 }catch(e){console.warn(e)}
}
async function init(){
 try{
  ;[areas,base,stats,trade,passes,supply24]=await Promise.all(['areas','base','stats','trade','passages','supply24'].map(json))
  buildSupply()
  for(let [k,d] of Object.entries(base))land[k]=geometry(d)
  ready=true
  $('#loading').hidden=true
  hill=getImage('hill')
  resize()
  const openRoute=()=>{
   const k=location.hash.slice(1)
   if(!restoreScenario(k)){if(k==='monde')world();else selectCountry(Object.hasOwn(areas,k)?k:'ESP')}
  }
  openRoute()
  window.addEventListener('hashchange',openRoute)
  registerTools()
  const prepLine=a=>a.map(l=>{let xs=l.map(p=>p[0]),ys=l.map(p=>p[1]);return [[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],path([l])]})
  json('lakes').then(a=>{lakes=prepLine(a);draw()}).catch(()=>{})
  json('rivers').then(a=>{rivers=prepLine(a);draw()}).catch(()=>{})
  json('water').then(a=>{water=a.map(l=>l.map(([b,ls])=>[b,path(ls,true)]));draw()}).catch(()=>{})
  document.fonts.ready.then(draw)
 }catch(e){$('#loading').hidden=false;$('#loading').innerHTML='<button onclick="location.reload()">Recharger la carte</button>';console.error(e)}
}
init()
