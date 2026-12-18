import Photos from './components/games/Photos.vue'
import Wires from './components/games/Wires.vue'
import Steam from './components/games/Steam.vue'
import Transfer from './components/games/Transfer.vue'
import Cashier from './components/games/Cashier.vue'
import Blackboard from './components/games/Blackboard.vue'
import Flick from './components/games/Flick.vue'
import { gameFor, gameTitle } from './core/minigames.ts'
import Hud from './components/Hud.vue'
import Story from './components/Story.vue'
export default function installPlay(reel) {
  let showLabels = true
  let night = false
  const nav = [
    ['user-round', '我的', 'self'],
    ['calendar-days', '计划', 'plan'],
    ['users', '关系', 'people'],
    ['briefcase-business', '事业', 'job'],
    ['wallet', '资产', 'asset'],
    ['book-open', '手记', 'log'],
    ['film', '片库', 'library'],
  ]
  function goTime(n, auto = false) {
    reel.cancelAuto()
    if (reel.g.story) {
      reel.folded = false
      reel.showStage()
      return reel.toast('请先决定眼前的事')
    }
    const run = (acceptGap = false) => {
      let prior = reel.measureLife()
      if (reel.nextAlert()) return
      const result = reel.application.dispatch({ type: 'advance', months: n, auto, acceptGap })
      if (!result.applied) return reel.toast(result.reason)
      paint(result.alerts)
      reel.recentChanges(prior)
      if (!reel.g.rules.hideReview) reel.reviewPeriod()
      else if (!reel.g.done) reel.queueNext()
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
      reel.modal(
        '下一笔生活费',
        '<p>目前没有固定工作，照现在的计划每个月会少 ' +
          reel.yuan(-reel.finances().net) +
          '。现金用完会记成负债。</p><div class="row">' +
          reel.B('看看招聘', () => reel.panel('job'), 'primary') +
          reel.B(
            '本年仍按计划继续',
            () => {
              run(true)
            },
            'soft',
          ) +
          '</div>',
        'wallet',
        'tiny',
      )
    else run()
  }
  function jump() {
    reel.modal(
      '时间放映速度',
      '<p>计划按月运行。遇到要紧的决定、亲友来信或结局时，快进会停下。</p><div class="grid2">' +
        [
          [1, '过一个月'],
          [3, '过一季度'],
          [12 - reel.g.m, '到下一年'],
          [1200, '到下一件事'],
        ]
          .map(([n, s]) => reel.B(reel.I('fast-forward') + s, () => goTime(n), 'soft'))
          .join('') +
        '</div>' +
        reel.hr +
        reel.B(
          reel.I(reel.prefs.auto ? 'pause' : 'play') +
            (reel.prefs.auto ? '关闭' : '开启') +
            '自动快进　A',
          reel.toggleAuto,
          'soft wide',
        ) +
        '<small>按 N 跳到下一件事。开启自动后，做完选择 3 秒后推进。打开菜单或点击场景可暂停这一次。</small>',
      'clock-3',
      'tiny',
    )
  }
  function pickStory(index, field, ref = reel.g.story?.ref) {
    const choice = reel.g.story?.choices[index]
    if ([1, 2].includes(choice?.e.edu) && field == null && !reel.blocked(choice))
      return reel.chooseMajor(index)
    const prior = reel.measureLife()
    const result = reel.application.dispatch({ type: 'choose', ref, index, field })
    if (!result.applied) return reel.toast(result.reason)
    reel.beep(784, 0.35, 0.03, 0.08)
    paint(result.alerts)
    reel.recentChanges(prior)
    reel.queueNext()
  }
  const weather = () =>
    reel.choose(['sun', 'sun', 'cloud', 'cloud-rain', 'sunrise'], 'weather' + reel.g.a + reel.g.m)
  function paint(alerts = []) {
    if (reel.g.done) {
      reel.ending()
      return
    }
    let w = weather(),
      s = reel.g.story,
      r = reel.g.result,
      location = reel.application.scene(),
      k = location.place,
      now =
        reel.news[reel.year() - 1990] ||
        (reel.year() > 2026
          ? '未来推演 · ' + reel.g.city + '，' + (reel.g.mode ? '平行年代' : '新的年月') + '。'
          : '')
    let scene = [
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
    if (reel.reelStage !== reel.g.a + '-' + reel.g.m + '-' + reel.g.seed + '-' + s?.t) {
      reel.folded = !s && !r
      reel.reelStage = reel.g.a + '-' + reel.g.m + '-' + reel.g.seed + '-' + s?.t
    }
    let note = reel.mailCount()
      ? reel.B(
          reel.I('mail', 17) +
            (reel.g.mail.length
              ? reel.g.people[reel.g.mail[0].id].name +
                ' · ' +
                reel.mailInfo[reel.g.mail[0].type][0]
              : reel.g.letters[0]) +
            (reel.mailCount() > 1 ? ' 等' : '') +
            reel.I('chevron-right', 15),
          () => reel.panel('letters'),
          'news mail',
        )
      : now
        ? '<div class="news">' + reel.I('radio', 17) + now + '</div>'
        : ''
    reel.frame(
      `<header class="hud"></header>
 <div class="playArea"><div class="world"><div class="lighting ${night ? 'night' : w === 'cloud-rain' ? 'overcast' : ''}"></div>${reel.drizzle(k, w)}<div class="worldbar"><div class="row">${reel.B(reel.I('map', 19) + ' 城市', reel.cityMap, 'sceneBtn cityGo', false, '城市地图')}${scene
   .map(([v, i, t]) =>
     reel.B(
       reel.I(i, 18) + t,
       () => reel.visitScene(v, false),
       'sceneBtn ' + (v === location.view ? 'active' : ''),
     ),
   )
   .join(
     '',
   )}${reel.B(reel.I('mail', 18) + ' 来信 ' + (reel.mailCount() || ''), reel.readMailbox, 'sceneBtn post ' + (reel.mailCount() ? 'unread' : ''), false, '近况与来信')}</div><div class="row lens">${
   reel.ib('camera', reel.toggleLens, '镜头工具', 'adjustLens') +
   reel.ib(
     night ? 'sun' : 'moon',
     () => {
       night = !night
       paint()
     },
     night ? '切到日间' : '切到夜间',
   ) +
   reel.ib(
     'zoom-out',
     () => {
       reel.stage.magnify(-0.2)
     },
     '缩小',
   ) +
   reel.ib(
     'zoom-in',
     () => {
       reel.stage.magnify(+0.2)
     },
     '放大',
   ) +
   reel.ib(
     'eye',
     () => {
       showLabels = !showLabels
       paint()
     },
     '显示或隐藏标记',
   ) +
   reel.ib('rotate-ccw', reel.stage.resetPan, '重置镜头') +
   reel.ib('expand', reel.focusScene, '沉浸模式', 'enlarge')
 }</div></div>
 <div class="extent"><div id="land">${
   showLabels
     ? location.markers
         .map((v) =>
           reel.pin(
             v[0],
             k === 'street' && v[4] === 'game' && reel.g.a < 12 ? '拍画片' : v[1],
             ...v.slice(2),
           ),
         )
         .join('')
     : ''
 }<div class="visitor" hidden></div></div></div>
 ${reel.invite()}${reel.g.a >= 3 ? reel.B(reel.I('activity', 16) + '压力 ' + reel.R(reel.g.stress), () => reel.panel('plan'), 'pressure ' + (reel.g.stress > 70 ? 'high' : '')) : ''}</div><aside class="${s ? 'decision' : 'receipt'}"><div class="cornerClip"></div><div class="perfs"></div><div class="story ${s ? 'pending' : 'settled'} ${s?.choices.length >= 4 ? 'tight' : ''}"></div>${note}<div class="perfs"></div>${reel.ib('chevron-right', reel.toggleStory, '收起故事', 'foldStory')}</aside>${reel.openStory(s, r)}</div>
 <footer><div class="dock">${nav.map(([, t, n]) => reel.sceneTip(t, n)).join('')}</div>
 <div class="time">${reel.timeCue(s)}</div></footer>`,
      k,
      'game',
    )
    const life = reel.application.progress().g
    reel.mount('.hud', Hud, {
      hero: life,
      tools: reel.tools(),
      year: reel.year(),
      weather: w,
      phase: reel.ages(life.a),
      title: reel.headline(),
      model: reel.modelId(life),
      cap: reel.cap(),
      cash: reel.money(life.cash),
      onPanel: reel.panel,
      onNotebook: reel.notebook,
      onMenu: systemMenu,
    })
    reel.mount('.story', Story, {
      age: life.a,
      story: life.story,
      result: life.result,
      still: reel.still(s?.t || r?.t || '相册'),
      choices: s?.choices.map((c) => ({
        label: c.l,
        reason: reel.blocked(c),
        hint: reel.optionHint(s, c),
      })),
      onChoose: (i, ref) => pickStory(i, undefined, ref),
      onPrepare: reel.prepare,
      onPanel: reel.panel,
    })
    reel.showStage()
    reel.markOpening()
    reel.stage.initLand()
    if (alerts.length) reel.toast(alerts.slice(-4).join('　·　'))
  }
  function systemMenu() {
    reel.modal(
      '暂停放映',
      '<div class="stack">' +
        reel.B('返回人生', reel.closePanel, 'primary') +
        reel.B('存档与备份', reel.saves, 'soft') +
        reel.B('放映设置', reel.settings, 'soft') +
        reel.B('游玩指南', reel.help, 'soft') +
        reel.B('我的人生片库', reel.library, 'soft') +
        reel.B('回到标题', reel.main, 'soft') +
        '</div>',
      'pause',
      'tiny',
    )
  }
  function act(name, e, desc, cost = 20, back = null, times = 1) {
    if (!Number.isInteger(times) || times < 1) return
    cost *= times
    if (reel.g.energy < cost) return reel.toast('精力不足，进入下一年后恢复')
    if (e.cash * times < -reel.g.cash) return reel.toast('现金不足')
    let prior = reel.measureLife()
    reel.g.periodStart ??= reel.growthSnapshot()
    const before = reel.growthSnapshot()
    reel.g.energy -= cost
    for (let i = 0; i < times; i++) reel.apply(reel.actionOutcome(e, name), name)
    if (times >= 1) {
      const specific = desc
      if (times > 1) name += ' × ' + times
      const results = reel
        .growthDiff(before, reel.growthSnapshot())
        .filter(([k]) => !['net', 'energy'].includes(k))
      desc =
        name +
        '　' +
        (results
          .map(([k, b, a]) => reel.growthLabel(k) + ' ' + reel.growthValue(k, a - b, true))
          .join('，') || '属性已达上限')
      if (
        /四对|亮了|刚好|算对|准点|全对|过关|合格|通过|没|还差|正确|应该|失败|考核|答对|赢|找零|连对/.test(
          specific,
        )
      )
        desc = specific.split(/[，。！]/)[0] + '　' + desc
    }
    reel.log(name, desc)
    reel.g.flash.push(desc + '　精力 −' + cost)
    const alerts = reel.application.settle()
    if (back) {
      back()
      reel.toast(alerts.join(' · '))
    } else {
      paint(alerts)
      reel.recentChanges(prior)
    }
  }
  // Explore actions use flat effects plus optional learning and a social interaction.
  function activityPreview(e, count) {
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
      const delta = values[k] * count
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
  function interact(f) {
    if (['clinic', 'invest', 'asset', 'family', 'city', 'group'].includes(f)) return reel.panel(f)
    if (f === 'job') return reel.panel('job')
    if (f === 'biz') return reel.panel(reel.g.a < 18 ? 'shop' : 'biz')
    if (f === 'buy') return reel.panel('shop')
    if (f === 'meet') return reel.panel('people')
    if (f === 'travel') return reel.panel('city')
    const game = gameFor(f, reel.application.scene().place, reel.g.a)
    if (game) return openGame(game)
    return reel.practice(f)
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
  function openGame(game) {
    if (reel.g.energy < 20) return reel.toast('挑战需要 20 精力，明年恢复')
    const { ref } = reel.application.scene()
    const [component, icon, size] = {
      pairs: [Photos, 'puzzle', 'small puzzlePage'],
      circuit: [Wires, 'puzzle', 'small puzzlePage'],
      orders: [Steam, 'puzzle', 'small puzzlePage'],
      route: [Transfer, 'puzzle', 'small puzzlePage'],
      flick: [Flick, 'gamepad-2', 'tiny'],
      memory: [Blackboard, 'puzzle', 'small'],
      change: [Cashier, 'coins', 'tiny'],
    }[game]
    reel.componentDialog(
      gameTitle(game, reel.g.a),
      component,
      {
        ...(['memory', 'pairs'].includes(game) ? { age: reel.g.a } : {}),
        ...(game === 'pairs' ? { onMatch: () => reel.beep(880, 0.3, 0.03) } : {}),
        onFinish(won) {
          const prior = reel.measureLife()
          const result = reel.application.dispatch({ type: 'finishGame', ref, game, won })
          if (!result.applied) return reel.toast(result.reason)
          paint(result.alerts)
          reel.recentChanges(prior)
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
    const space = e.code === 'Space' || e.key === ' '
    if (e.key !== 'Escape' && e.target.closest?.('input,select,textarea,summary,[contenteditable]'))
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
      if (/^[1-9]$/.test(e.key)) reel.toast('请松开按键后再选择')
      return
    }
    const action = space || e.key === 'Enter' || /^[1-9]$/.test(e.key)
    if (boardOpen && (action || e.key === 'Escape')) boardKey = e.code
    if (e.key === 'Escape' && reel.page) return reel.closePanel()
    if (e.key === 'Escape' && reel.screenMode === 'game') return systemMenu()
    if (reel.page) {
      const play = reel.$('.sheet .strike')
      if (space && play) {
        e.preventDefault()
        play.click()
        return
      }
      if (reel.page === '成长回顾') {
        if (space || e.code === 'KeyN' || (e.key === 'Enter' && !e.target.closest?.('button'))) {
          e.preventDefault()
          reel.$('.reviewContinue').click()
        } else if (e.code === 'KeyA' && reel.screenMode === 'game') reel.toggleAuto()
        return
      }
      if (reel.page === '时间放映速度') {
        if (e.code === 'KeyN') goTime(1200)
        if (e.code === 'KeyA') reel.toggleAuto()
      }
      const target = /^[1-9]$/.test(e.key)
        ? reel.$$('.sheet .gameKey')[+e.key - 1]
        : e.key === 'Enter' && !e.target.closest?.('button:not(.gameKey)')
          ? reel.$('.sheet .gameSubmit:enabled')
          : null
      if (target) {
        e.preventDefault()
        target.click()
      }
      return
    }
    if (reel.screenMode !== 'game' || e.repeat) return
    // The board can disappear on keydown. Protect the story through release and the next tap,
    // even if a slow frame delays delivery of that tap.
    if (action && (boardKey || e.timeStamp - boardClosedAt < 300)) {
      e.preventDefault()
      return
    }
    if (e.code === 'KeyL') reel.readMailbox()
    if (e.code === 'KeyM') reel.cityMap()
    if (/^[1-9]$/.test(e.key)) pickStory(+e.key - 1)
    if (space && !document.activeElement?.matches('button:focus-visible')) {
      e.preventDefault()
      goTime(12 - reel.g.m)
    }
    if (e.code === 'KeyN') goTime(1200)
    if (e.code === 'KeyA') reel.toggleAuto()
    if (e.code === 'KeyF') reel.focusScene()
    if (e.code === 'KeyP') reel.panel('plan')
    if (e.code === 'KeyR') reel.panel('people')
    if (e.code === 'KeyS') reel.saves()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reel.cancelAuto()
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (reel.autoTimer && !e.target.closest('.autoCount')) reel.cancelAuto()
    },
    true,
  )
  Object.assign(reel, {
    nav,
    goTime,
    jump,
    pickStory,
    weather,
    paint,
    systemMenu,
    act,
    activityPreview,
    interact,
  })
  Object.defineProperties(reel, {
    showLabels: {
      get: () => showLabels,
      set: (value) => {
        showLabels = value
      },
    },
    night: {
      get: () => night,
      set: (value) => {
        night = value
      },
    },
  })
}
