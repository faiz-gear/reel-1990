// Two independent windows: player actions since the last stop, then monthly simulation.
const growthKeys = [
  'score',
  'xp',
  'iq',
  'fit',
  'art',
  'eq',
  'will',
  'cha',
  'eye',
  'hp',
  'joy',
  'stress',
  'safe',
  'happy',
  'cash',
  'debt',
  'energy',
  'rep',
]
function growthSnapshot() {
  return Object.fromEntries([
    ...growthKeys.map((k) => [k, g[k]]),
    ...g.skills.map((v, i) => ['s' + i, v]),
    ['net', total()],
    ...kin().map((p) => ['p' + p.id, close(p)]),
  ])
}
const growthLabel = (k) =>
  stats[k] ||
  (k === 'net'
    ? '净资产'
    : k.startsWith('s')
      ? industry(+k.slice(1))
      : g.people[+k.slice(1)]?.name + ' · 亲近')
function growthDiff(from, to) {
  return Object.keys(to)
    .filter((k) => Number.isFinite(from?.[k]) && Math.abs(to[k] - from[k]) > 0.000001)
    .map((k) => [k, from[k], to[k]])
}
function beginPeriod() {
  const snapshot = growthSnapshot()
  return {
    from: idate(),
    age: g.a,
    focus: g.focus,
    job: g.job,
    study: enrolled(),
    major: degreeField(),
    start: snapshot,
    activity: growthDiff(g.periodStart, snapshot),
    months: 0,
    plan: [],
    focusGain: 0,
    courseGain: 0,
    workGain: 0,
    wages: 0,
    side: 0,
    trade: 0,
    interest: 0,
    principal: 0,
    payout: 0,
    invest: 0,
    royalties: 0,
    spent: 0,
    slow: 0,
    medals: g.medals.length,
  }
}
function trackMonth(t, f) {
  const previous = t.plan.at(-1)
  if (previous && previous.parts.join() === g.plan.join()) previous.months++
  else t.plan.push({ parts: g.plan.slice(), months: 1 })
  t.months++
  t.wages += f.w
  t.side += f.side
  t.interest += f.interest
  t.principal += f.pay
  t.royalties += f.roy
  t.trade += f.biz
  t.spent += f.living
}
function finishPeriod(t) {
  const end = growthSnapshot()
  t.to = idate()
  t.endAge = g.a
  t.changes = growthDiff(t.start, end)
  t.unlocks = g.medals.slice(t.medals)
  t.stop = g.done ? '片尾放映' : g.story?.t || (urgentMail() ? '近况与来信' : '自在时光')
  delete t.start
  g.periodStart = end
  g.review = t
}
function growthNumber(n) {
  const x = Math.abs(n)
  if (x && x < 0.01) return '＜0.01'
  return x.toLocaleString('en-US', { maximumFractionDigits: 2 })
}
function growthValue(k, value, delta = false) {
  return (
    (delta ? (value > 0 ? '+' : '−') : value < 0 ? '−' : '') +
    (['cash', 'debt', 'net'].includes(k) ? '¥' : '') +
    growthNumber(value)
  )
}
function deltaGrid(changes) {
  return (
    '<div class="changeGrid">' +
    changes
      .map(([k, b, e]) => {
        const gain = e > b !== ['stress', 'debt'].includes(k)
        const lv = /^s\d+$/.test(k) && rank(e) > rank(b)
        return (
          '<div data-change="' +
          esc(k) +
          '"><div class="row spread"><b>' +
          esc(growthLabel(k)) +
          '</b><strong class="' +
          (gain ? 'plus' : 'minus') +
          '">' +
          growthValue(k, e - b, true) +
          '</strong></div><small>' +
          (lv ? 'Lv.' + rank(b) + ' → Lv.' + rank(e) + '　' : '') +
          growthValue(k, b) +
          ' → ' +
          growthValue(k, e) +
          '</small></div>'
        )
      })
      .join('') +
    '</div>'
  )
}
function reviewPeriod(history = false) {
  const t = g.review
  if (!t) return
  const primary = ['s' + t.focus, 'score', 'xp', 'cash', 'hp', 'stress', 'joy', 'energy']
  const order = ([k]) => (primary.includes(k) ? primary.indexOf(k) : primary.length)
  const changes = t.changes.slice().sort((a, b) => order(a) - order(b))
  const infant = t.age < 3
  let notes = infant
    ? ['3 岁起执行生活计划。这段时间的成长来自家人、探索和选择。']
    : [
        '练习' + industry(t.focus) + ' +' + growthNumber(t.focusGain),
        t.courseGain ? industry(t.major) + '专业课 +' + growthNumber(t.courseGain) : '',
        t.workGain ? industry(t.job) + '工作实操 +' + growthNumber(t.workGain) : '',
        t.side ? '副业收入 ' + yuan(t.side) : '',
        t.wages ? '工资或养老金 ' + yuan(t.wages) : '',
        t.trade ? '经营净收入 ' + yuan(t.trade) : '',
        t.royalties ? '作品版税 ' + yuan(t.royalties) : '',
        t.payout ? '股息和租金 ' + yuan(t.payout) : '',
        t.invest ? '定投与再平衡净投入 ' + yuan(t.invest) : '',
        t.principal ? '偿还本金 ' + yuan(t.principal) : '',
        t.interest ? '债务利息 ' + yuan(t.interest) : '',
        t.spent ? '生活开支 ' + yuan(t.spent) : '',
        t.slow ? t.slow + ' 个月因压力或健康影响效率' : '',
      ].filter(Boolean)
  const parts = t.plan
    .map(({ parts, months }) => {
      const name = ribbon[preset.findIndex((arr) => arr.join() === parts.join())] || '自定义'
      return (
        '<div class="splitPlan"><b>' +
        name +
        ' · ' +
        months +
        ' 个月</b>' +
        parts
          .map(
            (n, i) =>
              '<span style="--shade:' +
              planColors[i] +
              '">' +
              (i === 0 && t.age >= 18 && !t.study ? '工作' : plans[i]) +
              ' ' +
              n +
              '</span>',
          )
          .join('') +
        '</div>' +
        '<div class="mixLine">' +
        parts
          .map((n, i) => '<i style="width:' + n + '%;background:' + planColors[i] + '"></i>')
          .join('') +
        '</div>'
      )
    })
    .join('')
  const next = history
    ? '回到手记'
    : g.done
      ? '放映片尾'
      : g.story
        ? '查看决定'
        : urgentMail()
          ? '查看来信'
          : '继续生活'
  const proceed = () =>
    history ? notebook() : !g.done && !g.story && urgentMail() ? panel('letters') : closePanel()
  function summary(rows, count) {
    const money = rows.find(([k]) => k === 'cash')
    const list = rows.filter(([k, b, a]) => k !== 'net' || !money || a - b !== money[2] - money[1])
    return (
      deltaGrid(list.slice(0, count)) +
      (list.length > count
        ? '<details><summary>展开其余 ' +
          (list.length - count) +
          ' 项变化</summary>' +
          deltaGrid(list.slice(count)) +
          '</details>'
        : '')
    )
  }
  const earlier = t.activity.slice().sort((a, b) => order(a) - order(b))
  modal(
    '成长回顾',
    '<div class="periodHead">' +
      avatar(g, 65) +
      '<div class="fill"><b>' +
      esc(t.from) +
      '　→　' +
      esc(t.to) +
      '</b><small>' +
      esc(g.name) +
      '　·　' +
      t.age +
      ' 岁' +
      (t.endAge !== t.age ? ' → ' + t.endAge + ' 岁' : '') +
      '　/　过去 ' +
      t.months +
      ' 个月</small></div>' +
      propPic(vocationalArt[t.focus], 64) +
      '</div>' +
      '<div class="planSlip">' +
      (infant ? '' : parts) +
      '<div class="planFacts">' +
      notes.map(esc).join('　·　') +
      '</div></div>' +
      (changes.length
        ? '<h3>这段时间的变化</h3>' + summary(changes, changes.some((x) => x[0] === 'cash') ? 7 : 8)
        : '') +
      (earlier.length ? '<h3>主动选择与活动</h3>' + summary(earlier, 4) : '') +
      (!changes.length && !earlier.length ? '<p>日子过得安稳，属性保持不变。</p>' : '') +
      (t.unlocks.length
        ? '<div class="earned">' +
          I('medal', 19) +
          '　' +
          t.unlocks.map(esc).join('　·　') +
          '</div>'
        : '') +
      '<div class="reviewFoot"><div class="fill"><small class="readTime">下一幕</small><b>' +
      esc(t.stop) +
      '</b></div>' +
      B(next + ' <kbd>空格</kbd>' + I('arrow-right', 17), proceed, 'primary reviewContinue') +
      '</div>',
    'calendar-days',
    'reviewSheet',
  )
  for (const detail of $$('.reviewSheet details'))
    detail.ontoggle = () => {
      cancelAuto()
      sheetMoved()
    }
  if (!history && prefs.auto && !g.done && !urgentMail()) {
    $('.reviewSheet article').addEventListener('wheel', cancelAuto, { once: true })
    countDown($('.readTime'), g.rules.review || 5, proceed, '秒后继续 · A 关闭自动')
  }
}

