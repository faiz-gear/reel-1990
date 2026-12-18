export default function installReviews(reel) {
  function deltaGrid(changes) {
    return (
      '<div class="changeGrid">' +
      changes
        .map(([k, b, e]) => {
          const gain = e > b !== ['stress', 'debt'].includes(k)
          const lv = /^s\d+$/.test(k) && reel.rank(e) > reel.rank(b)
          return (
            '<div data-change="' +
            reel.esc(k) +
            '"><div class="row spread"><b>' +
            reel.esc(reel.growthLabel(k)) +
            '</b><strong class="' +
            (gain ? 'plus' : 'minus') +
            '">' +
            reel.growthValue(k, e - b, true) +
            '</strong></div><small>' +
            (lv ? 'Lv.' + reel.rank(b) + ' → Lv.' + reel.rank(e) + '　' : '') +
            reel.growthValue(k, b) +
            ' → ' +
            reel.growthValue(k, e) +
            '</small></div>'
          )
        })
        .join('') +
      '</div>'
    )
  }
  function reviewPeriod(history = false) {
    const t = reel.g.review
    if (!t) return
    const primary = ['s' + t.focus, 'score', 'xp', 'cash', 'hp', 'stress', 'joy', 'energy']
    const order = ([k]) => (primary.includes(k) ? primary.indexOf(k) : primary.length)
    const changes = t.changes.slice().sort((a, b) => order(a) - order(b))
    const infant = t.age < 3
    let notes = infant
      ? ['3 岁起执行生活计划。这段时间的成长来自家人、探索和选择。']
      : [
          '练习' + reel.industry(t.focus) + ' +' + reel.growthNumber(t.focusGain),
          t.courseGain ? reel.industry(t.major) + '专业课 +' + reel.growthNumber(t.courseGain) : '',
          t.workGain ? reel.industry(t.job) + '工作实操 +' + reel.growthNumber(t.workGain) : '',
          t.side ? '副业收入 ' + reel.yuan(t.side) : '',
          t.wages ? '工资或养老金 ' + reel.yuan(t.wages) : '',
          t.trade ? '经营净收入 ' + reel.yuan(t.trade) : '',
          t.royalties ? '作品版税 ' + reel.yuan(t.royalties) : '',
          t.payout ? '股息和租金 ' + reel.yuan(t.payout) : '',
          t.invest ? '定投与再平衡净投入 ' + reel.yuan(t.invest) : '',
          t.principal ? '偿还本金 ' + reel.yuan(t.principal) : '',
          t.interest ? '债务利息 ' + reel.yuan(t.interest) : '',
          t.spent ? '生活开支 ' + reel.yuan(t.spent) : '',
          t.slow ? t.slow + ' 个月因压力或健康影响效率' : '',
        ].filter(Boolean)
    const parts = t.plan
      .map(({ parts, months }) => {
        const name =
          reel.ribbon[reel.preset.findIndex((arr) => arr.join() === parts.join())] || '自定义'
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
                reel.planColors[i] +
                '">' +
                (i === 0 && t.age >= 18 && !t.study ? '工作' : reel.plans[i]) +
                ' ' +
                n +
                '</span>',
            )
            .join('') +
          '</div>' +
          '<div class="mixLine">' +
          parts
            .map((n, i) => '<i style="width:' + n + '%;background:' + reel.planColors[i] + '"></i>')
            .join('') +
          '</div>'
        )
      })
      .join('')
    const next = history
      ? '回到手记'
      : reel.g.done
        ? '放映片尾'
        : reel.g.story
          ? '查看决定'
          : reel.urgentMail()
            ? '查看来信'
            : '继续生活'
    const proceed = () =>
      history
        ? reel.notebook()
        : !reel.g.done && !reel.g.story && reel.urgentMail()
          ? reel.panel('letters')
          : reel.closePanel()
    function summary(rows, count) {
      const money = rows.find(([k]) => k === 'cash')
      const list = rows.filter(
        ([k, b, a]) => k !== 'net' || !money || a - b !== money[2] - money[1],
      )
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
    reel.modal(
      '成长回顾',
      '<div class="periodHead">' +
        reel.avatar(reel.g, 65) +
        '<div class="fill"><b>' +
        reel.esc(t.from) +
        '　→　' +
        reel.esc(t.to) +
        '</b><small>' +
        reel.esc(reel.g.name) +
        '　·　' +
        t.age +
        ' 岁' +
        (t.endAge !== t.age ? ' → ' + t.endAge + ' 岁' : '') +
        '　/　过去 ' +
        t.months +
        ' 个月</small></div>' +
        reel.propPic(reel.vocationalArt[t.focus], 64) +
        '</div>' +
        '<div class="planSlip">' +
        (infant ? '' : parts) +
        '<div class="planFacts">' +
        notes.map(reel.esc).join('　·　') +
        '</div></div>' +
        (changes.length
          ? '<h3>这段时间的变化</h3>' +
            summary(changes, changes.some((x) => x[0] === 'cash') ? 7 : 8)
          : '') +
        (earlier.length ? '<h3>主动选择与活动</h3>' + summary(earlier, 4) : '') +
        (!changes.length && !earlier.length ? '<p>日子过得安稳，属性保持不变。</p>' : '') +
        (t.unlocks.length
          ? '<div class="earned">' +
            reel.I('medal', 19) +
            '　' +
            t.unlocks.map(reel.esc).join('　·　') +
            '</div>'
          : '') +
        '<div class="reviewFoot"><div class="fill"><small class="readTime">下一幕</small><b>' +
        reel.esc(t.stop) +
        '</b></div>' +
        reel.B(
          next + ' <kbd>空格</kbd>' + reel.I('arrow-right', 17),
          proceed,
          'primary reviewContinue',
        ) +
        '</div>',
      'calendar-days',
      'reviewSheet',
    )
    for (const detail of reel.$$('.reviewSheet details'))
      detail.ontoggle = () => {
        cancelAuto()
        reel.sheetMoved()
      }
    if (
      !history &&
      reel.prefs.auto &&
      reel.g.rules.autoReview &&
      !reel.g.done &&
      !reel.urgentMail()
    ) {
      reel.$('.reviewSheet article').addEventListener('wheel', cancelAuto, { once: true })
      countDown(reel.$('.readTime'), reel.g.rules.review || 5, proceed, '秒后继续 · A 关闭自动')
    }
  }

  // Advance after a response only. Navigation, interaction and hidden tabs interrupt the countdown.
  let autoTimer = 0
  function cancelAuto() {
    const autoWasRunning = !!autoTimer
    clearInterval(autoTimer)
    autoTimer = 0
    const label = autoWasRunning ? reel.$('.autoCount') : null
    if (label) label.textContent = '自动已暂停 · N 继续'
    const caption = reel.$('.readTime')
    if (caption) caption.textContent = '下一幕'
  }
  function countDown(el, seconds, done, label) {
    cancelAuto()
    const run = reel.g,
      current = reel.page
    if (!el || document.hidden || !reel.saveOk) return
    let until = performance.now() + seconds * 1000
    function tick() {
      if (timer !== autoTimer) return
      if (
        !el.isConnected ||
        run !== reel.g ||
        current !== reel.page ||
        !reel.prefs.auto ||
        document.hidden ||
        !reel.saveOk ||
        reel.stage.moving
      )
        return cancelAuto()
      const remaining = Math.ceil((until - performance.now()) / 1000)
      if (remaining <= 0) {
        cancelAuto()
        done()
      } else el.textContent = remaining + ' ' + label
    }
    const timer = setInterval(tick, 120)
    autoTimer = timer
    tick()
  }
  function queueNext() {
    if (
      !reel.prefs.auto ||
      reel.g.story ||
      reel.g.done ||
      reel.page ||
      reel.g.result?.next ||
      reel.urgentMail()
    )
      return
    countDown(reel.$('.autoCount'), 3, () => reel.goTime(1200, true), '秒后快进 · A 关闭')
  }
  window.addEventListener('pagehide', cancelAuto)
  function toggleAuto() {
    reel.prefs.auto = !reel.prefs.auto
    cancelAuto()
    if (reel.page === '成长回顾') {
      reel.$('.readTime').textContent = reel.prefs.auto ? '下次自动快进' : '已切回手动'
      return
    }
    if (reel.page === '时间放映速度' && !reel.prefs.auto) return reel.jump()
    reel.paint()
    if (reel.prefs.auto) queueNext()
    reel.toast(reel.prefs.auto ? '已开启自动快进 · 遇到决定、来信或待办会停下' : '已切换为手动推进')
  }
  Object.assign(reel, { deltaGrid, reviewPeriod, cancelAuto, countDown, queueNext, toggleAuto })
  Object.defineProperties(reel, {
    autoTimer: {
      get: () => autoTimer,
      set: (value) => {
        autoTimer = value
      },
    },
  })
}
