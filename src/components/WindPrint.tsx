import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useT } from '../lib/i18n'
import { Kwh } from '../game/Game'
import { Icon } from './Icon'

// Courbe pédagogique d'une machine fictive de 3 MW, entre 0 et 16 m/s.
export function windPower(v: number) {
  return 3 * Math.max(0, Math.min(1, (v ** 3 - 3 ** 3) / (12 ** 3 - 3 ** 3)))
}

const tau = Math.PI * 2
const rotors = [
  { x: 112, y: 272, r: 53, base: 369, angle: 0.6, color: '#4966ad' },
  { x: 235, y: 228, r: 90, base: 382, angle: 1.1, color: '#2448ad' },
  { x: 487, y: 171, r: 146, base: 408, angle: 0.16, color: '#102d7b' },
]

function landscape(c: CanvasRenderingContext2D) {
  let seed = 12
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const gradient = (y: number, h: number, a: string, b: string) => {
    const g = c.createLinearGradient(0, y, 0, h)
    g.addColorStop(0, a); g.addColorStop(1, b)
    return g
  }
  c.fillStyle = gradient(0, 340, '#95bff2', '#fff4d8')
  c.fillRect(0, 0, 720, 480)
  c.fillStyle = gradient(75, 374, '#ffdc54', '#ff9123')
  c.beginPath(); c.arc(423, 222, 148, 0, tau); c.fill()
  // Nuages en fines hachures, imprimés une seule fois.
  for (let i = 0; i < 145; ++i) {
    const x = rand() * 820 - 100
    const y = 80 + 182 * rand() - 0.09 * x
    c.fillStyle = 'rgba(255,255,255,' + rand() * 0.42 + ')'
    c.fillRect(x, y, rand() ** 3 * 110, 0.4 + rand() * 1.2)
  }
  for (const [x, y, s] of [[152,116,8],[182,106,5],[125,136,4],[601,220,6],[622,212,4]]) {
    c.strokeStyle = '#1c3884'; c.lineWidth = 1.4
    c.beginPath(); c.moveTo(x-s,y-2); c.quadraticCurveTo(x-2,y-2,x,y+2)
    c.quadraticCurveTo(x+2,y-3,x+s,y-4); c.stroke()
  }
  const inks = ['#9caedd','#7799dd','#517ad2','#2e5ad0','#1b42b6','#142e86']
  inks.forEach((ink,i) => {
    const hill = (x:number) => 291 + i * 31 + 23 * Math.sin(x/107 + i*2) + 10*Math.cos(x/53+i) + 5*Math.sin(x/28+i)
    c.beginPath(); c.moveTo(0,480)
    for (let x=0;x<=720;x+=2) c.lineTo(x,hill(x)+rand()*1.5)
    c.lineTo(720,480); c.closePath(); c.fillStyle=ink; c.fill()
    c.font='8px monospace'
    for (let x=0;x<=720;x+=6) for(let j=1;j<=9;j++){
      c.fillStyle='rgba(236,245,255,'+(0.04+rand()*0.38)+')'
      c.fillText('·:+=*'[Math.floor(rand()*5)],x,hill(x)+j*7)
    }
  })
  for(let i=0;i<38000;i++){
    c.fillStyle = rand() > .5 ? '#ffffff24' : '#0a287a12'
    c.fillRect(rand()*720,rand()*480,1.1,1.1)
  }
}

