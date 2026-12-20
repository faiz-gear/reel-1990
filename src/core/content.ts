import { defaultCatalog } from './catalog.ts'
import { z } from 'zod'
import { plots } from '../content/plots.ts'
import type { Plot, Snapshot } from './model'

export const ticket = 138
export const effectKeys = {
  i: 'iq',
  e: 'eq',
  w: 'will',
  v: 'eye',
  a: 'art',
  f: 'fit',
  q: 'score',
  k: 'skill',
  j: 'joy',
  y: 'happy',
  h: 'hp',
  s: 'stress',
  r: 'rep',
  x: 'xp',
  c: 'cash',
  '~': 'risk',
} as const
const ordinaryActions = new Set([
  'move',
  'dismiss',
  'rehire',
  'royalty',
  'fan',
  'apart',
  'moveTogether',
  'share',
  'separateCash',
])
const destinations = new Set([
  '杭州',
  '故乡',
  '上海',
  '深圳',
  '武汉',
  '广州',
  '成都',
  '北京',
  '青岛',
  '南京',
])
function validEffect(token: string, jobCount: number) {
  const code = token[0]
  const value = token.slice(1)
  if (code === '!') return ordinaryActions.has(value)
  if (code === '@') return destinations.has(value)
  if (code === '%') return value === 'beach' || value === 'studio'
  if (code === '#') return /^[\u3400-\u9fff]{1,24}$/.test(value)
  if (!/^-?\d+$/.test(value)) return false
  const n = Number(value)
  if (!Number.isSafeInteger(n)) return false
  if (code === '~') return n >= 1 && n <= 3
  if (code === 'P') return n >= 0 && n < 5
  if (code === 'T') return n >= 0 && n < 12
  if (code === 'm' || code === 'F') return n >= 0 && n < jobCount
  return Object.hasOwn(effectKeys, code) || ['b', 'd', 'p'].includes(code)
}
const text = z.string().trim().min(1)
export function readContent(data: Snapshot<Plot[]>, jobCount = defaultCatalog.jobs.length) {
  const option = text.superRefine((line, ctx) => {
    const [, ...effects] = line.split(' ')
    for (const token of effects) {
      if (!validEffect(token, jobCount))
        ctx.addIssue({ code: 'custom', message: '非法效果 ' + token })
    }
  })
  const node = z.strictObject({
    id: z.int().positive(),
    t: text,
    b: text,
    kind: z
      .string()
      .regex(/^(school|career|job(?:0|[1-9]\d*)|life|love|child|market|fortune)$/)
      .refine((kind) => !kind.startsWith('job') || Number(kind.slice(3)) < jobCount),
    min: z.int().nonnegative(),
    max: z.int().nonnegative(),
    options: z.array(option).min(2).max(9),
    follow: z.boolean(),
    after: z.int().positive().optional(),
  })
  const stories = z.array(node).superRefine((data, ctx) => {
    const nodes = new Map(data.map((n) => [n.id, n]))
    const targets = new Set(data.map((n) => n.after))
    const used = new Set<number>()
    data.forEach((n, index) => {
      const reject = (key: keyof Plot, reason: string) =>
        ctx.addIssue({
          code: 'custom',
          path: [index, key],
          message: '剧情 ' + n.id + '「' + n.t + '」' + reason,
        })
      if (used.has(n.id)) reject('id', '编号重复')
      used.add(n.id)
      if (n.min > n.max) reject('min', '起始年龄大于结束年龄')
      if (n.follow && !targets.has(n.id)) reject('follow', '后续缺少前置剧情')
      if (n.after != null && (!nodes.get(n.after)?.follow || n.follow))
        reject('after', '无效的后续编号 ' + n.after)
    })
  })

  const nodes = stories.parse(data).sort((a, b) => a.id - b.id)
  return { byId: new Map(nodes.map((n) => [n.id, n])), nodes }
}

export const defaultContent = readContent(plots)
