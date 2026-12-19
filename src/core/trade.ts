import type { Life, Simulation } from './model'

export interface Order {
  index: number
  buy: boolean
  amount: number
}
export function settlement(g: Life, { index: i, buy, amount: x }: Order) {
  const removed = buy ? 0 : x === g.port[i] ? g.basis[i] : Math.round((g.basis[i] * x) / g.port[i])
  return {
    cash: g.cash + (buy ? -x : x),
    value: g.port[i] + (buy ? x : -x),
    cost: g.basis[i] + (buy ? x : -removed),
    profit: buy ? 0 : x - removed,
  }
}
export function quote(engine: Simulation, order: Order) {
  const g = engine.g
  const { index, buy, amount } = order
  if (!g || g.done) return { reason: '没有进行中的人生' }
  if (!Number.isInteger(index) || index < 0 || index >= g.port.length || typeof buy !== 'boolean')
    return { reason: '请选择交易品种' }
  const reason = engine.eligibility(index, buy)
  if (reason) return { reason }
  const available = buy ? g.cash : g.port[index]
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > available)
    return { reason: '请输入 1 至 ' + available.toLocaleString('en-US') + ' 之间的整元金额' }
  const result = settlement(g, order)
  if (
    ![
      result.cash,
      result.value,
      result.cost,
      g.realized[index] + result.profit,
      buy ? g.invested + amount : 0,
    ].every(Number.isSafeInteger)
  )
    return { reason: '超过可交易金额上限' }
  const low = buy && result.cash < engine.reserveCash()
  return {
    reason: null,
    ...result,
    low,
    confirm: amount >= 100000 || low || (buy && (index === 5 || index >= 8)),
  }
}
