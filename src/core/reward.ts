import type { Effect, Simulation } from './model'
export function reward(
  engine: Simulation,
  view: string,
  name: string,
  effect: Effect,
  times: number,
  fee = 20,
  verdict = '',
) {
  const life = engine.g!
  if (!Number.isSafeInteger(times) || times < 1) return '请选择活动次数'
  const energy = fee * times
  if (life.energy < energy) return '精力不足，进入下一年后恢复'
  if ((effect.cash ?? 0) * times < -life.cash) return '现金不足'
  life.view = view
  life.periodStart ??= engine.growthSnapshot()
  const before = engine.growthSnapshot()
  life.energy -= energy
  for (let i = 0; i < times; i++) engine.apply(engine.actionOutcome(effect, name), name)
  if (times > 1) name += ' × ' + times
  const gains = engine
    .growthDiff(before, engine.growthSnapshot())
    .filter(([k]) => !['net', 'energy'].includes(k))
    .map(([k, b, a]) => engine.growthLabel(k) + ' ' + engine.growthValue(k, a - b, true))
  const description =
    (verdict ? verdict + '　' : '') + name + '　' + (gains.join('，') || '属性已达上限')
  engine.log(name, description)
  life.flash.push(description + '　精力 −' + energy)
  return null
}
