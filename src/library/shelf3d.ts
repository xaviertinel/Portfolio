// L'étagère en 3D. Le livre choisi quitte sa place et vient se poser dans la fiche.
// Changement de thème : le livre remonte à sa place, les autres sortent par les côtés, les nouveaux arrivent.
import * as THREE from 'three'
import { books, type Book } from '../data/books'
import { couvertures, type Habit } from '../data/couvertures'
import { reduced } from '../lib/motion'
import { disposeAll, loadTexture, makeBook, pagesTexture } from './book3d'

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }
/** Hasard stable : le même livre penche toujours de la même façon. */
const rnd = (s: string, n: string) => ((hash(s + n) >>> 5) % 1000) / 1000
const BASE = import.meta.env.BASE_URL + 'livres/'

type Item = { b: Book; d: Habit; piv: THREE.Group; g: THREE.Group; on: boolean; side: number; speed: number; tx: number; tz: number; lean: number; x: number; y: number; z: number; ry: number; rz: number; s: number; hov: number; c: number }
export type Shelf = { choose: (b: Book | null) => void; filter: (l: Book[]) => Promise<boolean>; resize: () => void; destroy: () => void }

export async function createShelf(cv: HTMLCanvasElement, slotEl: HTMLElement, first: Book, onPick: (b: Book | null) => void, alive: () => boolean): Promise<Shelf | null> {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true })
  renderer.setClearColor(0x000000, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const still = reduced()
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 900), row = new THREE.Group()
  scene.add(row, new THREE.HemisphereLight('#ffffff', '#dcd6ca', 2.3))
  const sun = new THREE.DirectionalLight('#ffffff', 1.45)
  sun.position.set(-30, 62, 70); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.06
  Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 50, bottom: -20, far: 260 })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 60), new THREE.ShadowMaterial({ opacity: 0.24 }))
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.02, -8); floor.receiveShadow = true
  scene.add(sun, floor)

  const pages = pagesTexture()
  let items: Item[]
  try {
    items = await Promise.all(books.map(async (b): Promise<Item> => {
      const d = couvertures[b.titre], { group, setCover } = makeBook(b, d, await loadTexture(`${BASE}${d.img}-dos.webp`), pages), piv = new THREE.Group()
      piv.add(group); row.add(piv)
      loadTexture(`${BASE}${d.img}.webp`).then((t) => { setCover(t); wake() }).catch(() => {})
      const it: Item = { b, d, piv, g: group, on: true, side: 1, speed: 0.85 + rnd(b.titre, 'v') * 0.35, tx: 0, tz: 0, lean: 0, x: 0, y: 0, z: 0, ry: 0, rz: 0, s: 1, hov: 0, c: 0 }
      group.traverse((q) => { q.userData.it = it })
      return it
    }))
  } catch (e) { disposeAll(scene); renderer.dispose(); throw e }
  if (!alive()) { disposeAll(scene); renderer.dispose(); return null }

  let list = items, cur: Item | null = items.find((i) => i.b === first) ?? null, hover: Item | null = null
  let scroll = 0, vel = 0, total = 0, W = 1, H = 1, wpp = 0.1, off = 0, dist = 100, turn = 0
  let slot = { left: 0, top: 0, width: 1, height: 1 }
  let drag: { x0: number; s: number; it: Item | null; moved: boolean; t: number; lx: number; y0: number; ly: number; touch: boolean; page: boolean } | null = null
  const eye = 34

  // Rendu à la demande : la boucle s'arrête quand plus rien ne bouge.
  let raf = 0, until = 0, moving = false, last = performance.now(), dead = false
  function wake(ms = 2600) { until = Math.max(until, performance.now() + ms); if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(loop) } }
  function loop(now: number) { raf = 0; frame(now); if (now < until || drag || moving) raf = requestAnimationFrame(loop) }

  function layout() {
    let x = 0
    for (const it of items) it.on = list.includes(it)
    for (const it of list) {
      it.lean = rnd(it.b.titre, 'l') > 0.88 && list.length > 6 ? 0.05 : 0
      it.tx = x + it.d.t / 2 + (it.lean ? 1.1 : 0); it.tz = rnd(it.b.titre, 'z') - 0.5
      x += it.d.t + 0.14 + (it.lean ? 1.5 : 0)
    }
    total = x
  }
  layout()
  const full = total
  const span = () => Math.max(0, (total - W * wpp) / 2 + 3)
  const clamp = () => { const m = span(); scroll = Math.max(-m, Math.min(m, scroll)) }
  function resize() {
    const box = cv.getBoundingClientRect(), s = slotEl.getBoundingClientRect()
    W = Math.max(1, box.width); H = Math.max(1, box.height); slot = { left: s.left - box.left, top: s.top - box.top, width: s.width, height: s.height }
    const phone = W < 641
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 2 : 1.75)); renderer.setSize(W, H, false)
    const band = Math.max(100, slot.top - (phone ? 28 : 40)), base = slot.top - (phone ? 14 : 22)
    wpp = 31 / band
    if (!phone) wpp = Math.max(wpp, Math.min(wpp * 1.35, (full + 12) / W))
    cam.aspect = W / H; dist = (H * wpp / 2) / Math.tan(cam.fov * Math.PI / 360); off = H / 2 + eye / wpp - base
    cam.position.set(0, eye, dist); cam.setViewOffset(W, H, 0, off, W, H); clamp(); wake(900)
  }
  /** Place du livre choisi dans la fiche, ramenée dans la scène. */
  function stage(it: Item) {
    const z = 34, k = wpp * (dist - z) / dist, s = Math.min(slot.height * k / it.d.h, slot.width * k / (it.d.l * 0.98)) * 0.96
    return { x: (slot.left + slot.width / 2 - W / 2) * k, y: eye + (H / 2 - off - slot.top - slot.height / 2) * k - it.d.h * s / 2, z, s }
  }
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    const q = still ? 1 : 1 - Math.exp(-dt * 6.5), fast = still ? 1 : 1 - Math.exp(-dt * 11), half = W * wpp / 2
    if (!drag) { scroll += vel * dt; vel *= Math.exp(-dt * 3); clamp() }
    const before = row.position.x
    moving = Math.abs(vel) > 0.05
    row.position.x += (-total / 2 - scroll - before) * (drag || still ? 1 : Math.min(1, q * 1.4))
    for (const it of items) {
      const sel = it === cur
      // Le livre posé dans la fiche ne suit pas l'étagère : on annule son déplacement.
      if (it.c > 0.02) it.x -= (row.position.x - before) * (sel ? 1 : it.c)
      let x: number, y = 0, z = 0, ry = 0, rz = 0, s = 1
      it.hov += ((it === hover && !sel ? 1 : 0) - it.hov) * fast
      if (sel) { const p = stage(it); x = p.x - row.position.x; y = p.y; z = p.z; s = p.s; ry = -Math.PI / 2 + 0.4 }
      else if (!it.on) x = it.side * (half + 14) - row.position.x
      else {
        x = it.tx; z = it.tz + it.hov * 8; rz = it.lean
        // Les voisins s'écartent pour laisser voir la face du livre survolé.
        if (hover && hover !== it && hover !== cur) { const dx = it.tx - hover.tx; x += dx > 0 ? hover.hov * 5.2 * Math.exp(-dx / 26) : -hover.hov * 1.2 * Math.exp(dx / 26) }
        const u = Math.max(-1, Math.min(1, (x + row.position.x) / half))
        ry = Math.sign(u) * Math.pow(Math.abs(u), 1.35) * 0.46
        if (it.hov > 0.01) { ry -= it.hov * 0.42; y = it.hov * 1.4 }
      }
      // Même sur un appareil lent, on continue tant qu'un livre visible n'est pas arrivé à sa place.
      if (it.piv.visible && Math.abs(x - it.x) + Math.abs(y - it.y) + Math.abs(z - it.z) + Math.abs(ry - it.ry) * 9 > 0.03) moving = true
      const f = Math.min(1, q * (sel ? 1 : it.on ? 1.1 : it.speed))
      it.x += (x - it.x) * f; it.y += (y - it.y) * Math.min(1, sel ? f : f * 1.5); it.z += (z - it.z) * f
      it.ry += (ry - it.ry) * f; it.rz += (rz - it.rz) * f; it.s += (s - it.s) * f; it.c += ((sel ? 1 : 0) - it.c) * q
      it.piv.position.set(it.x, it.y, it.z); it.piv.rotation.set(0, it.ry, it.rz); it.piv.scale.setScalar(it.s); it.g.position.z = it.d.l / 2 * it.c
      it.piv.visible = it.on || sel || Math.abs(it.x + row.position.x) < half + 12
    }
    renderer.render(scene, cam)
  }

  const ray = new THREE.Raycaster(), v = new THREE.Vector2()
  function hit(x: number, y: number): Item | null {
    v.set((x / W) * 2 - 1, 1 - (y / H) * 2); ray.setFromCamera(v, cam)
    return (ray.intersectObjects(row.children, true)[0]?.object.userData.it as Item | undefined) ?? null
  }
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const }
  const down = (e: PointerEvent) => { if (e.button) return; const [x, y] = at(e); const touch = e.pointerType === 'touch'; if (!touch) cv.setPointerCapture(e.pointerId); drag = { x0: x, s: scroll, it: hit(x, y), moved: false, t: performance.now(), lx: x, y0: e.clientY, ly: e.clientY, touch, page: false }; vel = 0; wake() }
  const move = (e: PointerEvent) => {
    const [x, y] = at(e)
    if (drag) {
      const dx = x - drag.x0, dy = e.clientY - drag.y0, n = performance.now(), dts = Math.max(0.008, (n - drag.t) / 1000)
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true
        // Sur les livres, un pouce qui part en biais fait glisser l'étagère ; seul un geste franchement vertical fait défiler la page.
        drag.page = drag.touch && grip && Math.abs(dy) > Math.abs(dx) * 1.7
        drag.x0 = drag.lx = x; drag.ly = e.clientY
      }
      if (drag.page) { vy = vy * 0.4 + ((drag.ly - e.clientY) / dts) * 0.6; window.scrollBy(0, drag.ly - e.clientY); drag.ly = e.clientY; drag.t = n }
      else if (drag.moved) { vel = vel * 0.4 - ((x - drag.lx) * wpp / dts) * 0.6; drag.lx = x; drag.t = n; scroll = drag.s - (x - drag.x0) * wpp; clamp(); hover = null; if (!drag.touch) cv.style.cursor = 'grabbing'; wake() }
      return
    }
    if (e.pointerType === 'touch') return
    const it = hit(x, y), h = it && it !== cur && it.on ? it : null
    cv.style.cursor = it ? 'pointer' : ''
    if (h !== hover) { hover = h; wake(1400) }
  }
  // Doigt posé sur les livres : on garde le geste, sinon le navigateur l'interrompt dès qu'il part un peu de travers.
  let grip = false, vy = 0
  const tstart = (e: TouchEvent) => { grip = e.touches.length === 1 && e.touches[0].clientY - cv.getBoundingClientRect().top < slot.top; vy = 0 }
  const tmove = (e: TouchEvent) => { if (grip && e.touches.length === 1 && e.cancelable) e.preventDefault() }
  const end = (ok: boolean) => {
    const d = drag; drag = null
    if (d?.moved && performance.now() - d.t > 90) vel = 0
    else if (d?.page && Math.abs(vy) > 200) window.scrollBy({ top: vy * 0.25, behavior: 'smooth' })
    hover = null; wake(); if (ok && d && !d.moved && d.it && (d.it === cur || d.it.on)) onPick(d.it === cur ? null : d.it.b)
  }
  cv.addEventListener('touchstart', tstart, { passive: true }); cv.addEventListener('touchmove', tmove, { passive: false })
  const up = () => end(true), cancel = () => end(false), leave = () => { if (!drag && hover) { hover = null; wake(1400) } }
  // Seul le défilement horizontal bouge l'étagère : la molette continue de faire défiler la page.
  const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scroll += e.deltaX * wpp; clamp(); wake() } }
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', cancel); cv.addEventListener('pointerleave', leave); cv.addEventListener('wheel', wheel, { passive: false })
  const ro = new ResizeObserver(resize)
  ro.observe(cv); ro.observe(slotEl)

  resize(); scroll = -span(); row.position.x = -total / 2 - scroll
  for (const it of items) { it.side = it.tx < total / 2 ? -1 : 1; it.x = still ? it.tx : it.side * (W * wpp / 2 + 14 + rnd(it.b.titre, 'in') * 30) - row.position.x; it.z = it.tz }
  wake(3200)
  const wait = (ms: number) => new Promise((r) => setTimeout(r, still ? 0 : ms))

  return {
    resize,
    choose(b) {
      const it = items.find((i) => i.b === b) ?? null
      if (it === cur) return
      cur = it; hover = null; wake()
      if (it?.on && W < total / wpp) { const want = it.tx - total / 2; if (Math.abs(want - scroll) > W * wpp / 2 - 3) { scroll = want; vel = 0; clamp() } }
    },
    async filter(l) {
      const my = ++turn
      hover = null; wake(4000)
      if (cur) { cur = null; await wait(430); if (my !== turn || dead) return false }
      const was = new Set(list), mid = -row.position.x
      for (const it of items) if (it.on && !l.includes(it.b)) it.side = it.x < mid ? -1 : 1
      list = items.filter((i) => l.includes(i.b)); layout(); scroll = -span(); vel = 0
      for (const it of list) if (!was.has(it)) { it.side = it.tx < total / 2 ? -1 : 1; it.x = it.side * (W * wpp / 2 + 14) - row.position.x }
      wake(4000); await wait(620)
      return my === turn && !dead
    },
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect()
      cv.removeEventListener('touchstart', tstart); cv.removeEventListener('touchmove', tmove); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', cancel); cv.removeEventListener('pointerleave', leave); cv.removeEventListener('wheel', wheel)
      disposeAll(scene); pages.dispose(); renderer.dispose()
    },
  }
}
