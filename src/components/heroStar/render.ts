// @ts-nocheck : rendu WebGL2 porté tel quel du prototype.
// ─────────────────────────────────────────────────────────────────
//  Version « réaliste » : une plaque photographique en négatif.
//  Les astronomes lisaient leurs plaques en négatif, étoiles sombres sur
//  fond clair. Ici chaque grain dépose une encre nette (profil d'étoile :
//  cœur net et ailes faibles, aigrettes pour les plus brillants). La même
//  encre, floutée à deux échelles, donne le halo puis la nébuleuse.
//  Le cœur n'a pas de bord : la densité suit 1/r, le halo devient
//  matière à mesure qu'elle monte.
// ─────────────────────────────────────────────────────────────────
import { HeroSim } from './sim'

export function mountStar(cv, host, ticker) {
  const S = HeroSim({ count: (W, H, small) => Math.round(Math.min(52000, Math.max(small ? 26000 : 18000, W * H / 12))) })
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false })
  // Sans WebGL2, le hero reste sur le papier de la page.
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return () => {}

  const QUAD_VS = `#version 300 es
in vec2 aP; out vec2 vUv; void main(){ vUv = aP * 0.5 + 0.5; gl_Position = vec4(aP, 0.0, 1.0); }`

  const PT_VS = `#version 300 es
precision highp float;
in vec4 aD;   // x, y, engagement*100 + vitesse, cœur
in vec4 aS;   // teinte (+1 : mauvais grain), diamètre, opacité, scintillement (+2 : aigrettes)
uniform vec2 uRes; uniform float uDpr, uTime;
out vec3 vCol; out float vTau; out float vR; out float vBox; out float vSpike;
vec3 pal(float t){
  vec3 a = vec3(0.12, 0.24, 0.82), b = vec3(0.20, 0.44, 0.98), c = vec3(0.02, 0.55, 0.62), d = vec3(0.00, 0.58, 0.44);
  return t < 0.33 ? mix(a, b, t / 0.33) : t < 0.66 ? mix(b, c, (t - 0.33) / 0.33) : mix(c, d, (t - 0.66) / 0.34);
}
vec3 palBad(float t){
  vec3 a = vec3(0.84, 0.10, 0.14), b = vec3(0.95, 0.32, 0.10), c = vec3(0.98, 0.52, 0.04), d = vec3(0.95, 0.74, 0.02);
  return t < 0.33 ? mix(a, b, t / 0.33) : t < 0.66 ? mix(b, c, (t - 0.33) / 0.33) : mix(c, d, (t - 0.66) / 0.34);
}
void main(){
  bool bad = aS.x >= 1.0;
  float hue = bad ? aS.x - 1.0 : aS.x;
  float eng = floor(aD.z) / 100.0, sp = fract(aD.z), core = aD.w;
  vec3 c = bad ? palBad(hue) : pal(hue);
  if (!bad) {
    c = mix(mix(c, vec3(0.52, 0.58, 0.72), 0.12), c, eng);                 // au repos, un peu éteint
    c = mix(c, vec3(0.10, 0.22, 0.86), eng * (1.0 - core) * 0.25);         // la périphérie du cœur tire au bleu profond
    c = mix(c, vec3(0.00, 0.50, 0.44), core * 0.8);                        // le centre vire au vert profond
    c = mix(c, min(c * 1.3 + 0.1, 1.0), sp * 0.6);                         // la matière qui tombe s'échauffe
  }
  vCol = c;
  float spike = aS.w >= 1.5 ? 1.0 : 0.0;
  float tw = aS.w - 2.0 * spike;
  float twk = 1.0 - tw * 0.45 * (0.5 + 0.5 * sin(uTime * (0.7 + 2.6 * tw) + hue * 40.0));
  vTau = aS.z * twk * mix(1.3, 1.9, eng) * (bad ? 1.0 + hue * 0.6 : 1.0);   // le jaune, plus clair, reçoit plus d'encre
  vSpike = spike * (0.6 + 0.4 * sin(uTime * 1.1 + hue * 30.0));
  vR = max(0.5, aS.y * 0.5 * uDpr);
  float ext = spike > 0.5 ? 9.0 * uDpr : vR * 3.0 + 1.5;
  vBox = ceil(2.0 * ext) + 2.0;
  gl_PointSize = vBox;
  gl_Position = vec4(aD.x / uRes.x * 2.0 - 1.0, 1.0 - aD.y / uRes.y * 2.0, 0.0, 1.0);
}`
  const PT_FS = `#version 300 es
precision highp float;
in vec3 vCol; in float vTau; in float vR; in float vBox; in float vSpike; out vec4 o;
void main(){
  vec2 q = (gl_PointCoord - 0.5) * vBox;
  float d = length(q);
  // Profil d'étoile : disque net anticrénelé, ailes douces (type Moffat) très faibles.
  float cov = clamp(vR + 0.5 - d, 0.0, 1.0) * min(1.0, vR * 2.0);
  float x = d / max(vR, 0.6);
  float wing = 0.10 * pow(1.0 + x * x, -2.5);
  float k = cov + (1.0 - cov) * wing;
  if (vSpike > 0.0) {
    vec2 a = abs(q); float L = vBox * 0.5;
    k += vSpike * 0.45 * (exp(-a.y * a.y * 1.2) * pow(max(0.0, 1.0 - a.x / L), 2.2) + exp(-a.x * a.x * 1.2) * pow(max(0.0, 1.0 - a.y / L), 2.2));
  }
  float t = vTau * k;
  if (t < 0.001) discard;
  o = vec4(vCol * t, t);
}`

  // Réduction 4×4 (quatre lectures bilinéaires).
  const DOWN_FS = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uSrc; uniform vec2 uPx; out vec4 o;