// Advance after a response only. Navigation, interaction and hidden tabs interrupt the countdown.
let autoTimer = 0
function cancelAuto() {
  const autoWasRunning = !!autoTimer
  clearInterval(autoTimer)
  autoTimer = 0
  const label = autoWasRunning ? $('.autoCount') : null
  if (label) label.textContent = '自动已暂停 · N 继续'
  const caption = $('.readTime')
  if (caption) caption.textContent = '下一幕'
}
function countDown(el, seconds, done, label) {
  const run = g,
    current = page
  if (!el || document.hidden || !saveOk) return
  let until = performance.now() + seconds * 1000
  function tick() {
    if (
      !el.isConnected ||
      run !== g ||
      current !== page ||
      !prefs.auto ||
      document.hidden ||
      !saveOk ||
      moveDone
    )
      return cancelAuto()
    const remaining = Math.ceil((until - performance.now()) / 1000)
    if (remaining <= 0) {
      cancelAuto()
      done()
    } else el.textContent = remaining + ' ' + label
  }
  autoTimer = setInterval(tick, 120)
  tick()
}
function queueNext() {
  if (!prefs.auto || g.story || g.done || page || g.result?.next || urgentMail()) return
  countDown($('.autoCount'), 3, () => goTime(1200), '秒后快进 · A 关闭')
}
function toggleAuto() {
  prefs.auto = !prefs.auto
  write('prefs', prefs)
  cancelAuto()
  if (page === '成长回顾') {
    $('.readTime').textContent = prefs.auto ? '下次自动快进' : '已切回手动'
    return
  }
  if (page === '时间放映速度' && !prefs.auto) return jump()
  paint()
  if (prefs.auto) queueNext()
  toast(prefs.auto ? '已开启自动快进 · 遇到决定、来信或待办会停下' : '已切换为手动推进')
}
