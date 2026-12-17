export default function installExchange(reel) {
  // Cash transfers only from validated numeric inputs. Quotes use completed months.
  const chip = (label, fn, active = false, off = false) =>
    reel.B(label, fn, active ? 'primary' : 'soft', off)
  function reform(fn, back, msg) {
    fn()
    reel.application.settle()
    back()
    if (msg) reel.toast(msg)
  }
  const funds = () => reel.panel('invest')
  const investedProfit = (i) => reel.g.port[i] - reel.g.basis[i] + reel.g.realized[i]
  const signedMoney = (x) => (x > 0 ? '+' : '') + reel.yuan(x)
  function miniChart(i) {
    let pts = [100]
    for (let j = -24; j < 0; j++) {
      let m = reel.g.m + j
      pts.push(
        pts.at(-1) * (1 + reel.rateMonth(i, ((m % 12) + 12) % 12, reel.g.a + Math.floor(m / 12))),
      )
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
    const sumProfit = reel.sum(reel.markets.map((_, i) => investedProfit(i)))
    return (
      '<div class="fundhead"><section><small>持有市值</small><b>' +
      reel.yuan(reel.sum(reel.g.port)) +
      '</b></section><section><small>' +
      (reel.g.legacySince ? '迁移以来' : '累计') +
      '损益 · 含分红</small><b>' +
      signedMoney(sumProfit) +
      '</b></section>' +
      chip('定投与再平衡', strategyView, true) +
      chip('交易记录', flowView) +
      '</div>' +
      '<p class="tinyPrint">按月计价 · 近 24 个月模拟走势，红涨绿跌。' +
      (reel.g.legacySince
        ? '旧持仓以 ' + reel.g.legacySince + ' 的市值为初始成本。'
        : '成本按平均持仓成本计算。') +
      '</p>' +
      reel.markets
        .map((name, i) => {
          const block = reel.eligibility(i, true),
            sell = reel.eligibility(i, false),
            n = reel.g.port[i],
            last = reel.rateMonth(i, (reel.g.m + 11) % 12, reel.g.m ? reel.g.a : reel.g.a - 1)
          return (
            '<div class="marketRow"><div><b>' +
            name +
            '</b><small>' +
            reel.instruments[i][0] +
            ' · 月涨跌 ' +
            reel.sign(reel.R(last * 1000) / 10) +
            '%</small></div>' +
            miniChart(i) +
            '<div><b>' +
            reel.yuan(n) +
            '</b><small>损益 ' +
            signedMoney(investedProfit(i)) +
            '</small></div>' +
            chip(block || '买入', () => tradeView(i, true), !block, !!block || !reel.g.cash) +
            chip(sell || '卖出', () => tradeView(i, false), false, !n || !!sell) +
            '</div>'
          )
        })
        .join('')
    )
  }
  function tradeView(i, buy) {
    let available = buy ? reel.g.cash : reel.g.port[i],
      reserve = reel.reserveCash(),
      op = buy ? '买入' : '卖出'
    let name = reel.markets[i]
    reel.modal(
      op + ' · ' + name,
      '<div class="fundhead"><section><small>' +
        (buy ? '可用现金' : '可卖市值') +
        '</small><b>' +
        reel.yuan(available) +
        '</b></section><section><small>持仓成本</small><b>' +
        reel.yuan(reel.g.basis[i]) +
        '</b></section>' +
        miniChart(i) +
        '</div><p>' +
        reel.instruments[i][0] +
        '风险 · ' +
        reel.instruments[i][5] +
        (reel.g.memory === 2 || reel.g.gift === 6
          ? ' · 趋势预感' + (reel.market(i) > 0 ? '偏强' : '偏弱')
          : '') +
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
        reel.B('确认' + op, () => submit(), 'primary wide tradeSubmit', true),
      'trending-up',
      'small',
      funds,
    )
    const el = reel.$('#amount'),
      btn = reel.$('.tradeSubmit')
    const amount = () => (/^\d+$/.test(el.value.trim()) ? Number(el.value) : 0)
    function set(n) {
      el.value = String(n)
      preview()
    }
    function preview() {
      let n = amount(),
        left = reel.g.cash + (buy ? -n : n),
        valid = n >= 1 && Number.isSafeInteger(n) && n <= available
      btn.disabled = !valid
      reel.$('#estimate').textContent = valid
        ? '交易后现金 ' +
          reel.yuan(left) +
          ' · 持仓 ' +
          reel.yuan(reel.g.port[i] + (buy ? n : -n)) +
          (buy && left < reserve ? '　低于 ' + reel.g.reserve + ' 个月备用金目标。' : '') +
          (!buy
            ? '　卖出损益 ' + signedMoney(n - reel.R((reel.g.basis[i] * n) / reel.g.port[i]))
            : '')
        : '请输入 1 至 ' + reel.fmt(available) + ' 之间的整元金额'
    }
    function submit() {
      const n = amount()
      if (btn.disabled) return
      const execute = () => {
        if (!reel.trade(i, n, buy)) return reel.toast('资金或持仓不足，交易未生效')
        reel.update(op + name + ' ' + reel.yuan(n), 'invest')
      }
      if (n >= 100000 || (buy && (reel.g.cash - n < reserve || i === 5 || i >= 8)))
        reel.confirmIt(
          '确认这笔交易？',
          op + ' ' + name + ' ' + reel.yuan(n) + '。' + reel.$('#estimate').textContent,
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
    reel.modal(
      '定投与再平衡',
      '<div class="note">先支付生活费、利息与还款，保留备用金。余款不足将按比例缩减当月定投，不借钱投资。年度再平衡只调整可交易的定投品种。</div><div class="row spread"><b>备用金</b><select id="buffer">' +
        [0, 3, 6, 12]
          .map(
            (v) =>
              '<option ' +
              (reel.g.reserve === v ? 'selected' : '') +
              ' value="' +
              v +
              '">' +
              v +
              ' 个月</option>',
          )
          .join('') +
        '</select><label><input type="checkbox" id="autoWeight" ' +
        (reel.g.rules.rebalance ? 'checked' : '') +
        '> 12 月再平衡</label></div><div class="grid2 amounts">' +
        reel.markets
          .map(
            (m, i) =>
              '<label>' +
              m +
              '<input class="monthly" type="number" min="0" max="10000000000" value="' +
              reel.g.strategy[i] +
              '" ' +
              (reel.eligibility(i, true) ? 'disabled' : '') +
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
      let arr = reel.$$('.monthly').map((x) => (x.disabled ? 0 : +x.value))
      if (arr.some((v) => !Number.isSafeInteger(v) || v < 0 || v > 1e10))
        return reel.toast('请输入合理的非负整数')
      const buffer = +reel.$('#buffer').value,
        auto = reel.$('#autoWeight').checked
      let applyNow = () => {
        reel.g.strategy = arr
        reel.g.reserve = buffer
        reel.g.rules.rebalance = auto
        if (now) reel.rebalance()
        reel.update('每月定投 ' + reel.yuan(reel.sum(arr)), 'invest')
      }
      if (now)
        reel.confirmIt(
          '重新分配持仓？',
          '按定投比例卖出超配部分，并用所得资金补齐其他持仓。',
          applyNow,
          strategyView,
        )
      else applyNow()
    }
  }
  function flowView() {
    reel.modal(
      '最近 90 笔交易',
      '<div class="note">累计派息与租金 ' +
        reel.yuan(reel.g.yield || 0) +
        '　·　累计利息支出 ' +
        reel.yuan(reel.g.interestPaid) +
        '</div>' +
        (reel.g.flows
          .map(([d, n, m, x]) => reel.item(n + ' · ' + m, d, reel.L(reel.yuan(x))))
          .join('') || '<p>还没有交易记录。</p>'),
      'receipt-text',
      'small',
      funds,
    )
  }
  function luxPanel() {
    return (
      '<p>把手里的钱换成自己的时间、空间和新机会。部分房屋可出租，资产交易在「旗下资产」管理。</p><div class="grid2">' +
      reel.lifestyles
        .map(([n, c, fee, d, p], i) => {
          const own = reel.g.style.includes(n) && i !== 9
          return (
            '<section class="lux"><div style="background-image:url(' +
            reel.ART[p] +
            ')">' +
            reel.L(n) +
            '</div><p>' +
            d +
            '<small>' +
            reel.yuan(c) +
            (fee ? ' · 每月维护 ' + reel.yuan(fee) : '') +
            '</small></p>' +
            chip(
              own ? '前往' : reel.g.cash < c ? '现金不足' : '置办',
              () =>
                own
                  ? reel.visitScene(p)
                  : reel.confirmIt(
                      '确认支出？',
                      n + ' · ' + reel.yuan(c) + '，每月维护 ' + reel.yuan(fee) + '。',
                      () => {
                        if (reel.acquire(i)) {
                          reel.paint(reel.application.settle())
                          reel.toast(n + ' · 已记入手记')
                        }
                      },
                      () => reel.panel('life'),
                    ),
              !own && reel.g.cash >= c,
              !own && reel.g.cash < c,
            ) +
            '</section>'
          )
        })
        .join('') +
      '</div>'
    )
  }
  function groupPanel() {
    const back = () => reel.panel('group')
    let str =
      '<div class="fundhead"><section><small>持有权益与房产</small><b>' +
      reel.yuan(reel.enterpriseValue()) +
      '</b></section><section><small>本月净收入</small><b>' +
      signedMoney(reel.holdingsIncome()) +
      '</b></section>' +
      chip('投资新项目', deals, true) +
      '</div><p>每家公司每年可尝试扩张一次，失利会暂时亏损。委托经理人可以减少亲自投入的时间。</p>'
    return (
      str +
      (reel.g.holdings
        .map((b, i) => {
          const v = reel.R(b.value * (b.partnerShare || 1)),
            fee = reel.R(b.value * (b.crisis ? 0.08 : 0.58)),
            price = reel.R(v * 0.95)
          let controls = ''
          if (!b.type) {
            if (b.crisis)
              controls += chip(
                '整顿 ' + reel.yuan(fee),
                () =>
                  reform(() => {
                    b.crisis = 0
                    reel.g.cash -= fee
                  }, back),
                true,
                fee > reel.g.cash,
              )
            else if (b.stage < 6)
              controls += chip(
                b.stage === 4 ? '融资让股' : b.stage === 5 ? '准备上市' : '扩张',
                () =>
                  reel.confirmIt(
                    '准备进入' + reel.tiers[b.stage + 1] + '阶段？',
                    b.stage === 4
                      ? '让出所持股权的 30%，引入新资本。'
                      : '投入 ' + reel.yuan(fee) + '。扩张失利将损失这笔资金。',
                    () => reform(() => reel.growFirm(b), back),
                    back,
                  ),
                true,
                b.lastYear === reel.year() || (fee > reel.g.cash && b.stage !== 4),
              )
            controls += chip(b.auto ? '改为自管' : '委托经理', () =>
              reform(() => (b.auto = !b.auto), back),
            )
          }
          return reel.item(
            b.name + ' · ' + (b.type ? '出租房产' : reel.tiers[b.stage]),
            '权益 ' +
              reel.yuan(v) +
              '　' +
              (b.crisis
                ? '经营危机'
                : b.type
                  ? b.city
                  : '持股 ' + reel.R((b.partnerShare || 1) * 100) + '%'),
            controls +
              chip('转让', () =>
                reel.confirmIt(
                  '确认转让？',
                  '扣除交易费用后到账 ' + reel.yuan(price),
                  () =>
                    reform(() => {
                      reel.g.cash += price
                      reel.g.holdings.splice(i, 1)
                      if (b.type) {
                        reel.g.style = reel.g.style.filter((x) => x !== b.name)
                        const k = reel.lifestyles.findIndex((x) => x[0] === b.name)
                        if (k >= 0) delete reel.g.flags['lux' + k]
                        if (b.name === '山景别墅') {
                          reel.g.flags.villa = false
                          if (reel.g.view === 'villa') reel.g.view = 'home'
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
      reel.modal(
        '投资新项目',
        '<div class="tabs">' +
          ['开设分店', '收购公司', '合资持股']
            .map((n, i) =>
              reel.B(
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
          reel.yuan(reel.g.cash) +
          '　·　' +
          [
            '从一家门店起步，逐年扩大规模。',
            '接手一家有管理团队的公司。',
            '持股三分之一，按股份分享经营收益。',
          ][mode] +
          '</p>' +
          reel.stores
            .map(([n, c, , , sales, age], i) => {
              let price = c * [2, 18, 5][mode]
              return reel.item(
                n,
                '投入 ' + reel.yuan(price),
                chip(
                  reel.g.a < age ? age + ' 岁开放' : '投资',
                  () =>
                    reel.confirmIt(
                      '投资' + n + '？',
                      '本次支付 ' + reel.yuan(price) + '。经营可能亏损。',
                      () => {
                        if (reel.openBranch(i, mode)) reel.update('已签约', 'group')
                      },
                      refresh,
                    ),
                  true,
                  reel.g.a < age || price > reel.g.cash,
                ),
              )
            })
            .join(''),
        'briefcase-business',
        'small',
        () => reel.panel('group'),
      )
    }
    refresh()
  }
  function careerPanel() {
    let h = reel.g.track >= 0 ? reel.tracks[reel.g.track][0] : '待选择'
    return (
      '<div class="note">当前方向 · ' +
      h +
      '　／　关注者 ' +
      reel.fmt(reel.g.fans) +
      '<p>保留原职并开展专业项目。完成四个阶段获得新身份，往后可持续接单。每次尝试花 15 精力。</p></div>' +
      reel.tracks
        .map(([name, id, points, degree, ...steps], i) => {
          const level = reel.g.habits[i] || 0,
            bad = reel.g.skills[id] < points || (degree && (reel.g.edu < degree || reel.enrolled()))
          return reel.item(
            name + '　·　' + (level >= 4 ? '已掌握' : level + '/4'),
            (points ? reel.industry(id) + ' ' + points : '随时参与') +
              ['', ' · 专科起', ' · 本科起'][degree] +
              '　' +
              steps.join(' → '),
            chip(
              steps[level % 4],
              () => {
                let t = reel.undertake(i)
                if (t) reel.update(t, 'projects')
              },
              true,
              !!bad || reel.g.energy < 15,
            ),
          )
        })
        .join('')
    )
  }
  Object.assign(reel, {
    chip,
    reform,
    funds,
    investedProfit,
    signedMoney,
    miniChart,
    portfolio,
    tradeView,
    strategyView,
    flowView,
    luxPanel,
    groupPanel,
    deals,
    careerPanel,
  })
}