void main(){
  o = 0.25 * (texture(uSrc, vUv + uPx * vec2(-1.0, -1.0)) + texture(uSrc, vUv + uPx * vec2(1.0, -1.0))
            + texture(uSrc, vUv + uPx * vec2(-1.0, 1.0)) + texture(uSrc, vUv + uPx * vec2(1.0, 1.0)));
}`
  const BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uSrc; uniform vec2 uDir; out vec4 o;
void main(){
  float w[5] = float[](0.2270, 0.1946, 0.1216, 0.0541, 0.0162);
  vec4 c = texture(uSrc, vUv) * w[0];
  for (int i = 1; i < 5; i++) { c += texture(uSrc, vUv + uDir * float(i)) * w[i]; c += texture(uSrc, vUv - uDir * float(i)) * w[i]; }
  o = c;
}`
  const COMP_FS = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uAcc, uG1, uG2; uniform vec2 uRes; uniform float uTime, uK1, uB1, uK2, uNight; out vec4 o;
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  // Papier : légèrement bleuté en haut, presque blanc en bas, où la page continue.
  vec3 col = mix(vec3(0.933, 0.945, 0.965), vec3(0.984, 0.984, 0.980), smoothstep(0.0, 0.88, uv.y));
  col *= 1.0 - 0.035 * smoothstep(0.5, 1.2, length((uv - vec2(0.5, 0.3)) * vec2(uRes.x / uRes.y * 0.6, 1.0)));
  vec4 a = texture(uAcc, vUv), g1 = texture(uG1, vUv), g2 = texture(uG2, vUv);
  // Nébuleuse : l'encre de tous les grains, très floue.
  float h2 = 1.0 - exp(-g2.a * uK2);
  col = mix(col, mix(col, g2.rgb / max(g2.a, 1e-5), 0.6), h2 * 0.3);
  // Halo : il n'apparaît qu'au-dessus de la densité moyenne et devient matière en montant.
  float h1 = 1.0 - exp(-max(0.0, g1.a - uB1) * uK1);
  vec3 c1 = g1.rgb / max(g1.a, 1e-5);
  col = mix(col, c1, h1 * 0.62);
  // Grains nets.
  float ink = 1.0 - exp(-a.a);
  col = mix(col, a.rgb / max(a.a, 1e-5), ink);
  // Cœur lumineux : là où la matière est la plus dense, la lumière perce.
  float heart = smoothstep(0.85, 1.0, h1);
  col = mix(col, mix(c1, vec3(0.30, 0.82, 0.70), 0.35), heart * 0.3);
  // Le mélange du bleu et du vert ternit : on rend de la saturation là où la matière est dense.
  float lum = dot(col, vec3(0.3, 0.59, 0.11));
  col = clamp(mix(vec3(lum), col, 1.0 + 0.45 * max(h1, ink * 0.5)), 0.0, 1.0);
  // Nuit : la plaque passe en positif, la lumière s'inverse, les teintes restent.
  if (uNight > 0.5) { float l = dot(col, vec3(0.3, 0.59, 0.11)); col = clamp(col - l + (1.0 - l) * 0.95, 0.0, 1.0); }
  // Grain de plaque et tramage.
  col += (hash(floor(gl_FragCoord.xy) + floor(uTime * 24.0) * vec2(17.0, 59.0)) - 0.5) * 0.022;
  col += (hash(gl_FragCoord.xy * 1.37 + 3.7) - 0.5) / 255.0;
  o = vec4(col, 1.0);
}`

  const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x }
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, v)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p }
  const loc = (p, n) => Object.fromEntries(n.map((k) => [k, gl.getUniformLocation(p, k)]))
  const pPt = prog(PT_VS, PT_FS), pDown = prog(QUAD_VS, DOWN_FS), pBlur = prog(QUAD_VS, BLUR_FS), pComp = prog(QUAD_VS, COMP_FS)
  const uPt = loc(pPt, ['uRes', 'uDpr', 'uTime'])
  const uDn = loc(pDown, ['uSrc', 'uPx'])
  const uBl = loc(pBlur, ['uSrc', 'uDir'])
  const uCo = loc(pComp, ['uAcc', 'uG1', 'uG2', 'uRes', 'uTime', 'uK1', 'uB1', 'uK2', 'uNight'])

  const qVao = gl.createVertexArray(); gl.bindVertexArray(qVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  function target(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return { t, f, w, h }
  }
  let T = []
  let acc, q4, q4b, q16, q16b
  const ptVao = gl.createVertexArray(), dynBuf = gl.createBuffer(), stBuf = gl.createBuffer()
  let dyn, dpr = 1, W = 1, H = 1

  function resize() {
    W = document.documentElement.clientWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2)
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
    S.resize(W, H)
    T.forEach((x) => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f) })
    const fw = cv.width, fh = cv.height, d4 = (n) => Math.max(2, Math.round(n / 4)), d16 = (n) => Math.max(2, Math.round(n / 16))
    acc = target(fw, fh); q4 = target(d4(fw), d4(fh)); q4b = target(d4(fw), d4(fh)); q16 = target(d16(fw), d16(fh)); q16b = target(d16(fw), d16(fh))
    T = [acc, q4, q4b, q16, q16b]
    const N = S.N
    dyn = new Float32Array(N * 4)
    const st = new Float32Array(N * 4)
    for (let i = 0; i < N; i++) {
      st[i * 4] = S.hue[i] + (S.red[i] ? 1 : 0); st[i * 4 + 1] = S.dia[i]; st[i * 4 + 2] = S.alpha[i]; st[i * 4 + 3] = S.tw[i] + (S.spark[i] ? 2 : 0)
    }
    gl.bindVertexArray(ptVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, dyn.byteLength, gl.DYNAMIC_DRAW)
    const aD = gl.getAttribLocation(pPt, 'aD'); gl.enableVertexAttribArray(aD); gl.vertexAttribPointer(aD, 4, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, stBuf); gl.bufferData(gl.ARRAY_BUFFER, st, gl.STATIC_DRAW)
    const aS = gl.getAttribLocation(pPt, 'aS'); gl.enableVertexAttribArray(aS); gl.vertexAttribPointer(aS, 4, gl.FLOAT, false, 0, 0)
  }
  resize()
  // Sur téléphone, la barre d'adresse change la hauteur en défilant : on l'ignore.
  let rt
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (document.documentElement.clientWidth !== W || Math.abs(innerHeight - H) > 160) resize() }, 150) }
  addEventListener('resize', onResize)
  // Passage jour/nuit : on redessine tout de suite (utile pour l'image fixe).
  const onNight = () => requestAnimationFrame(() => draw(0))
  addEventListener('xt:night', onNight)
  S.bind(host, cv)

  const into = (x) => { gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); gl.viewport(0, 0, x.w, x.h) }
  const quad = () => gl.drawArrays(gl.TRIANGLES, 0, 3)
  function blur(a, b, s) {
    gl.useProgram(pBlur); gl.uniform1i(uBl.uSrc, 0)
    for (let k = 0; k < 2; k++) {
      into(b); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform2f(uBl.uDir, s / a.w, 0); quad()
      into(a); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.uniform2f(uBl.uDir, 0, s / a.h); quad()
    }
  }
  let shown = false
  function draw() {
    const N = S.N, px = S.px, py = S.py, eng = S.eng, core = S.core, spd = S.spd
    for (let i = 0; i < N; i++) {
      const o = i * 4
      dyn[o] = px[i]; dyn[o + 1] = py[i]; dyn[o + 2] = Math.round(eng[i] * 100) + Math.min(0.99, spd[i]); dyn[o + 3] = core[i]
    }
    // 1. Encre des grains, pleine résolution
    gl.bindVertexArray(ptVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn)
    into(acc); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE)
    gl.useProgram(pPt); gl.uniform2f(uPt.uRes, W, H); gl.uniform1f(uPt.uDpr, dpr); gl.uniform1f(uPt.uTime, S.now)
    gl.drawArrays(gl.POINTS, 0, N)
    gl.disable(gl.BLEND)
    // 2. Pyramide : 1/4 (halo, ~14 px CSS) puis 1/16 (nébuleuse, ~60 px CSS)
    gl.bindVertexArray(qVao); gl.activeTexture(gl.TEXTURE0)
    gl.useProgram(pDown); gl.uniform1i(uDn.uSrc, 0)
    into(q4); gl.bindTexture(gl.TEXTURE_2D, acc.t); gl.uniform2f(uDn.uPx, 1 / acc.w, 1 / acc.h); quad()
    into(q16); gl.bindTexture(gl.TEXTURE_2D, q4.t); gl.uniform2f(uDn.uPx, 1 / q4.w, 1 / q4.h); quad()
    blur(q4, q4b, 14 / (2.47 * 4 / dpr))
    blur(q16, q16b, 60 / (2.47 * 16 / dpr))
    // 3. Composition sur le papier
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height)
    gl.useProgram(pComp)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, acc.t)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q4.t)
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, q16.t)
    gl.uniform1i(uCo.uAcc, 0); gl.uniform1i(uCo.uG1, 1); gl.uniform1i(uCo.uG2, 2)
    gl.uniform2f(uCo.uRes, W, H); gl.uniform1f(uCo.uTime, S.now); gl.uniform1f(uCo.uNight, document.documentElement.classList.contains('is-night') ? 1 : 0)
    // Densité d'encre moyenne par pixel : sert de référence pour le halo et la nébuleuse.
    const mean = N / (W * H * dpr * dpr) * 1.4
    gl.uniform1f(uCo.uB1, mean * 3.0); gl.uniform1f(uCo.uK1, 0.9 / mean / 6); gl.uniform1f(uCo.uK2, 0.6 / mean)
    quad()
    gl.activeTexture(gl.TEXTURE0)
    if (!shown) { shown = true; requestAnimationFrame(() => cv.classList.add('on')) }
  }
  S.loop(draw, ticker)
  return () => {
    S.destroy(); removeEventListener('resize', onResize); removeEventListener('xt:night', onNight); clearTimeout(rt)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

