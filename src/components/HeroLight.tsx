import { useEffect, useRef } from 'react'
import { gsap, reduced } from '../lib/motion'

// ────────────────────────────────────────────────────────────────
//  Fond lumineux de l'accueil, écrit en WebGL (aucun service tiers).
//  Un ruban de lumière monte du bas vers le haut à droite, du bleu
//  au jaune en passant par le turquoise, avec un halo, un grain en
//  pointillé et quelques étincelles. Le pointeur crée des ondes.
//
//  Le canevas est transparent : la couleur papier de la page passe
//  au travers, jour comme nuit, et le ruban s'efface en descendant
//  sous la section suivante. Aucun bord, aucun cadre.
//
//  Sobriété : une seule boucle (gsap.ticker), pause hors écran et
//  onglet caché, résolution plafonnée, image fixe en mouvement réduit.
// ────────────────────────────────────────────────────────────────

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uFade;
uniform float uDpr;
uniform float uDark;
uniform float uBase;      // hauteur (0 à 1, depuis le bas) où naît le ruban
uniform float uMask;      // 1 : effacer le ruban sous uBase (mobile, texte pleine largeur)
uniform float uFoot;      // part basse du canevas qui déborde sous la section suivante
uniform vec4 uRip[5];     // x, y (0..1), instant de départ, force

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Palette du ruban, de la base (t = 0) au sommet (t = 1).
vec3 ramp(float t) {
  vec3 blue = vec3(0.0, 0.40, 1.0);
  vec3 teal = vec3(0.078, 0.71, 0.71);
  vec3 lime = vec3(0.55, 0.86, 0.30);
  vec3 gold = vec3(1.0, 0.757, 0.027);
  vec3 amber = vec3(1.0, 0.60, 0.10);
  vec3 c = mix(blue, teal, smoothstep(0.10, 0.46, t));
  c = mix(c, lime, smoothstep(0.42, 0.62, t) * 0.55);
  c = mix(c, gold, smoothstep(0.55, 0.80, t));
  c = mix(c, amber, smoothstep(0.86, 1.05, t) * 0.8);
  return c;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  float asp = uRes.x / uRes.y;

  // Zone utile : le hero. Le pied du canevas (uFoot) sert de fondu.
  float yh = (uv.y - uBase) / (1.0 - uBase);   // 0 à la base du ruban, 1 en haut
  float heroAsp = uRes.x / (uRes.y * (1.0 - uBase));

  // Ondes du pointeur : déplacement radial des coordonnées.
  vec2 q = vec2(uv.x, yh);
  for (int i = 0; i < 5; i++) {
    vec4 r = uRip[i];
    float age = uTime - r.z;
    if (r.w <= 0.0 || age < 0.0 || age > 3.2) continue;
    vec2 d = (vec2(uv.x, yh) - r.xy) * vec2(heroAsp, 1.0);
    float dist = length(d);
    float front = age * 0.42;
    float band = exp(-pow((dist - front) * 7.0, 2.0));
    float decay = exp(-age * 1.25) * r.w;
    vec2 dir = d / max(dist, 1e-4);
    q += dir / vec2(heroAsp, 1.0) * sin((dist - front) * 38.0) * band * decay * 0.022;
  }

  // Forme : x = x0 + A·y + B·y², définie aussi sous la base (y < 0),
  // donc le ruban continue sans cassure sous la section suivante.
  // Paysage : montée presque droite ; portrait : courbe plus creusée.
  float land = smoothstep(0.75, 1.45, heroAsp);
  float x0 = mix(0.06, 0.22, land);
  float A = mix(0.30, 0.74, land);
  float B = mix(0.66, 0.10, land);
  float yTop = 0.95;

  float t = clamp(q.y / yTop, 0.0, 1.1);
  float xc = x0 + A * q.y + B * q.y * q.y;
  float slope = A + 2.0 * B * q.y;

  // Ondulation lente du ruban.
  float tm = uTime;
  xc += 0.014 * sin(q.y * 3.6 + tm * 0.55) + 0.007 * sin(q.y * 8.5 - tm * 0.85);

  // Distance perpendiculaire approchée, en unités de hauteur.
  float s = slope * heroAsp;
  float d = (q.x - xc) * heroAsp / sqrt(1.0 + s * s);

  // Le ruban s'élargit un peu vers le haut.
  float w = mix(0.024, 0.046, smoothstep(0.0, 1.0, t)) * mix(0.5, 1.0, land);
  float core = exp(-pow(d / w, 2.0));
  float halo = exp(-pow(d / (w * 2.6), 2.0));
  float veil = exp(-pow(d / (w * 6.5), 2.0));

  // Brins fins qui s'écartent vers la base.
  float below = clamp(-q.y, 0.0, 1.0);
  float spread = (0.008 + 0.034 * pow(1.0 - smoothstep(-0.1, 0.7, q.y), 2.0) + 0.02 * below) * mix(0.6, 1.0, land);
  float strands = 0.0;
  for (int j = 0; j < 4; j++) {
    float o = (float(j) - 1.5) * spread + 0.004 * sin(q.y * 11.0 + float(j) * 1.7 + tm * 0.7);
    strands += exp(-pow((d - o) / (0.0038 * mix(0.7, 1.0, land)), 2.0));
  }
  strands *= 1.0 - smoothstep(0.30, 0.80, q.y);

  float a = core * 0.80 + halo * 0.26 + veil * 0.07 + strands * 0.45;

  // Grain en pointillé : plein au cœur, piqué de points sur les bords.
  vec2 cell = floor(frag / max(1.0, 1.25 * uDpr));
  float h = hash(cell);
  float dots = step(h, a * 1.25);
  a = mix(a, min(1.0, a * 1.6) * dots, 0.42);

  // Poussière lumineuse et étincelles autour du ruban.
  float h2 = hash(cell + 17.3);
  float near = exp(-pow(d / 0.11, 2.0));
  float speck = step(0.988, h2) * near * 0.28;
  float h3 = hash(floor(frag / max(1.0, 2.0 * uDpr)) + 91.7);
  float sparkle = step(0.9975, h3) * exp(-pow(d / 0.09, 2.0)) * (0.55 + 0.45 * sin(tm * 2.6 + h3 * 400.0));
  a += speck + sparkle;

  // Bords doux : fondu sous la section suivante, et sur le bord gauche.
  a *= smoothstep(0.0, uFoot + 0.22, uv.y);
  a *= smoothstep(-0.05, 0.10, uv.x);
  // Sur mobile, le texte occupe toute la largeur : le ruban s'arrête au-dessus.
  a *= mix(1.0, smoothstep(uBase - 0.02, uBase + 0.08, uv.y), uMask);
  a = clamp(a * uFade, 0.0, 1.0);

  vec3 col = ramp(t);
  col = mix(col, vec3(1.0), core * 0.18 + sparkle * 0.7);   // cœur un peu plus clair
  col *= mix(1.0, 1.12, uDark);
  gl_FragColor = vec4(col * a, a);
}
`

const FOOT = 0.26 // part du canevas qui déborde sous le hero (doit suivre le CSS)

export function HeroLight() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = ref.current
    if (!host) return
    // Canevas neuf à chaque montage : un contexte perdu ne se réutilise pas.
    const canvas = document.createElement('canvas')
    host.appendChild(canvas)
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' })
    if (!gl) { canvas.remove(); return }

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('HeroLight', gl.getShaderInfoLog(s))
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const u = (n: string) => gl.getUniformLocation(prog, n)
    const uRes = u('uRes'), uTime = u('uTime'), uFade = u('uFade'), uDpr = u('uDpr'), uDark = u('uDark'), uFoot = u('uFoot'), uRip = u('uRip')
    const uBase = u('uBase'), uMask = u('uMask')
    gl.uniform1f(uFoot, FOOT)
    let base = FOOT

    const still = reduced()
    const rips = new Float32Array(5 * 4)
    let ripI = 0
    let dpr = 1
    const t0 = performance.now()
    const now = () => (performance.now() - t0) / 1000
    let fade = still ? 1 : 0

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const r = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(r.width * dpr))
      canvas.height = Math.max(1, Math.round(r.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      // Sur écran étroit, le ruban naît au-dessus du bloc de texte du hero
      // (« Vous êtes », boutons) pour ne jamais passer derrière les mots.
      const narrow = r.width < 760
      const bar = host.closest('.hero')?.querySelector('.hero__bar')
      base = FOOT
      if (narrow && bar && r.height > 0) {
        const top = bar.getBoundingClientRect().top - r.top
        base = Math.min(0.85, Math.max(FOOT, 1 - (top - 12) / r.height))
      }
      gl.uniform1f(uBase, base)
      gl.uniform1f(uMask, narrow ? 1 : 0)
    }
    resize()
    const late = window.setTimeout(() => { resize(); if (reduced()) draw() }, 1500)

    const draw = () => {
      const t = still ? 12 : now()
      if (fade < 1) fade = Math.min(1, fade + 0.018)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, t)
      gl.uniform1f(uFade, fade * fade * (3 - 2 * fade))
      gl.uniform1f(uDpr, dpr)
      gl.uniform1f(uDark, document.documentElement.classList.contains('is-night') ? 1 : 0)
      gl.uniform4fv(uRip, rips)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    // Ondes : au déplacement du pointeur (espacées) et plus fortes au clic.
    let last = { x: -1e4, y: -1e4, t: 0 }
    const push = (cx: number, cy: number, force: number) => {
      const r = canvas.getBoundingClientRect()
      const heroH = r.height * (1 - base)
      const x = (cx - r.left) / r.width
      const y = 1 - (cy - r.top) / heroH
      if (x < 0 || x > 1 || y < 0 || y > 1) return
      rips.set([x, y, now(), force], ripI * 4)
      ripI = (ripI + 1) % 5
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const dt = performance.now() - last.t
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 70 || dt < 140) return
      last = { x: e.clientX, y: e.clientY, t: performance.now() }
      push(e.clientX, e.clientY, 0.55)
    }
    const onDown = (e: PointerEvent) => push(e.clientX, e.clientY, 1.4)

    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    const ro = new ResizeObserver(() => { resize(); if (still) draw() })
    ro.observe(canvas)

    const tick = () => { if (visible && !document.hidden) draw() }
    if (still) draw()
    else {
      gsap.ticker.add(tick)
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onDown, { passive: true })
    }
    // En mode nuit, redessiner l'image fixe.
    const onNight = () => { if (still) draw() }
    window.addEventListener('xt:night', onNight)

    return () => {
      window.clearTimeout(late)
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('xt:night', onNight)
      io.disconnect()
      ro.disconnect()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [])

  return <div ref={ref} className="hero__light" aria-hidden="true" />
}
