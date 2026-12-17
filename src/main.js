import { createViews } from './components/mount.ts'
import { Application, Container, Sprite, Texture, isWebGLSupported } from 'pixi.js'
import { ART, IC } from 'virtual:reel-assets'
import { simulation } from './simulation.js'
import { screens } from './screens.js'
import { attachApplication } from './core/application.ts'
import './design.css'
import './studio.css'
import './reel.css'
import './destiny.css'

const reel = simulation({
  g: null,
  slot: 1,
  forks: [],
  meta: { runs: [], xp: 0, seen: [], unlock: [], forks: [] },
  now: Date.now,
  random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32,
})
Object.assign(reel, {
  ART,
  IC,
  PIXI: { Application, Container, Sprite, Texture, isWebGLSupported },
  saveOk: true,
  ...createViews(),
})
screens(reel)
reel.meta = reel.read('meta', reel.meta)
reel.application = attachApplication(reel, { save: reel.persist })
reel.main()
reel.launch().catch((error) => console.error('渲染初始化失败', error))
