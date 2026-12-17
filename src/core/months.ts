import { relationship, type RelationshipOperation } from './relationships.ts'
import { reward } from './reward.ts'
import type { Mail, Simulation } from './model'

const ruleKeys = [
  'autoRead',
  'decline',
  'care',
  'sport',
  'friends',
  'child',
  'firm',
  'plan',
  'detail',
  'hideReview',
] as const

export type MonthOperation =
  | { type: 'archive' }
  | { type: 'approach'; index: number }
  | { type: 'review'; seconds: 0 | 2 | 5 | 10 }
  | { type: 'rule'; key: (typeof ruleKeys)[number]; enabled: boolean }
  | RelationshipOperation
  | { type: 'rehab'; scar: string }
  | { type: 'screen' }
  | { type: 'insurance'; enabled: boolean }
  | { type: 'postponeMail'; mail: Pick<Mail, 'at' | 'type' | 'id'> }
  | { type: 'reply'; mail: Pick<Mail, 'at' | 'type' | 'id'>; index: number }
  | { type: 'advance'; months: number; auto?: boolean; acceptGap?: boolean }
  | { type: 'plan'; parts: readonly number[]; focus: number }

export function manageMonth(engine: Simulation, operation: MonthOperation) {
  const g = engine.g
  if (!g || g.done) return '没有进行中的人生'
  if (operation.type === 'archive') {
    if (!g.letters.length) return '没有待归档的近况'
    for (const text of g.letters) g.archive.unshift({ title: '近况', date: engine.idate(), text })
    g.letters = []
    return null
  }
  if (operation.type === 'approach') {
    const preset = engine.presets3[operation.index]
    if (!Number.isInteger(operation.index) || !preset) return '请选择人生安排'
    g.approach = operation.index
    g.rules = { ...preset, rebalance: g.rules.rebalance }
    return null
  }
  if (operation.type === 'rule') {
    if (!ruleKeys.includes(operation.key) || typeof operation.enabled !== 'boolean')
      return '请检查人生安排'
    g.rules[operation.key] = operation.enabled
    if (operation.key !== 'hideReview') g.approach = -1
    return null
  }
  if (operation.type === 'review') {
    if (![0, 2, 5, 10].includes(operation.seconds)) return '请检查回顾停留时间'
    g.rules.autoReview = operation.seconds !== 0
    if (operation.seconds) g.rules.review = operation.seconds
    return null
  }
  if (operation.type === 'relationship') return relationship(engine, operation)
  if (operation.type === 'insurance') {
    if (g.a < 18) return '年满 18 岁后可选择加入保障'
    if (typeof operation.enabled !== 'boolean' || operation.enabled === !!g.insurance)
      return '保障状态未改变'
    g.insurance = Number(operation.enabled)
    g.coverage = 180 * g.insurance
    return null
  }
  if (operation.type === 'rehab') {
    if (!g.scars.includes(operation.scar)) return '没有这项康复安排'
    return reward(engine, g.view, '康复训练', { hp: 8, stress: -8 }, 1, 15)
  }
  if (operation.type === 'screen') {
    if (g.screened === engine.year()) return '本年度体检已完成'
    const reason = reward(engine, g.view, '社区体检', { hp: 5, safe: 6 }, 1, 10)
    if (!reason) g.screened = engine.year()
    return reason
  }
  if (operation.type === 'reply' || operation.type === 'postponeMail') {
    const { id, at, type } = operation.mail
    const pending = g.mail.find((m) => m.id === id && m.at === at && m.type === type)
    if (!pending || pending.due < engine.stamp()) return '来信已经处理或过期'
    if (operation.type === 'postponeMail') {
      if (pending.warned) return '已经选择稍后处理'
      pending.warned = true
      pending.seen = true
      return null
    }
    const choice = engine.letterStory(pending).choices[operation.index]
    if (!choice || !Number.isInteger(operation.index)) return '没有这个选项'
    const reason = engine.blocked(choice)
    if (reason) return reason
    return engine.answerMail(pending, operation.index) ? null : '近况已变，请重新查看'
  }
  if (operation.type === 'advance') {
    if (g.story) return '请先决定眼前的事'
    if (!Number.isInteger(operation.months) || operation.months < 1 || operation.months > 1200)
      return '推进月份应为 1 至 1200 的整数'
    if (g.mail.some((m) => m.due <= engine.stamp() + 1 && !m.warned))
      return '有即将到期的邀约，请先回复或选择稍后处理'
    if (operation.auto && engine.urgentMail()) return '请先处理紧急来信'
    if (operation.acceptGap) g.flags.gap = g.a
    engine.next(operation.months)
    return null
  }
  const { parts, focus } = operation
  if (
    !Array.isArray(parts) ||
    parts.length !== 6 ||
    Array.from(parts).some((n) => !Number.isInteger(n) || n < 0 || n > 100) ||
    parts.reduce((a, b) => a + b, 0) !== 100
  )
    return '生活计划需要六项非负整数，合计 100'
  if (!Number.isInteger(focus) || focus < 0 || focus >= g.skills.length) return '请选择有效专长'
  g.plan = parts.slice()
  g.focus = focus
  return null
}
