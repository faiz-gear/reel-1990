import { z } from 'zod'
import { catalog } from '../content/catalog.ts'
const text = z.string().trim().min(1)
const value = z.int().nonnegative()
const skill = value.max(250)
const job = z.strictObject({
  id: value,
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
  id: value,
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
const store = z.strictObject({
  id: value,
  name: text,
  price: value.positive(),
  job: value,
  rent: value,
  sales: value,
  age: value.min(18),
})
function indexed<T extends z.ZodType<{ id: number; name: string }>>(entry: T, min: number) {
  return z
    .array(entry)
    .min(min)
    .transform((rows) => rows.sort((a, b) => a.id - b.id))
    .refine((rows) => rows.every((row, i) => row.id === i), '编号必须唯一且从 0 连续分配')
    .refine((rows) => new Set(rows.map((row) => row.name)).size === rows.length, '名称重复')
}
const schema = z
  .strictObject({
    jobs: indexed(job, 14),
    items: indexed(item, 8),
    stores: indexed(store, 9),
  })
  .superRefine(({ jobs, items, stores }, ctx) => {
    function check(ref: number, path: (string | number)[]) {
      if (!jobs[ref]) ctx.addIssue({ code: 'custom', path, message: '无效的职业编号 ' + ref })
    }
    items.forEach((it, i) => it.skills?.forEach((id) => check(id, ['items', i, 'skills'])))
    stores.forEach((s, i) => check(s.job, ['stores', i, 'job']))
  })
export function readCatalog(input: unknown) {
  const { jobs, items, stores } = schema.parse(input)
  return {
    items,
    stores: stores.map(
      ({ name, price, job, rent, sales, age }) => [name, price, job, rent, sales, age] as const,
    ),
    requirements: jobs,
    jobs: jobs.map(
      (j) => [j.name, j.attribute, j.titles, j.assignment, j.salary, j.degree, j.skills] as const,
    ),
  }
}
export const defaultCatalog = readCatalog(catalog)
export type Catalog = typeof defaultCatalog
