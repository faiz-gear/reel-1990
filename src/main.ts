import SaveStatus from './components/SaveStatus.vue'
import { indexedDBStorage } from './indexedDB.ts'
import { screens } from './screens.ts'
import { createApplication } from './core/application.ts'
import './design.css'
import './studio.css'
import './reel.css'
import './destiny.css'

const application = createApplication({
  now: Date.now,
  random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32,
  storage: indexedDBStorage(),
  onStatus(status) {
    if (status === 'reading') return
    reel.projection.saveStatus = status
    reel.saveOk = status !== 'unsaved'
    if (!reel.saveOk) reel.reviews.cancelAuto()
    reel.ui.$('#root')!.classList.toggle('unsafeSave', !reel.saveOk)
    reel.ui.$('#overlay')!.inert = status === 'importing'
  },
})
const reel = screens(application)
reel.mount('#save-status', SaveStatus, { onRetry: reel.ui.retrySave, onExport: reel.ui.exportData })
application.ready.then(() => {
  reel.ui.main()
  reel.render.stage.launch().catch((error) => console.error('渲染初始化失败', error))
})
window.addEventListener('beforeunload', (event) => {
  if (!['saving', 'unsaved', 'importing'].includes(application.status())) return
  event.preventDefault()
  event.returnValue = true
})
