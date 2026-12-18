import { freeze } from './saves.ts'
import type { Person, Simulation } from './model'
export type ChildKind = '出生' | '收养' | '重组家庭'
export type FamilyOperation =
  | { type: 'welcome'; kind: ChildKind }
  | { type: 'will'; heir?: number; split?: 'equal' | 'prefer'; charity?: number }
  | { type: 'inherit'; id: number; slot: number; overwrite?: boolean }
export interface Household {
  inherit(id: number): boolean
  settlement(p: Person): { net: number; part: number; charity: number; common: number }
  children(): Person[]
  welcome(spouse: Person | undefined, kind: ChildKind): boolean
}
export function childReason(engine: Simulation, kind: ChildKind) {
  const g = engine.g!
  const kids = engine.children()
  if (g.done || g.a < 22 || kids.length >= 3) return '年满 22 岁后可以照料至多三位子女'
  if (g.energy < 20) return '需要 20 精力'
  if (kind === '收养') return null
  const partner = g.people[g.spouse]
  if (!partner || partner.gone) return '需要伴侣共同抚育'
  if (kind === '重组家庭') return g.flags.remarried ? null : '仅限重组家庭'
  if (kind !== '出生') return '请检查抚育方式'
  const age = partner.offset + g.a
  if (g.a > 51 || age < 22 || age > 54) return '主角 22 至 51 岁，伴侣 22 至 54 岁'
  if (engine.close(partner) < 68) return '伴侣亲近度需要达到 68'
  if (kids.some((x) => g.a + x.offset < 2)) return '最小的孩子需满两岁'
  if ((engine.year() < 2016 && kids.length >= 1) || (engine.year() < 2021 && kids.length >= 2))
    return '本年度不能再生育'
  return null
}
export function familyAction(
  engine: Simulation,
  op: Exclude<FamilyOperation, { type: 'inherit' }>,
) {
  const g = engine.g
  if (!g || g.done) return '没有进行中的人生'
  if (op.type === 'welcome') {
    const reason = childReason(engine, op.kind)
    if (reason) return reason
    return engine.welcome(g.people[g.spouse], op.kind) ? null : '暂时无法照料孩子'
  }

  const { heir = g.willPlan.heir, split = g.willPlan.split, charity = g.willPlan.charity } = op
  if (!['prefer', 'equal'].includes(split) || ![0, 10, 50].includes(charity))
    return '请检查分配方式及公益份额'
  if (heir !== -1 && !engine.children().some((x) => x.id === heir)) return '请选择在世子女'
  g.willPlan = { heir, split, charity }
  return null
}

export function familyView(engine: Simulation) {
  const g = engine.g
  if (!g) return null
  const children = engine
    .children()
    .map((c) => ({
      id: c.id,
      age: g.a + c.offset,
      eligible: !!(g.done || g.retired) && g.a + c.offset >= 18,
      ...engine.settlement(c),
    }))
  const types: ChildKind[] = ['出生', '收养', '重组家庭']
  return freeze({
    total: engine.total(),
    children,
    offers: types.map((kind) => ({ kind, reason: childReason(engine, kind) })),
  })
}
