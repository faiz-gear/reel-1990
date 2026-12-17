export default function installUi(reel) {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)]
  // Temporary synchronous adapter. A complete progress record has one write path.
  const key = 'cn.reel90.v4.'
  function read(k, fallback) {
    try {
      const data = JSON.parse(localStorage.getItem(key + (k === 'prefs' ? k : 'progress')))
      if (k === 'prefs') return data ?? fallback
      if (k.startsWith('slot')) return data?.slots[+k.slice(4) - 1] ?? fallback
      if (k === 'last') return data?.slot ?? fallback
      return data?.[k] ?? fallback
    } catch {
      return fallback
    }
  }
  function write(k, value) {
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
    callbacks = [],
    uid = 0,
    delay,
    tabKey = 'self',
    draft,
    rew = null
  function I(i, size = 22) {
    return (
      '<svg aria-hidden="true" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
      (reel.IC[i] || reel.IC.star) +
      '</svg>'
    )
  }
  function B(content, fn, cls = '', disable = false, title = '') {
    let j = ++uid
    callbacks[j] = fn
    return (
      '<button data-key="' +
      j +
      '" class="' +
      cls +
      '" ' +
      (disable ? 'disabled' : '') +
      (title ? ' title="' + reel.esc(title) + '" aria-label="' + reel.esc(title) + '"' : '') +
      '>' +
      content +
      '</button>'
    )
  }
  const ib = (icon, fn, name, cl = '') => B(I(icon), fn, 'icon ' + cl, false, name),
    money = (n) => (Math.abs(n) > 9999999 ? (n / 1e4).toFixed(1) + ' 万' : reel.fmt(n))
  document.addEventListener('click', (e) => {
    let b = e.target.closest('button[data-key]')
    if (!b || b.disabled) return
    let fn = callbacks[b.dataset.key]
    if (fn) {
      reel.beep(622, 0.16, 0.024)
      fn()
    }
  })
  function fit() {
    let root = $('#root')
    ratio = Math.min(innerWidth / 1536, innerHeight / 854)
    let h = innerHeight / ratio
    root.style.width = innerWidth / ratio + 'px'
    let rw = innerWidth / ratio
    let stageW = Math.max(rw * 1.165, h * 1.64)
    let stageH = Math.max(h * 1.16, stageW / 2.04)
    root.style.setProperty('--stageW', stageW + 'px')
    root.style.setProperty('--stageH', stageH + 'px')
    root.style.height = h + 'px'
    root.style.transform = 'translate(-50%,-50%) scale(' + ratio + ')'
    if ($('.story')) reel.markOpening()
  }
  window.addEventListener('resize', fit)
  fit()
  function toast(t) {
    if (!t) return
    let el = $('#toast')
    el.textContent = t
    el.className = 'shown'
    clearTimeout(delay)
    delay = setTimeout(() => (el.className = ''), 3250)
  }
  const L = (s, cl = '') => '<span class="tag ' + cl + '">' + s + '</span>',
    hr = '<div class="hr"></div>'
  function toolsBar() {
    return (
      '<div class="tools">' +
      ib(
        reel.sound ? 'volume-2' : 'volume-x',
        reel.toggleSound,
        reel.sound ? '关闭声音' : '打开声音',
        'sound',
      ) +
      ib(
        'maximize',
        async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen()
            else await document.documentElement.requestFullscreen()
          } catch {
            toast('请使用浏览器全屏功能')
          }
        },
        '全屏',
      ) +
      ib('save', saves, '存档') +
      ib('circle-help', help, '游玩指南') +
      ib('settings', reel.settings, '放映设置') +
      '</div>'
    )
  }
  function frame(body, k, mode = 'main') {
    reel.cancelAuto()
    scheduleCleanup()
    if (mode !== 'game') $('#root').classList.remove('focusMode')
    $('#toast').className = ''
    $('main').inert = false
    screenMode = mode
    reel.moveDone = null
    $('#overlay').innerHTML = ''
    page = ''
    $('main').className = mode
    $('main').innerHTML = body
    reel.drawBack(k)
    if (mode !== 'game') reel.resetPan()
  }
  let cleanScheduled = false
  function scheduleCleanup() {
    if (cleanScheduled || uid < 500) return
    cleanScheduled = true
    queueMicrotask(() => {
      let next = {}
      $$('button[data-key]').forEach((b) => (next[b.dataset.key] = callbacks[b.dataset.key]))
      callbacks = next
      cleanScheduled = false
    })
  }
  function modal(title, content, icon = 'film', size = '', ret = null) {
    reel.cancelAuto()
    scheduleCleanup()
    let same = page === title,
      article = $('.sheet article'),
      top = same && article ? article.scrollTop : 0,
      old = same && article?.contains(document.activeElement) ? document.activeElement : null
    $('#toast').className = ''
    $('main').inert = true
    page = title
    reel.moveDone = null
    $('#overlay').innerHTML =
      '<div class="scrim"><section role="dialog" aria-modal="true" aria-label="' +
      reel.esc(title) +
      '" class="sheet ' +
      size +
      '"><header><h2>' +
      reel.getDialogArt(title, icon) +
      title +
      '</h2><div class="row">' +
      (ret ? B(I('arrow-left', 17) + ' 返回', ret, 'link') : '') +
      ib('x', closePanel, '关闭') +
      '</div></header><article>' +
      content +
      '</article></section></div>'
    if (
      same &&
      article?.querySelector('.tabs .on')?.textContent !== $('.sheet .tabs .on')?.textContent
    )
      top = 0
    reel.dialogUX(top, old)
    $('.scrim').onpointerdown = (e) => {
      if (e.target.className === 'scrim') closePanel()
    }
  }
  function closePanel() {
    let discarded =
      page === '生活计划' &&
      draft &&
      (draft.join() != reel.g.plan.join() || reel.studying !== reel.g.focus)
    $('main').inert = false
    page = ''
    $('#overlay').innerHTML = ''
    if (screenMode === 'game') reel.paint()
    if (discarded) toast('未保存这次调整，仍按原计划生活')
  }
  function confirmIt(title, desc, act, back = null) {
    modal(
      title,
      '<p>' +
        desc +
        '</p><div class="row end">' +
        B('取消', back || closePanel, 'soft') +
        B('确定', act, 'primary') +
        '</div>',
      'circle-alert',
      'tiny',
    )
  }
  function save() {
    if (reel.g) reel.application.commit()
  }
  function persist(progress) {
    reel.saveOk = write('progress', backup(progress))
    $('#root').classList.toggle('unsafeSave', !reel.saveOk)
    if (!reel.saveOk) toast('本次进度未写入，请在存档页导出备份')
    return reel.saveOk
  }
  function loadSlot(i) {
    let v = read('slot' + i, null)
    if (!v) return
    reel.g = reel.evolve(v.g)
    reel.forks = v.forks || []
    reel.slot = i
    if (read('last', 1) !== i) save()
    reel.g.done ? reel.ending() : reel.paint()
  }
  function main() {
    let last = read('last', 1),
      v = read('slot' + last, null)
    frame(
      '<div class="shade"></div><div class="menuhead"><div class="mark">' +
        I('projector', 26) +
        ' 时光放映厅 <i></i>  命运的变量　3.0</div>' +
        toolsBar() +
        '</div><div class="front"><div class="kicker"><i></i> 放 映 第 ' +
        String(reel.meta.runs.length + 1).padStart(3, '0') +
        ' 场 </div><h1>人生重映</h1><div class="year"><i></i>1990<i></i></div><p>这一回，你想怎样度过一生？</p><div class="menu">' +
        (v
          ? B(
              I('play') +
                ' 继续放映 <small>' +
                reel.esc(v.g.name) +
                ' · ' +
                ((v.g.born || 1990) + v.g.a) +
                '</small>',
              () => loadSlot(last),
              'ticket',
            )
          : B(I('play', 26) + ' 开始人生 ' + I('arrow-right'), () => casting(), 'ticket')) +
        (v ? B(I('ticket') + ' 开启新人生', () => casting(), 'mainlink') : '') +
        B(
          I('film') + ' 人生片库 <span>' + reel.pad(reel.meta.runs.length) + '</span>',
          reel.library,
          'mainlink',
        ) +
        B(I('archive') + ' 我的存档', saves, 'mainlink') +
        (location.protocol === 'reel:'
          ? B(I('log-out') + ' 退出游戏', () => window.close(), 'mainlink')
          : '') +
        '</div></div><div class="footnote"><span>一九九〇　/　中国大陆</span><span>' +
        I('film', 17) +
        ' 35 mm　 ·　彩色　　有声</span></div>',
      'cover',
    )
  }
  function help() {
    modal(
      '游玩指南',
      `<div class="note"><b>从第一卷底片开始</b><p>点故事里的选项做决定。每年的空闲精力可以留给兴趣、朋友或小生意，花不完也没关系。按空格到下一年，按 N 到下一件事。按 A 开关自动快进，做决定后有 3 秒可打断。成长回顾可用空格翻过，也可到手记重读。遇到选择、来信或待办会停下。寿命受年龄、生活方式与偶然事件影响。按 M 打开地图，按 L 查看来信。</p></div>` +
        [
          [
            'mouse-pointer-2',
            '在场景里走走',
            '点地面走动，点带图标的物件互动，点人物看近况。滚轮缩放，放大后拖动平移。左下角的相机可以切换昼夜、隐藏标记。点击地面收起剧情，点右侧信封重新展开。家里能翻照片找对子，校园有黑板挑战，10 岁起能接线和拼单，20 岁起去市区试试换乘。',
          ],
          [
            'sliders-horizontal',
            '计划和专长',
            '每月按 100 份时间自动经营，探索使用另一份精力。可选次数批量练习，技能会逐级解锁。先在「计划」选专长，6 岁起重点积累功课，18 岁决定是否深造。',
          ],
          [
            'briefcase-business',
            '谋生与经营',
            '工作和开店可以同时进行。毕业后去事业求职。取消勾选「只看可入职」查看进修与考核要求。每月开销不足自动记债，有收入后自动还款。工资、消费、房产和市场均为游戏模型，不代表史实。',
          ],
          [
            'users',
            '身边的人',
            '点开「关系」联系旧友。关系会随时间变化。成年人可自愿恋爱、成家、共同抚育孩子。孩子有自己的志向。退休或人生结束时，可在「家庭与传承」让成年子女接班。',
          ],
          [
            'mail',
            '来信与承诺',
            '按 L 打开来信，点「回复」决定是否赴约、借钱、合伙或婉拒。到期没有回应可能失去机会。普通近况只作记录，可在「我的 → 人生安排」设置自动归档。星标朋友会优先提醒。',
          ],
          [
            'trending-up',
            '钱与机会',
            '在「资产 → 投资组合」输入整元金额或按比例交易，定投可以留出备用金。喜欢经营可收购公司，在「品质生活」里也能改造旧厂、设奖学金或买房车。带风险的选择可能亏钱或留下债务，结算后展开原因查看。',
          ],
          [
            'film',
            '重映',
            '片尾获得阅历，解锁出身、剧本、身份和记忆。从出生开始最多记录 6 个年龄岔路，片库可重映最近完成的一生。每条岔路可重新走出结局。',
          ],
          [
            'save',
            '离线保存',
            '每次选择后自动写入当前档位。不同浏览器、本地文件位置可能使用不同存储。换设备、移动文件或清缓存前请导出备份。',
          ],
          [
            'gamepad-2',
            '键盘',
            '1 – 9 按编号选择　M 城市　L 来信　空格 下一年／拍画片／翻过回顾　N 下一件事　A 自动快进　P 计划　R 关系　S 存档　F 沉浸模式　Esc 关闭窗口或暂停。音乐在右上角打开。',
          ],
        ]
          .map(([i, t, b]) => '<h3>' + I(i) + t + '</h3><p>' + b + '</p>')
          .join(''),
      'circle-help',
      'small',
    )
  }
  function backup({ g, meta, slot, forks }) {
    return {
      version: 'reel-1990-v3',
      meta,
      slot,
      slots: [1, 2, 3].map((i) =>
        i === slot && g ? { g, forks, stamp: reel.now() } : read('slot' + i, null),
      ),
    }
  }
  function exportData() {
    const data = backup(reel)
    let url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })),
      a = document.createElement('a')
    a.download = '人生重映-存档-' + Date.now() + '.json'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  $('#file').onchange = async (e) => {
    let f = e.target.files[0]
    if (!f) return
    e.target.value = ''
    try {
      if (f.size > 32000000) throw 0
      let v = JSON.parse(await f.text(), (k, x) => {
        if (
          ['__proto__', 'constructor', 'prototype'].includes(k) ||
          (typeof x === 'string' && /[<>]/.test(x))
        )
          throw 0
        return x
      })
      if (
        !['reel-1990-v1', 'reel-1990-v3'].includes(v.version) ||
        ![1, 2, 3].includes(v.slot) ||
        !Array.isArray(v.meta.runs) ||
        !Array.isArray(v.meta.forks) ||
        !v.meta.forks.every(validState) ||
        !Array.isArray(v.meta.seen) ||
        !Number.isFinite(v.meta.xp) ||
        !v.meta.runs.every(
          (f) =>
            f &&
            typeof f.name === 'string' &&
            Array.isArray(f.results) &&
            Array.isArray(f.cast) &&
            Array.isArray(f.log),
        ) ||
        !Array.isArray(v.slots) ||
        v.slots.length !== 3 ||
        !v.slots.every((z) => !z || (validState(z.g) && z.forks.every(validState)))
      )
        throw 0
      // Never replace a slot until every imported branch has passed validation.
      const allStates = [...v.meta.forks, ...v.slots.flatMap((z) => (z ? [z.g, ...z.forks] : []))]
      if (
        v.version === 'reel-1990-v3' &&
        allStates.some((x) => x.version !== 3 || x.port.length !== reel.markets.length)
      )
        throw 0
      if (v.version === 'reel-1990-v1' && allStates.some((x) => x.port.length !== 6)) throw 0
      if (
        v.meta.book &&
        !Object.values(v.meta.book).every(
          (arr) => Array.isArray(arr) && arr.every((x) => typeof x === 'string'),
        )
      )
        throw 0
      reel.migrate(v)
      if (!allStates.every(validCurrentState)) throw 0
      confirmIt(
        '导入整份备份',
        '将替换当前的三卷进度与片库。原版文件和旧版自动存档不受影响。旧持仓收益以导入市值为起点。',
        () => {
          if (!restoreData(v)) return
          reel.saveOk = true
          reel.meta = v.meta
          reel.slot = v.slot
          reel.g = null
          reel.forks = []
          main()
          toast('三卷存档和片库已恢复')
        },
        saves,
      )
    } catch {
      toast('无法读取这份备份，请选择本游戏导出的 JSON 文件')
    }
  }
  function validState(x) {
    return (
      x &&
      Number.isInteger(x.a) &&
      x.a >= 0 &&
      x.a <= 115 &&
      reel.origins[x.o] &&
      Array.isArray(x.people) &&
      x.people.length >= 90 &&
      x.skills.length === reel.jobs.length &&
      x.plan.length === 6 &&
      Array.isArray(x.log) &&
      Array.isArray(x.items) &&
      Array.isArray(x.port) &&
      Array.isArray(x.flash) &&
      Array.isArray(x.letters) &&
      Array.isArray(x.medals) &&
      x.people.every((p, i) => p?.id === i && Array.isArray(p.mem) && typeof p.name === 'string') &&
      x.plan.every(Number.isFinite) &&
      x.plan.reduce((a, b) => a + b, 0) === 100 &&
      x.skills.every(Number.isFinite) &&
      x.m >= 0 &&
      x.m < 12 &&
      x.flags &&
      x.traits &&
      (!x.story || Array.isArray(x.story.choices)) &&
      (!x.done || x.ending?.log?.length > 0) &&
      Number.isFinite(x.cash) &&
      typeof x.name === 'string'
    )
  }
  function validCurrentState(x) {
    const funds = (n) => Number.isSafeInteger(n) && n >= 0
    const ledger = (a) => Array.isArray(a) && a.length === reel.markets.length
    const person = (id) => Number.isInteger(id) && id >= 0 && id < x.people.length
    const story = (s) =>
      s &&
      Array.isArray(s.choices) &&
      s.choices.length > 0 &&
      s.choices.every(
        (c) =>
          c?.e &&
          typeof c.l === 'string' &&
          typeof c.desc === 'string' &&
          (c.e.who == null || person(c.e.who)) &&
          (!c.e.learn || reel.jobs[c.e.learn[0]]),
      )
    return (
      Number.isInteger(x.m) &&
      reel.jobs[x.focus] &&
      reel.challenges[x.quest] &&
      (x.job === -1 || reel.jobs[x.job]) &&
      [x.spouse, x.lover].every((i) => i === -1 || person(i)) &&
      x.people.every(
        (p) =>
          Number.isFinite(reel.close(p)) &&
          Number.isFinite(p.offset) &&
          reel.jobs[p.trade] &&
          (p.link == null || person(p.link)),
      ) &&
      Number.isInteger(x.born) &&
      Number.isInteger(x.generation) &&
      [0, 1, 2].includes(x.danger) &&
      funds(x.cash) &&
      funds(x.debt) &&
      [x.port, x.basis, x.strategy].every((a) => ledger(a) && a.every(funds)) &&
      ledger(x.realized) &&
      x.realized.every(Number.isFinite) &&
      x.rules &&
      x.willPlan &&
      x.habits &&
      [
        x.ancestors,
        x.archive,
        x.flows,
        x.agenda,
        x.mail,
        x.promises,
        x.holdings,
        x.records,
        x.scars,
        x.style,
        x.past,
        x.season,
        x.decisions,
        x.missed,
        x.visits,
      ].every(Array.isArray) &&
      x.holdings.every((b) => funds(b.value) && (b.type === 'property' || reel.stores[b.kind])) &&
      x.mail.every(
        (m) => Object.hasOwn(reel.mailInfo, m.type) && person(m.id) && Number.isFinite(m.due),
      ) &&
      x.agenda.every(
        (q) =>
          Number.isFinite(q.at) &&
          (q.id == null || person(q.id)) &&
          (!q.node || reel.nodes[q.node - 1]) &&
          (!q.story || story(q.story)),
      ) &&
      (!x.story || story(x.story))
    )
  }
  function restoreData(v) {
    if (write('progress', v)) return true
    toast('本地存储不可用，保留了原有进度。')
    return false
  }
  function saves() {
    let can = screenMode === 'game' || screenMode === 'ending'
    modal(
      '我的存档',
      '<p>' +
        (reel.saveOk
          ? '每次行动后自动存档。换设备前，可以把三个档位和片库一起导出。'
          : '自动存档暂不可用，请立即导出备份。') +
        '</p>' +
        [1, 2, 3]
          .map((i) => {
            let z = read('slot' + i, null),
              v = z?.g
            return (
              '<div class="item">' +
              (v
                ? reel.avatar({ ...v, offset: v.a - (reel.g?.a || 0) }, 53)
                : reel.propPic('library', 53)) +
              '<b class="num">' +
              reel.pad(i) +
              '</b><div class="fill"><b>' +
              (z
                ? reel.esc(v.name) +
                  ' · ' +
                  ((v.born || 1990) + v.a) +
                  ' 年 · ' +
                  (v.done ? '已落幕' : v.a + ' 岁')
                : '空白胶卷') +
              '</b><small>' +
              (z ? new Date(z.stamp).toLocaleString() : '尚未使用') +
              '</small></div>' +
              (i === reel.slot && can ? L('当前') : z ? B('载入', () => loadSlot(i), 'soft') : '') +
              (can && i !== reel.slot
                ? B(
                    '存入',
                    () => {
                      let act = () => {
                        reel.slot = i
                        save()
                        saves()
                      }
                      z
                        ? confirmIt('覆盖第 ' + i + ' 卷', '会替换这里的旧进度。', act, saves)
                        : act()
                    },
                    'primary',
                  )
                : '') +
              '</div>'
            )
          })
          .join('') +
        hr +
        '<div class="row">' +
        B(I('download') + '导出全部', exportData, 'primary') +
        B(I('upload') + '导入备份（含旧版）', () => $('#file').click(), 'soft') +
        '</div>' +
        (!reel.saveOk ? '<p>浏览器禁止本地存储，请导出备份。</p>' : '') +
        (can
          ? hr +
            '<div class="row">' +
            B('回到标题', main, 'soft') +
            (reel.forks.length ? B('回到岔路', () => reel.chooseFork(reel.forks), 'soft') : '') +
            '</div>'
          : ''),
      'archive',
      'small',
    )
  }
  const freshSlot = () => [1, 2, 3].find((i) => !read('slot' + i, null)) || read('last', 1)
  function casting(extra = null) {
    let e = reel.meta.xp,
      seed = reel.random().toString(32).slice(2, 10)
    reel.cfg = {
      seed,
      o: 0,
      f: 0,
      mode: 0,
      gift: Math.floor(reel.rand(seed) * 6),
      danger: 1,
      free: 0,
      approach: 1,
      challenge: 0,
      quest: 0,
      begin: 0,
      name: '陈小满',
      memory: reel.meta.runs.length ? 1 : 0,
      choice: freshSlot(),
      list: reel
        .shuffle(
          Array.from({ length: Math.min(9, 3 + Math.floor(e / 2)) }, (_, i) => i),
          seed,
        )
        .slice(0, 3),
      ...extra,
    }
    if (!extra) {
      reel.cfg.o = reel.cfg.list[0]
      reel.cfg.name =
        reel.origins[reel.cfg.o][9] +
        reel.pick(['小满', '向阳', '一鸣', '晓雨', '远', '安安'], seed)
    } else reel.cfg.list = [reel.cfg.o]
    castView()
  }
  function castView() {
    let d = reel.cfg,
      e = reel.meta.xp,
      select = (field, options) =>
        options
          .map(
            ([key, label], i) =>
              '<option value="' +
              key +
              '" ' +
              (d[field] === key ? 'selected' : '') +
              '>' +
              label +
              '</option>',
          )
          .join(''),
      ng = Math.min(reel.gifts.length, 6 + Math.floor(e / 2))
    let opts = (n, list) => '<select id="' + n + '">' + select(n, list) + '</select>'
    let fam = d.list
      .map((i) => {
        let o = reel.origins[i]
        return B(
          '<div class="print" style="background-image:url(' +
            reel.ART[o[8]] +
            ')"><span>' +
            I('map-pin', 16) +
            o[1] +
            '</span>' +
            (i === d.o ? '<b>' + I('check') + '</b>' : '') +
            '</div><section><h3>' +
            o[0] +
            '</h3><small>' +
            o[2] +
            ' × ' +
            o[3] +
            '</small><p>' +
            o[4] +
            '</p><div class="row">' +
            L('家底 ' + '●'.repeat(o[5]) + '○'.repeat(5 - o[5])) +
            L(reel.industry(o[6]) + '启蒙') +
            '</div></section>',
          () => {
            d.o = i
            d.name = o[9] + d.name.slice(1)
            castView()
          },
          'family ' + (d.o === i ? 'chosen' : ''),
        )
      })
      .join('')
    frame(
      `<div class="castbox"><div class="row spread">${B(I('arrow-left') + ' 返回', main, 'link')}<div class="eyebrow">选角室　/　第一代 · 1990</div>${reel.chip(reel.dangerNames[d.danger] + ' · ' + (d.free ? '自由人生' : '命运人生') + '　更改规则', () => reel.screenRules(), true)}${L('人生阅历　' + e)}</div><h2>${d.from ? '换个主角，重读旧事' : '这一回，在哪里出生？'}</h2><div class="row center subt">一九九〇年　 ·　 ${d.from ? '沿着 ' + reel.esc(d.from.name) + ' 身边人的足迹，重新开始' : '从三张底片里选一张，开始你的一生。'}</div><div class="families">${fam}</div>
 <div class="castforms"><label>姓名<input id="nickname" value="${reel.esc(d.name)}" maxlength="8"></label><label>角色${opts(
   'f',
   [
     [0, '男孩'],
     [1, '女孩'],
   ],
 )}</label><label>天赋${opts(
   'gift',
   reel.gifts.slice(0, ng).map((x, i) => [i, x[0]]),
 )}</label><label>人生心愿${opts(
   'quest',
   reel.challenges.slice(0, Math.min(7, 3 + Math.floor(e / 2))).map((x, i) => [i, x[0]]),
 )}</label><label>开局${opts(
   'begin',
   reel.times.map((x) => [x, x + ' 岁']),
 )}</label>${
   e
     ? '<label>记忆碎片' +
       opts(
         'memory',
         reel.relics.slice(0, Math.min(8, 4 + Math.floor(e / 2))).map((x, i) => [i, x]),
       ) +
       '</label>'
     : ''
 }<label>存档${opts(
   'choice',
   [1, 2, 3].map((i) => [i, '第 ' + i + ' 卷' + (read('slot' + i, null) ? ' · 已用' : '')]),
 )}</label></div>
 <div class="hint" id="talent"></div><div class="row spread castfoot"><div><div class="row">${[0, 1]
   .map((i) =>
     B(
       i ? '平行人生' : '经典年代',
       () => {
         d.mode = i
         castView()
       },
       d.mode === i ? 'primary' : 'soft',
     ),
   )
   .join('')}${
   !d.from
     ? B(
         I('dices', 16) + ' 随机出生',
         () => {
           let i = reel.pick(d.list, Math.random())
           d.o = i
           d.f = reel.R(Math.random())
           d.name =
             reel.origins[i][9] + reel.pick(['言', '远', '晓梦', '川', '青', '小雨'], Math.random())
           d.gift = Math.floor(Math.random() * ng)
           castView()
         },
         'link',
       )
     : ''
 }</div><small>${d.mode ? '产业与投资走势每一局都可能不同。' : '按年代设定发展机会，经济数值为模拟值。'}${e ? '' : '　可调整危险程度和生活节奏。'}</small></div>${B('放映这一生 ' + I('play'), begin, 'ticket')}</div></div>`,
      'cover',
      'casting',
    )
    const info = () =>
      ($('#talent').innerHTML =
        I('sparkles', 18) +
        ' ' +
        reel.gifts[d.gift][1] +
        '　·　' +
        I('flag', 17) +
        ' ' +
        reel.challenges[d.quest][1] +
        ([
          '',
          '　·　旧照留住朋友',
          '　·　旧账本提示市场',
          '　·　旧车票解锁见闻',
          '　·　家人更信任你',
          '　·　求职准备更充分',
          '　·　更亲近同桌',
          '　·　写作基础提高',
        ][d.memory] || ''))
    info()
    $$('.castforms select').forEach(
      (el) =>
        (el.onchange = () => {
          d[el.id] = Number(el.value)
          info()
        }),
    )
    $('#nickname').oninput = (e) =>
      (d.name = e.target.value.replace(/[^\u3400-\u9fffA-Za-z0-9·]/g, ''))
  }
  function begin() {
    let { choice, list, ...d } = reel.cfg
    if (!d.name.trim()) {
      toast('先为主角取一个中文、字母或数字名字')
      return
    }
    const act = () => {
      if (reel.meta.runs.length && !d.from) {
        let m = reel.meta.runs[0]
        d.echo = { name: m.name, seed: m.seed, f: m.f, trade: m.mainTrade ?? m.cast[0].trade }
      }
      const result = reel.application.dispatch({ type: 'start', hero: d, slot: choice })
      if (!result.applied) return toast(result.reason)
      reel.sceneKey = ''
      reel.paint(result.alerts)
    }
    read('slot' + choice, null)
      ? confirmIt(
          '替换第 ' + choice + ' 卷？',
          '此存档已有一段人生。你也可以取消后改选档位，或先导出备份。',
          act,
        )
      : act()
  }
  Object.assign(reel, {
    $,
    $$,
    key,
    read,
    write,
    I,
    B,
    ib,
    money,
    fit,
    toast,
    L,
    hr,
    toolsBar,
    frame,
    scheduleCleanup,
    modal,
    closePanel,
    confirmIt,
    save,
    persist,
    loadSlot,
    main,
    help,
    exportData,
    validState,
    validCurrentState,
    restoreData,
    saves,
    freshSlot,
    casting,
    castView,
    begin,
  })
  Object.defineProperties(reel, {
    screenMode: {
      get: () => screenMode,
      set: (value) => {
        screenMode = value
      },
    },
    ratio: {
      get: () => ratio,
      set: (value) => {
        ratio = value
      },
    },
    page: {
      get: () => page,
      set: (value) => {
        page = value
      },
    },
    callbacks: {
      get: () => callbacks,
      set: (value) => {
        callbacks = value
      },
    },
    uid: {
      get: () => uid,
      set: (value) => {
        uid = value
      },
    },
    delay: {
      get: () => delay,
      set: (value) => {
        delay = value
      },
    },
    tabKey: {
      get: () => tabKey,
      set: (value) => {
        tabKey = value
      },
    },
    draft: {
      get: () => draft,
      set: (value) => {
        draft = value
      },
    },
    rew: {
      get: () => rew,
      set: (value) => {
        rew = value
      },
    },
    cleanScheduled: {
      get: () => cleanScheduled,
      set: (value) => {
        cleanScheduled = value
      },
    },
  })
}
