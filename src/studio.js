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
  function meter(ic, name, value, cl) {
    let cash = ic === 'wallet',
      val = cash ? reel.money(reel.g.cash) : value
    return reel.B(
      propPic(ic, 45) +
        '<div><div class="row spread"><small>' +
        name +
        '</small><b>' +
        (cash ? '¥' : '') +
        val +
        '</b></div>' +
        (cash
          ? ''
          : '<div class="track"><i style="width:' +
            reel.clamp((val / (ic === 'zap' ? reel.cap() : 100)) * 100) +
            '%"></i></div>') +
        '</div>',
      () => reel.panel(cash ? 'asset' : ic === 'zap' ? 'plan' : 'self'),
      'metric ' + cl,
      false,
      {
        zap: '探索物品和拜访亲友会消耗精力，每年恢复至 ' + reel.cap(),
        heart: '健康过低会影响状态，安排运动和休息有助恢复',
        smile: '多陪伴家人、探索和放松，会让生活更快乐',
        wallet: '打开资产，查看每月收支和家庭财务',
      }[ic],
    )
  }
  let prefs = reel.read('prefs', {
    motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    large: false,
    contrast: false,
    volume: 65,
    tags: 0,
  })
  function applyPrefs() {
    const root = reel.$('#root')
    root.classList.toggle('reduce', !prefs.motion)
    root.classList.toggle('reading', !!prefs.large)
    root.classList.toggle('contrast', !!prefs.contrast)
    root.classList.toggle('compactPins', !prefs.tags)
  }
  applyPrefs()
  function settings(autoAtOpen = prefs.auto) {
    let line = (t, sub, k, a, b) =>
      reel.item(
        t,
        sub,
        reel.B(
          prefs[k] ? a : b,
          () => {
            prefs[k] = !prefs[k]
            reel.write('prefs', prefs)
            applyPrefs()
            settings(autoAtOpen)
          },
          prefs[k] ? 'primary' : 'soft',
        ),
      )
    reel.modal(
      '放映设置',
      (reel.screenMode === 'game'
        ? reel.item(
            '人生安排',
            reel.dangerNames[reel.g.danger] +
              ' · ' +
              (reel.presets3[reel.g.approach]?.label || '自定义'),
            reel.chip('更改策略', reel.controls, true),
          )
        : '') +
        line('阅读字号', '调整故事、选项及窗口说明的字号。', 'large', '大号', '标准') +
        line('增强对比', '加深说明文字，强化界面边界。', 'contrast', '已开启', '已关闭') +
        line('场景标记', '精简模式下，悬停或键盘选中可见名称。', 'tags', '图文', '精简') +
        line('自动快进 · A', '做完选择 3 秒后到下一件事，N 可手动快进。', 'auto', '自动', '手动') +
        line('动态效果', '关闭会减少飘尘、人物闲逛、按钮动效。', 'motion', '已开启', '已关闭') +
        '<div class="item">' +
        reel.B(
          reel.I(reel.sound ? 'volume-2' : 'volume-x') + (reel.sound ? '暂停音乐' : '播放音乐'),
          () => {
            reel.toggleSound()
            settings(autoAtOpen)
          },
          'soft',
        ) +
        '<div class="fill"></div>音量<input type="range" aria-label="音量" id="vol" value="' +
        prefs.volume +
        '" max="100"><b id="volume">' +
        prefs.volume +
        '%</b></div>' +
        reel.hr +
        '<div class="row spread">' +
        reel.B('游玩指南', reel.help, 'link') +
        reel.B(
          '完成',
          () => {
            reel.closePanel()
            if (!autoAtOpen && prefs.auto && reel.screenMode === 'game') reel.queueNext()
          },
          'primary',
        ) +
        '</div>',
      'sliders-horizontal',
      'small',
    )
    reel.$('#vol').oninput = (e) => {
      prefs.volume = Number(e.target.value)
      reel.$('#volume').textContent = prefs.volume + '%'
      reel.write('prefs', prefs)
    }
  }
  function focusScene() {
    let root = reel.$('#root')
    root.classList.toggle('focusMode')
    reel.resetPan()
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
        () => reel.go(x / 100, y / 100, () => reel.interact(f)),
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
  let studying = 0
  const planColors = ['#337e6e', '#d79637', '#b75538', '#ac7792', '#5093ad', '#899744']
  const ribbon = ['均衡', '专注', '多赚一点', '家庭优先', '练习专长']
  function reassign(i, v) {
    let delta = Number(v) - reel.draft[i],
      order = [5, 3, 0, 1, 4, 2].filter((x) => x !== i)
    for (let j of order) {
      let shift = reel.clamp(delta, reel.draft[j] - 100, reel.draft[j])
      reel.draft[j] -= shift
      reel.draft[i] += shift
      delta -= shift
      if (delta === 0) break
    }
    planRefresh()
  }
  function planRefresh() {
    let total = 0
    const arcs = reel.draft.map((n, i) => {
      let from = total
      total += n
      return planColors[i] + ' ' + from + '% ' + total + '%'
    })
    reel.$('.allocation').style.background = 'conic-gradient(' + arcs.join(',') + ')'
    reel.$$('.quota').forEach((el, i) => {
      el.querySelector('input').value = reel.draft[i]
      el.querySelector('strong').textContent = reel.draft[i]
      el.querySelector('input').style.setProperty('--progress', reel.draft[i] + '%')
      el.querySelector('button').disabled = reel.draft[i] === 0
      el.querySelectorAll('button')[1].disabled = reel.draft[i] === 100
    })
    reel.$$('.patterns button').forEach((el, i) => {
      el.classList.toggle('primary', reel.draft.join() == reel.preset[i].join())
      el.classList.toggle('soft', reel.draft.join() != reel.preset[i].join())
    })
    let [s, f, side, rel, sport, rest] = reel.draft,
      str = reel.R((s + side - 2 * rest - sport - 1) / 2),
      joy = reel.R(((rest + rel - 25) * 12) / 27 - (reel.g.stress > 72 ? 9.6 : 0))
    reel.$('.projection').innerHTML =
      reel.g.a < 3
        ? '满 3 岁起培养能力。现在先排好第一份日常计划。'
        : '按当前状态估算一年　' +
          reel.L('压力 ' + reel.sign(str), str > 0 ? 'warn' : 'green') +
          ' ' +
          reel.L('快乐 ' + reel.sign(joy), joy < 0 ? 'warn' : 'green') +
          (side > 0 && reel.g.a < 16 ? '　副业 16 岁起有收入' : '')
  }
  function planView() {
    reel.modal(
      '生活计划',
      '<div class="row spread"><b>选择日常安排</b><div class="row patterns">' +
        ribbon
          .map((s, i) =>
            reel.B(
              s,
              () => {
                reel.draft = reel.preset[i].slice()
                planRefresh()
              },
              'soft',
            ),
          )
          .join('') +
        '</div></div><div class="planner"><div class="allocation"><div><small>每月时间</small><b>100</b><small>共六项</small></div></div><div class="fill">' +
        reel.draft
          .map((v, i) => {
            let title =
              !i && reel.g.a >= 18 && !reel.enrolled() ? '工作' : i === 1 ? '专长' : reel.plans[i]
            return (
              '<div class="quota" style="--shade:' +
              planColors[i] +
              '"><i></i><b>' +
              title +
              '</b><input type="range" aria-label="' +
              title +
              '时间" min="0" max="100" step="5" value="' +
              v +
              '">' +
              reel.ib('minus', () => reassign(i, Math.max(0, reel.draft[i] - 5)), '减少' + title) +
              '<strong>' +
              v +
              '</strong>' +
              reel.ib('plus', () => reassign(i, Math.min(100, reel.draft[i] + 5)), '增加' + title) +
              '</div>'
            )
          })
          .join('') +
        '</div></div><div class="projection"></div><small>拖动滑块或点加减，优先用休息时间补足差额。每月按计划执行，场景探索另计精力。</small>' +
        reel.hr +
        '<div class="row spread"><label>练习专长　<select id="major">' +
        reel.jobs
          .map(
            (j, i) =>
              '<option value="' +
              i +
              '" ' +
              (i === studying ? 'selected' : '') +
              '>' +
              j[0] +
              ' · Lv.' +
              reel.rank(reel.g.skills[i]) +
              '</option>',
          )
          .join('') +
        '</select></label><div class="row">' +
        reel.B(
          '还原',
          () => {
            reel.draft = reel.g.plan.slice()
            studying = reel.g.focus
            planView()
          },
          'link',
        ) +
        reel.B(
          reel.I('check', 18) + ' 保存计划',
          () => {
            reel.g.plan = reel.draft.slice()
            reel.g.focus = studying
            reel.update('日常安排已更新')
          },
          'primary',
        ) +
        '</div></div>',
      'calendar-days',
    )
    reel.$('#major').onchange = (e) => (studying = Number(e.target.value))
    reel.$$('.quota input').forEach((el, i) => (el.oninput = () => reassign(i, el.value)))
    planRefresh()
  }

  function balanceChart(f) {
    const costs = [
      ['工资或退休金', f.w],
      ['家里补贴', f.hand],
      ['副业与版税', f.side + f.roy],
      ['经营损益', f.biz],
      ['生活开支', -f.living],
      ['自动还款', -f.pay],
      ['当月利息', -f.interest],
    ]
    const scale = Math.max(1, ...costs.map((c) => Math.abs(c[1])))
    const rows = costs
      .map(
        ([t, v]) =>
          '<div class="breakdown"><span>' +
          t +
          '</span><div>' +
          reel.bar((100 * Math.abs(v)) / scale, v < 0 ? 'bad' : '') +
          '</div><b class="' +
          (v < 0 ? 'deficit' : '') +
          '">' +
          reel.sign(v) +
          '</b></div>',
      )
      .join('')
    let pts = [...(reel.g.wealth || []).slice(-11), [reel.g.a, reel.R(reel.total())]]
    const first = pts[0][0] + reel.g.born,
      end = reel.g.a + reel.g.born
    let chart =
      '<div class="noGraph">' +
      propPic('asset', 112) +
      '<small>跨年后开始记录资产变化</small></div>'
    if (pts.length > 1) {
      const hi = Math.max(1, ...pts.map((p) => p[1])),
        lo = Math.min(0, ...pts.map((p) => p[1])),
        mapY = (v) => 143 - ((v - lo) * 118) / (hi - lo)
      const seq = pts.map(([a, v], i) => [13 + (i * 300) / (pts.length - 1), mapY(v)])
      const path = seq.map((p) => p.join(' ')).join(' L')
      const prefix =
        '<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#419177" stop-opacity=".46"/><stop offset="1" stop-color="#5a9a6d" stop-opacity=".05"/></linearGradient></defs>'
      chart =
        '<svg class="balance" role="img" aria-label="净资产变化" width="100%" viewBox="0 0 326 177">' +
        prefix +
        [25, 64, 103, 143]
          .map((y) => '<path d="M13 ' + y + 'H313" stroke="#cbbda2" stroke-dasharray="3 4"/>')
          .join('') +
        '<path d="M13 143 L' +
        path +
        ' L313 143Z" fill="url(#wash)"/><path d="M13 ' +
        mapY(0) +
        'H313" stroke="#ac8055" opacity=".7"/><path d="M' +
        path +
        '" fill="none" stroke="#227766" stroke-width="3"/>' +
        seq
          .map(
            ([x, y], i) =>
              '<g data-id="' +
              i +
              '" tabindex="0" aria-label="' +
              (reel.g.born + pts[i][0]) +
              '年 ' +
              reel.yuan(pts[i][1]) +
              '"><circle cx="' +
              x +
              '" cy="' +
              y +
              '" r="4" fill="#fff4c8" stroke="#226254" stroke-width="2"/><rect x="' +
              (x - 13) +
              '" y="4" width="26" height="144" fill="transparent"/></g>',
          )
          .join('') +
        '<text x="0" y="171">' +
        first +
        '</text><text x="326" y="171" text-anchor="end">' +
        end +
        '</text></svg>'
      queueMicrotask(() => {
        let label = reel.$('#chartValue')
        if (!label) return
        const at = (i) =>
          (label.textContent = reel.g.born + pts[i][0] + ' 年　' + reel.yuan(pts[i][1]))
        reel.$$('.balance g').forEach((el, i) => {
          el.onfocus = el.onmouseenter = () => at(i)
          el.onblur = el.onmouseleave = () => at(pts.length - 1)
        })
      })
    }
    return (
      '<div class="ledger"><div><div class="row spread"><b>预计每月结余</b><b class="' +
      (f.net < 0 ? 'deficit' : '') +
      '">' +
      reel.yuan(f.net) +
      '</b></div>' +
      rows +
      '</div><div><b>净资产走势</b><small id="chartValue">' +
      end +
      ' 年　' +
      reel.yuan(reel.total()) +
      '</small>' +
      chart +
      '</div></div>'
    )
  }
  function memoryLine(s) {
    let x = s.replace(/\s*·\s*\d+$/, '')
    if (x === '聊聊近况') return '坐在一起说了好久的话'
    if (x === '一起散步') return '一起散步，一直走到路灯亮起来'
    if (x.startsWith('请教')) return '一起琢磨' + x.slice(2) + '的窍门'
    return x
  }
  function memories(p) {
    let list = []
    for (let [a, t] of p.mem.slice().reverse()) {
      let v = memoryLine(t),
        other = list.find((z) => z.a === a && z.v === v)
      if (other) other.n++
      else list.push({ a, v, n: 1 })
    }
    return (
      list
        .map(
          ({ a, v, n }) =>
            '<div class="mem"><b>' +
            (reel.g.born + a) +
            '</b> ' +
            v +
            (n > 1 ? '　' + reel.L(n + ' 次') : '') +
            '</div>',
        )
        .join('') || '<p>这页相册还是空的。</p>'
    )
  }
  function bondLines(p) {
    return (
      '<div class="sentiments">' +
      [
        ['bond', '亲密'],
        ['trust', '信任'],
        ['respect', '尊重'],
      ]
        .map(
          ([k, t]) =>
            '<div class="row">' + t + reel.bar(p[k]) + '<b>' + reel.R(p[k]) + '</b></div>',
        )
        .join('') +
      '</div>'
    )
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
      if (reel.zoom <= 1) lensOpen = false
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

  function notebook(range = 'all') {
    const eras = [
      [0, 5, '童年'],
      [6, 17, '求学'],
      [18, 29, '初入社会'],
      [30, 44, '而立'],
      [45, 59, '中年'],
      [60, 115, '晚年'],
    ].filter(([a]) => reel.g.a >= a)
    const list =
      range === 'all'
        ? reel.g.log
        : reel.g.log.filter((x) => x.a >= eras[range][0] && x.a <= eras[range][1])
    const marks = [['all', '全部'], ...eras.map((z, i) => [i, z[2]])]
    const focus = marks
      .map(([v, t]) => reel.B(t, () => notebook(v), v === range ? 'on' : ''))
      .join('')
    const challenge = reel.challenges[reel.g.quest]
    reel.modal(
      '人生手记',
      '<div class="tabs logTabs">' +
        focus +
        '</div><div class="note mission">' +
        propPic('camera', 67) +
        '<div class="fill"><b>' +
        challenge[0] +
        '　·　' +
        (reel.g.questDone ? '心愿已达成' : '进行中') +
        '</b><p>' +
        challenge[1] +
        '</p></div>' +
        reel.B(
          reel.I('rewind', 18) + ' 回到人生岔路',
          () => reel.chooseFork(reel.forks),
          'soft',
          !reel.forks.length,
        ) +
        '</div>' +
        (reel.g.review
          ? reel.B(
              reel.I('calendar-days', 18) +
                ' 最近一次成长回顾　' +
                reel.esc(reel.g.review.from) +
                ' → ' +
                reel.esc(reel.g.review.to),
              () => reel.reviewPeriod(true),
              'soft wide recentReview',
            )
          : '') +
        '<div class="stack timeline">' +
        (list.length ? reel.listLog(list) : '<p>这一页等着你写下第一件往事。</p>') +
        '</div>',
      'book-open',
      'big',
    )
    reel.$('.sheet article').scrollTop = 0
    sheetMoved()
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
    let hero = reel.actors[0]
    if (hero && !reel.g.story) hero.wave = performance.now() + 1000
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
  function contactFilter() {
    let user = reel.$('#addressFind')
    if (!user) return
    const update = () => {
      let term = user.value.trim().toLocaleLowerCase(),
        n = 0
      for (let row of reel.$$('.address .option')) {
        row.hidden = !row.textContent.toLocaleLowerCase().includes(term)
        if (!row.hidden) n++
      }
      reel.$('.matches').textContent = n + ' 人'
      reel.$('.noneYet').hidden = n !== 0
      sheetMoved()
    }
    user.oninput = update
    update()
  }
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
  function applicantPay(i) {
    if (reel.g.a < 18 || reel.enrolled()) return ''
    const ongoing = reel.g.job === i && !reel.g.retired
    return (
      '<div class="moneyLead"><small>' +
      (ongoing ? '在职月薪' : '起薪 / 月') +
      '</small><b>' +
      reel.yuan(ongoing ? reel.wage() : reel.salary(i, 0)) +
      '</b></div>'
    )
  }
  function recruiting() {
    let filter = reel.$('#hirable')
    if (!filter) return
    const rows = reel.$$('.listing .item')
    filter.checked = prefs.jobReady ?? true
    filter.onchange = () => {
      prefs.jobReady = filter.checked
      reel.write('prefs', prefs)
      rows.forEach((v) => {
        v.hidden = filter.checked && v.dataset.ready !== 'true'
      })
      reel.$('#emptyJobs').hidden = rows.some((v) => !v.hidden)
      sheetMoved()
    }
    filter.onchange()
  }

  const vocationalArt = [
    'book',
    'guitar',
    'asset',
    'pc',
    'radio',
    'gift',
    'heart',
    'bike',
    'log',
    'camera',
    'self',
    'sprout',
    'wallet',
    'plan',
  ]
  function careerDream(index = reel.g.focus) {
    const j = reel.jobs[index],
      ladder = j[2].split('|')
    const target = index === reel.g.focus,
      role = ladder[ladder.length - 1]
    reel.modal(
      '长大以后',
      '<div class="ambition"><div class="fieldGrid">' +
        reel.jobs
          .map((entry, i) =>
            reel.B(
              propPic(vocationalArt[i], 40) + entry[0],
              () => careerDream(i),
              index === i ? 'active' : '',
            ),
          )
          .join('') +
        '</div><div class="wish"><div class="row spread">' +
        reel.L('职业想象 · ' + j[0], 'green') +
        reel.L(['从实践入行', '专科起步', '本科起步', '医学专业'][j[5]]) +
        '</div>' +
        propPic(vocationalArt[index], 104) +
        '<h3>假如我成为' +
        role +
        '</h3><p>' +
        j[3] +
        '。</p><small>' +
        (index === 6
          ? '18 岁报考临床医学，学满五年。'
          : reel.assessments[index]
            ? '须通过' + reel.assessments[index] + '。'
            : '') +
        (reel.entrancePoints[index]
          ? ' 对口入门需 ' + reel.entrancePoints[index] + ' 点技能。'
          : ' 可从基础岗学起。') +
        '</small><div class="ladder">' +
        ladder.map((x, i) => '<span><b>' + reel.pad(i + 1) + '</b>' + x + '</span>').join('') +
        '</div>' +
        reel.B(
          (target ? '正在练习' : '选择专长') + ' · ' + j[0],
          () => {
            reel.g.focus = index
            reel.update('已选专长 · ' + j[0])
          },
          target ? 'soft wide' : 'primary wide',
          target,
        ) +
        '</div></div><small>在生活计划里留时间练习专长。满 18 岁后，回到这里求职或创业。</small>',
      'briefcase-business',
      'big',
    )
  }
  const possessions = ['radio', 'bike', 'pc', 'guitar', 'camera']
  function allowance(f) {
    let list = reel.goods
      .map((z, i) => [z, i])
      .filter(([[t, c, a], i]) => !reel.g.items.includes(i) && a < 18)
    let row = list.find(([[t, c, a]]) => a >= reel.g.a) || list.at(-1) || null
    let next = row?.[0]
    return (
      '<div class="personal changeJar">' +
      propPic('asset', 110) +
      '<div class="fill"><small>手头的零花钱</small><h3>' +
      reel.yuan(reel.g.cash) +
      '</h3><div>' +
      (reel.g.a < 6
        ? '满 6 岁后，每月会有家里给的零花钱。'
        : '家里每月补贴 ' +
          reel.yuan(f.hand) +
          (reel.g.a < 16
            ? '　·　16 岁起可以尝试副业。'
            : '　·　副业和版税 ' + reel.yuan(f.side + f.roy))) +
      '</div></div></div>' +
      (next
        ? '<div class="note mission">' +
          propPic(possessions[row[1]] || 'gift', 73) +
          '<div class="fill"><b>' +
          next[0] +
          '　' +
          reel.yuan(next[1]) +
          '</b>' +
          reel.bar((reel.g.cash / next[1]) * 100) +
          '<small>' +
          next[2] +
          ' 岁可以置办，' +
          (reel.g.cash >= next[1]
            ? '已经攒够了。'
            : '还差 ' + reel.yuan(next[1] - reel.g.cash) + '。') +
          '</small></div>' +
          reel.B('去小卖部', () => reel.panel('shop'), 'soft') +
          '</div>'
        : '') +
      '<small>每月结余 ' +
      reel.yuan(f.net) +
      '　·　负债 ' +
      reel.yuan(reel.g.debt) +
      '　·　满 18 岁解锁房产和投资。</small>'
    )
  }
  function drizzle(k, w) {
    if (!prefs.motion || !reel.outdoors.includes(k) || w !== 'cloud-rain') return ''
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
    meter,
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
    reassign,
    planRefresh,
    planView,
    balanceChart,
    memoryLine,
    memories,
    bondLines,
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
    contactFilter,
    markOpening,
    applicantPay,
    recruiting,
    vocationalArt,
    careerDream,
    possessions,
    allowance,
    drizzle,
  })
  Object.defineProperties(reel, {
    prefs: {
      get: () => prefs,
      set: (value) => {
        prefs = value
      },
    },
    studying: {
      get: () => studying,
      set: (value) => {
        studying = value
      },
    },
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
