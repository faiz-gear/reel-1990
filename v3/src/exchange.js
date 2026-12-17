// Cash transfers only from validated numeric inputs. Quotes use completed months.
const chip = (label, fn, active = false, off = false) =>
  B(label, fn, active ? 'primary' : 'soft', off)
function reform(fn, back, msg) {
  fn()
  save()
  back()
  if (msg) toast(msg)
}
const funds = () => panel('invest')
const investedProfit = (i) => g.port[i] - g.basis[i] + g.realized[i]
const signedMoney = (x) => (x > 0 ? '+' : '') + yuan(x)
function miniChart(i) {
  let pts = [100]
  for (let j = -24; j < 0; j++) {
    let m = g.m + j
    pts.push(pts.at(-1) * (1 + rateMonth(i, ((m % 12) + 12) % 12, g.a + Math.floor(m / 12))))
  }
  let lo = Math.min(...pts),
    hi = Math.max(...pts)
  let path = pts.map((x, j) => j * 6 + ',' + (39 - ((x - lo) * 33) / (hi - lo || 1))).join(' ')
  return (
    '<svg class="quotes" viewBox="0 0 144 48"><polyline points="' +
    path +
    '" fill="none" stroke="' +
    (pts.at(-1) >= 100 ? '#b94d2f' : '#187665') +
    '" stroke-width="2.4" stroke-linejoin="round"/></svg>'
  )
}
function portfolio() {
  const sumProfit = sum(markets.map((_, i) => investedProfit(i)))
  return (
    '<div class="fundhead"><section><small>持有市值</small><b>' +
    yuan(sum(g.port)) +
    '</b></section><section><small>' +
    (g.legacySince ? '迁移以来' : '累计') +
    '损益 · 含分红</small><b>' +
    signedMoney(sumProfit) +
    '</b></section>' +
    chip('定投与再平衡', strategyView, true) +
    chip('交易记录', flowView) +
    '</div>' +
    '<p class="tinyPrint">按月计价 · 近 24 个月模拟走势，红涨绿跌。' +
    (g.legacySince
      ? '旧持仓以 ' + g.legacySince + ' 的市值为初始成本。'
      : '成本按平均持仓成本计算。') +
    '</p>' +
    markets
      .map((name, i) => {
        const block = eligibility(i, true),
          sell = eligibility(i, false),
          n = g.port[i],
          last = rateMonth(i, (g.m + 11) % 12, g.m ? g.a : g.a - 1)
        return (
          '<div class="marketRow"><div><b>' +
          name +
          '</b><small>' +
          instruments[i][0] +
          ' · 月涨跌 ' +
          sign(R(last * 1000) / 10) +
          '%</small></div>' +
          miniChart(i) +
          '<div><b>' +
          yuan(n) +
          '</b><small>损益 ' +
          signedMoney(investedProfit(i)) +
          '</small></div>' +
          chip(block || '买入', () => tradeView(i, true), !block, !!block || !g.cash) +
          chip(sell || '卖出', () => tradeView(i, false), false, !n || !!sell) +
          '</div>'
        )
      })
      .join('')
  )
}
function tradeView(i, buy) {
  let available = buy ? g.cash : g.port[i],
    reserve = reserveCash(),
    op = buy ? '买入' : '卖出'
  let name = markets[i]
  modal(
    op + ' · ' + name,
    '<div class="fundhead"><section><small>' +
      (buy ? '可用现金' : '可卖市值') +
      '</small><b>' +
      yuan(available) +
      '</b></section><section><small>持仓成本</small><b>' +
      yuan(g.basis[i]) +
      '</b></section>' +
      miniChart(i) +
      '</div><p>' +
      instruments[i][0] +
      '风险 · ' +
      instruments[i][5] +
      (g.memory === 2 || g.gift === 6 ? ' · 趋势预感' + (market(i) > 0 ? '偏强' : '偏弱') : '') +
      '</p>' +
      '<label class="sumInput">交易金额（元）<input id="amount" type="text" inputmode="numeric" placeholder="输入任意整数金额" autocomplete="off"></label><div class="quickFunds">' +
      [1000, 10000, 100000, 1000000]
        .map((n) => chip(n < 1e4 ? '1 千' : n / 1e4 + ' 万', () => set(n), false, n > available))
        .join('') +
      [10, 25, 50, 100]
        .map((n) =>
          chip(n === 100 ? '全部' : n + '%', () => set(Math.floor((available * n) / 100))),
        )
        .join('') +
      '</div><div class="note" id="estimate"></div>' +
      B('确认' + op, () => submit(), 'primary wide tradeSubmit', true),
    'trending-up',
    'small',
    funds,
  )
  const el = $('#amount'),
    btn = $('.tradeSubmit')
  const amount = () => (/^\d+$/.test(el.value.trim()) ? Number(el.value) : 0)
  function set(n) {
    el.value = String(n)
    preview()
  }
  function preview() {
    let n = amount(),
      left = g.cash + (buy ? -n : n),
      valid = n >= 1 && Number.isSafeInteger(n) && n <= available
    btn.disabled = !valid
    $('#estimate').textContent = valid
      ? '交易后现金 ' +
        yuan(left) +
        ' · 持仓 ' +
        yuan(g.port[i] + (buy ? n : -n)) +
        (buy && left < reserve ? '　低于 ' + g.reserve + ' 个月备用金目标。' : '') +
        (!buy ? '　卖出损益 ' + signedMoney(n - R((g.basis[i] * n) / g.port[i])) : '')
      : '请输入 1 至 ' + fmt(available) + ' 之间的整元金额'
  }
  function submit() {
    const n = amount()
    if (btn.disabled) return
    const execute = () => {
      if (!trade(i, n, buy)) return toast('资金或持仓不足，交易未生效')
      update(op + name + ' ' + yuan(n), 'invest')
    }
    if (n >= 100000 || (buy && (g.cash - n < reserve || i === 5 || i >= 8)))
      confirmIt(
        '确认这笔交易？',
        op + ' ' + name + ' ' + yuan(n) + '。' + $('#estimate').textContent,
        execute,
        () => tradeView(i, buy),
      )
    else execute()
  }
  el.oninput = preview
  el.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.repeat) submit()
  }
  preview()
  el.focus()
}
function strategyView() {
  modal(
    '定投与再平衡',
    '<div class="note">先支付生活费、利息与还款，保留备用金。余款不足将按比例缩减当月定投，不借钱投资。年度再平衡只调整可交易的定投品种。</div><div class="row spread"><b>备用金</b><select id="buffer">' +
      [0, 3, 6, 12]
        .map(
          (v) =>
            '<option ' +
            (g.reserve === v ? 'selected' : '') +
            ' value="' +
            v +
            '">' +
            v +
            ' 个月</option>',
        )
        .join('') +
      '</select><label><input type="checkbox" id="autoWeight" ' +
      (g.rules.rebalance ? 'checked' : '') +
      '> 12 月再平衡</label></div><div class="grid2 amounts">' +
      markets
        .map(
          (m, i) =>
            '<label>' +
            m +
            '<input class="monthly" type="number" min="0" max="10000000000" value="' +
            g.strategy[i] +
            '" ' +
            (eligibility(i, true) ? 'disabled' : '') +
            '></label>',
        )
        .join('') +
      '</div><p>每月投入金额（元） · 设为 0 即可停止。</p><div class="row">' +
      chip('保存安排', () => commit(false), true) +
      chip('保存并立即再平衡', () => commit(true)) +
      '</div>',
    'piggy-bank',
    'small',
    funds,
  )
  function commit(now) {
    let arr = $$('.monthly').map((x) => (x.disabled ? 0 : +x.value))
    if (arr.some((v) => !Number.isSafeInteger(v) || v < 0 || v > 1e10))
      return toast('请输入合理的非负整数')
    const buffer = +$('#buffer').value,
      auto = $('#autoWeight').checked
    let applyNow = () => {
      g.strategy = arr
      g.reserve = buffer
      g.rules.rebalance = auto
      if (now) rebalance()
      update('每月定投 ' + yuan(sum(arr)), 'invest')
    }
    if (now)
      confirmIt(
        '重新分配持仓？',
        '按定投比例卖出超配部分，并用所得资金补齐其他持仓。',
        applyNow,
        strategyView,
      )
    else applyNow()
  }
}
function flowView() {
  modal(
    '最近 90 笔交易',
    '<div class="note">累计派息与租金 ' +
      yuan(g.yield || 0) +
      '　·　累计利息支出 ' +
      yuan(g.interestPaid) +
      '</div>' +
      (g.flows.map(([d, n, m, x]) => item(n + ' · ' + m, d, L(yuan(x)))).join('') ||
        '<p>还没有交易记录。</p>'),
    'receipt-text',
    'small',
    funds,
  )
}
function luxPanel() {
  return (
    '<p>把手里的钱换成自己的时间、空间和新机会。部分房屋可出租，资产交易在「旗下资产」管理。</p><div class="grid2">' +
    lifestyles
      .map(([n, c, fee, d, p], i) => {
        const own = g.style.includes(n) && i !== 9
        return (
          '<section class="lux"><div style="background-image:url(' +
          ART[p] +
          ')">' +
          L(n) +
          '</div><p>' +
          d +
          '<small>' +
          yuan(c) +
          (fee ? ' · 每月维护 ' + yuan(fee) : '') +
          '</small></p>' +
          chip(
            own ? '前往' : g.cash < c ? '现金不足' : '置办',
            () =>
              own
                ? visitScene(p)
                : confirmIt(
                    '确认支出？',
                    n + ' · ' + yuan(c) + '，每月维护 ' + yuan(fee) + '。',
                    () => {
                      if (acquire(i)) {
                        paint()
                        toast(n + ' · 已记入手记')
                      }
                    },
                    () => panel('life'),
                  ),
            !own && g.cash >= c,
            !own && g.cash < c,
          ) +
          '</section>'
        )
      })
      .join('') +
    '</div>'
  )
}
function groupPanel() {
  const back = () => panel('group')
  let str =
    '<div class="fundhead"><section><small>持有权益与房产</small><b>' +
    yuan(enterpriseValue()) +
    '</b></section><section><small>本月净收入</small><b>' +
    signedMoney(holdingsIncome()) +
    '</b></section>' +
    chip('投资新项目', deals, true) +
    '</div><p>每家公司每年可尝试扩张一次，失利会暂时亏损。委托经理人可以减少亲自投入的时间。</p>'
  return (
    str +
    (g.holdings
      .map((b, i) => {
        const v = R(b.value * (b.partnerShare || 1)),
          fee = R(b.value * (b.crisis ? 0.08 : 0.58)),
          price = R(v * 0.95)
        let controls = ''
        if (!b.type) {
          if (b.crisis)
            controls += chip(
              '整顿 ' + yuan(fee),
              () =>
                reform(() => {
                  b.crisis = 0
                  g.cash -= fee
                }, back),
              true,
              fee > g.cash,
            )
          else if (b.stage < 6)
            controls += chip(
              b.stage === 4 ? '融资让股' : b.stage === 5 ? '准备上市' : '扩张',
              () =>
                confirmIt(
                  '准备进入' + tiers[b.stage + 1] + '阶段？',
                  b.stage === 4
                    ? '让出所持股权的 30%，引入新资本。'
                    : '投入 ' + yuan(fee) + '。扩张失利将损失这笔资金。',
                  () => reform(() => growFirm(b), back),
                  back,
                ),
              true,
              b.lastYear === year() || (fee > g.cash && b.stage !== 4),
            )
          controls += chip(b.auto ? '改为自管' : '委托经理', () =>
            reform(() => (b.auto = !b.auto), back),
          )
        }
        return item(
          b.name + ' · ' + (b.type ? '出租房产' : tiers[b.stage]),
          '权益 ' +
            yuan(v) +
            '　' +
            (b.crisis
              ? '经营危机'
              : b.type
                ? b.city
                : '持股 ' + R((b.partnerShare || 1) * 100) + '%'),
          controls +
            chip('转让', () =>
              confirmIt(
                '确认转让？',
                '扣除交易费用后到账 ' + yuan(price),
                () =>
                  reform(() => {
                    g.cash += price
                    g.holdings.splice(i, 1)
                    if (b.type) {
                      g.style = g.style.filter((x) => x !== b.name)
                      const k = lifestyles.findIndex((x) => x[0] === b.name)
                      if (k >= 0) delete g.flags['lux' + k]
                      if (b.name === '山景别墅') {
                        g.flags.villa = false
                        if (g.view === 'villa') g.view = 'home'
                      }
                    }
                  }, back),
                back,
              ),
            ),
        )
      })
      .join('') ||
      '<div class="note">在经营自己的店铺之外，还能收购其他公司、开分店或只持有一部分股权。</div>')
  )
}
function deals() {
  let mode = 0
  function refresh() {
    modal(
      '投资新项目',
      '<div class="tabs">' +
        ['开设分店', '收购公司', '合资持股']
          .map((n, i) =>
            B(
              n,
              () => {
                mode = i
                refresh()
              },
              mode === i ? 'on' : '',
            ),
          )
          .join('') +
        '</div><p>可用现金 ' +
        yuan(g.cash) +
        '　·　' +
        [
          '从一家门店起步，逐年扩大规模。',
          '接手一家有管理团队的公司。',
          '持股三分之一，按股份分享经营收益。',
        ][mode] +
        '</p>' +
        stores
          .map(([n, c, , , sales, age], i) => {
            let price = c * [2, 18, 5][mode]
            return item(
              n,
              '投入 ' + yuan(price),
              chip(
                g.a < age ? age + ' 岁开放' : '投资',
                () =>
                  confirmIt(
                    '投资' + n + '？',
                    '本次支付 ' + yuan(price) + '。经营可能亏损。',
                    () => {
                      if (openBranch(i, mode)) update('已签约', 'group')
                    },
                    refresh,
                  ),
                true,
                g.a < age || price > g.cash,
              ),
            )
          })
          .join(''),
      'briefcase-business',
      'small',
      () => panel('group'),
    )
  }
  refresh()
}
function careerPanel() {
  let h = g.track >= 0 ? tracks[g.track][0] : '待选择'
  return (
    '<div class="note">当前方向 · ' +
    h +
    '　／　关注者 ' +
    fmt(g.fans) +
    '<p>保留原职并开展专业项目。完成四个阶段获得新身份，往后可持续接单。每次尝试花 15 精力。</p></div>' +
    tracks
      .map(([name, id, points, degree, ...steps], i) => {
        const level = g.habits[i] || 0,
          bad = g.skills[id] < points || (degree && (g.edu < degree || enrolled()))
        return item(
          name + '　·　' + (level >= 4 ? '已掌握' : level + '/4'),
          (points ? industry(id) + ' ' + points : '随时参与') +
            ['', ' · 专科起', ' · 本科起'][degree] +
            '　' +
            steps.join(' → '),
          chip(
            steps[level % 4],
            () => {
              let t = undertake(i)
              if (t) update(t, 'projects')
            },
            true,
            !!bad || g.energy < 15,
          ),
        )
      })
      .join('')
  )
}