function paint(c: CanvasRenderingContext2D, angle: number, speed: number) {
  c.clearRect(0,0,720,480)
  for(const t of rotors){
    c.save(); c.translate(t.x,t.y); c.scale(t.r/140,t.r/140)
    const h=(t.base-t.y)*140/t.r
    c.fillStyle=t.color
    c.beginPath(); c.moveTo(-2,0); c.lineTo(-5,h); c.lineTo(5,h); c.lineTo(2,0); c.fill()
    c.fillStyle='#feefce'; c.beginPath(); c.moveTo(-2,0); c.lineTo(-5,h); c.lineTo(-2,h); c.fill()
    c.rotate(t.angle+angle)
    for(let i=0;i<3;i++){
      c.rotate(tau/3)
      c.fillStyle=t.color; c.beginPath(); c.moveTo(-2,0)
      c.bezierCurveTo(-3,-24,-10,-15,0,-140)
      c.bezierCurveTo(2,-144,5,-45,5,-26); c.lineTo(2,-9); c.lineTo(2,0); c.fill()
      c.fillStyle='#fff5d6'; c.beginPath(); c.moveTo(0,-140); c.lineTo(-3,-25); c.lineTo(-6,-27); c.fill()
    }
    c.fillStyle=t.color; c.beginPath(); c.arc(0,0,7,0,tau); c.fill()
    c.fillStyle='#ffcb39'; c.beginPath(); c.arc(0,0,3,0,tau); c.fill()
    c.restore()
  }
  c.strokeStyle='rgba(255,255,255,.62)'; c.lineWidth=1.2
  for(let i=0;i<speed*3;i++){
    const x=(i*173+angle*92)%820-80
    const y=315+(i*79)%150+10*Math.sin(x/80+i)
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+4+i%7*3,y+1.5*Math.cos(x/80+i)); c.stroke()
  }
}

export function WindPrint() {
  const { t, locale } = useT()
  const [speed, setSpeed] = useState(9)
  const [paused, setPaused] = useState(false)
  const sky = useRef<HTMLCanvasElement>(null)
  const blades = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)
  useEffect(() => {
    const ctx = sky.current?.getContext('2d')
    if(ctx){ ctx.setTransform(2,0,0,2,0,0); landscape(ctx) }
  },[])
  useEffect(() => {
    const el = blades.current!
    const ctx = el.getContext('2d')
    if(!ctx) return
    ctx.setTransform(2,0,0,2,0,0)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible=false, frame=0, last=0
    const draw = (time:number) => {
      if(time-last>=32){
        phase.current += Math.min(64,time-last)*Math.min(speed,12)*0.000098
        paint(ctx,phase.current,speed)
        last=time
      }
      frame=requestAnimationFrame(draw)
    }
    function sync(){
      cancelAnimationFrame(frame)
      if(visible && !document.hidden && !paused && !reduce.matches && speed>3) {
        last=performance.now()
        frame=requestAnimationFrame(draw)
      }
    }
    paint(ctx,phase.current,speed)
    const observer = new IntersectionObserver(([entry]) => {visible=entry.isIntersecting; sync()})
    observer.observe(el)
    document.addEventListener('visibilitychange',sync)
    reduce.addEventListener('change',sync)
    return ()=>{ observer.disconnect(); cancelAnimationFrame(frame); document.removeEventListener('visibilitychange',sync); reduce.removeEventListener('change',sync) }
  },[speed,paused])
  const mw=windPower(speed).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2})
  return <figure className="windprint">
    <div className="windprint__art">
      <canvas ref={sky} width="1440" height="960" aria-hidden="true" />
      <canvas ref={blades} width="1440" height="960" aria-hidden="true" />
      <Kwh id="home-hero" style={{ top:'32%', left:'44%' }}/>
      <button type="button" className="windprint__pause" disabled={speed<=3} onClick={()=>setPaused(!paused)}
        aria-label={t(paused?'Animer les pales':'Mettre les pales en pause')}>
        <span aria-hidden="true">{paused?'▶':'Ⅱ'}</span>
      </button>
    </div>
    <figcaption>
      <div className="windprint__control">
        <label htmlFor="wind-speed"><Icon name="wind" size={18}/> Vent <b>{speed} m/s</b></label>
        <input id="wind-speed" type="range" min="0" max="16" step="1" value={speed}
          aria-label={t('Vitesse du vent')} aria-valuetext={speed+' m/s'} onChange={e=>setSpeed(e.currentTarget.valueAsNumber)}/>
      </div>
      <div className="windprint__meter"><span>Puissance simulée</span><output htmlFor="wind-speed">{mw} MW</output></div>
    </figcaption>
    <div className="windprint__note">
      <details><summary>Modèle simplifié</summary>
        <p>Pour une éolienne fictive de 3 MW, la puissance est nulle jusqu’à 3 m/s, puis croît selon une courbe cubique jusqu’à 12 m/s. Elle reste à 3 MW jusqu’à la limite du curseur. La rotation est illustrative.</p>
      </details>
      <Link to="/projets/edf-ps-prediction-eolien#demo">Démo éolienne ↗</Link>
    </div>
  </figure>
}
