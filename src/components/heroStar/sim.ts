// @ts-nocheck : moteur numérique porté tel quel du prototype, typé par ses appels.
// ─────────────────────────────────────────────────────────────────
//  Moteur de l'étoile de données (accueil) : des grains de données dans un
//  nuage, comme du gaz interstellaire.
//
//  Ce qui vient de l'astronomie :
//  · le nuage est fait de filaments, de nœuds (les « hubs ») et de vides ;
//  · une étoile naît d'un cœur dont la densité décroît doucement vers
//    l'extérieur (pas de bord) : ici, densité de surface en 1/r ;
//  · l'effondrement commence au centre et gagne l'extérieur ; la
//    matière tombe en spirale, en courants (« streamers »).
//  Les mauvaises données (rouges, jaunes) ne tombent jamais : elles
//  sont même repoussées hors du cœur.
//
//  Le rendu est dans render.ts, qui lit ces tableaux et dessine.
// ─────────────────────────────────────────────────────────────────
const rnd = Math.random
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v) }
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const hh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf); return (hh(xi, yi) * (1 - u) + hh(xi + 1, yi) * u) * (1 - w) + (hh(xi, yi + 1) * (1 - u) + hh(xi + 1, yi + 1) * u) * w }
const fbm = (x, y) => 0.55 * vn(x, y) + 0.28 * vn(x * 2.1 + 3.1, y * 2.1 + 1.7) + 0.17 * vn(x * 4.3 + 7.7, y * 4.3 + 2.9)

