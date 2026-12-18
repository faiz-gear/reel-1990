import { z } from 'zod'
import { catalog } from '../content/catalog.ts'
const text = z.string().trim().min(1)
const value = z.int().nonnegative()
const skill = value.max(250)
const job = z.strictObject({
  name: text,
  icon: text,
  attribute: z.enum(['iq', 'fit', 'art', 'eq', 'will', 'cha', 'eye']),
  titles: text.regex(/^([^|]+\|){3}[^|]+$/),
  skills: text.regex(/^([^|]+\|){6}[^|]+$/),
  assignment: text,
  salary: z.number().positive(),
  degree: value.max(3),
  points: skill,
  retrain: skill.optional(),
  exam: z.enum(['试讲', '账务实操', '招录笔试']).optional(),
})
const item = z.strictObject({
  name: text,
  icon: text,
  price: value.positive(),
  age: value.max(115),
  description: text,
  skills: z.array(value).optional(),
  energy: value.optional(),
  maintenance: value.optional(),
  side: z.number().positive().optional(),
  happy: value.optional(),
})
const store = z.tuple([text, value.positive(), value, value, value, value.min(18)])
const schema = z
  .strictObject({
    jobs: z.array(job).min(14),
    items: z.array(item).min(8),
    stores: z.array(store).min(9),
  })
  .superRefine(({ jobs, items, stores }, ctx) => {
    function check(ref: number, path: (string | number)[]) {
      if (!jobs[ref]) ctx.addIssue({ code: 'custom', path, message: '无效的职业编号 ' + ref })
    }
    items.forEach((it, i) => it.skills?.forEach((id) => check(id, ['items', i, 'skills'])))
    stores.forEach((s, i) => check(s[2], ['stores', i, 2]))
    for (const [name, labels] of Object.entries({
      jobs: jobs.map((j) => j.name),
      items: items.map((it) => it.name),
      stores: stores.map((s) => s[0]),
    })) {
      if (new Set(labels).size !== labels.length)
        ctx.addIssue({ code: 'custom', path: [name], message: '名称重复' })
    }
  })
export function readCatalog(input: unknown) {
  const { jobs, items, stores } = schema.parse(input)
  return {
    items,
    stores,
    requirements: jobs,
    jobs: jobs.map(
      (j) => [j.name, j.attribute, j.titles, j.assignment, j.salary, j.degree, j.skills] as const,
    ),
  }
}
export const defaultCatalog = readCatalog(catalog)
export type Catalog = typeof defaultCatalog
