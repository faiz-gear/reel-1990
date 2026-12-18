import { expect, it } from 'vitest'
import { createApplication } from '../src/core/application'
import type { Life, Snapshot } from '../src/core/model'

function life(fields: Partial<Snapshot<Life>> = {}) {
  const hero = {
    name: '刘洋',
    seed: 'job0',
    o: 0,
    f: 0,
    gift: 1,
    quest: 2,
    begin: 0,
    mode: 0,
    approach: 1,
    danger: 1,
    free: 0,
    challenge: 0,
  }
  const { progress } = createApplication({ now: () => 77 }).dispatch({ type: 'start', hero })
  return {
    ...progress.g!,
    a: 23,
    edu: 2,
    grad: 22,
    major: 3,
    story: null,
    season: [],
    cash: 100000,
    ...fields,
  }
}

it('本科计算机毕业，跨专业进修财会并通过账务考核才可转岗', () => {
  const app = createApplication({ initial: { g: life({ skills: Array(14).fill(60) }) } })
  expect(app.dispatch({ type: 'job', index: 3 }).progress.g).toMatchObject({ job: 3, focus: 3 })
  expect(app.dispatch({ type: 'job', index: 6 }).reason).toContain('五年制')
  expect(app.dispatch({ type: 'job', index: 12 }).reason).toContain('账务实操')
  expect(app.dispatch({ type: 'exam', index: 12, answer: 1 }).progress.g).toMatchObject({
    energy: 80,
    job: 3,
  })
  expect(app.dispatch({ type: 'job', index: 12 }).applied).toBe(false)
  expect(app.dispatch({ type: 'exam', index: 12, answer: 0 }).progress.g).toMatchObject({
    energy: 60,
    flags: { exam12: true },
  })
  expect(app.dispatch({ type: 'exam', index: 12, answer: 0 }).applied).toBe(false)
  expect(app.dispatch({ type: 'job', index: 12 }).progress.g).toMatchObject({
    job: 12,
    energy: 60,
    level: 0,
    xp: 0,
    focus: 12,
  })
})

const wages = [3582, 3306, 3788, 6271, 3444, 3272, 4752, 3375, 3513, 3857, 3719, 3065, 4270, 3857]
const requirements = [32, 16, 0, 16, 0, 0, 32, 16, 16, 12, 16, 6, 32, 16]
it.each(wages.map((pay, index) => ({ index, pay })))(
  '第 $index 行业展示的门槛、入职起薪、晋升和退休结算一致',
  ({ index, pay }) => {
    const g = life({
      skills: Array(14).fill(100),
      major: index,
      edu: index === 6 ? 3 : 2,
      grad: index === 6 ? 23 : 22,
      plan: [10, 20, 5, 30, 15, 20],
      track: 1,
      trackXP: 4,
    })
    const app = createApplication({ initial: { g } })
    const offer = app.career()!.offers[index]
    expect(offer.points).toBe(requirements[index])
    if (requirements[index] > 0) {
      const beginner = createApplication({
        initial: { g: { ...g, skills: Array(14).fill(requirements[index] - 1) } },
      })
      expect(beginner.dispatch({ type: 'job', index }).applied).toBe(false)
      expect(beginner.career()!.offers[index].missing.length).toBeGreaterThan(0)
    }
    if ([0, 10, 12].includes(index))
      expect(app.dispatch({ type: 'exam', index, answer: 0 }).applied).toBe(true)
    expect(app.career()!.offers[index]).toMatchObject({ salary: pay, ok: true })
    const hired = app.dispatch({ type: 'job', index })
    expect(hired.applied).toBe(true)
    expect(app.career()!.wage).toBe(pay)
    expect(app.dispatch({ type: 'promote' }).applied).toBe(false)
    const senior = createApplication({ initial: { g: { ...hired.progress.g!, a: 60, xp: 330 } } })
    for (let level = 1; level <= 3; level++)
      expect(senior.dispatch({ type: 'promote' }).progress.g!.level).toBe(level)
    expect(senior.dispatch({ type: 'promote' }).applied).toBe(false)
    const last = senior.career()!.wage
    expect(senior.dispatch({ type: 'retire' }).progress.g).toMatchObject({
      retired: true,
      pension: Math.round(last * 0.48),
    })
    expect(senior.dispatch({ type: 'job', index }).progress.g).toMatchObject({
      level: 0,
      retired: false,
    })
  },
)

it('填报志愿须走临床专线，在读期间不能受聘，毕业后可接受委托及离职', () => {
  const g = life({
    a: 18,
    story: {
      t: '录取的夏天',
      ref: 'summer',
      b: '',
      choices: [
        { l: '高职专科', e: { edu: 1 }, desc: '' },
        { l: '临床医学', e: { edu: 3 }, desc: '' },
      ],
    },
  })
  const app = createApplication({ initial: { g } })
  expect(app.dispatch({ type: 'choose', ref: 'summer', index: 0, field: 6 }).reason).toContain(
    '医学',
  )
  expect(app.dispatch({ type: 'choose', ref: 'summer', index: 1 }).progress.g).toMatchObject({
    major: 6,
    edu: 3,
    grad: 23,
  })
  expect(app.dispatch({ type: 'job', index: 4 }).reason).toContain('毕业')
  const grown = createApplication({ initial: { g: life({ job: 4 }) } })
  expect(grown.dispatch({ type: 'work' }).progress.g).toMatchObject({
    energy: 75,
    xp: expect.any(Number),
  })
  expect(grown.progress().g!.xp).toBeGreaterThan(0)
  expect(grown.dispatch({ type: 'job', index: -1 }).progress.g).toMatchObject({
    job: -1,
    level: 0,
    xp: 0,
  })
  expect(grown.dispatch({ type: 'work' }).applied).toBe(false)
})

