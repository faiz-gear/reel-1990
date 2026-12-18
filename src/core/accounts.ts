import { quote, type Order } from './trade.ts'
import type { Simulation } from './model'
export interface Accounts {
  eligibility(index: number, buy: boolean): string
  reserveCash(): number
  trade(index: number, amount: number, buy: boolean): boolean
}
export type AssetOperation =
  (Order & { type: 'trade'; confirmed?: boolean }) | { type: 'item'; index: number }
export function assetAction(engine: Simulation, op: AssetOperation) {
  const g = engine.g
  if (!g || g.done) return '没有进行中的人生'
  if (op.type === 'trade') {
    const estimate = quote(engine, op)
    if (estimate.reason !== null) return estimate.reason
    if (estimate.confirm && op.confirmed !== true) return '请再次确认这笔交易'
    return engine.trade(op.index, op.amount, op.buy) ? null : '交易未生效'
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
