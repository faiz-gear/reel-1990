const propPic = (name, size = 62, cl = '') =>
  '<img class="obj ' +
  cl +
  '" width="' +
  size +
  '" height="' +
  size +
  '" draggable="false" src="' +
  ART['obj_' + name] +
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
                            hash(title) % 8
                          ]
}
function meter(ic, name, value, cl) {
  let cash = ic === 'wallet',
    val = cash ? money(g.cash) : value
  return B(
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
          clamp((val / (ic === 'zap' ? cap() : 100)) * 100) +
          '%"></i></div>') +
      '</div>',
    () => panel(cash ? 'asset' : ic === 'zap' ? 'plan' : 'self'),
    'metric ' + cl,
    false,
    {
      zap: '探索物品和拜访亲友会消耗精力，每年恢复至 ' + cap(),
      heart: '健康过低会影响状态，安排运动和休息有助恢复',
      smile: '多陪伴家人、探索和放松，会让生活更快乐',
      wallet: '打开资产，查看每月收支和家庭财务',
    }[ic],
  )
}
let prefs = read('prefs', {
  motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  large: false,
  contrast: false,
  volume: 65,
  tags: 0,
})
function applyPrefs() {
  const root = $('#root')
  root.classList.toggle('reduce', !prefs.motion)
  root.classList.toggle('reading', !!prefs.large)
  root.classList.toggle('contrast', !!prefs.contrast)
  root.classList.toggle('compactPins', !prefs.tags)
}
applyPrefs()
function settings(autoAtOpen = prefs.auto) {
  let line = (t, sub, k, a, b) =>
    item(
      t,
      sub,
      B(
        prefs[k] ? a : b,
        () => {
          prefs[k] = !prefs[k]
          write('prefs', prefs)
          applyPrefs()
          settings(autoAtOpen)
        },
        prefs[k] ? 'primary' : 'soft',
      ),
    )
  modal(
    '放映设置',
    (screenMode === 'game'
      ? item(
          '人生安排',
          dangerNames[g.danger] + ' · ' + (presets3[g.approach]?.label || '自定义'),
          chip('更改策略', controls, true),
        )
      : '') +
      line('阅读字号', '调整故事、选项及窗口说明的字号。', 'large', '大号', '标准') +
      line('增强对比', '加深说明文字，强化界面边界。', 'contrast', '已开启', '已关闭') +
      line('场景标记', '精简模式下，悬停或键盘选中可见名称。', 'tags', '图文', '精简') +
      line('自动快进 · A', '做完选择 3 秒后到下一件事，N 可手动快进。', 'auto', '自动', '手动') +
      line('动态效果', '关闭会减少飘尘、人物闲逛、按钮动效。', 'motion', '已开启', '已关闭') +
      '<div class="item">' +
      B(
        I(sound ? 'volume-2' : 'volume-x') + (sound ? '暂停音乐' : '播放音乐'),
        () => {
          toggleSound()
          settings(autoAtOpen)
        },
        'soft',
      ) +
      '<div class="fill"></div>音量<input type="range" aria-label="音量" id="vol" value="' +
      prefs.volume +
      '" max="100"><b id="volume">' +
      prefs.volume +
      '%</b></div>' +
      hr +
      '<div class="row spread">' +
      B('游玩指南', help, 'link') +
      B(
        '完成',
        () => {
          closePanel()
          if (!autoAtOpen && prefs.auto && screenMode === 'game') queueNext()
        },
        'primary',
      ) +
      '</div>',
    'sliders-horizontal',
    'small',
  )
  $('#vol').oninput = (e) => {
    prefs.volume = Number(e.target.value)
    $('#volume').textContent = prefs.volume + '%'
    write('prefs', prefs)
  }
}
function focusScene() {
  let root = $('#root')
  root.classList.toggle('focusMode')
  resetPan()
}
function timeCue(s) {
  if (!s)
    return (
      (prefs.auto
        ? B(
            urgentMail()
              ? '有来信 · 等待处理'
              : g.result?.next
                ? '有待办 · 等待处理'
                : '自动已暂停 · N 继续',
            toggleAuto,
            'autoCount',
            false,
            '关闭自动快进',
          )
        : '') +
      B(I('fast-forward') + ' 快进', jump, 'speed', false, '快进 · N 到下一件事') +
      B('下一年 ' + I('play'), () => goTime(12 - g.m), 'ticket')
    )
  return (
    (prefs.auto ? B('自动 · A', toggleAuto, 'autoBadge', false, '关闭自动快进') : '') +
    B(
      I('mouse-pointer-2', 19) +
        '<span>选择剧情</span><div class="keys">' +
        s.choices.map((c, i) => '<kbd>' + (i + 1) + '</kbd>').join('') +
        '</div>',
      () => {
        folded = false
        showStage()
        $('.opts button:enabled')?.focus()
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
    job: g.a < 18 ? '长大以后' : '求职与创业',
    asset: g.a < 18 ? '零花钱与购物' : '收支与购物',
    log: '回顾与回溯',
    library: '重映人生',
  }[k]
  return B(
    propPic(k, 65) + '<span>' + name + '</span><em>' + txt + '</em>',
    () => panel(k),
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
    B(
      I(i, 18) + '<span>' + t + '</span>',
      () => go(x / 100, y / 100, () => interact(f)),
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
  let a = $('.sheet article')
  if (!a) return
  a.classList.toggle('scrollable', a.scrollHeight > a.clientHeight + 2)
  a.parentElement.classList.toggle('more', a.scrollTop + a.clientHeight < a.scrollHeight - 3)
}
function dialogUX(top, old) {
  let a = $('.sheet article')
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
  if (e.key === 'Tab' && page) {
    let items = [
      ...$('.sheet').querySelectorAll('button:enabled, input,select,summary,[tabindex="0"]'),
    ].filter((el) => el.getClientRects().length)
    let i = items.indexOf(document.activeElement)
    if (i < 0 || (i === 0 && e.shiftKey) || (i === items.length - 1 && !e.shiftKey)) {
      e.preventDefault()
      items[e.shiftKey ? items.length - 1 : 0]?.focus()
    }
  }
  if (e.code === 'Escape' && !page && $('#root').classList.contains('focusMode')) {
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
    ab.map((x, i) => point(i, typeof r === 'number' ? r : g[x] * 1.02).join(',')).join(' ')
  let svg =
    '<svg width="364" height="287" viewBox="0 0 360 280" role="img" aria-label="' +
    ab.map((x) => stats[x] + R(g[x])).join('，') +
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
  svg += ab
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
    ab
      .map((x, i) => {
        let [a, b] = point(i, 129),
          [u, v] = point(i, g[x] * 1.02)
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
          stats[x] +
          ' <tspan fill="#a74723">' +
          R(g[x]) +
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
    avatar(g, 90) +
    '</div><div class="fill"><div class="row"><h3>' +
    esc(g.name) +
    '</h3>' +
    L(headline() + ' · ' + g.a + ' 岁', 'green') +
    L(gifts[g.gift][0]) +
    '</div><div>' +
    gifts[g.gift][1] +
    '</div><small>' +
    origin()[1] +
    ' 出生　·　现居 ' +
    g.city +
    '　·　' +
    (g.mode ? '平行人生' : '经典年代') +
    (['', '　·　旧照片', '　·　账本', '　·　车票'][g.memory] || '') +
    '</small></div><div class="seal">人生<br>档案</div></div><div class="attributes">' +
    radar() +
    '<div class="fill">' +
    ['hp', 'joy', 'stress', 'safe', 'happy']
      .map(
        (x, i) =>
          '<div class="stat">' +
          I(['heart', 'smile', 'activity', 'house', 'sprout'][i], 18) +
          '<b>' +
          stats[x] +
          '</b>' +
          bar(g[x], i === 2 ? 'bad' : '') +
          '<strong>' +
          R(g[x]) +
          '</strong></div>',
      )
      .join('') +
    '<div class="trio"><span>功课 <b>' +
    R(g.score) +
    '</b></span><span>口碑 <b>' +
    g.rep +
    '</b></span><span>专长 <b>' +
    industry(g.focus) +
    '</b></span></div></div></div><div class="note mission">' +
    propPic(g.questDone ? 'gift' : 'sprout', 60) +
    '<div><b>心愿 · ' +
    challenges[g.quest][0] +
    (g.questDone ? '　✓ 已完成' : '') +
    '</b><p>' +
    challenges[g.quest][1] +
    '</p></div></div>'
  )
}
let studying = 0
const planColors = ['#337e6e', '#d79637', '#b75538', '#ac7792', '#5093ad', '#899744']
const ribbon = ['均衡', '专注', '多赚一点', '家庭优先', '练习专长']
function reassign(i, v) {
  let delta = Number(v) - draft[i],
    order = [5, 3, 0, 1, 4, 2].filter((x) => x !== i)
  for (let j of order) {
    let shift = clamp(delta, draft[j] - 100, draft[j])
    draft[j] -= shift
    draft[i] += shift
    delta -= shift
    if (delta === 0) break
  }
  planRefresh()
}
function planRefresh() {
  let total = 0
  const arcs = draft.map((n, i) => {
    let from = total
    total += n
    return planColors[i] + ' ' + from + '% ' + total + '%'
  })
  $('.allocation').style.background = 'conic-gradient(' + arcs.join(',') + ')'
  $$('.quota').forEach((el, i) => {
    el.querySelector('input').value = draft[i]
    el.querySelector('strong').textContent = draft[i]
    el.querySelector('input').style.setProperty('--progress', draft[i] + '%')
    el.querySelector('button').disabled = draft[i] === 0
    el.querySelectorAll('button')[1].disabled = draft[i] === 100
  })
  $$('.patterns button').forEach((el, i) => {
    el.classList.toggle('primary', draft.join() == preset[i].join())
    el.classList.toggle('soft', draft.join() != preset[i].join())
  })
  let [s, f, side, rel, sport, rest] = draft,
    str = R((s + side - 2 * rest - sport - 1) / 2),
    joy = R(((rest + rel - 25) * 12) / 27 - (g.stress > 72 ? 9.6 : 0))
  $('.projection').innerHTML =
    g.a < 3
      ? '满 3 岁起培养能力。现在先排好第一份日常计划。'
      : '按当前状态估算一年　' +
        L('压力 ' + sign(str), str > 0 ? 'warn' : 'green') +
        ' ' +
        L('快乐 ' + sign(joy), joy < 0 ? 'warn' : 'green') +
        (side > 0 && g.a < 16 ? '　副业 16 岁起有收入' : '')
}
function planView() {
  modal(
    '生活计划',
    '<div class="row spread"><b>选择日常安排</b><div class="row patterns">' +
      ribbon
        .map((s, i) =>
          B(
            s,
            () => {
              draft = preset[i].slice()
              planRefresh()
            },
            'soft',
          ),
        )
        .join('') +
      '</div></div><div class="planner"><div class="allocation"><div><small>每月时间</small><b>100</b><small>共六项</small></div></div><div class="fill">' +
      draft
        .map((v, i) => {
          let title = !i && g.a >= 18 && !enrolled() ? '工作' : i === 1 ? '专长' : plans[i]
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
            ib('minus', () => reassign(i, Math.max(0, draft[i] - 5)), '减少' + title) +
            '<strong>' +
            v +
            '</strong>' +
            ib('plus', () => reassign(i, Math.min(100, draft[i] + 5)), '增加' + title) +
            '</div>'
          )
        })
        .join('') +
      '</div></div><div class="projection"></div><small>拖动滑块或点加减，优先用休息时间补足差额。每月按计划执行，场景探索另计精力。</small>' +
      hr +
      '<div class="row spread"><label>练习专长　<select id="major">' +
      jobs
        .map(
          (j, i) =>
            '<option value="' +
            i +
            '" ' +
            (i === studying ? 'selected' : '') +
            '>' +
            j[0] +
            ' · Lv.' +
            rank(g.skills[i]) +
            '</option>',
        )
        .join('') +
      '</select></label><div class="row">' +
      B(
        '还原',
        () => {
          draft = g.plan.slice()
          studying = g.focus
          planView()
        },
        'link',
      ) +
      B(
        I('check', 18) + ' 保存计划',
        () => {
          g.plan = draft.slice()
          g.focus = studying
          update('日常安排已更新')
        },
        'primary',
      ) +
      '</div></div>',
    'calendar-days',
  )
  $('#major').onchange = (e) => (studying = Number(e.target.value))
  $$('.quota input').forEach((el, i) => (el.oninput = () => reassign(i, el.value)))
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
        bar((100 * Math.abs(v)) / scale, v < 0 ? 'bad' : '') +
        '</div><b class="' +
        (v < 0 ? 'deficit' : '') +
        '">' +
        sign(v) +
        '</b></div>',
    )
    .join('')
  let pts = [...(g.wealth || []).slice(-11), [g.a, R(total())]]
  const first = pts[0][0] + g.born,
    end = g.a + g.born
  let chart =
    '<div class="noGraph">' + propPic('asset', 112) + '<small>跨年后开始记录资产变化</small></div>'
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
            (g.born + pts[i][0]) +
            '年 ' +
            yuan(pts[i][1]) +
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
      let label = $('#chartValue')
      if (!label) return
      const at = (i) => (label.textContent = g.born + pts[i][0] + ' 年　' + yuan(pts[i][1]))
      $$('.balance g').forEach((el, i) => {
        el.onfocus = el.onmouseenter = () => at(i)
        el.onblur = el.onmouseleave = () => at(pts.length - 1)
      })
    })
  }
  return (
    '<div class="ledger"><div><div class="row spread"><b>预计每月结余</b><b class="' +
    (f.net < 0 ? 'deficit' : '') +
    '">' +
    yuan(f.net) +
    '</b></div>' +
    rows +
    '</div><div><b>净资产走势</b><small id="chartValue">' +
    end +
    ' 年　' +
    yuan(total()) +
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
          (g.born + a) +
          '</b> ' +
          v +
          (n > 1 ? '　' + L(n + ' 次') : '') +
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
      .map(([k, t]) => '<div class="row">' + t + bar(p[k]) + '<b>' + R(p[k]) + '</b></div>')
      .join('') +
    '</div>'
  )
}

let reelStage = '',
  folded = false,
  lensOpen = false
function openStory(s, r) {
  return B(
    propPic(s ? 'letter' : 'log', 65) +
      '<div><small>' +
      (s ? '待选择' : mailCount() ? '有新来信' : '本年手记') +
      '</small><b>' +
      (s?.t || r?.t || '日子在继续') +
      '</b></div>' +
      I('chevron-left', 19),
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
  let game = $('.game')
  if (!game) return
  game.classList.toggle('storyFolded', folded)
  game.classList.toggle('toolsOpen', lensOpen)
  $('.adjustLens').setAttribute('aria-expanded', lensOpen)
  if ($('.cue span')) $('.cue span').textContent = folded ? '查看故事' : '选择剧情'
  let book = $('aside')
  if (book) {
    book.inert = folded
    book.setAttribute('aria-hidden', String(folded))
  }
  let active = $('.unfold')
  if (active) active.inert = !folded
  $$('.marker.rightPin').forEach((m) => (m.querySelector('button').tabIndex = folded ? 0 : -1))
}
function stageClick(e) {
  if (page || screenMode !== 'game') return
  if (e.target.closest('#land') && !e.target.closest('button')) {
    folded = true
    if (zoom <= 1) lensOpen = false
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
    let root = $('#root'),
      r = root.getBoundingClientRect()
    let x = (e.clientX - r.x) / ratio,
      y = (e.clientY - r.y) / ratio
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
const grain = paintCanvas(156, 156, (q) => {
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
$('#root').style.setProperty('--fibers', 'url(' + grain.toDataURL() + ')')

function notebook(range = 'all') {
  const eras = [
    [0, 5, '童年'],
    [6, 17, '求学'],
    [18, 29, '初入社会'],
    [30, 44, '而立'],
    [45, 59, '中年'],
    [60, 115, '晚年'],
  ].filter(([a]) => g.a >= a)
  const list =
    range === 'all' ? g.log : g.log.filter((x) => x.a >= eras[range][0] && x.a <= eras[range][1])
  const marks = [['all', '全部'], ...eras.map((z, i) => [i, z[2]])]
  const focus = marks.map(([v, t]) => B(t, () => notebook(v), v === range ? 'on' : '')).join('')
  const challenge = challenges[g.quest]
  modal(
    '人生手记',
    '<div class="tabs logTabs">' +
      focus +
      '</div><div class="note mission">' +
      propPic('camera', 67) +
      '<div class="fill"><b>' +
      challenge[0] +
      '　·　' +
      (g.questDone ? '心愿已达成' : '进行中') +
      '</b><p>' +
      challenge[1] +
      '</p></div>' +
      B(I('rewind', 18) + ' 回到人生岔路', () => chooseFork(forks), 'soft', !forks.length) +
      '</div>' +
      (g.review
        ? B(
            I('calendar-days', 18) +
              ' 最近一次成长回顾　' +
              esc(g.review.from) +
              ' → ' +
              esc(g.review.to),
            () => reviewPeriod(true),
            'soft wide recentReview',
          )
        : '') +
      '<div class="stack timeline">' +
      (list.length ? listLog(list) : '<p>这一页等着你写下第一件往事。</p>') +
      '</div>',
    'book-open',
    'big',
  )
  $('.sheet article').scrollTop = 0
  sheetMoved()
}
function invite() {
  let text =
    g.a < 3
      ? '点地面收好故事，点物件探索'
      : g.a < 18
        ? '功课 ' + R(g.score) + '　·　' + industry(g.focus) + ' Lv.' + rank(g.skills[g.focus])
        : g.stress > 78
          ? '压力过高，点此调整计划'
          : '月结 ¥' +
            money(finances().net) +
            '　·　' +
            industry(g.focus) +
            ' Lv.' +
            rank(g.skills[g.focus])
  return B(I('sparkles', 16) + text, () => (g.a < 3 ? help() : panel('plan')), 'sceneInfo')
}
function recentChanges(before) {
  if (!before || screenMode !== 'game' || !prefs.motion) return
  let hero = actors[0]
  if (hero && !g.story) hero.wave = performance.now() + 1000
  const marks = $$('.metric')
  ;['energy', 'hp', 'joy', 'cash'].forEach((k, i) => {
    let change = R(g[k]) - before[i]
    if (!change || !marks[i]) return
    let note = document.createElement('em')
    note.className = 'impact ' + (change < 0 ? 'down' : '')
    note.textContent = (change < 0 ? '−' : '+') + money(Math.abs(change))
    marks[i].append(note)
    setTimeout(() => note.remove(), 1650)
  })
}
const measureLife = () => [g.energy, g.hp, g.joy, g.cash].map(R)
function contactFilter() {
  let user = $('#addressFind')
  if (!user) return
  const update = () => {
    let term = user.value.trim().toLocaleLowerCase(),
      n = 0
    for (let row of $$('.address .option')) {
      row.hidden = !row.textContent.toLocaleLowerCase().includes(term)
      if (!row.hidden) n++
    }
    $('.matches').textContent = n + ' 人'
    $('.noneYet').hidden = n !== 0
    sheetMoved()
  }
  user.oninput = update
  update()
}
function markOpening() {
  const book = $('.story')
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
  if (g.a < 18 || enrolled()) return ''
  const ongoing = g.job === i && !g.retired
  return (
    '<div class="moneyLead"><small>' +
    (ongoing ? '在职月薪' : '起薪 / 月') +
    '</small><b>' +
    yuan(ongoing ? wage() : salary(i, 0)) +
    '</b></div>'
  )
}
function recruiting() {
  let filter = $('#hirable')
  if (!filter) return
  const rows = $$('.listing .item')
  filter.checked = prefs.jobReady ?? true
  filter.onchange = () => {
    prefs.jobReady = filter.checked
    write('prefs', prefs)
    rows.forEach((v) => {
      v.hidden = filter.checked && v.dataset.ready !== 'true'
    })
    $('#emptyJobs').hidden = rows.some((v) => !v.hidden)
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
function careerDream(index = g.focus) {
  const j = jobs[index],
    ladder = j[2].split('|')
  const target = index === g.focus,
    role = ladder[ladder.length - 1]
  modal(
    '长大以后',
    '<div class="ambition"><div class="fieldGrid">' +
      jobs
        .map((entry, i) =>
          B(
            propPic(vocationalArt[i], 40) + entry[0],
            () => careerDream(i),
            index === i ? 'active' : '',
          ),
        )
        .join('') +
      '</div><div class="wish"><div class="row spread">' +
      L('职业想象 · ' + j[0], 'green') +
      L(['从实践入行', '专科起步', '本科起步', '医学专业'][j[5]]) +
      '</div>' +
      propPic(vocationalArt[index], 104) +
      '<h3>假如我成为' +
      role +
      '</h3><p>' +
      j[3] +
      '。</p><small>' +
      (index === 6
        ? '18 岁报考临床医学，学满五年。'
        : assessments[index]
          ? '须通过' + assessments[index] + '。'
          : '') +
      (entrancePoints[index]
        ? ' 对口入门需 ' + entrancePoints[index] + ' 点技能。'
        : ' 可从基础岗学起。') +
      '</small><div class="ladder">' +
      ladder.map((x, i) => '<span><b>' + pad(i + 1) + '</b>' + x + '</span>').join('') +
      '</div>' +
      B(
        (target ? '正在练习' : '选择专长') + ' · ' + j[0],
        () => {
          g.focus = index
          update('已选专长 · ' + j[0])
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
  let list = goods.map((z, i) => [z, i]).filter(([[t, c, a], i]) => !g.items.includes(i) && a < 18)
  let row = list.find(([[t, c, a]]) => a >= g.a) || list.at(-1) || null
  let next = row?.[0]
  return (
    '<div class="personal changeJar">' +
    propPic('asset', 110) +
    '<div class="fill"><small>手头的零花钱</small><h3>' +
    yuan(g.cash) +
    '</h3><div>' +
    (g.a < 6
      ? '满 6 岁后，每月会有家里给的零花钱。'
      : '家里每月补贴 ' +
        yuan(f.hand) +
        (g.a < 16 ? '　·　16 岁起可以尝试副业。' : '　·　副业和版税 ' + yuan(f.side + f.roy))) +
    '</div></div></div>' +
    (next
      ? '<div class="note mission">' +
        propPic(possessions[row[1]] || 'gift', 73) +
        '<div class="fill"><b>' +
        next[0] +
        '　' +
        yuan(next[1]) +
        '</b>' +
        bar((g.cash / next[1]) * 100) +
        '<small>' +
        next[2] +
        ' 岁可以置办，' +
        (g.cash >= next[1] ? '已经攒够了。' : '还差 ' + yuan(next[1] - g.cash) + '。') +
        '</small></div>' +
        B('去小卖部', () => panel('shop'), 'soft') +
        '</div>'
      : '') +
    '<small>每月结余 ' +
    yuan(f.net) +
    '　·　负债 ' +
    yuan(g.debt) +
    '　·　满 18 岁解锁房产和投资。</small>'
  )
}
function drizzle(k, w) {
  if (!prefs.motion || !outdoors.includes(k) || w !== 'cloud-rain') return ''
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
