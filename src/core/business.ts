import type { Simulation, Person, Firm, Holding } from './model'

export type BusinessOperation =
  | { type: 'branch'; index: number; mode: number }
  | { type: 'lifestyle'; index: number }
  | {
      type: 'holding'
      index: number
      name: string
      action: 'expand' | 'manager' | 'repair' | 'sell'
    }
  | { type: 'store'; index: number; partner?: number }
  | { type: 'sellStore' }
  | { type: 'manage'; field: 'mode' | 'quality' | 'staff' | 'price' | 'ad'; value: number }

export interface Enterprise {
  acquire(index: number): boolean
  openBranch(index: number, mode: number, price: number): void
  growFirm(b: Firm, cost: number): void
  lifestyles: [string, number, number, string, string][]
  holdingsIncome(): number
  enterpriseValue(): number
  trading(): { earn: number; cost: number; net: number }
  awake(): Person[]
  learn(index: number, amount: number): void
  preset: number[][]
}
export function partners(engine: Simulation) {
  return engine
    .awake()
    .filter((p) => p.id >= 2 && !p.kid && engine.close(p) >= 45)
    .slice(0, 8)
}
export function branchTerms(engine: Simulation, index: number, mode: number) {
  const [name, base, , , , age] = engine.stores[index]
  const price = base * [2, 18, 5][mode]
  const g = engine.g!
  const reason = g.a < age ? age + ' 岁开放' : g.cash < price ? '资金不足' : null
  return { name, price, reason }
}
export function holdingTerms(engine: Simulation, b: Holding) {
  const value = Math.round(b.value * (b.partnerShare || 1))
  const fee =
    !b.type && !b.crisis && b.stage === 4 ? 0 : Math.round(b.value * (b.crisis ? 0.08 : 0.58))
  const funds = engine.g!.cash < fee ? '资金不足' : null
  const expand =
    b.type || b.stage >= 6
      ? '已无法扩张'
      : b.crisis
        ? '请先整顿'
        : b.lastYear === engine.year()
          ? '今年已扩张'
          : funds
  return {
    value,
    fee,
    price: Math.round(value * 0.95),
    expand,
    repair: b.crisis ? funds : '无需整顿',
  }
}
export function manageBusiness(engine: Simulation, op: BusinessOperation) {
  const g = engine.g
  if (!g || g.done) return '没有进行中的人生'
  if (op.type === 'branch') {
    if (!Number.isInteger(op.index) || !engine.stores[op.index] || ![0, 1, 2].includes(op.mode))
      return '请选择项目'
    const { price, reason } = branchTerms(engine, op.index, op.mode)
    if (reason) return reason
    engine.openBranch(op.index, op.mode, price)
    return null
  }
  if (op.type === 'lifestyle') {
    if (!Number.isInteger(op.index) || !engine.lifestyles[op.index]) return '找不到此项目'
    return engine.acquire(op.index) ? null : '请检查年龄、现金与已购物件'
  }
  if (op.type === 'holding') {
    const h = g.holdings[op.index]
    if (!Number.isInteger(op.index) || !h || op.name !== h.name) return '持仓已变更'
    const { fee, price, expand, repair } = holdingTerms(engine, h)
    if (op.action === 'sell') {
      g.cash += price
      g.holdings.splice(op.index, 1)
      if (h.type === 'property') {
        g.style = g.style.filter((x) => x !== h.name)
        const k = engine.lifestyles.findIndex((x) => x[0] === h.name)
        if (k >= 0) delete g.flags['lux' + k]
        if (h.name === '山景别墅') {
          g.flags.villa = false
          if (g.view === 'villa') g.view = 'home'
        }
      }
      return null
    }
    if (h.type) return '请选择企业'
    if (op.action === 'manager') h.auto = !h.auto
    else if (op.action === 'repair') {
      if (repair) return repair
      g.cash -= fee
      h.crisis = 0
    } else if (op.action === 'expand') {
      if (expand) return expand
      engine.growFirm(h, fee)
    } else return '请选择经营操作'
    return null
  }
  const b = g.biz
  if (op.type === 'store') {
    const store = engine.stores[op.index]
    if (!store || !Number.isInteger(op.index) || b || g.a < store[5]) return '暂时不能开这家店'
    const partner =
      op.partner === undefined ? undefined : partners(engine).find((p) => p.id === op.partner)
    if (op.partner !== undefined && !partner) return '请选择符合条件的合伙人'
    if (g.cash < store[1]) return '资金不足'
    g.cash -= partner ? Math.round(store[1] * 0.7) : store[1]
    g.biz = {
      kind: op.index,
      staff: 0,
      ad: 0,
      mode: 0,
      price: 1,
      reach: 40,
      quality: 45,
      partner: partner?.id ?? -1,
      run: 0,
      total: 0,
    }
    g.flags.warn = 0
    g.plan = engine.preset[2].slice()
    if (partner) engine.remember(partner, '一起挂出' + store[0] + '的招牌')
    engine.mark(store[0] + '主理人')
    g.view = 'office'
    engine.log('店门开了', store[0] + '，第一天。', 'office', true)
    return null
  }
  if (!b) return '尚未开店'
  if (op.type === 'sellStore') {
    if (b.total < 0) {
      g.flags.fail = g.a
      engine.learn(2, g.gift === 7 ? 22 : 12)
      engine.mark('跌倒过的创业者')
    }
    g.cash += Math.round(engine.stores[b.kind][1] * 0.3 * (b.partner >= 0 ? 0.7 : 1))
    g.biz = null
    return null
  }
  const { field, value } = op
  let fee = 0
  if (field === 'mode' && [0, 1, 2, 3].includes(value)) b.mode = value
  else if (field === 'price' && b.mode < 2 && [0, 1, 2].includes(value)) b.price = value
  else if (field === 'ad' && b.mode !== 3 && [0, 500, 1500].includes(value)) b.ad = value
  else if (
    field === 'staff' &&
    b.mode < 2 &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 12 &&
    Math.abs(b.staff - value) === 1
  )
    fee = value > b.staff ? 800 : 0
  else if (
    field === 'quality' &&
    b.mode === 0 &&
    b.quality < 100 &&
    value === Math.min(100, b.quality + 8)
  )
    fee = 500
  else return '请检查经营模式和调整幅度'
  if (g.cash < fee) return '现金不足'
  g.cash -= fee
  b[field] = value
  return null
}
