import type { Catalog } from './catalog'
import { freeze } from './saves.ts'
import type { Life, Simulation, Story } from './model'
import { reward } from './reward.ts'

export type CareerOperation =
  | { type: 'project'; index: number }
  | { type: 'work' }
  | { type: 'promote' }
  | { type: 'retire' }
  | { type: 'job'; index: number }
  | { type: 'exam'; index: number; answer: number }

export interface Employment {
  jobs: Catalog['jobs']
  items: Catalog['items']
  stores: Catalog['stores']
  requirements: Catalog['requirements']
  undertake(index: number): string | undefined
  wage(): number
  entrySalary(index: number): number
  mark(name: string): void
  retire(): void
  total(): number
  degreeLabel(): string
  enrolled(): boolean
  entryRule(index: number): {
    points: number
    missing: string[]
    test?: string
    needsTest: boolean
    current: boolean
    ok: boolean
  }
  title(): string
  changeJob(index: number): boolean
}
export function promotion(engine: Simulation) {
  const g = engine.g!
  if (g.job < 0 || g.retired || g.level >= 3) return null
  const xp = [75, 180, 330][g.level],
    skill = [12, 32, 68][g.level]
  return { xp, skill, ready: g.xp >= xp && g.skills[g.job] >= skill }
}
export function careerView(engine: Simulation) {
  const g = engine.g
  if (!g) return null
  return freeze({
    wage: engine.wage(),
    title: g.job >= 0 ? engine.title() : '',
    promotion: promotion(engine),
    degree: engine.degreeLabel(),
    enrolled: engine.enrolled(),
    offers: g.skills.map((_, index) => {
      const rule = engine.entryRule(index)
      return {
        ...engine.requirements[index],
        basePoints: engine.requirements[index].points,
        ...rule,
        index,
        salary: rule.current ? engine.wage() : engine.entrySalary(index),
      }
    }),
  })
}
export function expiredJobStory(g: Life, story: Story) {
  return (
    story.tag === 'career' &&
    (story.jobAtIssue ?? -1) >= 0 &&
    (g.job !== story.jobAtIssue || g.retired)
  )
}

function leavePost(engine: Simulation) {
  const g = engine.g!
  const cancel = (story: Story) => {
    if (!expiredJobStory(g, story)) return false
    const message = '岗位已变动，「' + story.t + '」不再适用。'
    engine.log('情况有变', message)
    g.flash.push(message)
    return true
  }
  g.agenda = g.agenda.filter((q) => !(q.story && q.returning && cancel(q.story)))
  if (g.story && cancel(g.story)) {
    g.story = null
    engine.drawDue()
  }
}

export function careerAction(engine: Simulation, op: CareerOperation) {
  const g = engine.g
  if (!g || g.done) return '没有进行中的人生'
  if (op.type === 'retire') {
    if (g.retired) return '已经退休'
    if (g.a < 60 && (g.a < 45 || engine.total() < 1500000))
      return '提前退休需满 45 岁，净资产达到 150 万元'
    engine.retire()
    leavePost(engine)
    if (g.a < 60) g.flags.earlyRetire = true
    return null
  }
  if (op.type === 'promote') {
    if (!promotion(engine)?.ready) return '暂未达到晋升条件'
    g.level++
    engine.mark(engine.title())
    return null
  }
  if (op.type === 'project') {
    if (!Number.isInteger(op.index) || op.index < 0 || op.index >= 12) return '请检查项目'
    const message = engine.undertake(op.index)
    if (!message) return '需要成年、满足技能和学历要求且有 15 精力'
    g.flash.push(message)
    return null
  }
  if (op.type === 'work') {
    if (g.job < 0 || g.retired) return '请先入职'
    return reward(
      engine,
      g.view,
      engine.jobs[g.job][3],
      { xp: 20, learn: [g.job, 5], stress: 5, cash: 500 },
      1,
      25,
    )
  }
  if (op.type === 'job' && op.index === -1) {
    if (g.job < 0 || g.retired) return '尚未在职'
    engine.changeJob(-1)
    leavePost(engine)
    return null
  }
  if (!Number.isInteger(op.index) || op.index < 0 || op.index >= g.skills.length)
    return '找不到这个行业'
  const rule = engine.entryRule(op.index)
  if (rule.current) return '已经在职'
  if (rule.missing.length) return rule.missing.join(' · ')
  if (op.type === 'exam') {
    if (!rule.needsTest || !rule.test) return '无需再次考核'
    if (![0, 1, 2].includes(op.answer)) return '请选择答案'
    return reward(
      engine,
      g.view,
      rule.test,
      op.answer === 0 ? { flag: 'exam' + op.index, rep: 2 } : { eye: 1 },
      1,
      20,
      op.answer === 0 ? '考核通过，可以应聘' + engine.industry(op.index) + '岗位' : '考核未通过',
    )
  }
  if (!engine.changeJob(op.index)) return '待通过' + rule.test
  leavePost(engine)
  engine.log('签下新合同', '从' + engine.title() + '开始。', 'office', true)
  g.view = 'office'
  return null
}
