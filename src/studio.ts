import type { Reel } from './screens'
import Plan from './components/Plan.vue'
import Notebook from './components/Notebook.vue'
import { watch } from 'vue'
import Settings from './components/Settings.vue'
export default function installStudio(reel: Reel) {
  const propNames: Record<string, string> = {
    'calendar-days': 'plan',
    'user-round': 'self',
    'briefcase-business': 'job',
    users: 'people',
    contact: 'people',
    'book-open': 'log',
    heart: 'heart',
    wallet: 'asset',
    'trending-up': 'asset',
    coins: 'asset',
    archive: 'library',
    film: 'library',
    mail: 'letter',
    'circle-help': 'book',
    'sliders-horizontal': 'radio',
    store: 'job',
    coffee: 'sprout',
    pause: 'tv',
    'shopping-bag': 'gift',
    puzzle: 'gift',
    'gamepad-2': 'camera',
    'map-pin': 'bike',
    'clock-3': 'plan',
    'building-2': 'job',
    ticket: 'library',
    'wallet-cards': 'asset',
    'hand-coins': 'asset',
    'book-heart': 'heart',
  }
  function still(title: string) {
    return /照片|相册|照相|全家福/.test(title)
      ? 'camera'
      : /来信|信封|快递|邮|一封/.test(title)
        ? 'letter'
        : /钱|理财|房|第一桶金|贷/.test(title)
          ? 'asset'
          : /朋友|同学|同桌|电话/.test(title)
            ? 'people'
            : /爱|家人|心|伴侣/.test(title)
              ? 'heart'
              : /学|考试|录取|成绩|课|读书/.test(title)
                ? 'book'
                : /上班|工作|职业|简历|工位|店|创业/.test(title)
                  ? 'job'
                  : /网络|网吧|电脑|游戏/.test(title)
                    ? 'pc'
                    : /电视/.test(title)
                      ? 'tv'
                      : /音乐|弹唱/.test(title)
                        ? 'guitar'
                        : /车|行李|出发|旅行/.test(title)
                          ? 'bike'
                          : ['radio', 'gift', 'sprout', 'log', 'plan', 'camera', 'self', 'letter'][
                              reel.hash(title) % 8
                            ]
  }
  const prefs = reel.projection.preferences
  Object.assign(prefs, reel.ui.read('prefs', {}))
  watch(
    prefs,
    () => {
      applyPrefs()
      if (!reel.ui.write('prefs', prefs)) reel.ui.toast('本次设置仅在当前窗口生效')
    },
    { flush: 'sync' },
  )
  function applyPrefs() {
    const root = reel.ui.$('#root')!
    root.classList.toggle('reduce', !prefs.motion)
    root.classList.toggle('reading', !!prefs.large)
    root.classList.toggle('contrast', !!prefs.contrast)
    root.classList.toggle('compactPins', !prefs.tags)
  }
  applyPrefs()
  function settings() {
    const autoAtOpen = prefs.auto
    reel.ui.componentDialog(
      '放映设置',
      Settings,
      {
        strategy:
          reel.ui.screenMode === 'game'
            ? reel.journal.dangerNames[reel.g.danger] +
              ' · ' +
              (reel.presets3[reel.g.approach]?.label || '自定义')
            : undefined,
        onControls: reel.journal.controls,
        onSound: reel.render.toggleSound,
        onHelp: reel.ui.help,
        onFinish() {
          reel.ui.closePanel()
          if (!autoAtOpen && prefs.auto && reel.ui.screenMode === 'game') reel.reviews.queueNext()
        },
      },
      'sliders-horizontal',
      'small',
    )
  }
  function focusScene() {
    const root = reel.ui.$('#root')!
    root.classList.toggle('focusMode')
    reel.render.stage.resetPan()
  }
  function getDialogArt(title: string, icon: string) {
    const byTitle: Record<string, string> = {
      窗边的书桌: 'book',
      工位上的便签: 'pc',
      机房接线: 'pc',
      末班车换乘: 'bike',
      相册找对子: 'camera',
      拍画片: 'log',
      蒸笼拼单: 'job',
    }
    return byTitle[title] || propNames[icon] || still(title)
  }
  function sheetMoved() {
    const a = reel.ui.$('.sheet article')!
    if (!a) return
    a.classList.toggle('scrollable', a.scrollHeight > a.clientHeight + 2)
    a.parentElement!.classList.toggle('more', a.scrollTop + a.clientHeight < a.scrollHeight - 3)
  }
  function dialogUX(top: number, old: Element | null) {
    const a = reel.ui.$('.sheet article')!
    a.onscroll = sheetMoved
    a.scrollTop = top
    sheetMoved()
    if (old) {
      const tgt = [...a.querySelectorAll('button')].find(
        (x) => x.textContent === old.textContent && !x.disabled,
      )
      if (tgt) tgt.focus({ preventScroll: true })
    }
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && reel.ui.page) {
      const items = [
        ...reel.ui
          .$('.sheet')!
          .querySelectorAll<HTMLElement>('button:enabled, input,select,summary,[tabindex="0"]'),
      ].filter((el) => el.getClientRects().length)
      const i = items.findIndex((x) => x === document.activeElement)
      if (i < 0 || (i === 0 && e.shiftKey) || (i === items.length - 1 && !e.shiftKey)) {
        e.preventDefault()
        items[e.shiftKey ? items.length - 1 : 0]?.focus()
      }
    }
    if (
      e.code === 'Escape' &&
      !reel.ui.page &&
      reel.ui.$('#root')!.classList.contains('focusMode')
    ) {
      focusScene()
      e.stopImmediatePropagation()
    }
  })

  const planColors = ['#337e6e', '#d79637', '#b75538', '#ac7792', '#5093ad', '#899744']
  const ribbon = ['均衡', '专注', '多赚一点', '家庭优先', '练习专长']
  function planView() {
    const g = reel.g
    const labels = reel.plans.slice()
    if (g.a >= 18 && !reel.enrolled()) labels[0] = '工作'
    reel.ui.componentDialog(
      '生活计划',
      Plan,
      {
        initial: g.plan,
        focus: g.focus,
        age: g.a,
        stress: g.stress,
        labels,
        colors: planColors,
        specialties: reel.jobs.map(([name], i) => name + ' · Lv.' + reel.rank(g.skills[i])),
        presets: ribbon.map((title, i) => ({ title, parts: reel.preset[i] })),
        onSave(parts: number[], focus: number) {
          const result = reel.application.dispatch({ type: 'plan', parts, focus })
          if (!result.applied) return reel.ui.toast(result.reason)
          reel.play.paint(result.alerts)
          reel.ui.toast(['日常安排已更新', ...result.alerts].join(' · '))
        },
        onCancel: reel.ui.closePanel,
        onDiscard: () => queueMicrotask(() => reel.ui.toast('未保存这次调整，仍按原计划生活')),
      },
      'calendar-days',
    )
  }

  function memoryLine(s: string) {
    const x = s.replace(/\s*·\s*\d+$/, '')
    if (x === '聊聊近况') return '坐在一起说了好久的话'
    if (x === '一起散步') return '一起散步，一直走到路灯亮起来'
    if (x.startsWith('请教')) return '一起琢磨' + x.slice(2) + '的窍门'
    return x
  }
  let reelStage = '',
    folded = false,
    lensOpen = false
  function toggleStory() {
    folded = !folded
    showStage()
  }
  function toggleLens() {
    lensOpen = !lensOpen
    showStage()
  }
  function showStage() {
    const game = reel.ui.$('.game')
    if (!game) return
    game.classList.toggle('storyFolded', folded)
    game.classList.toggle('toolsOpen', lensOpen)
    reel.ui.$('.adjustLens')?.setAttribute('aria-expanded', String(lensOpen))
    const cue = reel.ui.$('.cue span')
    if (cue) cue.textContent = folded ? '查看故事' : '选择剧情'
    const book = reel.ui.$('aside')
    if (book) {
      book.inert = folded
      book.setAttribute('aria-hidden', String(folded))
    }
    const active = reel.ui.$('.unfold')
    if (active) active.inert = !folded
    reel.ui
      .$$('.marker.rightPin')
      .forEach((m) => (m.querySelector('button')!.tabIndex = folded ? 0 : -1))
  }
  function stageClick(e: PointerEvent) {
    if (!(e.target instanceof Element)) return
    if (reel.ui.page || reel.ui.screenMode !== 'game') return
    if (e.target.closest('#land') && !e.target.closest('button')) {
      folded = true
      if (reel.render.stage.zoom <= 1) lensOpen = false
      showStage()
    }
    if (e.target.closest('.marker button')) {
      folded = true
      showStage()
    }
  }
  document.addEventListener('pointerdown', stageClick)
  document.addEventListener(
    'click',
    (e) => {
      if (!(e.target instanceof Element) || !prefs.motion || (!e.clientX && !e.clientY)) return
      const root = reel.ui.$('#root')!,
        r = root.getBoundingClientRect()
      const x = (e.clientX - r.x) / reel.ui.ratio,
        y = (e.clientY - r.y) / reel.ui.ratio
      const count = e.target.closest('.option,.ticket,.primary,.hot') ? 11 : 0
      for (let i = 0; i <= count; i++) {
        const el = document.createElement('i'),
          angle = i * 2.4
        el.className = i ? 'shimmer' : 'touchRing'
        el.style.cssText =
          'left:' +
          x +
          'px;top:' +
          y +
          'px;--dx:' +
          Math.cos(angle) * (23 + i * 5) +
          'px;--dy:' +
          (Math.sin(angle) * (28 + i * 4) - 16) +
          'px;'
        root.append(el)
        setTimeout(() => el.remove(), 790)
      }
    },
    true,
  )
  const grain = reel.render.paintCanvas(156, 156, (q) => {
    const dots = q.createImageData(156, 156)
    let seed = 3232
    for (let i = 0; i < dots.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647
      dots.data[i] = 91
      dots.data[i + 1] = 54
      dots.data[i + 2] = 9
      dots.data[i + 3] = seed % 17
    }
    q.putImageData(dots, 0, 0)
  })
  reel.ui.$('#root')!.style.setProperty('--fibers', 'url(' + grain.toDataURL() + ')')

  function notebook() {
    const { g, forks } = reel
    const [quest, description] = reel.challenges[g.quest]
    reel.ui.componentDialog(
      '人生手记',
      Notebook,
      {
        age: g.a,
        quest,
        description,
        completed: g.questDone,
        canRewind: !!forks.length,
        entries: g.log.map((x) => ({
          ...x,
          model: reel.render.modelId({ f: g.f, offset: x.a - g.a }),
        })),
        review: g.review,
        onRewind: () => reel.end.chooseFork(reel.forks),
        onReview: () => reel.reviews.reviewPeriod(true),
      },
      'book-open',
      'big',
    )
  }
  function invite() {
    const text =
      reel.g.a < 3
        ? '点地面收好故事，点物件探索'
        : reel.g.a < 18
          ? '功课 ' +
            reel.R(reel.g.score) +
            '　·　' +
            reel.industry(reel.g.focus) +
            ' Lv.' +
            reel.rank(reel.g.skills[reel.g.focus])
          : reel.g.stress > 78
            ? '压力过高，点此调整计划'
            : '月结 ¥' +
              reel.ui.money(reel.finances().net) +
              '　·　' +
              reel.industry(reel.g.focus) +
              ' Lv.' +
              reel.rank(reel.g.skills[reel.g.focus])
    return text
  }
  function recentChanges(before: number[]) {
    if (!before || reel.ui.screenMode !== 'game' || !prefs.motion) return
    if (!reel.g.story) reel.render.stage.wave()
    const marks = reel.ui.$$('.metric')
    ;(['energy', 'hp', 'joy', 'cash'] as const).forEach((k, i) => {
      const change = reel.R(reel.g[k]) - before[i]
      if (!change || !marks[i]) return
      const note = document.createElement('em')
      note.className = 'impact ' + (change < 0 ? 'down' : '')
      note.textContent = (change < 0 ? '−' : '+') + reel.ui.money(Math.abs(change))
      marks[i].append(note)
      setTimeout(() => note.remove(), 1650)
    })
  }
  const measureLife = () => [reel.g.energy, reel.g.hp, reel.g.joy, reel.g.cash].map(reel.R)
  function markOpening() {
    const book = reel.ui.$('.story')
    if (!book) return
    if (book.scrollHeight > book.clientHeight + 4) book.classList.add('packed')
    const update = () =>
      book.parentElement!.classList.toggle(
        'readMore',
        book.scrollHeight > book.scrollTop + book.clientHeight + 4,
      )
    book.onscroll = update
    update()
  }
  const vocationalArt = reel.requirements.map((j) => j.icon)
  return {
    still,
    settings,
    focusScene,
    getDialogArt,
    sheetMoved,
    dialogUX,
    planColors,
    ribbon,
    planView,
    memoryLine,
    toggleStory,
    toggleLens,
    showStage,
    notebook,
    invite,
    recentChanges,
    measureLife,
    markOpening,
    vocationalArt,
    prefs,
    get folded() {
      return folded
    },
    set folded(value: boolean) {
      folded = value
    },
    get reelStage() {
      return reelStage
    },
    set reelStage(value: string) {
      reelStage = value
    },
  }
}
