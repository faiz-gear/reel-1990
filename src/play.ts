import type { Reel } from './screens'
import Photos from './components/games/Photos.vue'
import Wires from './components/games/Wires.vue'
import Steam from './components/games/Steam.vue'
import Transfer from './components/games/Transfer.vue'
import Cashier from './components/games/Cashier.vue'
import Blackboard from './components/games/Blackboard.vue'
import Flick from './components/games/Flick.vue'
import { gameFor, gameTitle } from './core/minigames.ts'
import World from './components/World.vue'
import Speed from './components/Speed.vue'
import type { Game } from './core/minigames'
import type { Snapshot, Effect } from './core/model'
export default function installPlay(reel: Reel) {
  let showLabels = true
  let night = false
  function goTime(n: number, auto = false): void {
    reel.reviews.cancelAuto()
    if (reel.g.story) {
      reel.studio.folded = false
      reel.studio.showStage()
      return reel.ui.toast('请先决定眼前的事')
    }
    const run = (acceptGap = false) => {
      const prior = reel.studio.measureLife()
      if (reel.journal.nextAlert()) return
      const result = reel.application.dispatch({ type: 'advance', months: n, auto, acceptGap })
      if (!result.applied) return reel.ui.toast(result.reason)
      paint(result.alerts)
      reel.studio.recentChanges(prior)
      if (!reel.g.rules.hideReview) reel.reviews.reviewPeriod()
      else if (!reel.g.done) reel.reviews.queueNext()
    }
    if (
      reel.g.a >= 18 &&
      !reel.enrolled() &&
      reel.g.job < 0 &&
      !reel.g.biz &&
      !reel.g.retired &&
      reel.finances().net < 0 &&
      reel.g.flags.gap !== reel.g.a
    )
      reel.ui.actions(
        '下一笔生活费',
        '目前没有固定工作，照现在的计划每个月会少 ' +
          reel.yuan(-reel.finances().net) +
          '。现金用完会记成负债。',
        [
          { label: '看看招聘', primary: true, run: () => reel.panels.panel('job') },
          { label: '本年仍按计划继续', run: () => run(true) },
        ],
        'wallet',
        'row',
      )
    else run()
  }
  function jump(): void {
    reel.ui.componentDialog(
      '时间放映速度',
      Speed,
      {
        month: reel.g.m,
        auto: reel.studio.prefs.auto,
        onAdvance: goTime,
        onToggle: reel.reviews.toggleAuto,
      },
      'clock-3',
      'tiny',
    )
  }
  function pickStory(index: number, field?: number, ref = reel.g.story?.ref ?? ''): void {
    const choice = reel.g.story?.choices[index]
    if (choice && [1, 2].includes(choice.e.edu ?? 0) && field == null && !reel.blocked(choice))
      return reel.panels.chooseMajor(index)
    const prior = reel.studio.measureLife()
    const result = reel.application.dispatch({ type: 'choose', ref, index, field })
    if (!result.applied) return reel.ui.toast(result.reason)
    reel.render.beep(784, 0.35, 0.03, 0.08)
    paint(result.alerts)
    reel.studio.recentChanges(prior)
    reel.reviews.queueNext()
  }
  const weather = () =>
    reel.choose(['sun', 'sun', 'cloud', 'cloud-rain', 'sunrise'], 'weather' + reel.g.a + reel.g.m)
  function paint(alerts: string[] = []): void {
    if (reel.g.done) {
      reel.end.ending()
      return
    }
    const w = weather(),
      s = reel.g.story,
      r = reel.g.result,
      location = reel.application.scene()!,
      k = location.place,
      now =
        reel.news[reel.year() - 1990] ||
        (reel.year() > 2026
          ? '未来推演 · ' + reel.g.city + '，' + (reel.g.mode ? '平行年代' : '新的年月') + '。'
          : '')
    const scene = [
      ['home', 'house', '家里'],
      [
        'street',
        'map-pin',
        reel.g.a < 18 && reel.g.o === 1
          ? '老家'
          : reel.g.a < 18 && reel.g.o === 0
            ? '厂区'
            : reel.g.a < 20
              ? '老街'
              : '市区',
      ],
      ['school', 'school', reel.enrolled() ? '宿舍' : '校园'],
      ['office', 'building-2', reel.g.biz ? '店里' : '单位'],
      ['shop', 'store', '小馆'],
    ].filter(
      ([v]) =>
        v === 'home' ||
        (v === 'street' && reel.g.a >= 3) ||
        (v === 'school' && reel.g.a >= 6) ||
        (v === 'office' && reel.g.a >= 18) ||
        (v === 'shop' && reel.g.a >= 10 && (!reel.g.biz || ![0, 5].includes(reel.g.biz.kind))),
    )
    if (reel.studio.reelStage !== reel.g.a + '-' + reel.g.m + '-' + reel.g.seed + '-' + s?.t) {
      reel.studio.folded = !s && !r
      reel.studio.reelStage = reel.g.a + '-' + reel.g.m + '-' + reel.g.seed + '-' + s?.t
    }
    const letter = reel.g.mail[0]
    const mail = letter
      ? reel.g.people[letter.id].name + ' · ' + reel.mailInfo[letter.type][0]
      : reel.g.letters[0]
    reel.ui.frame(k, 'game')
    const life = reel.g
    reel.mount('main', World, {
      g: life,
      tools: reel.ui.tools(),
      weather: w,
      night,
      showLabels,
      scene,
      mail,
      news: now,
      location: {
        ...location,
        markers: location.markers.map(([icon, label, x, y, action]) => [
          icon,
          k === 'street' && action === 'game' && life.a < 12 ? '拍画片' : label,
          x,
          y,
          action,
        ]),
      },
      rain:
        reel.studio.prefs.motion && reel.render.stage.outdoors.includes(k) && w === 'cloud-rain',
      invite: reel.studio.invite(),
      mailCount: reel.mailCount(),
      urgent: reel.urgentMail(),
      auto: reel.studio.prefs.auto,
      phase: reel.ages(life.a),
      headline: reel.headline(),
      model: reel.render.modelId(life),
      cap: reel.cap(),
      cash: reel.ui.money(life.cash),
      still: reel.studio.still(s?.t || r?.t || '相册'),
      choices: s?.choices.map((c) => ({
        label: c.l,
        reason: reel.blocked(c),
        hint: reel.optionHint(s, c),
      })),
      onPanel: reel.panels.panel,
      onNotebook: reel.studio.notebook,
      onMenu: systemMenu,
      onChoose: (i: number, ref: string) => pickStory(i, undefined, ref),
      onPrepare: reel.journal.prepare,
      onMap: reel.district.cityMap,
      onVisit: (id: string) => reel.district.visitScene(id, false),
      onMailbox: reel.journal.readMailbox,
      onLens(icon: string) {
        switch (icon) {
          case 'camera':
            return reel.studio.toggleLens()
          case 'sun':
          case 'moon':
            night = !night
            return paint()
          case 'zoom-out':
            return reel.render.stage.magnify(-0.2)
          case 'zoom-in':
            return reel.render.stage.magnify(0.2)
          case 'eye':
            showLabels = !showLabels
            return paint()
          case 'rotate-ccw':
            return reel.render.stage.resetPan()
          case 'expand':
            return reel.studio.focusScene()
        }
      },
      onMarker: (x: number, y: number, action: string) =>
        reel.render.stage.go(x / 100, y / 100, () => interact(action)),
      onInfo: () => (life.a < 3 ? reel.ui.help() : reel.panels.panel('plan')),
      onFold: reel.studio.toggleStory,
      onAuto: reel.reviews.toggleAuto,
      onJump: jump,
      onYear: () => goTime(12 - life.m),
      onPrompt() {
        reel.studio.folded = false
        reel.studio.showStage()
        reel.ui.$('.opts button:enabled')?.focus()
      },
    })
    reel.studio.showStage()
    reel.studio.markOpening()
    reel.render.stage.initLand()
    if (alerts.length) reel.ui.toast(alerts.slice(-4).join('　·　'))
  }
  function systemMenu() {
    reel.ui.actions(
      '暂停放映',
      '',
      [
        { label: '返回人生', run: reel.ui.closePanel, primary: true },
        { label: '存档与备份', run: reel.ui.saves },
        { label: '放映设置', run: reel.studio.settings },
        { label: '游玩指南', run: reel.ui.help },
        { label: '我的人生片库', run: reel.end.library },
        { label: '回到标题', run: () => reel.ui.protectedAction(reel.ui.main) },
      ],
      'pause',
      'stack',
    )
  }
  // Explore actions use flat effects plus optional learning and a social interaction.
  function activityPreview(e: Snapshot<Effect>, count: number) {
    const gains = []
    const values = { ...e }
    const training = e.learn || (e.skill ? [reel.g.focus, e.skill] : null)
    if (training) {
      const [i, points] = training,
        attribute = reel.jobs[i][1]
      const extra = Math.min(250 - reel.g.skills[i], points * count * reel.skillFactor(i))
      values[attribute] = (values[attribute] || 0) + points * 0.24
      gains.push(reel.industry(i) + (extra > 0 ? ' +' + reel.growthNumber(extra) : ' 已满'))
    }
    for (const k of reel.growthKeys) {
      if (!values[k]) continue
      const delta = values[k]! * count
      const net = ['cash', 'xp'].includes(k)
        ? delta
        : reel.clamp(reel.g[k] + delta, 0, k === 'score' ? 150 : 100) - reel.g[k]
      if (net) gains.push(reel.stats[k] + ' ' + reel.growthValue(k, net, true))
    }
    if (e.who != null) gains.push('与' + reel.g.people[e.who].name + '增进感情')
    return gains.length
      ? (count > 1 ? '预计合计 · ' : '预计 · ') + gains.join('，')
      : '相关属性已到上限'
  }
  function interact(f: string) {
    if (['clinic', 'invest', 'asset', 'family', 'city', 'group'].includes(f))
      return reel.panels.panel(f)
    if (f === 'job') return reel.panels.panel('job')
    if (f === 'biz') return reel.panels.panel(reel.g.a < 18 ? 'shop' : 'biz')
    if (f === 'buy') return reel.panels.panel('shop')
    if (f === 'meet') return reel.panels.panel('people')
    if (f === 'travel') return reel.panels.panel('city')
    const game = gameFor(f, reel.application.scene()!.place, reel.g.a)
    if (game) return openGame(game)
    return reel.district.practice(f)
  }
  let boardOpen = false
  let boardKey = ''
  let boardClosedAt = -Infinity
  function releaseBoardKey() {
    if (boardKey && !boardOpen) boardClosedAt = performance.now()
    boardKey = ''
  }
  document.addEventListener('keyup', (e) => {
    if (e.code === boardKey) releaseBoardKey()
  })
  window.addEventListener('blur', releaseBoardKey)
  function openGame(game: Game) {
    if (reel.g.energy < 20) return reel.ui.toast('挑战需要 20 精力，明年恢复')
    const { ref } = reel.application.scene()!
    const [component, icon, size] = (
      {
        pairs: [Photos, 'puzzle', 'small puzzlePage'],
        circuit: [Wires, 'puzzle', 'small puzzlePage'],
        orders: [Steam, 'puzzle', 'small puzzlePage'],
        route: [Transfer, 'puzzle', 'small puzzlePage'],
        flick: [Flick, 'gamepad-2', 'tiny'],
        memory: [Blackboard, 'puzzle', 'small'],
        change: [Cashier, 'coins', 'tiny'],
      } as const
    )[game]
    reel.ui.componentDialog(
      gameTitle(game, reel.g.a),
      component,
      {
        ...(['memory', 'pairs'].includes(game) ? { age: reel.g.a } : {}),
        ...(game === 'pairs' ? { onMatch: () => reel.render.beep(880, 0.3, 0.03) } : {}),
        onFinish(won: boolean) {
          const prior = reel.studio.measureLife()
          const result = reel.application.dispatch({ type: 'finishGame', ref, game, won })
          if (!result.applied) return reel.ui.toast(result.reason)
          paint(result.alerts)
          reel.studio.recentChanges(prior)
        },
        onVnodeMounted() {
          boardOpen = true
        },
        onVnodeUnmounted() {
          boardOpen = false
          boardClosedAt = performance.now()
        },
      },
      icon,
      size,
    )
  }
  document.addEventListener('keydown', (e) => {
    if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
    const targetElement = e.target instanceof Element ? e.target : null
    const space = e.code === 'Space' || e.key === ' '
    if (
      e.key !== 'Escape' &&
      targetElement?.closest('input,select,textarea,summary,[contenteditable]')
    )
      return
    if (
      e.repeat &&
      (space ||
        e.code === 'KeyN' ||
        e.code === 'KeyA' ||
        e.key === 'Escape' ||
        e.key === 'Enter' ||
        /^[1-9]$/.test(e.key))
    ) {
      e.preventDefault()
      if (/^[1-9]$/.test(e.key)) reel.ui.toast('请松开按键后再选择')
      return
    }
    const action = space || e.key === 'Enter' || /^[1-9]$/.test(e.key)
    if (boardOpen && (action || e.key === 'Escape')) boardKey = e.code
    if (e.key === 'Escape' && reel.ui.page) return reel.ui.closePanel()
    if (e.key === 'Escape' && reel.ui.screenMode === 'game') return systemMenu()
    if (reel.ui.page) {
      const play = reel.ui.$('.sheet .strike')
      if (space && play) {
        e.preventDefault()
        play.click()
        return
      }
      if (reel.ui.page === '成长回顾') {
        if (
          space ||
          e.code === 'KeyN' ||
          (e.key === 'Enter' && !targetElement?.closest('button'))
        ) {
          e.preventDefault()
          reel.ui.$('.reviewContinue')?.click()
        } else if (e.code === 'KeyA' && reel.ui.screenMode === 'game') reel.reviews.toggleAuto()
        return
      }
      if (reel.ui.page === '时间放映速度') {
        if (e.code === 'KeyN') goTime(1200)
        if (e.code === 'KeyA') reel.reviews.toggleAuto()
      }
      const target = /^[1-9]$/.test(e.key)
        ? reel.ui.$$('.sheet .gameKey')[+e.key - 1]
        : e.key === 'Enter' && !targetElement?.closest('button:not(.gameKey)')
          ? reel.ui.$('.sheet .gameSubmit:enabled')
          : null
      if (target) {
        e.preventDefault()
        target.click()
      }
      return
    }
    if (reel.ui.screenMode !== 'game' || e.repeat) return
    // The board can disappear on keydown. Protect the story through release and the next tap,
    // even if a slow frame delays delivery of that tap.
    if (action && (boardKey || e.timeStamp - boardClosedAt < 300)) {
      e.preventDefault()
      return
    }
    if (e.code === 'KeyL') reel.journal.readMailbox()
    if (e.code === 'KeyM') reel.district.cityMap()
    if (/^[1-9]$/.test(e.key)) pickStory(+e.key - 1)
    if (space && !document.activeElement?.matches('button:focus-visible')) {
      e.preventDefault()
      goTime(12 - reel.g.m)
    }
    if (e.code === 'KeyN') goTime(1200)
    if (e.code === 'KeyA') reel.reviews.toggleAuto()
    if (e.code === 'KeyF') reel.studio.focusScene()
    if (e.code === 'KeyP') reel.panels.panel('plan')
    if (e.code === 'KeyR') reel.panels.panel('people')
    if (e.code === 'KeyS') reel.ui.saves()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reel.reviews.cancelAuto()
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (reel.reviews.autoTimer && e.target instanceof Element && !e.target.closest('.autoCount'))
        reel.reviews.cancelAuto()
    },
    true,
  )
  return {
    goTime,
    jump,
    pickStory,
    weather,
    paint,
    systemMenu,
    activityPreview,
    interact,
  }
}
