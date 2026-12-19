import Sheet from './components/Sheet.vue'
import Actions, { type Action } from './components/Actions.vue'
import Guide from './components/Guide.vue'
import type { Component } from 'vue'
import type { Hero, Snapshot } from './core/model'
import type { Backup } from './core/saves'
import type { Rules as Options } from './components/Rules.vue'
import type { Reel } from './screens'
import SavePanel from './components/SavePanel.vue'
import Title from './components/Title.vue'
import Casting from './components/Casting.vue'
import Rules from './components/Rules.vue'
export default function installUi(reel: Reel) {
  const $ = (s: string) => document.querySelector<HTMLElement>(s),
    $$ = (s: string) => [...document.querySelectorAll<HTMLElement>(s)]
  const key = 'cn.reel90.v4.'
  function read(k: string, fallback: object): unknown {
    try {
      return JSON.parse(localStorage.getItem(key + k) ?? 'null') ?? fallback
    } catch {
      return fallback
    }
  }
  function write(k: string, value: unknown) {
    try {
      localStorage.setItem(key + k, JSON.stringify(value))
      return true
    } catch {
      return false
    }
  }
  let screenMode = 'main',
    ratio = 1,
    page = '',
    delay: number | undefined
  const money = (n: number) => (Math.abs(n) > 9999999 ? (n / 1e4).toFixed(1) + ' 万' : reel.fmt(n))
  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('button:enabled'))
      reel.render.beep(622, 0.16, 0.024)
  })
  function fit() {
    const root = $('#root')!
    ratio = Math.min(innerWidth / 1536, innerHeight / 854)
    const h = innerHeight / ratio
    root.style.width = innerWidth / ratio + 'px'
    const rw = innerWidth / ratio
    const stageW = Math.max(rw * 1.165, h * 1.64)
    const stageH = Math.max(h * 1.16, stageW / 2.04)
    root.style.setProperty('--stageW', stageW + 'px')
    root.style.setProperty('--stageH', stageH + 'px')
    root.style.height = h + 'px'
    root.style.transform = 'translate(-50%,-50%) scale(' + ratio + ')'
  }
  window.addEventListener('resize', fit)
  fit()
  function toast(t?: string | null) {
    if (!t) return
    const el = $('#toast')!
    el.textContent = t
    el.className = 'shown'
    clearTimeout(delay)
    delay = window.setTimeout(() => (el.className = ''), 3250)
  }
  function frame(k: string, mode = 'main') {
    reel.reviews.cancelAuto()
    reel.release('#overlay')
    if (mode !== 'game') $('#root')!.classList.remove('focusMode')
    $('#toast')!.className = ''
    $('main')!.inert = false
    screenMode = mode
    reel.render.stage.cancelMove()
    page = ''
    reel.release('main')
    $('main')!.className = mode === 'game' ? '' : mode
    reel.render.stage.drawBack(k)
    if (mode !== 'game') reel.render.stage.resetPan()
  }
  function componentDialog(
    title: string,
    body: Component,
    properties: Record<string, unknown>,
    icon = 'film',
    size = '',
    back?: (() => void) | null,
  ) {
    reel.reviews.cancelAuto()
    const article = $('.sheet article')
    const same = page === title
    const old = same && article?.contains(document.activeElement) ? document.activeElement : null
    const tab = $('.sheet .tabs .on')?.textContent
    const top = same && article ? article.scrollTop : 0
    $('#toast')!.className = ''
    $('main')!.inert = true
    page = title
    reel.render.stage.cancelMove()
    reel.mount('#overlay', Sheet, {
      title,
      body,
      properties,
      art: reel.studio.getDialogArt(title, icon),
      size,
      back,
      onClose: closePanel,
      onInterrupt: reel.reviews.cancelAuto,
      onVnodeBeforeUnmount: reel.reviews.cancelAuto,
    })
    reel.studio.dialogUX(tab === $('.sheet .tabs .on')?.textContent ? top : 0, old)
  }
  function closePanel() {
    if (reel.application.status() === 'importing') return
    if (page === '导入整份备份') reel.application.dispatch({ type: 'cancelImport' })
    reel.release('#overlay')
    $('main')!.inert = false
    page = ''
    if (screenMode === 'game') reel.play.paint()
  }
  function actions(
    title: string,
    message: string,
    choices: Action[],
    icon = 'circle-alert',
    layout = 'row end',
    size = 'tiny',
  ) {
    componentDialog(title, Actions, { message, actions: choices, layout }, icon, size)
  }
  function confirmIt(title: string, desc: string, act: () => void, back?: (() => void) | null) {
    actions(title, desc, [
      { label: '取消', run: back || closePanel },
      { label: '确定', run: act, primary: true },
    ])
  }
  function protectedAction(action: () => void): void {
    const reason = reel.application.blocked() ?? reel.application.protection()
    if (!reason) return action()
    actions('保护当前进度', reason, [{ label: '取消', run: closePanel }])
  }
  function loadSlot(slot: number) {
    const resume = () => {
      if (reel.slot !== slot) {
        const result = reel.application.dispatch({ type: 'load', slot })
        if (!result.applied) return toast(result.reason)
      }
      reel.play.paint()
    }
    if (reel.slot === slot && reel.application.progress().g) return resume()
    protectedAction(resume)
  }
  async function retrySave() {
    const load = reel.application.status() === 'unreadable'
    const result = reel.application.dispatch({ type: 'retry' })
    if (!result.applied) return toast(result.reason)
    await reel.application.idle()
    if (load && reel.application.status() === 'saved') main()
    if (page === '保护当前进度' && reel.application.status() === 'saved') closePanel()
  }
  function tools() {
    return {
      audio: reel.render.toggleSound,
      async fullscreen() {
        try {
          if (document.fullscreenElement) await document.exitFullscreen()
          else await document.documentElement.requestFullscreen()
        } catch {
          toast('请使用浏览器全屏功能')
        }
      },
      saves,
      help,
      settings: reel.studio.settings,
    }
  }
  function main() {
    const last = reel.slot
    const life = reel.application.progress().g
    frame('cover')
    reel.mount('main', Title, {
      tools: tools(),
      runs: reel.meta.runs.length,
      resume: life ? life.name + ' · ' + (life.born + life.a) : undefined,
      onResume: () => loadSlot(last),
      onStart: () => protectedAction(() => casting()),
      onLibrary: () => (reel.application.blocked() ? saves() : reel.end.library()),
    })
  }
  function help() {
    componentDialog('游玩指南', Guide, {}, 'circle-help', 'small')
  }
  function exportData() {
    const data = reel.application.backup()
    if (!data) return toast('存档读取不完整，无法导出整份备份')
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.download = '人生重映-存档-' + Date.now() + '.json'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  const input = document.querySelector<HTMLInputElement>('#file')!
  input.onchange = async () => {
    const file = input.files?.[0]
    if (!file) return
    input.value = ''
    let json
    try {
      if (file.size > 32_000_000) return toast('备份超过 32 MB，未替换本地进度')
      json = await file.text()
    } catch {
      return toast('无法读取这份备份，请选择本游戏导出的 JSON 文件')
    }
    if (page !== '我的存档') return
    const { reason, preview } = reel.application.dispatch({ type: 'previewImport', json })
    if (!preview) return toast(reason)
    confirmIt(
      '导入整份备份',
      '将替换当前三个档位、全部岔路、人生片库和上次使用的档位。旧版自动存档不受影响。　导入后依次为 ' +
        preview.names.map((n) => n || '空白').join('、') +
        '。',
      async () => {
        const result = reel.application.dispatch({ type: 'import', token: preview.token })
        if (!result.applied) return toast(result.reason)
        await reel.application.idle()
        if (reel.application.status() !== 'saved') {
          saves()
          return toast('导入中止，已保留原有进度')
        }
        main()
        toast('三卷存档和片库已恢复')
      },
      () => {
        reel.application.dispatch({ type: 'cancelImport' })
        saves()
      },
    )
  }
  function saves() {
    const data = reel.application.backup()
    componentDialog(
      '我的存档',
      SavePanel,
      {
        data,
        models:
          data?.slots.map((item) =>
            item
              ? reel.render.modelId({
                  f: item.g.f,
                  offset: item.g.a - (reel.application.progress().g?.a ?? 0),
                })
              : 0,
          ) ?? [],
        playing: screenMode === 'game' || screenMode === 'ending',
        onLoad: loadSlot,
        onCopy(slot: number) {
          protectedAction(() => {
            const overwrite = !!data?.slots[slot - 1]
            const copy = () => {
              const result = reel.application.dispatch({ type: 'copy', slot, overwrite })
              if (!result.applied) return toast(result.reason)
              saves()
            }
            if (overwrite) confirmIt('覆盖第 ' + slot + ' 卷', '会替换这里的旧进度。', copy, saves)
            else copy()
          })
        },
        onImport: () => protectedAction(() => input.click()),
        onExport: exportData,
        onTitle: () => protectedAction(main),
        onForks: () => reel.end.chooseFork(reel.forks),
      },
      'archive',
      'small',
    )
  }
  const freshSlot = (data: Snapshot<Backup>) =>
    [1, 2, 3].find((i) => !data.slots[i - 1]) || reel.slot
  function casting(extra?: Partial<Hero> & { o: number }): void {
    const data = reel.application.backup()
    if (!data || reel.application.protection()) return protectedAction(() => casting(extra))
    const e = reel.meta.xp,
      seed = (crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32).toString(32).slice(2, 10)
    const unlocked = Math.floor(e / 2)
    const list = extra
      ? [extra.o]
      : reel
          .shuffle(
            Array.from({ length: Math.min(9, 3 + unlocked) }, (_, i) => i),
            seed,
          )
          .slice(0, 3)
    const initial = {
      seed,
      o: list[0],
      f: 0,
      mode: 0,
      gift: Math.floor(reel.rand(seed) * 6),
      danger: 1,
      free: 0,
      approach: 1,
      challenge: 0,
      quest: 0,
      begin: 0,
      name:
        reel.origins[list[0]][9] + reel.pick(['小满', '向阳', '一鸣', '晓雨', '远', '安安'], seed),
      memory: reel.meta.runs.length ? 1 : 0,
      choice: freshSlot(data),
      ...extra,
    }
    frame('cover', 'casting')
    reel.mount('main', Casting, {
      initial,
      xp: e,
      families: list.map((id) => {
        const [title, place, a, b, story, family, field, , art, surname] = reel.origins[id]
        return {
          id,
          title,
          place,
          work: a + ' × ' + b,
          story,
          family,
          industry: reel.industry(field),
          art,
          surname,
        }
      }),
      gifts: reel.gifts.slice(0, 6 + unlocked),
      quests: reel.challenges
        .slice(0, Math.min(7, 3 + unlocked))
        .map(([title, description]) => [title, description]),
      times: reel.times,
      relics: reel.relics.slice(0, 4 + unlocked),
      slots: [1, 2, 3].map((i) => '第 ' + i + ' 卷' + (data.slots[i - 1] ? ' · 已用' : '')),
      dangers: reel.journal.dangerNames,
      edit(rules: Options, saveRules: (r: Options) => void) {
        componentDialog(
          '这一生的规则',
          Rules,
          {
            initial: rules,
            dangers: reel.journal.dangerNames,
            approaches: reel.presets3.map((p) => p.label),
            scenarios: e ? reel.scenarios.slice(0, 2 + unlocked) : [],
            onSave(draft: Options) {
              saveRules(draft)
              closePanel()
            },
          },
          'dices',
          'small',
        )
      },
      onBack: main,
      onBegin: begin,
    })
  }
  function begin({ choice, ...d }: Hero & { choice: number }) {
    if (!d.name.trim()) {
      toast('先为主角取一个中文、字母或数字名字')
      return
    }
    const overwrite = !!reel.application.backup()?.slots[choice - 1]
    const act = () => {
      const result = reel.application.dispatch({ type: 'start', hero: d, slot: choice, overwrite })
      if (!result.applied) return toast(result.reason)
      reel.play.paint(result.alerts)
    }
    if (overwrite)
      confirmIt(
        '替换第 ' + choice + ' 卷？',
        '此存档已有一段人生。你也可以取消后改选档位，或先导出备份。',
        act,
      )
    else act()
  }
  return {
    $,
    $$,
    read,
    write,
    money,
    toast,
    frame,
    componentDialog,
    actions,
    closePanel,
    confirmIt,
    protectedAction,
    retrySave,
    loadSlot,
    main,
    help,
    exportData,
    saves,
    casting,
    tools,
    get screenMode() {
      return screenMode
    },
    get page() {
      return page
    },
    get ratio() {
      return ratio
    },
  }
}
