import { Application, Container, Sprite, Texture, isWebGLSupported } from 'pixi.js'
import { ART } from 'virtual:reel-assets'

// The stage receives only the cast and props for this frame. No simulation or storage handles.
interface Character {
  readonly id?: number
  readonly name: string
  readonly f: number
  readonly offset?: number
  readonly role?: string
  readonly kid?: boolean
}
interface Cast {
  hero: Character
  relatives: Character[]
  neighbours: Character[]
  items: readonly number[]
  style: readonly string[]
  a: number
  seed: string
  child: boolean
}
interface StageHost {
  readonly modal: boolean
  readonly motion: boolean
  readonly folded: boolean
  readonly ratio: number
  read(): Cast | null
  inspect(id?: number): void
}
type Art = HTMLImageElement | HTMLCanvasElement
type Layer =
  | Sprite
  | {
      x: number
      y: number
      width: number
      height: number
      alpha: number
      rotation: number
      scale: { x: number; y: number }
      ax: number
      ay: number
      src: Art
    }
interface Actor {
  p: Character
  x: number
  y: number
  X: number
  Y: number
  ox: number
  oy: number
  sh: Layer
  ring: Layer | null
  body: Layer
  size: number
  id: number
  frame: number
  phase: number
  until: number
  wave: number
  acting: number
  action: number
}

