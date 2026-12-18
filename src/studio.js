import Plan from './components/Plan.vue'
import Notebook from './components/Notebook.vue'
import { watch } from 'vue'
import Settings from './components/Settings.vue'
export default function installStudio(reel) {
  const propPic = (name, size = 62, cl = '') =>
    '<img class="obj ' +
    cl +
    '" width="' +
    size +
    '" height="' +
    size +
    '" draggable="false" src="' +
    reel.ART['obj_' + name] +
    '" alt="">'
  const propNames = {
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
  function still(title) {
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
  Object.assign(prefs, reel.read('prefs', {}))
  watch(
    prefs,
    () => {
      applyPrefs()
      if (!reel.write('prefs', prefs)) reel.toast('本次设置仅在当前窗口生效')
    },
    { flush: 'sync' },
  )
  function applyPrefs() {
    const root = reel.$('#root')
    root.classList.toggle('reduce', !prefs.motion)
    root.classList.toggle('reading', !!prefs.large)
    root.classList.toggle('contrast', !!prefs.contrast)
    root.classList.toggle('compactPins', !prefs.tags)
  }
  applyPrefs()
  function settings() {
    const autoAtOpen = prefs.auto
    reel.componentDialog(
      '放映设置',
      Settings,
      {
        strategy:
          reel.screenMode === 'game'
            ? reel.dangerNames[reel.g.danger] +
              ' · ' +
              (reel.presets3[reel.g.approach]?.label || '自定义')
            : undefined,
        onControls: reel.controls,
        onSound: reel.toggleSound,
        onHelp: reel.help,
        onFinish() {
          reel.closePanel()
          if (!autoAtOpen && prefs.auto && reel.screenMode === 'game') reel.queueNext()
        },
      },
      'sliders-horizontal',
      'small',
    )
  }
  function focusScene() {
    let root = reel.$('#root')
    root.classList.toggle('focusMode')
    reel.stage.resetPan()
  }
  function timeCue(s) {
    if (!s)
      return (
        (prefs.auto
          ? reel.B(
              reel.urgentMail()
                ? '有来信 · 等待处理'
                : reel.g.result?.next
                  ? '有待办 · 等待处理'
                  : '自动已暂停 · N 继续',
              reel.toggleAuto,
              'autoCount',
              false,
              '关闭自动快进',
            )
          : '') +
        reel.B(reel.I('fast-forward') + ' 快进', reel.jump, 'speed', false, '快进 · N 到下一件事') +
        reel.B('下一年 ' + reel.I('play'), () => reel.goTime(12 - reel.g.m), 'ticket')
      )
    return (
      (prefs.auto ? reel.B('自动 · A', reel.toggleAuto, 'autoBadge', false, '关闭自动快进') : '') +
      reel.B(
        reel.I('mouse-pointer-2', 19) +
          '<span>选择剧情</span><div class="keys">' +
          s.choices.map((c, i) => '<kbd>' + (i + 1) + '</kbd>').join('') +
          '</div>',
        () => {
          folded = false
          showStage()
          reel.$('.opts button:enabled')?.focus()
        },
        'cue',
      )
    )
  }
  function sceneTip(name, k) {
    let txt = {
      self: '属性与技能',
      plan: '分配时间',
      people: '拜访亲友',
      job: reel.g.a < 18 ? '长大以后' : '求职与创业',
      asset: reel.g.a < 18 ? '零花钱与购物' : '收支与购物',
      log: '回顾与回溯',
      library: '重映人生',
    }[k]
    return reel.B(
      propPic(k, 65) + '<span>' + name + '</span><em>' + txt + '</em>',
      () => reel.panel(k),
      'navItem',
      false,
      name,
    )
  }
  function pin(i, t, x, y, f) {
    return (
      '<div class="marker ' +
      (x > 66 ? 'rightPin' : '') +
      '" style="left:' +
      x +
      '%;top:' +
      y +
      '%">' +
      reel.B(
        reel.I(i, 18) + '<span>' + t + '</span>',
        () => reel.stage.go(x / 100, y / 100, () => reel.interact(f)),
        'hot',
        false,
        t,
      ) +
      '</div>'
    )
  }
  function getDialogArt(title, icon) {
    const byTitle = {
      窗边的书桌: 'book',
      工位上的便签: 'pc',
      机房接线: 'pc',
      末班车换乘: 'bike',
      相册找对子: 'camera',
      拍画片: 'log',
      蒸笼拼单: 'job',
    }
    return propPic(byTitle[title] || propNames[icon] || still(title), 56)
  }
  function sheetMoved() {
    let a = reel.$('.sheet article')
    if (!a) return
    a.classList.toggle('scrollable', a.scrollHeight > a.clientHeight + 2)
    a.parentElement.classList.toggle('more', a.scrollTop + a.clientHeight < a.scrollHeight - 3)
  }
  function dialogUX(top, old) {
    let a = reel.$('.sheet article')
    a.onscroll = sheetMoved
    a.scrollTop = top
    sheetMoved()
    if (old) {
      let tgt = [...a.querySelectorAll('button')].find(
        (x) => x.textContent === old.textContent && !x.disabled,
      )
      if (tgt) tgt.focus({ preventScroll: true })
    }
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && reel.page) {
      let items = [
        ...reel.$('.sheet').querySelectorAll('button:enabled, input,select,summary,[tabindex="0"]'),
      ].filter((el) => el.getClientRects().length)
      let i = items.indexOf(document.activeElement)
      if (i < 0 || (i === 0 && e.shiftKey) || (i === items.length - 1 && !e.shiftKey)) {
        e.preventDefault()
        items[e.shiftKey ? items.length - 1 : 0]?.focus()
      }
    }
    if (e.code === 'Escape' && !reel.page && reel.$('#root').classList.contains('focusMode')) {
      focusScene()
      e.stopImmediatePropagation()
    }
  })

  function radar() {
    let point = (i, r) => [
      180 + Math.sin((i * Math.PI * 2) / 7) * r,
      143 - Math.cos((i * Math.PI * 2) / 7) * r,
    ]
    const shape = (r) =>
      reel.ab
        .map((x, i) => point(i, typeof r === 'number' ? r : reel.g[x] * 1.02).join(','))
        .join(' ')
    let svg =
      '<svg width="364" height="287" viewBox="0 0 360 280" role="img" aria-label="' +
      reel.ab.map((x) => reel.stats[x] + reel.R(reel.g[x])).join('，') +
      '">'
    svg += [102, 76.5, 51, 25.5]
      .map(
        (r, i) =>
          '<polygon points="' +
          shape(r) +
          '" fill="' +
          (i % 2 ? '#fff9e8' : '#f6eed7') +
          '" stroke="#d7c6a0"/>',
      )
      .join('')
    svg += reel.ab
      .map(
        (x, i) =>
          '<path d="M180 143L' +
          point(i, 102).join(' ') +
          '" stroke-dasharray="3 4" stroke="#b5a585"/>',
      )
      .join('')
    svg +=
      '<polygon points="' +
      shape() +
      '" fill="#40a18555" stroke="#217969" stroke-width="2.5" stroke-linejoin="round"/>'
    return (
      svg +
      reel.ab
        .map((x, i) => {
          let [a, b] = point(i, 129),
            [u, v] = point(i, reel.g[x] * 1.02)
          return (
            '<circle cx="' +
            u +
            '" cy="' +
            v +
            '" r="4.5" fill="#bd602d" stroke="#fff6da" stroke-width="1.5"/><text x="' +
            a +
            '" y="' +
            (b + 6) +
            '" font-size="16" fill="#243d33" text-anchor="middle" font-weight="600">' +
            reel.stats[x] +
            ' <tspan fill="#a74723">' +
            reel.R(reel.g[x]) +
            '</tspan></text>'
          )
        })
        .join('') +
      '</svg>'
    )
  }
  function profileStats() {
    return (
      '<div class="personal"><div class="portrait">' +
      reel.avatar(reel.g, 90) +
      '</div><div class="fill"><div class="row"><h3>' +
      reel.esc(reel.g.name) +
      '</h3>' +
      reel.L(reel.headline() + ' · ' + reel.g.a + ' 岁', 'green') +
      reel.L(reel.gifts[reel.g.gift][0]) +
      '</div><div>' +
      reel.gifts[reel.g.gift][1] +
      '</div><small>' +
      reel.origin()[1] +
      ' 出生　·　现居 ' +
      reel.g.city +
      '　·　' +
      (reel.g.mode ? '平行人生' : '经典年代') +
      (['', '　·　旧照片', '　·　账本', '　·　车票'][reel.g.memory] || '') +
      '</small></div><div class="seal">人生<br>档案</div></div><div class="attributes">' +
      radar() +
      '<div class="fill">' +
      ['hp', 'joy', 'stress', 'safe', 'happy']
        .map(
          (x, i) =>
            '<div class="stat">' +
            reel.I(['heart', 'smile', 'activity', 'house', 'sprout'][i], 18) +
            '<b>' +
            reel.stats[x] +
            '</b>' +
            reel.bar(reel.g[x], i === 2 ? 'bad' : '') +
            '<strong>' +
            reel.R(reel.g[x]) +
            '</strong></div>',
        )
        .join('') +
      '<div class="trio"><span>功课 <b>' +
      reel.R(reel.g.score) +
      '</b></span><span>口碑 <b>' +
      reel.g.rep +
      '</b></span><span>专长 <b>' +
      reel.industry(reel.g.focus) +
      '</b></span></div></div></div><div class="note mission">' +
      propPic(reel.g.questDone ? 'gift' : 'sprout', 60) +
      '<div><b>心愿 · ' +
      reel.challenges[reel.g.quest][0] +
      (reel.g.questDone ? '　✓ 已完成' : '') +
      '</b><p>' +
      reel.challenges[reel.g.quest][1] +
      '</p></div></div>'
    )
  }
  const planColors = ['#337e6e', '#d79637', '#b75538', '#ac7792', '#5093ad', '#899744']
  const ribbon = ['均衡', '专注', '多赚一点', '家庭优先', '练习专长']
  function planView() {
    const g = reel.g
    const labels = reel.plans.slice()
    if (g.a >= 18 && !reel.enrolled()) labels[0] = '工作'
    reel.componentDialog(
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
        onSave(parts, focus) {
          const result = reel.application.dispatch({ type: 'plan', parts, focus })
          if (!result.applied) return reel.toast(result.reason)
          reel.paint(result.alerts)
          reel.toast(['日常安排已更新', ...result.alerts].join(' · '))
        },
        onCancel: reel.closePanel,
        onDiscard: () => queueMicrotask(() => reel.toast('未保存这次调整，仍按原计划生活')),
      },
      'calendar-days',
    )
  }

  function memoryLine(s) {
    let x = s.replace(/\s*·\s*\d+$/, '')
    if (x === '聊聊近况') return '坐在一起说了好久的话'
    if (x === '一起散步') return '一起散步，一直走到路灯亮起来'
    if (x.startsWith('请教')) return '一起琢磨' + x.slice(2) + '的窍门'
    return x
  }
  let reelStage = '',
    folded = false,
    lensOpen = false
  function openStory(s, r) {
    return reel.B(
      propPic(s ? 'letter' : 'log', 65) +
        '<div><small>' +
        (s ? '待选择' : reel.mailCount() ? '有新来信' : '本年手记') +
        '</small><b>' +
        (s?.t || r?.t || '日子在继续') +
        '</b></div>' +
        reel.I('chevron-left', 19),
      toggleStory,
      'unfold',
    )
  }
  function toggleStory() {
    folded = !folded
    showStage()
  }
  function toggleLens() {
    lensOpen = !lensOpen
    showStage()
  }
  function showStage() {
    let game = reel.$('.game')
    if (!game) return
    game.classList.toggle('storyFolded', folded)
    game.classList.toggle('toolsOpen', lensOpen)
    reel.$('.adjustLens').setAttribute('aria-expanded', lensOpen)
    if (reel.$('.cue span')) reel.$('.cue span').textContent = folded ? '查看故事' : '选择剧情'
    let book = reel.$('aside')
    if (book) {
      book.inert = folded
      book.setAttribute('aria-hidden', String(folded))
    }
    let active = reel.$('.unfold')
    if (active) active.inert = !folded
    reel
      .$$('.marker.rightPin')
      .forEach((m) => (m.querySelector('button').tabIndex = folded ? 0 : -1))
  }
  function stageClick(e) {
    if (reel.page || reel.screenMode !== 'game') return
    if (e.target.closest('#land') && !e.target.closest('button')) {
      folded = true
      if (reel.stage.zoom <= 1) lensOpen = false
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
      if (!prefs.motion || (!e.clientX && !e.clientY)) return
      let root = reel.$('#root'),
        r = root.getBoundingClientRect()
      let x = (e.clientX - r.x) / reel.ratio,
        y = (e.clientY - r.y) / reel.ratio
      let count = e.target.closest('.option,.ticket,.primary,.hot') ? 11 : 0
      for (let i = 0; i <= count; i++) {
        let el = document.createElement('i'),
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
  const grain = reel.paintCanvas(156, 156, (q) => {
    let dots = q.createImageData(156, 156)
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
  reel.$('#root').style.setProperty('--fibers', 'url(' + grain.toDataURL() + ')')

  function notebook() {
    const { g, forks } = reel.application.progress()
    const [quest, description] = reel.challenges[g.quest]
    reel.componentDialog(
      '人生手记',
      Notebook,
      {
        age: g.a,
        quest,
        description,
        completed: g.questDone,
        canRewind: !!forks.length,
        entries: g.log.map((x) => ({ ...x, model: reel.modelId({ f: g.f, offset: x.a - g.a }) })),
        review: g.review,
        onRewind: () => reel.chooseFork(reel.forks),
        onReview: () => reel.reviewPeriod(true),
      },
      'book-open',
      'big',
    )
  }
  function invite() {
    let text =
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
              reel.money(reel.finances().net) +
              '　·　' +
              reel.industry(reel.g.focus) +
              ' Lv.' +
              reel.rank(reel.g.skills[reel.g.focus])
    return reel.B(
      reel.I('sparkles', 16) + text,
      () => (reel.g.a < 3 ? reel.help() : reel.panel('plan')),
      'sceneInfo',
    )
  }
  function recentChanges(before) {
    if (!before || reel.screenMode !== 'game' || !prefs.motion) return
    if (!reel.g.story) reel.stage.wave()
    const marks = reel.$$('.metric')
    ;['energy', 'hp', 'joy', 'cash'].forEach((k, i) => {
      let change = reel.R(reel.g[k]) - before[i]
      if (!change || !marks[i]) return
      let note = document.createElement('em')
      note.className = 'impact ' + (change < 0 ? 'down' : '')
      note.textContent = (change < 0 ? '−' : '+') + reel.money(Math.abs(change))
      marks[i].append(note)
      setTimeout(() => note.remove(), 1650)
    })
  }
  const measureLife = () => [reel.g.energy, reel.g.hp, reel.g.joy, reel.g.cash].map(reel.R)
  function markOpening() {
    const book = reel.$('.story')
    if (!book) return
    if (book.scrollHeight > book.clientHeight + 4) book.classList.add('packed')
    const update = () =>
      book.parentNode.classList.toggle(
        'readMore',
        book.scrollHeight > book.scrollTop + book.clientHeight + 4,
      )
    book.onscroll = update
    update()
  }
  const vocationalArt = reel.requirements.map((j) => j.icon)
  function drizzle(k, w) {
    if (!prefs.motion || !reel.stage.outdoors.includes(k) || w !== 'cloud-rain') return ''
    return (
      '<div class="drizzle">' +
      Array.from(
        { length: 68 },
        (_, i) =>
          '<i style="left:' +
          ((i * 53) % 107) +
          '%;animation-duration:' +
          (0.71 + 0.069 * (i % 11)) +
          's;animation-delay:-' +
          i * 0.47 +
          's"></i>',
      ).join('') +
      '</div>'
    )
  }
  Object.assign(reel, {
    propPic,
    propNames,
    still,
    applyPrefs,
    settings,
    focusScene,
    timeCue,
    sceneTip,
    pin,
    getDialogArt,
    sheetMoved,
    dialogUX,
    radar,
    profileStats,
    planColors,
    ribbon,
    planView,
    memoryLine,
    openStory,
    toggleStory,
    toggleLens,
    showStage,
    stageClick,
    grain,
    notebook,
    invite,
    recentChanges,
    measureLife,
    markOpening,
    vocationalArt,
    drizzle,
  })
  Object.defineProperties(reel, {
    prefs: { get: () => prefs },
    reelStage: {
      get: () => reelStage,
      set: (value) => {
        reelStage = value
      },
    },
    folded: {
      get: () => folded,
      set: (value) => {
        folded = value
      },
    },
    lensOpen: {
      get: () => lensOpen,
      set: (value) => {
        lensOpen = value
      },
    },
  })
}