const commissions = [
  '未通过的重复实验',
  '净值跌破警戒线',
  '镜头外的人',
  '上线后的第一个夜晚',
  '最后一站校车',
  '故事里的人来信',
  '收成太好了',
  '照护者的假日',
  '两地的邀请函',
  '装满车票的纸袋',
  '新楼图纸的一角',
  '大雪封路的除夕',
]
it.each(commissions.map((title, index) => ({ title, index })))(
  '第二身份完成四阶段，恢复后只出现一次「$title」，三个选项均可结算',
  async ({ title, index }) => {
    const app = createApplication({ initial: { g: life({ a: 42, skills: Array(14).fill(98) }) } })
    for (let i = 0; i < ([8, 10].includes(index) ? 5 : 4); i++)
      expect(app.dispatch({ type: 'project', index }).applied).toBe(true)
    expect(app.progress().g!.habits[index]).toBe(4)
    expect(app.dispatch({ type: 'advance', months: 1 }).progress.g!.story).toBeNull()
    const cold = createApplication({
      storage: {
        async read() {
          return app.backup()
        },
        async write() {},
      },
    })
    await cold.ready
    expect(cold.status()).toBe('saved')
    const { progress } = cold.dispatch({ type: 'advance', months: 1 })
    const s = progress.g!.story!
    expect(s).toMatchObject({ t: title, project: index })
    for (const answer of [0, 1, 2]) {
      const route = createApplication({ initial: progress })
      const choose = { type: 'choose', index: answer, ref: s.ref } as const
      expect(route.dispatch(choose).applied).toBe(true)
      expect(route.dispatch(choose).applied).toBe(false)
      expect(route.progress().g!.result?.story).toBe(title)
      expect(route.progress().g!.agenda.some((q) => q.story?.project === index)).toBe(false)
    }
  },
)

it('添置物件按年龄和现金校验，购买后次年精力与专业技能按配置生效', () => {
  const app = createApplication({ initial: { g: life({ a: 6, m: 11, cash: 500 }) } })
  expect(app.dispatch({ type: 'item', index: 2 }).applied).toBe(false)
  expect(app.dispatch({ type: 'item', index: 1 }).progress.g).toMatchObject({
    cash: 260,
    items: [1],
  })
  expect(app.dispatch({ type: 'item', index: 1 }).applied).toBe(false)
  expect(app.dispatch({ type: 'item', index: 0 }).progress.g).toMatchObject({
    cash: 225,
    items: [1, 0],
  })
  expect(app.dispatch({ type: 'advance', months: 1 }).progress.g).toMatchObject({ energy: 110 })
})

it('物件与职业配置可以直接修改价格、加成与入行门槛，错误引用和无效效果会被拒绝', async () => {
  const { catalog } = await import('../src/content/catalog')
  const custom = structuredClone(catalog)
  custom.items[1].energy = 15
  custom.items[1].price = 160
  custom.jobs[3].points = 40
  const app = createApplication({ catalog: custom, initial: { g: life({ m: 11 }) } })
  expect(app.career()!.offers[3].points).toBe(40)
  expect(app.dispatch({ type: 'item', index: 1 }).progress.g!.cash).toBe(99840)
  expect(app.dispatch({ type: 'advance', months: 1 }).progress.g!.energy).toBe(115)
  expect(() =>
    createApplication({
      catalog: { ...custom, items: [...custom.items, { ...custom.items[1], skills: [14] }] },
    }),
  ).toThrow()
  expect(() =>
    createApplication({ catalog: { ...custom, items: [{ ...custom.items[0], cash: 100 }] } }),
  ).toThrow()
  expect(() =>
    createApplication({
      catalog: { ...custom, jobs: custom.jobs.map((job) => ({ ...job, attribute: 'err' })) },
    }),
  ).toThrow()
})

it('54 岁赴宴后，买入 200 万再卖出四分之一，预览与实际持仓成本一致', () => {
  const mail = { type: 'wedding', at: 24528, due: 24531, id: 2 } as const
  const app = createApplication({
    initial: {
      g: life({
        a: 54,
        cash: 6000000,
        mail: [mail],
        job: 3,
        focus: 3,
        skills: Array(14).fill(120),
      }),
    },
  })
  expect(app.dispatch({ type: 'reply', mail, index: 0 }).progress.g).toMatchObject({
    cash: 5999320,
  })
  const buy = { type: 'trade', index: 2, buy: true, amount: 2000000 } as const
  const before = app.progress()
  for (const amount of [0, -4, 1.2, Infinity, NaN, 6000000]) {
    expect(app.dispatch({ ...buy, amount, confirmed: true }).applied).toBe(false)
  }
  expect(app.quote(buy)).toMatchObject({
    cash: 3999320,
    value: 2000000,
    cost: 2000000,
    confirm: true,
  })
  expect(app.dispatch(buy).reason).toContain('确认')
  expect(app.progress()).toEqual(before)
  expect(app.dispatch({ ...buy, confirmed: true }).applied).toBe(true)
  const sell = { ...buy, buy: false, amount: 500000 }
  expect(app.quote(sell)).toMatchObject({
    cash: 4499320,
    value: 1500000,
    cost: 1500000,
    profit: 0,
    confirm: true,
  })
  const g = app.dispatch({ ...sell, confirmed: true }).progress.g!
  expect([g.cash, g.port[2], g.basis[2]]).toEqual([4499320, 1500000, 1500000])
})
