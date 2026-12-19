import { settlement } from './trade.ts'
import type * as M from './model'
import type { Context } from './session'
export default function capital(ctx: Context) {
  const instruments: [string, number, number, number, number, string][] = [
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
    return 1.014 ** ctx.data.clamp(ctx.life.year() - 2026, 0, 80)
  }
  function laborRate(job: number, entering: boolean) {
    return (
      ((ctx.g.condition?.leave ?? 0) > 0 ? 0.52 : 1) *
      (ctx.g.scars.includes('行动受限') && [4, 7, 11].includes(job) ? 0.67 : 1) *
      (!entering && ctx.g.track >= 0 ? 1 + Math.min(0.36, (ctx.g.trackXP || 0) * 0.025) : 1)
    )
  }
  function market(i: number, a = ctx.g.a) {
    const date = ctx.g.born + a,
      fixed = !ctx.g.mode && date <= 2026,
      s = fixed ? 'period' : ctx.g.seed
    const [, , base, amp] = instruments[i]
    if (i === 0) return base
    let factor = (ctx.data.rand(s + 'cycle' + Math.floor(date / 3)) - 0.5) * 0.43
    const historic: Partial<Record<number, number>> = {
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
    if (i === 8 && ctx.data.rand(s + 'default' + date) < 0.06) return -1
    return ctx.data.clamp(
      base +
        (ctx.data.rand(s + 'asset' + date + '-' + i) - 0.52) * amp +
        factor * Math.min(1, amp * 3),
      -0.94,
      1.55,
    )
  }
  function rateMonth(i: number, m = ctx.g.m, a = ctx.g.a) {
    const annual = market(i, a)
    if (annual === -1) return m === 11 ? -1 : 0
    const wave = (j: number) =>
      j === 0 || j === 12
        ? 0
        : (ctx.data.rand(
            (ctx.g.mode || ctx.g.born + a > 2026 ? ctx.g.seed : 'period') +
              'wave' +
              [i, j, ctx.g.born + a],
          ) -
            0.5) *
          instruments[i][3] *
          0.19
    return (1 + annual) ** (1 / 12) * Math.exp(wave(m + 1) - wave(m)) - 1
  }
  function eligibility(i: number, buy: boolean) {
    if (!instruments[i] || ctx.g.a < 18) return '成年后开放'
    if (!buy)
      return i === 4 && ctx.g.m % 3 !== 2
        ? '季末可卖出'
        : i === 8 && ctx.g.m !== 11
          ? '12 月可退出'
          : ''
    if (ctx.life.year() < instruments[i][1]) return instruments[i][1] + ' 年开放'
    if (i === 5 && (!ctx.g.mode || ctx.g.a < 21)) return '平行年代 · 21 岁'
    if (i === 8 && ctx.g.skills[2] < 32) return '商贸满 32'
    if (i === 9 && ctx.g.skills[12] < 60) return '财会满 60'
    return ''
  }
  function reserveCash() {
    const f = ctx.engine.finances()
    return Math.max(0, ctx.data.R((f.living + f.pay + f.interest) * ctx.g.reserve))
  }
  function trade(i: number, x: number, buy: boolean, auto = false) {
    if (
      !Number.isSafeInteger(x) ||
      x < 1 ||
      eligibility(i, buy) ||
      x > (buy ? ctx.g.cash : ctx.g.port[i])
    )
      return false
    const next = settlement(ctx.g, { index: i, buy, amount: x })
    ctx.g.cash = next.cash
    ctx.g.port[i] = next.value
    ctx.g.basis[i] = next.cost
    ctx.g.realized[i] += next.profit
    if (buy) ctx.g.invested += x
    else if (!next.value && ctx.g.rounding) ctx.g.rounding[i] = 0
    ctx.g.flows.unshift([
      ctx.engine.idate(),
      ctx.data.markets[i],
      (auto ? '自动' : '') + (buy ? '买入' : '卖出'),
      x,
    ])
    ctx.g.flows.length = Math.min(90, ctx.g.flows.length)
    return true
  }
  function rebalance() {
    const used = ctx.g.strategy
      .map((v, i) => (v && !eligibility(i, true) && !eligibility(i, false) ? i : -1))
      .filter((i) => i >= 0)
    const target = ctx.life.sum(used.map((i) => ctx.g.port[i])),
      den = ctx.life.sum(used.map((i) => ctx.g.strategy[i]))
    if (!den) return
    const weights = used.map((i) => ctx.data.R((target * ctx.g.strategy[i]) / den) - ctx.g.port[i])
    for (const phase of [false, true])
      used.forEach((i, k) => {
        const amount = weights[k]
        if (phase && amount > 0)
          trade(i, Math.min(amount, Math.max(0, ctx.g.cash - reserveCash())), true, true)
        if (!phase && amount < 0) trade(i, -amount, false, true)
      })
  }
  function capitalMonth(skip: boolean) {
    if (ctx.g.a < 18 || skip) return
    for (let i = 0; i < ctx.data.markets.length; i++) {
      const p = ctx.g.port[i]
      if (!p) continue
      let dividend = ctx.data.R((p * instruments[i][4]) / 12)
      if (i === 4 && ctx.engine.rnd('empty' + ctx.life.stamp()) < 0.17) dividend = 0
      ctx.g.realized[i] += dividend
      ctx.g.cash += dividend
      ctx.g.yield = (ctx.g.yield || 0) + dividend
      const value = p * (1 + rateMonth(i)) + (ctx.g.rounding?.[i] || 0)
      ctx.g.port[i] = Math.max(0, ctx.data.R(value))
      ;(ctx.g.rounding ??= {})[i] = value - ctx.g.port[i]
      if (!ctx.g.port[i]) {
        ctx.g.realized[i] -= ctx.g.basis[i]
        ctx.g.basis[i] = 0
        ctx.g.rounding[i] = 0
      }
    }
    if (ctx.g.rules.rebalance && ctx.g.m === 11) rebalance()
    if (ctx.g.strategy.some(Boolean)) {
      const free = Math.max(0, ctx.g.cash - reserveCash()),
        ratio = Math.min(1, free / ctx.life.sum(ctx.g.strategy))
      ctx.g.strategy.forEach((v, i) => {
        if (v) trade(i, Math.floor(v * ratio), true, true)
      })
    }
    if (ctx.g.m === 11)
      for (const b of ctx.g.holdings) {
        if (b.type === 'property') {
          b.value = ctx.data.R(b.value * (1 + market(4) * 0.45))
          continue
        }
        const j = ctx.g.holdings.indexOf(b)
        const f = ctx.engine.cycle(ctx.data.stores[b.kind][2]),
          temp = ctx.engine.rnd('co' + j + '-' + ctx.life.year())
        b.value = Math.max(
          0,
          ctx.data.R(b.value * ctx.data.clamp(0.93 + (f - 1) * 0.42 + temp * 0.15, 0.6, 1.35)),
        )
        if (temp < 0.12 && !b.crisis) {
          b.crisis = 1
          ctx.life.defer(1, { type: 'firm', name: b.name })
        }
        if (!b.value) b.crisis = 1
      }
    if (ctx.g.biz && ctx.g.rules.firm && ctx.g.biz.total < 0 && ctx.g.biz.ad > 0) ctx.g.biz.ad = 0
  }
  const lifestyles: [string, number, number, string, string][] = [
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
    return ctx.data.R(
      (ctx.g.coverage || 0) +
        (ctx.g.condition?.fee || 0) +
        (ctx.g.scars.length ? 145 : 0) +
        (ctx.g.style || []).reduce(
          (n, t) => n + (lifestyles.find((a) => a[0] === t)?.[2] || 0),
          0,
        ) +
        (ctx.g.rules.child
          ? ctx.g.people.filter((p) => p.kid && !p.gone && p.offset + ctx.g.a < 18).length * 400
          : 0),
    )
  }
  function holdingsIncome() {
    return ctx.life.sum(
      ctx.g.holdings.map((b, i) => {
        if (b.type === 'property')
          return ctx.engine.rnd('vacancy' + ctx.life.year() + i) < 0.13
            ? 0
            : ctx.data.R(b.value * 0.0025)
        const scale = ctx.engine.cycle(ctx.data.stores[b.kind][2]),
          weight = b.auto ? 1 : ctx.g.plan[2] >= 10 ? 0.98 : 0.64
        return ctx.data.R(
          b.value * (b.crisis ? -0.002 : b.rate * scale * weight) * (b.partnerShare || 1),
        )
      }),
    )
  }
  function enterpriseValue() {
    return ctx.life.sum(ctx.g.holdings.map((b) => ctx.data.R(b.value * (b.partnerShare || 1))))
  }
  function acquire(i: number) {
    const [name, cost, , desc, view] = lifestyles[i]
    if (ctx.g.cash < cost || ctx.g.a < 18 || (ctx.g.style.includes(name) && i !== 9)) return false
    ctx.g.cash -= cost
    if (!ctx.g.style.includes(name)) ctx.g.style.push(name)
    ctx.g.view = view
    ctx.engine.mark(name)
    ctx.engine.add('joy', 10)
    ctx.g.flags['lux' + i] = true
    if (i === 5) ctx.g.flags.villa = true
    if ([3, 4, 5, 6, 8, 11].includes(i))
      ctx.g.holdings.push({ type: 'property', name, value: cost, city: ctx.g.city })
    if (i === 7) ctx.life.defer(24, { type: 'scholar' })
    if (i === 9 || i === 2) {
      ctx.g.flags.sea = true
      for (const p of ctx.engine.kin()) ctx.engine.remember(p, '在海边吹风', 7)
    }
    if (i === 10) ctx.engine.add('energy', 20)
    ctx.engine.log(name, desc + '。支付 ' + ctx.data.yuan(cost), view, true)
    return true
  }
  const tiers = ['小店', '门店', '连锁', '公司', '区域集团', '引资扩张', '上市公司']
  function openBranch(kind: number, mode: number) {
    const [t, c, , , , age] = ctx.data.stores[kind],
      price = c * (mode === 0 ? 2 : mode === 1 ? 18 : 5)
    if (ctx.g.a < age || ctx.g.cash < price) return false
    ctx.g.cash -= price
    const name = t + ' · ' + (mode === 0 ? '分店' : mode === 1 ? '实业' : '合资') + ++ctx.g.serial
    ctx.g.holdings.push({
      name,
      value: price * (mode === 2 ? 3 : 1),
      partnerShare: mode === 2 ? 1 / 3 : 1,
      kind,
      stage: mode === 1 ? 3 : 1,
      auto: ctx.g.rules.firm,
      rate: 0.004 + 0.003 * ctx.engine.rnd('return' + name),
    })
    ctx.engine.mark('企业股东')
    ctx.engine.log('新的招牌', name + '，投入 ' + ctx.data.yuan(price), 'office', true)
    return true
  }
  function growFirm(b: M.Firm) {
    const cost = ctx.data.R(b.value * 0.58)
    if (
      b.stage >= 6 ||
      (b.stage !== 4 && cost > ctx.g.cash) ||
      b.crisis ||
      b.lastYear === ctx.life.year()
    )
      return
    b.lastYear = ctx.life.year()
    if (b.stage === 4) {
      b.partnerShare = (b.partnerShare || 1) * 0.7
      b.value = ctx.data.R(b.value / 0.7)
    } else {
      ctx.g.cash -= cost
      const good =
        ctx.life.toss('expand' + b.name + ctx.life.year()) < (ctx.g.skills[2] > 50 ? 0.83 : 0.65)
      if (!good) {
        b.crisis = 1
        ctx.engine.log('扩张失利', b.name + ' 需要整顿。')
        return
      }
      b.value += ctx.data.R(cost / (b.partnerShare || 1))
    }
    b.stage++
    if (b.stage === 6) {
      b.value = ctx.data.R(b.value * 1.28)
      ctx.engine.mark('敲钟那天')
    }
    ctx.engine.log(tiers[b.stage], b.name + ' 进入了新阶段。', 'office', true)
  }

  return {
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
  }
}
