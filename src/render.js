export default function installRender(reel) {
  let app = null,
    renderReady = false,
    gpu = true,
    sceneKey = '',
    world,
    layers = [],
    texture = {},
    zoom = 1,
    cx = 0,
    cy = 0,
    actors = [],
    dots = [],
    animTime = 0,
    glows = [],
    moveDone = null,
    drag = null,
    fallback = null,
    avatarCache = new Map(),
    sceneArt = 'cover',
    sound = false,
    music = null,
    audio = null
  function beep(f = 523, d = 0.32, vol = 0.038, time = 0, type = 'sine', pan = 0) {
    if (!sound || !audio || !reel.prefs.volume) return
    let t = audio.currentTime + time,
      o = audio.createOscillator(),
      a = audio.createGain()
    o.type = type
    o.frequency.value = f
    o.connect(a)
    if (pan && audio.createStereoPanner) {
      let side = audio.createStereoPanner()
      side.pan.value = pan
      a.connect(side).connect(audio.destination)
    } else a.connect(audio.destination)
    a.gain.setValueAtTime(0.0001, t)
    a.gain.exponentialRampToValueAtTime((vol * reel.prefs.volume) / 65, t + 0.022)
    a.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.start(t)
    o.stop(t + d + 0.01)
  }
  function toggleSound() {
    sound = !sound
    clearInterval(music)
    if (sound) {
      audio ??= new (window.AudioContext || window.webkitAudioContext)()
      audio.resume()
      let j = 0
      function notes() {
        if (document.hidden) return
        reel.motif(j++, (f, d, v, t, pan) => beep(f, d, v, t, 'sine', pan))
      }
      notes()
      music = setInterval(notes, reel.beatSeconds * 1000)
    }
    reel.$$('.sound').forEach((e) => {
      e.innerHTML = reel.I(sound ? 'volume-2' : 'volume-x')
      e.title = sound ? '关闭声音' : '打开声音'
      e.setAttribute('aria-label', e.title)
    })
  }
  function modelId(p) {
    const age = (reel.g?.a || 0) + (p.offset || 0),
      f = Number(!!p.f),
      alt = p.id != null && (p.id + Math.floor(p.id / 2)) % 2
    if (age < 3) return 0
    const id = p.id
    if (age < 12)
      return (
        (id == null
          ? 1
          : id === 2 || id === 5
            ? 3
            : id === 3 || id === 4
              ? 17
              : [3, 17, 1][id % 3]) + f
      )
    if (age < 18) return (id == null ? 5 : id === 2 || id === 3 ? 19 : alt ? 5 : 19) + f
    if (age >= 60) return (id == null || id < 2 ? 13 : 15) + f
    if (id == null) return (age < 40 ? 7 : 11) + f
    if (id < 2) return 9 + f
    if (id === 2 || id === 3) return (age < 42 ? 21 : 23) + f
    if (id === 4 || id === 5) return (age < 42 ? 23 : 9) + f
    return [11, 21, 9, 23][(id + Math.floor(id / 4)) % 4] + f
  }
  function figure(p, pose = 0) {
    let id = modelId(p),
      key = id * 32 + pose
    if (!avatarCache.has(key)) {
      let i = pose ? pose - 2 : 0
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
    return avatarCache.get(key)
  }
  function avatar(p, size = 48) {
    let id = modelId(p)
    return (
      '<span class="avatar" style="width:' +
      size +
      'px;height:' +
      size +
      'px;--head:url(' +
      reel.ART['cast' + id] +
      ');--crop:' +
      (id === 0 ? 100 : id < 5 || id === 17 || id === 18 ? 118 : 129) +
      '%;--cut:' +
      (id === 0 ? 28 : id < 5 ? 12 : 13) +
      '%"></span>'
    )
  }
  const floorLight = paintCanvas(240, 96, (q) => {
    let halo = q.createRadialGradient(120, 48, 4, 120, 48, 115)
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
  function actorAt(l, e) {
    let r = l.getBoundingClientRect(),
      x = ((e.clientX - r.x) / r.width) * 1600,
      y = ((e.clientY - r.y) / r.height) * 1000
    return actors
      .filter(
        (a) =>
          Math.abs(a.x - x) < a.body.height * 0.236 && a.y - y < a.body.height * 0.8 && a.y - y > 0,
      )
      .sort((a, b) => b.y - a.y)[0]
  }
  function indicator(l, e) {
    let a = actorAt(l, e)
    l.style.cursor = a ? 'pointer' : zoom > 1 ? 'grab' : 'default'
    let tip = reel.$('.visitor')
    if (tip) tip.hidden = !a
    if (!a || !tip) return
    tip.textContent = a.id ? a.p.name + ' · ' + a.p.role : reel.g.name + ' · 主角'
    tip.style.left = a.x / 16 + '%'
    tip.style.top = a.y / 10 + '%'
  }
  function clearSpace(a, x, y) {
    let near = actors.find((o) => o !== a && Math.abs(o.X - x) < 132 && Math.abs(o.Y - y) < 164)
    if (near) {
      if (a.id) return [a.X, a.Y]
      let pos = [near.X - 165, near.X + 165, near.X - 326, near.X + 326, 880, 660, 440].filter(
        (t) =>
          t >= (sceneArt === 'city' ? 450 : 325) &&
          t <= (reel.folded ? 1264 : 1010) &&
          !actors.some((o) => o.id && Math.abs(o.X - t) < 135 && Math.abs(o.Y - y) < 155),
      )
      x = pos.sort((l, r) => Math.abs(x - l) - Math.abs(x - r))[0] ?? x
    }
    return [x, y]
  }

  const outdoors = ['city', 'street', 'yard', 'farm']
  const blocking = {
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
  function floorAt(k, x) {
    if (k === 'street') return reel.clamp(0.742 - (x - 0.266) * 0.32, 0.567, 0.758)
    if (k === 'city') return 0.445
    if (k === 'school') return x < 0.39 ? 0.719 : 0.606
    if (k === 'farm' || k === 'yard') return 0.623
    if (k === 'shop' || k === 'dorm' || k === 'office') return 0.583 + Math.abs(0.5 - x) * 0.41
    return 0.619 + Math.abs(0.5 - x) * 0.29
  }
  let sources = {}
  function paintCanvas(w, h, fn) {
    let c = document.createElement('canvas')
    c.width = w
    c.height = h
    fn(c.getContext('2d'))
    return c
  }
  function sprite(src, x, y, w, h, ax = 0.5, ay = 0.5, alpha = 1) {
    let s
    if (gpu) {
      s = new reel.PIXI.Sprite(tex(src))
      s.anchor.set(ax, ay)
      world.addChild(s)
    } else s = { scale: { x: 1, y: 1 }, ax, ay, src, rotation: 0 }
    Object.assign(s, { x, y, width: w, height: h, alpha })
    layers.push(s)
    return s
  }
  const tex = (src) => {
    if (!textureMap.has(src)) textureMap.set(src, reel.PIXI.Texture.from(src))
    return textureMap.get(src)
  }
  let textureMap = new Map()
  async function launch() {
    Object.keys(reel.ART).forEach((k) => {
      let i = new Image()
      i.src = reel.ART[k]
      sources[k] = i
    })
    await Promise.all(Object.values(sources).map((i) => i.decode()))
    try {
      if (!reel.PIXI.isWebGLSupported()) throw new Error('WebGL unavailable')
      app = new reel.PIXI.Application()
      await app.init({
        width: 1600,
        height: 1000,
        antialias: true,
        preference: 'webgl',
        backgroundAlpha: 0,
        autoStart: false,
        autoDensity: false,
      })
      world = new reel.PIXI.Container()
      app.stage.addChild(world)
      app.canvas.id = 'view'
      reel.$('#base').append(app.canvas)
    } catch (e) {
      gpu = false
      let c = document.createElement('canvas')
      c.id = 'view'
      reel.$('#base').append(c)
      fallback = c.getContext('2d')
    }
    renderReady = true
    drawBack(sceneArt, true)
    requestAnimationFrame(loop)
  }
  const halo = paintCanvas(128, 128, (q) => {
    let r = q.createRadialGradient(64, 64, 4, 64, 64, 64)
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
  function prop(kind) {
    return sources['obj_' + ['radio', 'bike', 'pc', 'guitar', 'tv'][kind]]
  }
  function drawBack(k, force = false) {
    sceneArt = k

    let active = reel.screenMode === 'game',
      key =
        k +
        (active
          ? reel.g.style.join() +
            reel.g.a +
            '-' +
            reel.g.items +
            '-' +
            reel.g.seed +
            '-' +
            reel.g.spouse +
            '-' +
            reel.g.people.length
          : 'menu')
    reel.$('#base').className = active ? 'live' : 'full'
    reel.$('#base').style.backgroundImage = 'url(' + reel.ART[k] + ')'
    if (!renderReady || (!force && sceneKey === key)) return
    if (active && reel.prefs.motion && sceneKey.replace(/[0-9].*/, '') !== k)
      reel.$('#base').animate(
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
      for (let t of textureMap.values()) t.destroy(false)
      textureMap.clear()
    }
    let H = active ? 1000 : 900,
      w = 1600
    if (gpu) app.renderer.resize(w, H)
    else {
      fallback.canvas.width = w
      fallback.canvas.height = H
    }
    sprite(sources[k], 0, 0, 1600, H, 0, 0)
    if (active) {
      if (k === 'home') {
        let fan = paintCanvas(130, 130, (q) => {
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
        if (reel.g.items.includes(3))
          sprite(prop(3), k === 'home' ? 1069 : 1140, 629, 117, 188, 0.5, 1)
        if (reel.g.items.includes(2) && k === 'home') sprite(prop(2), 899, 373, 125, 149, 0.5, 1)
        if (reel.g.items.includes(4))
          sprite(sources.obj_camera, k === 'home' ? 769 : 1135, k === 'home' ? 326 : 392, 85, 85)
        if (reel.g.items.includes(0))
          sprite(prop(0), k === 'home' ? 500 : 1020, k === 'home' ? 390 : 427, 93, 78)
      }
      if (['home', 'modern', 'villa'].includes(k)) {
        if (reel.g.items.includes(7)) sprite(sources.obj_hammer, 529, 531, 104, 104)
        if (k !== 'home' && reel.g.items.includes(2)) sprite(prop(2), 1205, 433, 127, 147)
        if (reel.g.people.some((p) => p.kid && p.offset + reel.g.a < 12))
          sprite(sources.obj_gift, 621, 648, 89, 89)
        if (reel.g.style.includes('书房')) sprite(sources.obj_book, 432, 485, 114, 114)
      }
      if (['yard', 'city', 'street'].includes(k) && reel.g.items.includes(5))
        sprite(sources.obj_car, 516, 711, 242, 215)
      if (k === 'street' && reel.g.items.includes(1)) sprite(prop(1), 525, 737, 199, 219, 0.5, 1)
      let npcs =
        k === 'home' || k === 'modern' || k === 'villa'
          ? reel.kin().filter((p) => !p.away)
          : reel.awake().filter((p) => p.id >= 2 && !p.kid && p.id !== (k === 'school' ? 8 : -1))
      const places = blocking[k] || blocking.home
      let group = [
        reel.g,
        ...npcs.slice(-(k === 'home' || k === 'modern' || k === 'villa' ? 2 : 3)),
      ]
      if (['school', 'street', 'yard', 'farm', 'shop', 'dorm', 'office', 'city'].includes(k))
        group = [reel.g, ...npcs.slice(0, 3)]
      if (k === 'office' && reel.g.a >= 22)
        group = [reel.g, ...npcs.filter((p) => p.id >= 8).slice(0, 3)]
      if (k === 'dorm') group = [reel.g, ...npcs.filter((p) => p.id === 7 || p.id === 6)]
      if (reel.g.a < 3 && k === 'home')
        group = [
          reel.g,
          ...reel
            .kin()
            .filter((p) => !p.away)
            .slice(0, 2),
        ]
      group = group.slice(0, places.length)
      group.forEach((p, j) => {
        let age = reel.g.a + (p.offset || 0),
          [x, y] = places[j],
          size = age < 3 ? 172 : age < 12 ? 210 : age < 18 ? 238 : 256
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
          frame: 0,
          phase: j * 2.8,
          until: performance.now() + 6300 + j * 1870,
        })
      })
    }
    const count = active ? 34 : 75
    for (let i = 0; i < count; i++) {
      let d = 2 + Math.random() * 4
      dots.push({
        s: sprite(i % 4 ? dot : halo, 0, 0, d * 2, d * 2),
        x: Math.random() * w,
        y: Math.random() * H,
        speed: 2 + Math.random() * 14,
        H,
      })
    }
  }
  function loop(time) {
    requestAnimationFrame(loop)
    if (time - animTime < (reel.page ? 90 : 31) || document.hidden) return
    let dt = Math.min(0.09, (time - animTime) / 1000),
      t = time * 0.001
    animTime = time
    for (let z of dots) {
      z.s.x = z.x + Math.sin(t * 0.7 + z.y) * 24
      z.s.y = (z.y - ((t * z.speed) % z.H) + z.H) % z.H
      z.s.alpha = !reel.prefs.motion ? 0 : 0.27 + 0.22 * Math.sin(t * 1.6 + z.x)
    }
    for (let z of glows)
      if (z.rot) z.s.rotation = reel.prefs.motion ? t * 4 : 0
      else z.s.alpha = 0.3 + Math.sin(t * 6) * 0.14
    let order = []
    for (let a of actors) {
      if (reel.prefs.motion && a.id && time > a.until) {
        a.until = time + 5400 + Math.random() * 4500
        ;[a.X, a.Y] = clearSpace(a, a.ox + Math.random() * 82 - 41, a.oy + Math.random() * 26 - 13)
      }
      let dx = a.X - a.x,
        dy = a.Y - a.y,
        dist = Math.hypot(dx, dy),
        step = Math.min(dist, dt * (a.id ? 105 : a.size === 172 ? 310 : 430)),
        walk = dist > 2
      if (walk) {
        a.x += (step * dx) / dist
        a.y += (step * dy) / dist
      }
      let d = a.size * (0.68 + a.y / 2100),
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
      let pose = walk
        ? a.size === 172
          ? 4
          : (dy < -dist * 0.28 ? 14 : 8) + (Math.floor(t * (a.id ? 7 : 12)) % 6)
        : (t + a.phase) % 4.7 < 0.13
          ? 3
          : a.wave > time
            ? 4
            : 0
      if (!walk && a.acting > time) {
        pose = a.action
        b.rotation = pose === 6 ? -0.21 + Math.sin(t * 3) * 0.02 : Math.sin(t * 5) * 0.024
      } else b.rotation = 0
      if (pose !== a.frame) {
        a.frame = pose
        if (gpu) b.texture = tex(figure(a.p, pose))
        else b.src = figure(a.p, pose)
      }
      if (!a.id && !walk && moveDone) {
        let cb = moveDone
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
        .forEach((a) => world.setChildIndex(a.body, world.children.length - 1))
    }
    if (gpu) app.render()
    else {
      let q = fallback
      const bodies = new Set(actors.map((a) => a.body))
      for (let s of [
        ...layers.filter((x) => !bodies.has(x)),
        ...order.sort((a, b) => a.y - b.y).map((a) => a.body),
      ]) {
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
  function go(x, y, cb = null) {
    if (!actors.length) {
      cb?.()
      return
    }
    let p = actors[0]
    let limit = sceneArt === 'city' ? 0.28 : 0.205,
      maximum = reel.folded ? 0.788 : 0.624
    let fx = reel.clamp(x, limit, maximum)
    ;[p.X, p.Y] = clearSpace(p, fx * 1600, 1000 * reel.clamp(y, floorAt(sceneArt, fx), 0.777))
    p.Y = reel.clamp(p.Y, 1000 * floorAt(sceneArt, p.X / 1600), 778)
    moveDone = cb
  }
  function transform() {
    let box = reel.$('#land')
    if (!box) return
    let boundX = (box.offsetWidth * (zoom - 1)) / 2,
      boundY = (box.offsetHeight * (zoom - 1)) / 2
    cx = reel.clamp(cx, -boundX, boundX)
    cy = reel.clamp(cy, -boundY, boundY)
    let cnv = reel.$('#view') || reel.$('#base')
    cnv.style.transform = box.style.transform =
      'translate(' + cx + 'px,' + cy + 'px) scale(' + zoom + ')'
  }
  function resetPan() {
    zoom = 1
    cx = cy = 0
    reel.$('#base').style.transform = ''
    if (reel.$('#view')) reel.$('#view').style.transform = ''
    transform()
  }
  function initLand() {
    let l = reel.$('#land')
    if (!l) return
    transform()
    l.onwheel = (e) => {
      e.preventDefault()
      zoom = reel.clamp(zoom - e.deltaY / 530, 1, 2)
      transform()
    }
    l.onpointerdown = (e) => {
      if (e.target.closest('button')) return
      drag = [e.clientX, e.clientY, cx, cy]
      l.setPointerCapture(e.pointerId)
    }
    l.onpointermove = (e) => {
      if (!drag) return indicator(l, e)
      cx = drag[2] + (e.clientX - drag[0]) / reel.ratio
      cy = drag[3] + (e.clientY - drag[1]) / reel.ratio
      transform()
    }
    l.onpointerup = (e) => {
      if (!drag) return
      let moved = Math.hypot(e.clientX - drag[0], e.clientY - drag[1])
      drag = null
      if (moved > 6) return
      let r = l.getBoundingClientRect(),
        x = (e.clientX - r.x) / r.width,
        y = (e.clientY - r.y) / r.height,
        p = actorAt(l, e)
      if (p) {
        p.id ? reel.profile(p.p.id) : reel.panel('self')
      } else go(x, y)
    }
    l.onpointerleave = () => {
      let v = reel.$('.visitor')
      if (v) v.hidden = true
    }
    l.onpointercancel = () => (drag = null)
  }
  Object.assign(reel, {
    beep,
    toggleSound,
    modelId,
    figure,
    avatar,
    floorLight,
    actorAt,
    indicator,
    clearSpace,
    outdoors,
    blocking,
    floorAt,
    paintCanvas,
    sprite,
    tex,
    launch,
    halo,
    shadow,
    dot,
    prop,
    drawBack,
    loop,
    go,
    transform,
    resetPan,
    initLand,
  })
  Object.defineProperties(reel, {
    app: {
      get: () => app,
      set: (value) => {
        app = value
      },
    },
    renderReady: {
      get: () => renderReady,
      set: (value) => {
        renderReady = value
      },
    },
    gpu: {
      get: () => gpu,
      set: (value) => {
        gpu = value
      },
    },
    sceneKey: {
      get: () => sceneKey,
      set: (value) => {
        sceneKey = value
      },
    },
    world: {
      get: () => world,
      set: (value) => {
        world = value
      },
    },
    layers: {
      get: () => layers,
      set: (value) => {
        layers = value
      },
    },
    texture: {
      get: () => texture,
      set: (value) => {
        texture = value
      },
    },
    zoom: {
      get: () => zoom,
      set: (value) => {
        zoom = value
      },
    },
    cx: {
      get: () => cx,
      set: (value) => {
        cx = value
      },
    },
    cy: {
      get: () => cy,
      set: (value) => {
        cy = value
      },
    },
    actors: {
      get: () => actors,
      set: (value) => {
        actors = value
      },
    },
    dots: {
      get: () => dots,
      set: (value) => {
        dots = value
      },
    },
    animTime: {
      get: () => animTime,
      set: (value) => {
        animTime = value
      },
    },
    glows: {
      get: () => glows,
      set: (value) => {
        glows = value
      },
    },
    moveDone: {
      get: () => moveDone,
      set: (value) => {
        moveDone = value
      },
    },
    drag: {
      get: () => drag,
      set: (value) => {
        drag = value
      },
    },
    fallback: {
      get: () => fallback,
      set: (value) => {
        fallback = value
      },
    },
    avatarCache: {
      get: () => avatarCache,
      set: (value) => {
        avatarCache = value
      },
    },
    sceneArt: {
      get: () => sceneArt,
      set: (value) => {
        sceneArt = value
      },
    },
    sound: {
      get: () => sound,
      set: (value) => {
        sound = value
      },
    },
    music: {
      get: () => music,
      set: (value) => {
        music = value
      },
    },
    audio: {
      get: () => audio,
      set: (value) => {
        audio = value
      },
    },
    sources: {
      get: () => sources,
      set: (value) => {
        sources = value
      },
    },
    textureMap: {
      get: () => textureMap,
      set: (value) => {
        textureMap = value
      },
    },
  })
}
