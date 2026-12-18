import Investments from './components/Investments.vue'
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
  function marketView(name, i) {
    let pts = [100]
    for (let j = -24; j < 0; j++) {
      const m = reel.g.m + j
      pts.push(
        pts.at(-1) * (1 + reel.rateMonth(i, ((m % 12) + 12) % 12, reel.g.a + Math.floor(m / 12))),
      )
    }
    const lo = Math.min(...pts),
      hi = Math.max(...pts)
    const line = pts.map((x, j) => j * 6 + ',' + (39 - ((x - lo) * 33) / (hi - lo || 1))).join(' ')
    const last = reel.rateMonth(i, (reel.g.m + 11) % 12, reel.g.m ? reel.g.a : reel.g.a - 1)
    return {
      name,
      line,
      up: pts.at(-1) >= 100,
      risk: reel.instruments[i][0],
      note: reel.instruments[i][5],
      rate: Math.round(last * 1000) / 10,
      buy: reel.eligibility(i, true),
      sell: reel.eligibility(i, false),
      trend:
        reel.g.memory === 2 || reel.g.gift === 6
          ? ' · 趋势预感' + (reel.market(i) > 0 ? '偏强' : '偏弱')
          : '',
    }
  }
  function portfolio(view = 'invest', index = 0, buy = true) {
    if (!['invest', 'strategy', 'flows', 'trade'].includes(view)) return reel.panel(view)
    const op = buy ? '买入' : '卖出'
    const title = {
      invest: '家庭账本',
      strategy: '定投与再平衡',
      flows: '最近 90 笔交易',
      trade: op + ' · ' + reel.markets[index],
    }[view]
    reel.componentDialog(
      title,
      Investments,
      {
        g: reel.application.progress().g,
        total: reel.total(),
        markets: reel.markets.map(marketView),
        index,
        buy,
        view,
        quote: reel.application.quote,
        onOpen: portfolio,
        onSubmit(order, description) {
          const run = () => {
            const result = reel.application.dispatch({ ...order, confirmed: !!description })
            if (!result.applied) return reel.toast(result.reason)
            funds()
            const text =
              order.type === 'trade'
                ? op + reel.markets[index] + ' ' + reel.yuan(order.amount)
                : '每月定投 ' + reel.yuan(reel.sum(order.amounts))
            reel.toast([text, ...result.alerts].join(' · '))
          }
          if (description)
            reel.confirmIt(
              order.type === 'trade' ? '确认这笔交易？' : '重新分配持仓？',
              description,
              run,
              () => portfolio(view, index, buy),
            )
          else run()
        },
      },
      view === 'trade' ? 'trending-up' : 'wallet',
      view === 'invest' ? '' : 'small',
      view === 'invest' ? null : funds,
    )
  }
  const signedMoney = (x) => (x > 0 ? '+' : '') + reel.yuan(x)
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
            .map(([n, c, , , , age], i) => {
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
    portfolio,
    luxPanel,
    groupPanel,
    deals,
    careerPanel,
  })
}
