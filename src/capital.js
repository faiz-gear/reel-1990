export default function installCapital(reel) {
  // Portfolio is marked to market in yuan. Cost basis is removed pro rata at sale.
  const instruments = [
    ['极低', 2008, 0.024, 0, 0, '按月计息，本金可随时取出'],
    ['中等', 2008, 0.045, 0.29, 0.017, '消费周期与分红'],
    ['较高', 2008, 0.074, 0.62, 0.009, '技术更迭，波动明显'],
    ['中等', 2008, 0.03, 0.28, 0, '不派息，危机时可能避险'],
    ['中高', 2008, 0.021, 0.24, 0.047, '季末转让，空置时无租金'],
    ['极高', 2013, 0.035, 1.6, 0, '仅在平行年代开放的虚拟资产'],
    ['较低', 2008, 0.012, 0.038, 0.019, '月付息，市价小幅波动'],
    ['中等', 2008, 0.056, 0.39, 0.022, '分散持有上市公司股票'],
    ['高风险', 2012, 0.08, 0.82, 0, '年末退出，有归零风险，需商贸 32'],
    ['极高', 2015, 0.045, 1.3, 0, '虚拟两倍波动组合，亏损限于本金，需财会 60'],
  ]
  function costIndex() {
    return 1.014 ** reel.clamp(reel.year() - 2026, 0, 80)
  }
  function laborRate() {
    return (
      (reel.g.condition?.leave > 0 ? 0.52 : 1) *
      (reel.g.scars.includes('行动受限') && [4, 7, 11].includes(reel.g.job) ? 0.67 : 1) *
      (reel.g.track >= 0 ? 1 + Math.min(0.36, (reel.g.trackXP || 0) * 0.025) : 1)
    )
  }
  function market(i, a = reel.g.a) {
    const date = reel.g.born + a,
      fixed = !reel.g.mode && date <= 2026,
      s = fixed ? 'period' : reel.g.seed
    const [, , base, amp] = instruments[i]
    if (i === 0) return base
    let factor = (reel.rand(s + 'cycle' + Math.floor(date / 3)) - 0.5) * 0.43
    const historic = {
      2008: -0.37,
      2009: 0.29,
      2014: 0.19,
      2015: 0.1,
      2018: -0.19,
      2019: 0.23,
      2020: 0.16,
      2021: 0.06,
      2022: -0.2,
      2024: 0.09,
    }
    if (fixed && historic[date] != null) factor = historic[date]
    if (i === 4 && fixed) factor = date >= 2021 ? -0.18 : date === 2020 ? -0.3 : 0.09
    if (i === 3) factor = -factor * 0.48
    if (i === 6) factor *= 0.05
    if (i === 8 && reel.rand(s + 'default' + date) < 0.06) return -1
    return reel.clamp(
      base + (reel.rand(s + 'asset' + date + '-' + i) - 0.52) * amp + factor * Math.min(1, amp * 3),
      -0.94,
      1.55,
    )
  }
  function rateMonth(i, m = reel.g.m, a = reel.g.a) {
    const annual = market(i, a)
    if (annual === -1) return m === 11 ? -1 : 0
    const wave = (j) =>
      j === 0 || j === 12
        ? 0
        : (reel.rand(
            (reel.g.mode || reel.g.born + a > 2026 ? reel.g.seed : 'period') +
              'wave' +
              [i, j, reel.g.born + a],
          ) -
            0.5) *
          instruments[i][3] *
          0.19
    return (1 + annual) ** (1 / 12) * Math.exp(wave(m + 1) - wave(m)) - 1
  }
  function eligibility(i, buy) {
    if (!instruments[i] || reel.g.a < 18) return '成年后开放'
    if (!buy)
      return i === 4 && reel.g.m % 3 !== 2
        ? '季末可卖出'
        : i === 8 && reel.g.m !== 11
          ? '12 月可退出'
          : ''
    if (reel.year() < instruments[i][1]) return instruments[i][1] + ' 年开放'
    if (i === 5 && (!reel.g.mode || reel.g.a < 21)) return '平行年代 · 21 岁'
    if (i === 8 && reel.g.skills[2] < 32) return '商贸满 32'
    if (i === 9 && reel.g.skills[12] < 60) return '财会满 60'
    return ''
  }
  function reserveCash() {
    let f = reel.finances()
    return Math.max(0, reel.R((f.living + f.pay + f.interest) * reel.g.reserve))
  }
  function trade(i, x, buy, auto = false) {
    if (
      !Number.isSafeInteger(x) ||
      x < 1 ||
      eligibility(i, buy) ||
      x > (buy ? reel.g.cash : reel.g.port[i])
    )
      return false
    if (buy) {
      reel.g.cash -= x
      reel.g.port[i] += x
      reel.g.basis[i] += x
      reel.g.invested += x
    } else {
      let basis = reel.R((reel.g.basis[i] * x) / reel.g.port[i])
      reel.g.cash += x
      reel.g.realized[i] += x - basis
      reel.g.basis[i] -= basis
      reel.g.port[i] -= x
      if (reel.g.port[i] === 0 && reel.g.rounding) reel.g.rounding[i] = 0
    }
    reel.g.flows.unshift([
      reel.idate(),
      reel.markets[i],
      (auto ? '自动' : '') + (buy ? '买入' : '卖出'),
      x,
    ])
    reel.g.flows.length = Math.min(90, reel.g.flows.length)
    return true
  }
  function rebalance() {
    let used = reel.g.strategy
      .map((v, i) => (v && !eligibility(i, true) && !eligibility(i, false) ? i : -1))
      .filter((i) => i >= 0)
    let target = reel.sum(used.map((i) => reel.g.port[i])),
      den = reel.sum(used.map((i) => reel.g.strategy[i]))
    if (!den) return
    let weights = used.map((i) => reel.R((target * reel.g.strategy[i]) / den) - reel.g.port[i])
    for (const phase of [false, true])
      used.forEach((i, k) => {
        let amount = weights[k]
        if (phase && amount > 0)
          trade(i, Math.min(amount, Math.max(0, reel.g.cash - reserveCash())), true, true)
        if (!phase && amount < 0) trade(i, -amount, false, true)
      })
  }
  function capitalMonth(skip) {
    if (reel.g.a < 18 || skip) return
    for (let i = 0; i < reel.markets.length; i++) {
      let p = reel.g.port[i]
      if (!p) continue
      let dividend = reel.R((p * instruments[i][4]) / 12)
      if (i === 4 && reel.rnd('empty' + reel.stamp()) < 0.17) dividend = 0
      reel.g.realized[i] += dividend
      reel.g.cash += dividend
      reel.g.yield = (reel.g.yield || 0) + dividend
      let value = p * (1 + rateMonth(i)) + (reel.g.rounding?.[i] || 0)
      reel.g.port[i] = Math.max(0, reel.R(value))
      ;(reel.g.rounding ??= {})[i] = value - reel.g.port[i]
      if (!reel.g.port[i]) {
        reel.g.realized[i] -= reel.g.basis[i]
        reel.g.basis[i] = 0
        reel.g.rounding[i] = 0
      }
    }
    if (reel.g.rules.rebalance && reel.g.m === 11) rebalance()
    if (reel.g.strategy.some(Boolean)) {
      const free = Math.max(0, reel.g.cash - reserveCash()),
        ratio = Math.min(1, free / reel.sum(reel.g.strategy))
      reel.g.strategy.forEach((v, i) => {
        if (v) trade(i, Math.floor(v * ratio), true, true)
      })
    }
    if (reel.g.m === 11)
      for (const b of reel.g.holdings) {
        if (b.type === 'property') {
          b.value = reel.R(b.value * (1 + market(4) * 0.45))
          continue
        }
        const j = reel.g.holdings.indexOf(b)
        let f = reel.cycle(reel.stores[b.kind][2]),
          temp = reel.rnd('co' + j + '-' + reel.year())
        b.value = Math.max(
          0,
          reel.R(b.value * reel.clamp(0.93 + (f - 1) * 0.42 + temp * 0.15, 0.6, 1.35)),
        )
        if (temp < 0.12 && !b.crisis) {
          b.crisis = 1
          reel.defer(1, { type: 'firm', name: b.name })
        }
        if (!b.value) b.crisis = 1
      }
    if (reel.g.biz && reel.g.rules.firm && reel.g.biz.total < 0 && reel.g.biz.ad > 0)
      reel.g.biz.ad = 0
  }
  const lifestyles = [
    ['书房', 16000, 50, '学习与写作更快', 'home'],
    ['录音室', 120000, 450, '可制作唱片，解锁工作室', 'studio'],
    ['房车', 360000, 880, '公路旅居，解锁海岸', 'beach'],
    ['老家院落', 480000, 360, '回村生活，种植收入', 'farm'],
    ['改善型住宅', 980000, 900, '改善居住条件，开办家宴', 'modern'],
    ['山景别墅', 3200000, 3400, '长住别墅，邀请亲友', 'villa'],
    ['街角工作室', 650000, 650, '个人影展与创作', 'studio'],
    ['奖学金', 1000000, 0, '连续资助，未来会有来信', 'school'],
    ['康养公寓', 1880000, 1400, '入住后改善休养效果', 'park'],
    ['巡回旅行', 80000, 0, '与家人看海，留下旅行回忆', 'beach'],
    ['商务车', 680000, 1680, '拜访客户，节省精力', 'city'],
    ['旧厂改造', 4200000, 2400, '改建创意园，分享租金', 'mill'],
  ]
  function carrying() {
    return reel.R(
      (reel.g.coverage || 0) +
        (reel.g.condition?.fee || 0) +
        (reel.g.scars.length ? 145 : 0) +
        (reel.g.style || []).reduce(
          (n, t) => n + (lifestyles.find((a) => a[0] === t)?.[2] || 0),
          0,
        ) +
        (reel.g.rules.child
          ? reel.g.people.filter((p) => p.kid && !p.gone && p.offset + reel.g.a < 18).length * 400
          : 0),
    )
  }
  function holdingsIncome() {
    return reel.sum(
      reel.g.holdings.map((b, i) => {
        if (b.type === 'property')
          return reel.rnd('vacancy' + reel.year() + i) < 0.13 ? 0 : reel.R(b.value * 0.0025)
        const scale = reel.cycle(reel.stores[b.kind][2]),
          weight = b.auto ? 1 : reel.g.plan[2] >= 10 ? 0.98 : 0.64
        return reel.R(
          b.value * (b.crisis ? -0.002 : b.rate * scale * weight) * (b.partnerShare || 1),
        )
      }),
    )
  }
  function enterpriseValue() {
    return reel.sum(reel.g.holdings.map((b) => reel.R(b.value * (b.partnerShare || 1))))
  }
  function acquire(i) {
    let [name, cost, , desc, view] = lifestyles[i]
    if (reel.g.cash < cost || reel.g.a < 18 || (reel.g.style.includes(name) && i !== 9))
      return false
    reel.g.cash -= cost
    if (!reel.g.style.includes(name)) reel.g.style.push(name)
    reel.g.view = view
    reel.mark(name)
    reel.add('joy', 10)
    reel.g.flags['lux' + i] = true
    if (i === 5) reel.g.flags.villa = true
    if ([3, 4, 5, 6, 8, 11].includes(i))
      reel.g.holdings.push({ type: 'property', name, value: cost, city: reel.g.city })
    if (i === 7) reel.defer(24, { type: 'scholar' })
    if (i === 9 || i === 2) {
      reel.g.flags.sea = true
      for (let p of reel.kin()) reel.remember(p, '在海边吹风', 7)
    }
    if (i === 10) reel.add('energy', 20)
    reel.log(name, desc + '。支付 ' + reel.yuan(cost), view, true)
    return true
  }
  const tiers = ['小店', '门店', '连锁', '公司', '区域集团', '引资扩张', '上市公司']
  function openBranch(kind, mode) {
    const [t, c, , r, , age] = reel.stores[kind],
      price = c * (mode === 0 ? 2 : mode === 1 ? 18 : 5)
    if (reel.g.a < age || reel.g.cash < price) return false
    reel.g.cash -= price
    let name = t + ' · ' + (mode === 0 ? '分店' : mode === 1 ? '实业' : '合资') + ++reel.g.serial
    reel.g.holdings.push({
      name,
      value: price * (mode === 2 ? 3 : 1),
      partnerShare: mode === 2 ? 1 / 3 : 1,
      kind,
      stage: mode === 1 ? 3 : 1,
      auto: reel.g.rules.firm,
      rate: 0.004 + 0.003 * reel.rnd('return' + name),
    })
    reel.mark('企业股东')
    reel.log('新的招牌', name + '，投入 ' + reel.yuan(price), 'office', true)
    return true
  }
  function growFirm(b) {
    let cost = reel.R(b.value * 0.58)
    if (
      b.stage >= 6 ||
      (b.stage !== 4 && cost > reel.g.cash) ||
      b.crisis ||
      b.lastYear === reel.year()
    )
      return
    b.lastYear = reel.year()
    if (b.stage === 4) {
      b.partnerShare = (b.partnerShare || 1) * 0.7
      b.value = reel.R(b.value / 0.7)
    } else {
      reel.g.cash -= cost
      let good = reel.toss('expand' + b.name + reel.year()) < (reel.g.skills[2] > 50 ? 0.83 : 0.65)
      if (!good) {
        b.crisis = 1
        reel.log('扩张失利', b.name + ' 需要整顿。')
        return
      }
      b.value += reel.R(cost / (b.partnerShare || 1))
    }
    b.stage++
    if (b.stage === 6) {
      b.value = reel.R(b.value * 1.28)
      reel.mark('敲钟那天')
    }
    reel.log(tiers[b.stage], b.name + ' 进入了新阶段。', 'office', true)
  }
  Object.assign(reel, {
    instruments,
    costIndex,
    laborRate,
    market,
    rateMonth,
    eligibility,
    reserveCash,
    trade,
    rebalance,
    capitalMonth,
    lifestyles,
    carrying,
    holdingsIncome,
    enterpriseValue,
    acquire,
    tiers,
    openBranch,
    growFirm,
  })
}