export function HeroSim(opt) {
  const S = { N: 0, W: 1, H: 1, now: 0, small: false, fbm, sstep }
  const ball = S.ball = { x: 0, y: 0, on: false, t0: 0, R: 1 }
  const att = S.att = { x: 0, y: 0, k: 0 }
  const ptr = { x: -1e4, y: -1e4, has: false, last: -1e9 }
  const seed = rnd() * 50
  let knots = [], down = null
  let hx, hy, vx, vy, sx, sy, sth, sr, ox, oy, thr, delay, hold, lag

  // Fondu vertical : le nuage occupe le haut et s'éteint vers le bas, où la page continue.
  const fade = (y) => (1 - sstep(0.34, 0.86, y)) * (0.55 + 0.45 * (1 - y))

  function place(i, bad) {
    const asp = S.W / S.H, kind = rnd()
    let x = 0, y = 0
    for (let t = 0; t < 90; t++) {
      x = rnd(); y = rnd()
      let p
      if (bad) p = (0.25 + 0.75 * fbm(x * 2 * asp + seed + 30, y * 2)) * (1 - sstep(0.12, 0.62, y))   // les mauvaises : diffuses, surtout en haut
      else if (kind < 0.42) { const n = fbm(x * 2.3 * asp + seed, y * 2.3 + 5), r = 1 - Math.abs(2 * n - 1); p = Math.pow(r, 10) * 1.2 }
      else if (kind < 0.62) { const k = knots[(rnd() * knots.length) | 0]; x = k.x + gauss() * k.s / S.W; y = k.y + gauss() * k.s / S.H; p = 1 }
      else if (kind < 0.86) p = Math.pow(fbm(x * 1.7 * asp + seed + 4, y * 1.7), 4) * 5
      else p = 0.45
      p *= fade(y)
      if (rnd() < p) break
    }
    hx[i] = x * (S.W + 40) - 20; hy[i] = y * (S.H + 40) - 20
  }

  S.resize = (W, H) => {
    S.W = W; S.H = H; S.small = W < 760
    const N = S.N = opt.count(W, H, S.small)
    ball.R = S.small ? Math.min(W * 0.2, H * 0.11) : Math.min(W * 0.085, H * 0.13)
    knots = Array.from({ length: 9 }, () => ({ x: 0.04 + rnd() * 0.92, y: 0.04 + Math.pow(rnd(), 1.4) * 0.5, s: 14 + rnd() * 80 }))
    const F = () => new Float32Array(N)
    S.px = F(); S.py = F(); S.eng = F(); S.core = F(); S.spd = F()
    S.hue = F(); S.dia = F(); S.alpha = F(); S.tw = F()
    S.red = new Uint8Array(N); S.spark = new Uint8Array(N)
    hx = F(); hy = F(); vx = F(); vy = F(); sx = F(); sy = F(); sth = F(); sr = F(); ox = F(); oy = F(); thr = F(); delay = F(); hold = F(); lag = F()
    for (let i = 0; i < N; i++) {
      const bad = rnd() < 0.055
      S.red[i] = bad ? 1 : 0
      place(i, bad)
      S.px[i] = hx[i]; S.py[i] = hy[i]
      // Cœur : densité de surface en exp(-r/a)/r. Très dense au centre, puis une traîne
      // continue, sans bord ni couronne (95 % des grains dans 1,7 R).
      const a = rnd() * 6.2832
      const r = -0.5 * Math.log(1 - rnd() * 0.996)
      sr[i] = r; sth[i] = a
      sx[i] = Math.cos(a) * r; sy[i] = Math.sin(a) * r * 0.9
      const a2 = rnd() * 6.2832, r2 = -0.5 * Math.log(1 - rnd() * 0.995)
      ox[i] = Math.cos(a2) * r2; oy[i] = Math.sin(a2) * r2
      thr[i] = rnd()
      lag[i] = Math.pow(rnd(), 0.7)   // inertie propre : les plus lents forment la traîne
      const q = rnd()
      let dia = q < 0.72 ? 0.5 + rnd() * 0.6 : q < 0.95 ? 1.1 + rnd() * 0.8 : q < 0.995 ? 1.9 + rnd() * 0.9 : 2.8 + rnd() * 0.9
      let al = dia < 1.1 ? 0.3 + rnd() * 0.42 : dia < 1.9 ? 0.2 + rnd() * 0.28 : dia < 2.8 ? 0.13 + rnd() * 0.13 : 0.08 + rnd() * 0.08
      if (bad) { dia *= 1.45; al = Math.min(0.85, al * 1.15) }
      S.dia[i] = dia; S.alpha[i] = al
      const u = hx[i] / W, v = hy[i] / H
      S.hue[i] = bad
        ? Math.min(0.999, Math.max(0, (rnd() < 0.36 ? 0.05 : rnd() < 0.55 ? 0.5 : 0.92) + (rnd() - 0.5) * 0.22))   // rouge, orange ou jaune
        : Math.min(0.999, Math.max(0, (fbm(u * 1.4 + seed + 9, v * 1.4 + 3) - 0.5) * 2.6 + 0.5 + (rnd() - 0.5) * 0.35))
      S.tw[i] = rnd() < 0.3 ? rnd() : 0
      S.spark[i] = rnd() < 0.0035 && dia > 1.1 ? 1 : 0
    }
    ball.on = false
    att.x = W * 0.7; att.y = H * 0.3; att.k = 0
  }

  S.click = (x, y) => {
    const R = ball.R
    // Une étoile existe : tout clic la disperse, où qu'il tombe.
    if (ball.on) { burst(); return }
    ball.x = Math.min(S.W - R * 1.2, Math.max(R * 1.2, x)); ball.y = Math.min(S.H - R * 1.2, Math.max(R * 1.2, y))
    ball.on = true; ball.t0 = S.now
    hold.fill(0)
    const far = Math.hypot(S.W, S.H)
    // De l'intérieur vers l'extérieur : les grains proches tombent d'abord.
    for (let i = 0; i < S.N; i++) delay[i] = Math.hypot(S.px[i] - x, S.py[i] - y) / far * 1.5 + rnd() * 0.5
  }
  function burst() {
    ball.on = false
    for (let i = 0; i < S.N; i++) {
      if (S.red[i]) continue
      const dx = S.px[i] - ball.x, dy = S.py[i] - ball.y, d = Math.hypot(dx, dy) || 1
      const s = 240 + 720 * Math.pow(rnd(), 1.5)
      vx[i] += dx / d * s - dy / d * s * 0.25 + gauss() * 80; vy[i] += dy / d * s + dx / d * s * 0.25 + gauss() * 80
    }
  }

  // Tout ce qui s'abonne est noté ici, pour tout retirer quand la page change.
  const offs = []
  const on = (t, k, f, o) => { t.addEventListener(k, f, o); offs.push(() => t.removeEventListener(k, f, o)) }
  S.bind = (host, el) => {
    // Les gestes sont lus sur toute la section ; les coordonnées restent celles du canevas.
    const at = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    const ui = (e) => e.target instanceof Element && !!e.target.closest('a,button,input,select,textarea,label,[role=button],[role=tab]')
    on(host, 'pointermove', (e) => { const q = at(e); ptr.x = q.x; ptr.y = q.y; ptr.has = true; ptr.last = S.now })
    on(host, 'pointerleave', () => { ptr.has = false })
    on(host, 'pointerdown', (e) => { if (ui(e)) return; const q = at(e); down = { x: q.x, y: q.y, t: S.now }; ptr.x = q.x; ptr.y = q.y; ptr.has = true; ptr.last = S.now })
    on(window, 'pointercancel', () => { down = null; ptr.has = false })
    on(window, 'pointerup', (e) => {
      if (!down) return
      const q = at(e)
      const tap = Math.hypot(q.x - down.x, q.y - down.y) < 10 && S.now - down.t < 0.6
      down = null
      if (e.pointerType !== 'mouse') ptr.has = false
      if (tap) S.click(q.x, q.y)
    })
    // Hors de l'écran, on ne calcule plus rien.
    const io = new IntersectionObserver((es) => { S.off = !es[0].isIntersecting })
    io.observe(el); offs.push(() => io.disconnect())
    on(el, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.click(ball.on ? ball.x : S.W * 0.66, ball.on ? ball.y : S.H * 0.3) } })
  }

  S.step = (dt) => {
    S.now += dt
    const now = S.now, W = S.W, H = S.H, R = ball.R
    const idle = !ptr.has || now - ptr.last > 3.5
    let tx = ptr.x, ty = ptr.y
    if (idle) {
      const t = now * 0.11
      tx = S.small ? W * (0.5 + 0.22 * Math.sin(t * 1.3)) : W * (0.66 + 0.16 * Math.sin(t))
      ty = S.small ? H * (0.22 + 0.05 * Math.sin(t * 1.7 + 1)) : H * (0.28 + 0.09 * Math.sin(t * 1.6 + 1))
    }
    const ax0 = att.x, ay0 = att.y
    const f = 1 - Math.exp(-dt * (idle ? 1.2 : 30))
    att.x += (tx - att.x) * f; att.y += (ty - att.y) * f
    const spd = Math.hypot(att.x - ax0, att.y - ay0) / Math.max(dt, 1e-3)
    // La gravité du pointeur prend tout de suite, même en mouvement.
    const want = ball.on ? 0 : (idle ? 0.7 : 1) / (1 + spd / 5000)
    att.k += (want - att.k) * (1 - Math.exp(-dt * (want > att.k ? 6 : 2.5)))

    const reach = S.small ? 190 : 300, core = S.small ? 30 : 42
    const since = now - ball.t0, wob = now * 0.6
    const px = S.px, py = S.py, eng = S.eng, cor = S.core, sp = S.spd, red = S.red, dia = S.dia
    for (let i = 0; i < S.N; i++) {
      const amp = 4 + dia[i] * 2.5, p = thr[i] * 6.2832
      let gx = hx[i] + Math.sin(now * 0.19 + p) * amp, gy = hy[i] + Math.cos(now * 0.15 + p * 1.3) * amp
      let m = 0, c0 = 0, kS = 10, damp = 3.6, swirl = 0, cx = 0, cy = 0
      if (red[i]) {
        if (att.k > 0.01) {
          const dx = gx - att.x, dy = gy - att.y, d = Math.hypot(dx, dy) || 1
          if (d < reach) { const push = Math.pow(1 - d / reach, 2) * 34 * att.k; gx += dx / d * push; gy += dy / d * push }
        }
        if (ball.on) {
          // Le cœur rejette les mauvaises données vers sa périphérie.
          const dx = gx - ball.x, dy = gy - ball.y, d = Math.hypot(dx, dy) || 1, Rr = R * 2.2
          if (d < Rr) { const push = Math.pow(1 - d / Rr, 1.5) * R * 0.9 * Math.min(1, since / 2); gx += dx / d * push; gy += dy / d * push }
        }
      } else if (ball.on && since > delay[i]) {
        // Pendant la chute, le bord ondule un peu ; une fois l'astre formé, il se fige.
        const th = sth[i], live = 1 - sstep(2.2, 5, since - delay[i])
        const k = 1 + live * (0.05 * Math.sin(3 * th + wob) + 0.035 * Math.sin(5 * th - wob * 1.3 + 1.3) + 0.03 * Math.sin(2 * th + wob * 0.6))
        const j = 0.4 + 1.1 * live
        gx = ball.x + sx[i] * R * k + Math.sin(now * 0.9 + p) * j
        gy = ball.y + sy[i] * R * k + Math.cos(now * 0.7 + p) * j
        const ramp = Math.min(1, (since - delay[i]) / 1.6)
        m = 1; c0 = Math.exp(-sr[i] * 2.6)
        kS = 1.2 + 6.8 * ramp * ramp; damp = 2.4 + 2.2 * ramp; swirl = 0.9; cx = ball.x; cy = ball.y
      } else {
        // Le pointeur capte les grains qu'il frôle et les garde un moment :
        // ils le suivent, chacun avec sa propre inertie, ce qui dessine un sillage.
        let c = 0
        if (att.k > 0.01) {
          const d = Math.hypot(gx - att.x, gy - att.y)
          if (d < reach) c = sstep(0, 1, (Math.pow(1 - d / reach, 1.2) * att.k - thr[i] * 0.35) / 0.16)
        }
        const h = hold[i] = Math.max(c, hold[i] - dt * 0.7)
        if (h > 0) {
          const br = 1 + 0.08 * Math.sin(now * 0.8 + p)
          gx += (att.x + ox[i] * core * br - gx) * h
          gy += (att.y + oy[i] * core * br - gy) * h
          m = h; c0 = h * Math.exp(-Math.hypot(ox[i], oy[i]) * 2.2) * 0.6
          kS = 7 + 30 * lag[i]; damp = Math.sqrt(kS) * 1.15; swirl = 0.1; cx = att.x; cy = att.y
        }
      }
      const ex = gx - px[i], ey = gy - py[i]
      let fx = ex * kS, fy = ey * kS
      if (swirl) {
        // Chute en spirale : poussée tangentielle qui s'éteint à l'arrivée.
        const rx = px[i] - cx, ry = py[i] - cy, rl = Math.hypot(rx, ry) || 1
        const mag = Math.hypot(ex, ey) * kS * swirl * 0.45
        fx += -ry / rl * mag; fy += rx / rl * mag
      }
      vx[i] += (fx - vx[i] * damp) * dt
      vy[i] += (fy - vy[i] * damp) * dt
      px[i] += vx[i] * dt; py[i] += vy[i] * dt
      eng[i] += (m - eng[i]) * (1 - Math.exp(-dt * (m > eng[i] ? 2.5 : 1.1)))
      cor[i] += (c0 - cor[i]) * (1 - Math.exp(-dt * 1.5))
      sp[i] = Math.min(1, Math.hypot(vx[i], vy[i]) / 650)
    }
  }

  // Boucle : celle du site (gsap.ticker), suspendue hors écran et onglet caché.
  // En mouvement réduit, une image fixe, recalculée après chaque geste.
  S.loop = (draw, ticker) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (calm) {
      const still = () => { for (let j = 0; j < 300; j++) S.step(1 / 60); draw(0) }
      still()
      const again = () => requestAnimationFrame(still)
      on(window, 'pointerup', again); on(window, 'keydown', again)
      return
    }
    let prev = performance.now()
    const frame = () => {
      const ms = performance.now()
      if (S.off || document.hidden) { prev = ms; return }
      const dt = Math.min(1 / 30, Math.max(0, (ms - prev) / 1000)); prev = ms
      S.step(dt)
      draw(dt)
    }
    ticker.add(frame); offs.push(() => ticker.remove(frame))
  }
  S.destroy = () => { offs.splice(0).forEach((f) => f()) }
  return S
}
