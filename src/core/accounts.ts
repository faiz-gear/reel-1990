import { branchTerms, holdingTerms } from './business.ts'
import { reward } from './reward.ts'
import { quote, type Order } from './trade.ts'
import { freeze } from './saves.ts'
import type { Finance, Simulation } from './model'
export interface Accounts {
  homeTown(): string
  cityRate(): number
  costIndex(): number
  rebalance(): void
  finances(): Finance
  eligibility(index: number, buy: boolean): string
  reserveCash(): number
  trade(index: number, amount: number, buy: boolean): boolean
}
export type AssetOperation =
  | { type: 'housing'; buy: boolean }
  | { type: 'repay' }
  | { type: 'move'; city: string }
  | {
      type: 'strategy'
      amounts: readonly number[]
      reserve: number
      rebalance: boolean
      now?: boolean
    }
  | (Order & { type: 'trade'; confirmed?: boolean })
  | { type: 'item'; index: number }
function housing(engine: Simulation) {
  const price = Math.round(
    engine.costIndex() * (280000 + Math.min(20, engine.g!.a - 18) * 21000) * engine.cityRate() ** 3,
  )
  return { price, down: Math.round(price * 0.3) }
}
const cities = (engine: Simulation) => [
  ...new Set([engine.homeTown(), '深圳', '上海', '北京', '杭州', '广州', '成都', '武汉']),
]
export function accountView(engine: Simulation) {
  if (!engine.g) return null
  return freeze({
    housing: housing(engine),
    cities: cities(engine),
    finance: engine.finances(),
    reserve: engine.reserveCash(),
    total: engine.total(),
    shop: engine.trading(),
    branches: engine.stores.map((_, index) =>
      [0, 1, 2].map((mode) => branchTerms(engine, index, mode)),
    ),
    holdings: engine.g.holdings.map((b) => holdingTerms(engine, b)),
    equity: engine.enterpriseValue(),
    income: engine.holdingsIncome(),
  })
}
export function assetAction(engine: Simulation, op: AssetOperation) {
  const g = engine.g
  if (!g || g.done) return '没有进行中的人生'
  if (op.type === 'trade') {
    const estimate = quote(engine, op)
    if (estimate.reason !== null) return estimate.reason
    if (estimate.confirm && op.confirmed !== true) return '请再次确认这笔交易'
    return engine.trade(op.index, op.amount, op.buy) ? null : '交易未生效'
  }
  if (op.type === 'strategy') {
    if (g.a < 18) return '成年后开放'
    if (
      !Array.isArray(op.amounts) ||
      op.amounts.length !== g.port.length ||
      Array.from(op.amounts).some(
        (v, i) =>
          !Number.isSafeInteger(v) || v < 0 || v > 1e10 || (v > 0 && engine.eligibility(i, true)),
      )
    )
      return '请检查定投金额和交易资格'
    if (
      ![0, 3, 6, 12].includes(op.reserve) ||
      typeof op.rebalance !== 'boolean' ||
      (op.now !== undefined && typeof op.now !== 'boolean')
    )
      return '请检查备用金和再平衡安排'
    g.strategy = op.amounts.slice()
    g.reserve = op.reserve
    g.rules.rebalance = op.rebalance
    if (op.now) engine.rebalance()
    return null
  }
  if (op.type === 'move') {
    if (g.a < 18 || g.city === op.city || !cities(engine).includes(op.city))
      return '请选择可搬去的城市'
    return reward(
      engine,
      g.view,
      '新的住处',
      { move: op.city, cash: -1200 },
      1,
      20,
      '搬到了' + op.city,
    )
  }
  if (op.type === 'repay') {
    const x = Math.min(g.debt, g.cash)
    if (!x) return '没有可提前偿还的款项'
    g.cash -= x
    g.debt -= x
    g.legacyDebt = Math.max(0, g.legacyDebt - x)
    return null
  }
  if (op.type === 'housing') {
    if (g.a < 18 || typeof op.buy !== 'boolean' || op.buy === !!g.house)
      return '请检查年龄与现有房产'
    if (g.house) {
      g.cash += g.house.value
      g.house = null
    } else {
      const { price, down } = housing(engine)
      if (g.cash < down) return '现金不足'
      g.cash -= down
      g.debt += price - down
      g.house = { city: g.city, value: price }
      engine.add('safe', 15)
      engine.mark('安家')
      engine.log('终于有了家', '在' + g.city + '拿到了钥匙。', 'modern', true)
    }
    return null
  }
  const item = engine.items[op.index]
  if (!Number.isInteger(op.index) || !item) return '找不到物件'
  if (g.items.includes(op.index)) return '已拥有'
  if (g.a < item.age) return item.age + ' 岁解锁'
  if (g.cash < item.price) return '现金不足'
  g.cash -= item.price
  g.items.push(op.index)
  engine.add('joy', 7)
  if (item.happy) engine.add('happy', item.happy)
  engine.log('添置了' + item.name, item.description)
  return null
}