const clamp = (n: number, lower: number, upper: number) => Math.max(lower, Math.min(upper, n))
const find = (selector: string) => document.querySelector<HTMLElement>(selector)
export function selectModel(p: Character, ageNow: number) {
  const age = ageNow + (p.offset || 0),
    f = Number(!!p.f),
    alt = p.id != null && (p.id + Math.floor(p.id / 2)) % 2
  if (age < 3) return 0
  const id = p.id
  if (age < 12)
    return (
      (id == null ? 1 : id === 2 || id === 5 ? 3 : id === 3 || id === 4 ? 17 : [3, 17, 1][id % 3]) +
      f
    )
  if (age < 18) return (id == null ? 5 : id === 2 || id === 3 ? 19 : alt ? 5 : 19) + f
  if (age >= 60) return (id == null || id < 2 ? 13 : 15) + f
  if (id == null) return (age < 40 ? 7 : 11) + f
  if (id < 2) return 9 + f
  if (id === 2 || id === 3) return (age < 42 ? 21 : 23) + f
  if (id === 4 || id === 5) return (age < 42 ? 23 : 9) + f
  return [11, 21, 9, 23][(id + Math.floor(id / 4)) % 4] + f
}
export function paintCanvas(w: number, h: number, fn: (q: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d')!)
  return c
}
export function createStage(host: StageHost) {
  const base = find('#base')!
  let app: Application, world: Container, fallback: CanvasRenderingContext2D
  let renderReady = false,
    gpu = true,
    sceneKey = '',
    sceneArt = 'cover',
    age = 0
  let zoom = 1,
    cx = 0,
    cy = 0,
    animTime = 0
  let layers: Layer[] = [],
    actors: Actor[] = []
  let dots: { s: Layer; x: number; y: number; speed: number; H: number }[] = []
  let glows: { s: Layer; rot?: boolean }[] = []
  let moveDone: (() => void) | null = null
  let drag: [number, number, number, number] | null = null
  const avatarCache = new Map<number, HTMLCanvasElement>()
  function figure(p: Character, pose = 0) {
    const id = selectModel(p, age),
      key = id * 32 + pose
    if (!avatarCache.has(key)) {
      const i = pose ? pose - 2 : 0
      avatarCache.set(
        key,
        paintCanvas(192, 256, (q) =>
          q.drawImage(
            sources['cast' + id],
            (i % 6) * 192,
            Math.floor(i / 6) * 256,
            192,
            256,
            0,
            0,
            192,
            256,
          ),
        ),
      )
    }
    return avatarCache.get(key)!
  }
  const floorLight = paintCanvas(240, 96, (q) => {
    const halo = q.createRadialGradient(120, 48, 4, 120, 48, 115)
    halo.addColorStop(0, '#ffd16512')
    halo.addColorStop(0.77, '#ffe16440')
    halo.addColorStop(1, '#ffc05500')
    q.fillStyle = halo
    q.shadowBlur = 12
    q.shadowColor = '#ffad30'
    q.strokeStyle = '#fff2af'
    q.lineWidth = 3
    q.beginPath()
    q.ellipse(120, 48, 100, 34, 0, 0, 7)
    q.fill()
    q.stroke()
  })
  function actorAt(l: HTMLElement, e: PointerEvent) {
    const r = l.getBoundingClientRect(),
      x = ((e.clientX - r.x) / r.width) * 1600,
      y = ((e.clientY - r.y) / r.height) * 1000
    return actors
      .filter(
        (a) =>
          Math.abs(a.x - x) < a.body.height * 0.236 && a.y - y < a.body.height * 0.8 && a.y - y > 0,
      )
      .sort((a, b) => b.y - a.y)[0]
  }
  function indicator(l: HTMLElement, e: PointerEvent) {
    const a = actorAt(l, e)
    l.style.cursor = a ? 'pointer' : zoom > 1 ? 'grab' : 'default'
    const tip = find('.visitor')
    if (tip) tip.hidden = !a
    if (!a || !tip) return
    tip.textContent = a.id ? a.p.name + ' · ' + a.p.role : a.p.name + ' · 主角'
    tip.style.left = a.x / 16 + '%'
    tip.style.top = a.y / 10 + '%'
  }
  function clearSpace(a: Actor, x: number, y: number): [number, number] {
    const near = actors.find((o) => o !== a && Math.abs(o.X - x) < 132 && Math.abs(o.Y - y) < 164)
    if (near) {
      if (a.id) return [a.X, a.Y]
      const pos = [near.X - 165, near.X + 165, near.X - 326, near.X + 326, 880, 660, 440].filter(
        (t) =>
          t >= (sceneArt === 'city' ? 450 : 325) &&
          t <= (host.folded ? 1264 : 1010) &&
          !actors.some((o) => o.id && Math.abs(o.X - t) < 135 && Math.abs(o.Y - y) < 155),
      )
      x = pos.sort((l, r) => Math.abs(x - l) - Math.abs(x - r))[0] ?? x
    }
    return [x, y]
  }

  const outdoors = ['city', 'street', 'yard', 'farm', 'beach', 'park']
  const blocking: Record<string, number[][]> = {
    home: [
      [0.408, 0.75],
      [0.286, 0.65],
      [0.56, 0.688],
    ],
    modern: [
      [0.416, 0.751],
      [0.23, 0.664],
      [0.557, 0.704],
    ],
    street: [
      [0.445, 0.733],
      [0.315, 0.742],
      [0.584, 0.64],
      [0.733, 0.565],
    ],
    yard: [
      [0.407, 0.745],
      [0.266, 0.684],
      [0.579, 0.67],
      [0.739, 0.715],
    ],
    farm: [
      [0.415, 0.751],
      [0.269, 0.66],
      [0.576, 0.655],
      [0.728, 0.692],
    ],
    shop: [
      [0.412, 0.737],
      [0.296, 0.662],
      [0.57, 0.647],
      [0.72, 0.701],
    ],
    dorm: [
      [0.435, 0.756],
      [0.313, 0.689],
      [0.564, 0.663],
    ],
    office: [
      [0.428, 0.753],
      [0.265, 0.682],
      [0.578, 0.68],
      [0.729, 0.685],
    ],
    school: [
      [0.475, 0.754],
      [0.324, 0.739],
      [0.589, 0.645],
      [0.716, 0.677],
    ],
    city: [
      [0.426, 0.666],
      [0.314, 0.527],
      [0.578, 0.573],
      [0.71, 0.528],
    ],
  }
  function floorAt(k: string, x: number) {
    if (k === 'street') return clamp(0.742 - (x - 0.266) * 0.32, 0.567, 0.758)
    if (k === 'city') return 0.445
    if (k === 'school') return x < 0.39 ? 0.719 : 0.606
    if (k === 'farm' || k === 'yard') return 0.623
    if (k === 'shop' || k === 'dorm' || k === 'office') return 0.583 + Math.abs(0.5 - x) * 0.41
    return 0.619 + Math.abs(0.5 - x) * 0.29
  }
  const sources: Record<string, HTMLImageElement> = {}
  function sprite(
    src: Art,
    x: number,
    y: number,
    w: number,
    h: number,
    ax = 0.5,
    ay = 0.5,
    alpha = 1,
  ): Layer {
    let s: Layer
    if (gpu) {
      s = new Sprite(tex(src))
      s.anchor.set(ax, ay)
      world.addChild(s)
    } else s = { x, y, width: w, height: h, alpha, scale: { x: 1, y: 1 }, ax, ay, src, rotation: 0 }
    Object.assign(s, { x, y, width: w, height: h, alpha })
    layers.push(s)
    return s
  }
  const tex = (src: Art) => {
    if (!textureMap.has(src)) textureMap.set(src, Texture.from(src))
    return textureMap.get(src)!
  }
  const textureMap = new Map<Art, Texture>()
  async function launch() {
    Object.keys(ART).forEach((k) => {
      const i = new Image()
      i.src = ART[k]
      sources[k] = i
    })
    await Promise.all(Object.values(sources).map((i) => i.decode()))
    try {
      if (!isWebGLSupported()) throw new Error('WebGL unavailable')
      app = new Application()
      await app.init({
        width: 1600,
        height: 1000,
        antialias: true,
        preference: 'webgl',
        backgroundAlpha: 0,
        autoStart: false,
        autoDensity: false,
      })
      world = new Container()
      app.stage.addChild(world)
      app.canvas.id = 'view'
      base.append(app.canvas)
    } catch {
      gpu = false
      const c = document.createElement('canvas')
      c.id = 'view'
      base.append(c)
      fallback = c.getContext('2d')!
    }
    renderReady = true
    drawBack(sceneArt, true)
    requestAnimationFrame(loop)
  }
  const halo = paintCanvas(128, 128, (q) => {
    const r = q.createRadialGradient(64, 64, 4, 64, 64, 64)
    r.addColorStop(0, '#fff0ba')
    r.addColorStop(1, '#ffc76600')
    q.fillStyle = r
    q.fillRect(0, 0, 128, 128)
  })
  const shadow = paintCanvas(180, 80, (q) => {
    q.filter = 'blur(6px)'
    q.fillStyle = '#311d13'
    q.beginPath()
    q.ellipse(90, 40, 72, 24, -0.08, 0, 7)
    q.fill()
  })
  const dot = paintCanvas(18, 18, (q) => {
    q.fillStyle = '#ffedaf'
    q.beginPath()
    q.arc(9, 9, 8, 0, 7)
    q.fill()
  })
  function prop(kind: number) {
    return sources['obj_' + ['radio', 'bike', 'pc', 'guitar', 'tv'][kind]]
  }
  function drawBack(k: string, force = false) {
    sceneArt = k

    const cast = host.read()
    age = cast?.a ?? 0
    const key = k + JSON.stringify(cast)
    base.className = cast ? 'live' : 'full'
    base.style.backgroundImage = 'url(' + ART[k] + ')'
    if (!renderReady || (!force && sceneKey === key)) return
    if (cast && host.motion && !sceneKey.startsWith(k + '{'))
      base.animate(
        [
          { opacity: 0.36, filter: 'brightness(1.5)' },
          { opacity: 1, filter: 'brightness(1)' },
        ],
        { duration: 460, easing: 'ease-out' },
      )
    sceneKey = key
    resetPan()
    layers = []
    dots = []
    actors = []
    glows = []
    moveDone = null
    if (gpu) {
      world.removeChildren().forEach((s) => s.destroy())
      for (const t of textureMap.values()) t.destroy(false)
      textureMap.clear()
    }
    const H = cast ? 1000 : 900,
      w = 1600
    if (gpu) app.renderer.resize(w, H)
    else {
      fallback.canvas.width = w
      fallback.canvas.height = H
    }
    sprite(sources[k], 0, 0, 1600, H, 0, 0)
    if (cast) {
      if (k === 'home') {
        const fan = paintCanvas(130, 130, (q) => {
          q.translate(65, 65)
          q.fillStyle = '#153929'
          for (let j = 0; j < 3; j++) {
            q.rotate((Math.PI * 2) / 3)
            q.beginPath()
            q.ellipse(23, 0, 33, 14, 0.2, 0, 7)
            q.fill()
          }
        })
        glows.push({ s: sprite(fan, 1071, 355, 122, 121, 0.5, 0.5, 0.23), rot: true })
        glows.push({ s: sprite(halo, 222, 429, 126, 123, 0.5, 0.5, 0.36) })
      }
      if (k === 'home' || k === 'modern' || k === 'villa') {
        if (cast.items.includes(3))
          sprite(prop(3), k === 'home' ? 1069 : 1140, 629, 117, 188, 0.5, 1)
        if (cast.items.includes(2) && k === 'home') sprite(prop(2), 899, 373, 125, 149, 0.5, 1)
        if (cast.items.includes(4))
          sprite(sources.obj_camera, k === 'home' ? 769 : 1135, k === 'home' ? 326 : 392, 85, 85)
        if (cast.items.includes(0))
          sprite(prop(0), k === 'home' ? 500 : 1020, k === 'home' ? 390 : 427, 93, 78)
      }
      if (['home', 'modern', 'villa'].includes(k)) {
        if (cast.items.includes(7)) sprite(sources.obj_hammer, 529, 531, 104, 104)
        if (k !== 'home' && cast.items.includes(2)) sprite(prop(2), 1205, 433, 127, 147)
        if (cast.child) sprite(sources.obj_gift, 621, 648, 89, 89)
        if (cast.style.includes('书房')) sprite(sources.obj_book, 432, 485, 114, 114)
      }
      if (['yard', 'city', 'street'].includes(k) && cast.items.includes(5))
        sprite(sources.obj_car, 516, 711, 242, 215)
      if (k === 'street' && cast.items.includes(1)) sprite(prop(1), 525, 737, 199, 219, 0.5, 1)
      const npcs =
        k === 'home' || k === 'modern' || k === 'villa'
          ? cast.relatives
          : cast.neighbours.filter(
              (p) => (p.id ?? 0) >= 2 && !p.kid && p.id !== (k === 'school' ? 8 : -1),
            )
      const places = blocking[k] || [
        [0.42, 0.76],
        [0.32, 0.68],
        [0.57, 0.7],
        [0.61, 0.81],
      ]
      let group = [
        cast.hero,
        ...npcs.slice(-(k === 'home' || k === 'modern' || k === 'villa' ? 2 : 3)),
      ]
      if (['school', 'street', 'yard', 'farm', 'shop', 'dorm', 'office', 'city'].includes(k))
        group = [cast.hero, ...npcs.slice(0, 3)]
      if (k === 'office' && cast.a >= 22)
        group = [cast.hero, ...npcs.filter((p) => (p.id ?? 0) >= 8).slice(0, 3)]
      if (k === 'dorm') group = [cast.hero, ...npcs.filter((p) => p.id === 7 || p.id === 6)]
      if (cast.a < 3 && k === 'home') group = [cast.hero, ...cast.relatives.slice(0, 2)]
      group = group.slice(0, places.length)
      group.forEach((p, j) => {
        const age = cast.a + (p.offset || 0)
        const [x, y] = places[j]
        let size = age < 3 ? 172 : age < 12 ? 210 : age < 18 ? 238 : 256
        if (outdoors.includes(k)) size *= k === 'street' ? 0.79 : 0.87
        if (k === 'modern' || k === 'office') size *= 0.94
        actors.push({
          p,
          x: x * w,
          y: y * H,
          X: x * w,
          Y: y * H,
          ox: x * w,
          oy: y * H,
          sh: sprite(shadow, 0, 0, 110, 48, 0.5, 0.5, 0.55),
          ring: j ? null : sprite(floorLight, 0, 0, 157, 62),
          body: sprite(figure(p), 0, 0, 100, 150, 0.5, 0.912),
          size,
          id: j,
          wave: 0,
          action: 0,
          acting: 0,
          frame: 0,
          phase: j * 2.8,
          until: performance.now() + 6300 + j * 1870,
        })
      })
    }
    const count = cast ? 34 : 75
    for (let i = 0; i < count; i++) {
      const d = 2 + Math.random() * 4
      dots.push({
        s: sprite(i % 4 ? dot : halo, 0, 0, d * 2, d * 2),
        x: Math.random() * w,
        y: Math.random() * H,
        speed: 2 + Math.random() * 14,
        H,
      })
    }
  }
  function loop(time: number) {
    requestAnimationFrame(loop)
    if (time - animTime < (host.modal ? 90 : 31) || document.hidden) return
    const dt = Math.min(0.09, (time - animTime) / 1000),
      t = host.motion ? time * 0.001 : 0
    animTime = time
    for (const z of dots) {
      z.s.x = z.x + Math.sin(t * 0.7 + z.y) * 24
      z.s.y = (z.y - ((t * z.speed) % z.H) + z.H) % z.H
      z.s.alpha = !host.motion ? 0 : 0.27 + 0.22 * Math.sin(t * 1.6 + z.x)
    }
    for (const z of glows)
      if (z.rot) z.s.rotation = host.motion ? t * 4 : 0
      else z.s.alpha = 0.3 + Math.sin(t * 6) * 0.14
    const order = []
    for (const a of actors) {
      if (host.motion && a.id && time > a.until) {
        a.until = time + 5400 + Math.random() * 4500
        ;[a.X, a.Y] = clearSpace(a, a.ox + Math.random() * 82 - 41, a.oy + Math.random() * 26 - 13)
      }
      if (!host.motion) {
        a.x = a.X
        a.y = a.Y
      }
      const dx = a.X - a.x,
        dy = a.Y - a.y,
        dist = Math.hypot(dx, dy),
        step = Math.min(dist, dt * (a.id ? 105 : a.size === 172 ? 310 : 430)),
        walk = dist > 2
      if (walk) {
        a.x += (step * dx) / dist
        a.y += (step * dy) / dist
      }
      const d = a.size * (0.68 + a.y / 2100),
        b = a.body,
        h = a.sh
      b.x = h.x = a.x
      b.y = a.y + (walk ? Math.abs(Math.sin(t * 11)) * -5 : Math.sin(t * 2 + a.phase) * 0.55)
      h.y = a.y - 3
      b.height = d
      b.width = d * 0.75
      b.scale.x = Math.abs(b.scale.x) * (walk ? (dx < 0 ? -1 : 1) : a.x > 824 ? -1 : 1)
      h.width = d * 0.71
      h.height = d * 0.23
      h.x += d * 0.03
      if (a.ring) {
        a.ring.x = a.x
        a.ring.y = a.y - 2
        a.ring.alpha = 0.79 + Math.sin(t * 3) * 0.15
        a.ring.width = d * 0.82
        a.ring.height = d * 0.29
      }
      let pose = !host.motion
        ? 0
        : walk
          ? a.size === 172
            ? 4
            : (dy < -dist * 0.28 ? 14 : 8) + (Math.floor(t * (a.id ? 7 : 12)) % 6)
          : (t + a.phase) % 4.7 < 0.13
            ? 3
            : a.wave > time
              ? 4
              : 0
      if (host.motion && !walk && a.acting > time) {
        pose = a.action
        b.rotation = pose === 6 ? -0.21 + Math.sin(t * 3) * 0.02 : Math.sin(t * 5) * 0.024
      } else b.rotation = 0
      if (pose !== a.frame) {
        a.frame = pose
        if (b instanceof Sprite) b.texture = tex(figure(a.p, pose))
        else b.src = figure(a.p, pose)
      }
      if (!a.id && !walk && moveDone) {
        const cb = moveDone
        moveDone = null
        a.wave = time + 1200
        cb()
        return
      }
      order.push(a)
    }
    if (order.length && gpu) {
      order
        .sort((a, b) => a.y - b.y)
        .forEach(
          (a) => a.body instanceof Sprite && world.setChildIndex(a.body, world.children.length - 1),
        )
    }
    if (gpu) app.render()
    else {
      const q = fallback
      const bodies = new Set(actors.map((a) => a.body))
      for (const s of [
        ...layers.filter((x) => !bodies.has(x)),
        ...order.sort((a, b) => a.y - b.y).map((a) => a.body),
      ]) {
        if (s instanceof Sprite) continue
        q.save()
        q.globalAlpha = s.alpha
        q.translate(s.x, s.y)
        q.rotate(s.rotation)
        q.scale(s.scale.x < 0 ? -1 : 1, 1)
        q.drawImage(s.src, -s.width * s.ax, -s.height * s.ay, s.width, s.height)
        q.restore()
      }
    }
  }
  function go(x: number, y: number, cb: (() => void) | null = null) {
    if (!actors.length) {
      cb?.()
      return
    }
    const p = actors[0]
    const limit = sceneArt === 'city' ? 0.28 : 0.205,
      maximum = host.folded ? 0.788 : 0.624
    const fx = clamp(x, limit, maximum)
    ;[p.X, p.Y] = clearSpace(p, fx * 1600, 1000 * clamp(y, floorAt(sceneArt, fx), 0.777))
    p.Y = clamp(p.Y, 1000 * floorAt(sceneArt, p.X / 1600), 778)
    moveDone = cb
  }
  function transform() {
    const box = find('#land')
    if (!box) return
    const boundX = (box.offsetWidth * (zoom - 1)) / 2,
      boundY = (box.offsetHeight * (zoom - 1)) / 2
    cx = clamp(cx, -boundX, boundX)
    cy = clamp(cy, -boundY, boundY)
    const cnv = find('#view') || base
    cnv.style.transform = box.style.transform =
      'translate(' + cx + 'px,' + cy + 'px) scale(' + zoom + ')'
  }
  function resetPan() {
    zoom = 1
    cx = cy = 0
    base.style.transform = ''
    const canvas = find('#view')
    if (canvas) canvas.style.transform = ''
    transform()
  }
  function initLand() {
    const l = find('#land')
    if (!l) return
    transform()
    l.onwheel = (e) => {
      e.preventDefault()
      zoom = clamp(zoom - e.deltaY / 530, 1, 2)
      transform()
    }
    l.onpointerdown = (e) => {
      if (e.target instanceof Element && e.target.closest('button')) return
      moveDone = null
      drag = [e.clientX, e.clientY, cx, cy]
      l.setPointerCapture(e.pointerId)
    }
    l.onpointermove = (e) => {
      if (!drag) return indicator(l, e)
      cx = drag[2] + (e.clientX - drag[0]) / host.ratio
      cy = drag[3] + (e.clientY - drag[1]) / host.ratio
      transform()
    }
    l.onpointerup = (e) => {
      if (!drag) return
      const moved = Math.hypot(e.clientX - drag[0], e.clientY - drag[1])
      drag = null
      if (moved > 6) return
      const r = l.getBoundingClientRect(),
        x = (e.clientX - r.x) / r.width,
        y = (e.clientY - r.y) / r.height,
        p = actorAt(l, e)
      if (p) {
        host.inspect(p.p.id)
      } else go(x, y)
    }
    l.onpointerleave = () => {
      const v = find('.visitor')
      if (v) v.hidden = true
    }
    l.onpointercancel = () => (drag = null)
  }
  function performPose(activity: string) {
    const hero = actors[0]
    if (!hero || !host.motion) return
    hero.acting = performance.now() + 2750
    hero.action = ['study', 'library', 'photo', 'project'].includes(activity)
      ? 5
      : activity === 'sleep'
        ? 6
        : activity === 'meal'
          ? 7
          : 4
  }

  function wave() {
    if (actors[0]) actors[0].wave = performance.now() + 1000
  }
  function cancelMove() {
    moveDone = null
    drag = null
  }
  function magnify(by: number) {
    zoom = clamp(zoom + by, 1, 2)
    transform()
  }
  return {
    launch,
    drawBack,
    go,
    initLand,
    resetPan,
    performPose,
    wave,
    cancelMove,
    magnify,
    outdoors,
    get zoom() {
      return zoom
    },
    get moving() {
      return !!moveDone
    },
  }
}
