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

it('月末按月估值和派息，再平衡与定投保留六个月备用金；最后卖出冲清平均成本和尾差', () => {
  const app = createApplication({
    initial: {
      g: life({
        seed: 'c',
        a: 54,
        m: 11,
        job: 3,
        focus: 3,
        skills: Array(14).fill(121),
        cash: 6000000,
      }),
    },
  })
  expect(app.accounts()!.finance).toMatchObject({ w: 11568, living: 2910, net: 8658 })
  const strategy = {
    type: 'strategy',
    amounts: [10000000, 0, 10000000, 0, 0, 0, 0, 0, 0, 0],
    reserve: 6,
    rebalance: true,
  } as const
  expect(app.dispatch({ ...strategy, amounts: [-1] }).applied).toBe(false)
  expect(app.dispatch(strategy).applied).toBe(true)
  expect(
    app.dispatch({ type: 'trade', index: 2, buy: true, amount: 1500000, confirmed: true }).applied,
  ).toBe(true)
  const result = app.dispatch({ type: 'advance', months: 1 }).progress.g!
  expect(result).toMatchObject({ yield: 1125, cash: 17460, debt: 0 })
  expect(result.port[0] + result.port[2]).toBe(1432087 + 4492323)
  expect(Math.abs(result.port[0] - result.port[2])).toBe(0)
  expect(result.basis[2]).toBe(2996162)
  const sale = {
    type: 'trade',
    index: 2,
    buy: false,
    amount: result.port[2],
    confirmed: true,
  } as const
  const final = app.dispatch(sale).progress.g!
  expect([final.port[2], final.basis[2], final.rounding![2], final.realized[2]]).toEqual([
    0, 0, 0, -66788,
  ])
  expect(app.dispatch({ ...strategy, now: true }).applied).toBe(true)
  expect(app.progress().g!.port[2]).toBeGreaterThan(0)
})

it('首店按七成出资合伙，扩编与研发从现金支付，切换店长后限制调整，转让收回折价', () => {
  const g = life({ a: 32 })
  const people = g.people.map((p) => (p.id === 2 ? { ...p, bond: 95, trust: 85, respect: 77 } : p))
  const app = createApplication({ initial: { g: { ...g, people } } })
  expect(app.dispatch({ type: 'store', index: 0, partner: 82 }).applied).toBe(false)
  expect(app.dispatch({ type: 'store', index: 0, partner: 2 }).progress.g).toMatchObject({
    cash: 98600,
    view: 'office',
    biz: { partner: 2, reach: 40, quality: 45 },
  })
  expect(app.dispatch({ type: 'store', index: 0 }).applied).toBe(false)
  for (const [field, value] of [
    ['quality', 53],
    ['staff', 1],
    ['ad', 500],
    ['price', 2],
    ['mode', 2],
  ] as const)
    expect(app.dispatch({ type: 'manage', field, value }).applied).toBe(true)
  expect(app.dispatch({ type: 'manage', field: 'staff', value: 0 }).applied).toBe(false)
  expect(app.progress().g!.cash).toBe(97300)
  const { finance, shop } = app.accounts()!
  expect(shop.net).toBe(finance.biz)
  const month = app.dispatch({ type: 'advance', months: 1 })
  expect(month.progress.g).toMatchObject({
    cash: 97300 + finance.net,
    biz: { total: shop.net },
    debt: 0,
  })
  expect(app.dispatch({ type: 'sellStore' }).progress.g).toMatchObject({
    biz: null,
    cash: 97720 + finance.net,
  })
})

it('别墅、分店、合资与收购按权益计算资产和收益；转让扣除 5% 并释放场景', () => {
  const app = createApplication({ initial: { g: life({ a: 54, cash: 6000000 }) } })
  expect(app.dispatch({ type: 'lifestyle', index: 5 }).applied).toBe(true)
  expect(app.dispatch({ type: 'lifestyle', index: 5 }).applied).toBe(false)
  for (const [index, mode] of [
    [2, 0],
    [4, 2],
    [6, 1],
  ])
    expect(app.dispatch({ type: 'branch', index, mode }).applied).toBe(true)
  expect(app.accounts()).toMatchObject({ equity: 3720000, total: 6000000 })
  expect(app.accounts()!.finance.biz).toBeGreaterThan(0)
  expect(app.progress().g!.cash).toBe(2280000)
  const sell = { type: 'holding', action: 'sell', index: 1, name: '网店 · 分店1' } as const
  expect(app.dispatch(sell).progress.g!.cash).toBe(2289500)
  expect(app.dispatch(sell).applied).toBe(false)
  expect(app.dispatch({ ...sell, index: 0, name: '山景别墅' }).progress.g).toMatchObject({
    cash: 5329500,
    view: 'home',
    flags: { villa: false },
  })
  expect(app.dispatch({ type: 'lifestyle', index: 5 }).applied).toBe(true)
})

it('融资让股不花现金，每年限一次，经营危机可整顿', () => {
  const firm = { kind: 0, stage: 4, name: '家传酱园', rate: 0.006, value: 70000, auto: false }
  const app = createApplication({ initial: { g: life({ cash: 0, holdings: [firm] }) } })
  const grow = { type: 'holding', action: 'expand', index: 0, name: firm.name } as const
  expect(app.dispatch(grow).progress.g).toMatchObject({
    cash: 0,
    holdings: [{ stage: 5, partnerShare: 0.7, value: 100000 }],
  })
  expect(app.dispatch(grow).applied).toBe(false)
  expect(app.dispatch({ ...grow, action: 'manager' }).progress.g!.holdings[0]).toMatchObject({
    auto: true,
  })
  const rescue = createApplication({ initial: { g: life({ holdings: [{ ...firm, crisis: 1 }] }) } })
  expect(rescue.dispatch({ ...grow, action: 'repair' }).progress.g).toMatchObject({
    cash: 94400,
    holdings: [{ crisis: 0 }],
  })
})

it('购房首付三成，出售不冲抵债务，还款时一并冲抵旧债；搬家扣除固定费用与精力', () => {
  const app = createApplication({ initial: { g: life({ cash: 600000 }) } })
  expect(app.accounts()!.housing).toEqual({ price: 385000, down: 115500 })
  expect(app.dispatch({ type: 'housing', buy: true }).progress.g).toMatchObject({
    cash: 484500,
    debt: 269500,
    house: { value: 385000 },
  })
  expect(app.dispatch({ type: 'housing', buy: true }).applied).toBe(false)
  expect(app.dispatch({ type: 'housing', buy: false }).progress.g).toMatchObject({
    cash: 869500,
    debt: 269500,
    house: null,
  })
  expect(app.dispatch({ type: 'repay' }).progress.g).toMatchObject({ cash: 600000, debt: 0 })
  expect(app.dispatch({ type: 'move', city: '上海' }).progress.g).toMatchObject({
    cash: 598800,
    city: '上海',
    energy: 80,
  })
  expect(app.dispatch({ type: 'move', city: '上海' }).applied).toBe(false)
})

it('核对伴侣条件、抚育间隔与收养。达到学龄后可支持志向，未成年不得接班', () => {
  const g = life({ a: 28, cash: 2000000 })
  const single = createApplication({ initial: { g } })
  expect(single.dispatch({ type: 'welcome', kind: '出生' }).applied).toBe(false)
  const app = createApplication({
    initial: {
      g: {
        ...g,
        spouse: 2,
        people: g.people.map((p) => (p.id === 2 ? { ...p, bond: 95, trust: 85, respect: 77 } : p)),
      },
    },
  })
  expect(app.dispatch({ type: 'welcome', kind: '出生' }).progress.g!.people.at(-1)).toMatchObject({
    parent: 2,
    kid: true,
    offset: -28,
  })
  expect(app.dispatch({ type: 'welcome', kind: '出生' }).applied).toBe(false)
  expect(app.dispatch({ type: 'welcome', kind: '重组家庭' }).applied).toBe(false)
  const adopted = app.dispatch({ type: 'welcome', kind: '收养' }).progress.g!
  expect(adopted.people.at(-1)).toMatchObject({ offset: -23 })
  expect(adopted.energy).toBe(60)
  const id = adopted.people.at(-1)!.id
  const year = createApplication({ initial: { g: { ...adopted, a: 29, retired: true } } })
  expect(
    year.dispatch({ type: 'relationship', id, action: 'support' }).progress.g!.people[id].guided,
  ).toBe(true)
  expect(year.dispatch({ type: 'will', heir: 2 }).applied).toBe(false)
  expect(year.dispatch({ type: 'will', heir: id, split: 'prefer', charity: 10 }).applied).toBe(true)
  expect(year.dispatch({ type: 'inherit', id, slot: 2 }).applied).toBe(false)
  expect(year.progress().slot).toBe(1)
})

it('2050 年 5 月传承，重载仍是第二档 32 岁，父母结局与阅历留在原处', async () => {
  const { handover } = await import('./household.mts')
  const sample = handover()
  const original = sample.backup()!
  const id = original.slots[0]!.g.willPlan.heir
  let saved = original
  const storage = {
    async read() {
      return saved
    },
    async write(data: typeof original) {
      saved = data
    },
  }
  const app = createApplication({ storage })
  await app.ready
  expect(app.status()).toBe('saved')
  expect(app.dispatch({ type: 'inherit', id, slot: 1, overwrite: true }).applied).toBe(false)
  expect(app.dispatch({ type: 'inherit', id, slot: 2 }).applied).toBe(true)
  await app.idle()
  const cold = createApplication({ storage })
  await cold.ready
  expect(cold.status()).toBe('saved')
  const { slot, g, meta, forks } = cold.progress()
  expect(slot).toBe(2)
  expect(g).toMatchObject({
    generation: 2,
    born: 2018,
    a: 32,
    m: 4,
    job: 3,
    cash: 5468000,
    ancestors: [{ name: '李夏', part: 5400000 }],
  })
  expect(g!.people[g!.spouse].role).toBe('伴侣')
  expect(forks).toHaveLength(1)
  expect(forks[0].story!.t).toBe('钥匙还在这里')
  expect(meta.xp).toBe(original.meta.xp)
  expect(cold.backup()!.slots[0]!.g.ending).toEqual(original.slots[0]!.g.ending)
})

it('家族跨五代，每次交棒以当月为准，家长、祖辈记录与份额不串档', async () => {
  const { endingAt } = await import('./household.mts')
  let g: Snapshot<Life> = life({ a: 29, m: 8 })
  for (let generation = 2; generation <= 5; generation++) {
    const parents = createApplication({
      initial: {
        g: {
          ...g,
          spouse: 2,
          story: null,
          energy: 100,
          people: g.people.map((p) =>
            p.id === 2 ? { ...p, bond: 95, trust: 85, respect: 77 } : p,
          ),
        },
      },
    })
    const birth = parents.dispatch({ type: 'welcome', kind: '出生' }).progress.g!
    const id = birth.people.at(-1)!.id
    const school = createApplication({
      initial: {
        g: {
          ...birth,
          a: 58,
          cash: 2000000,
          spouse: -1,
          people: birth.people.map((p) => (p.id === id ? { ...p, savings: 65000, path: 78 } : p)),
        },
      },
    })
    const app = endingAt(
      school.dispatch({ type: 'will', heir: id, split: 'prefer', charity: 10 }).progress.g!,
    )
    const next = app.dispatch({ type: 'inherit', id, slot: 2 }).progress.g!
    expect(next).toMatchObject({ generation, a: 29, m: 8, cash: 1865000, born: g.born + 29 })
    expect(next.people[0]).toMatchObject({ gone: true, name: g.name, role: '上一代', offset: 29 })
    expect(next.people[1].role).toBe('家长')
    expect(next.ancestors).toHaveLength(generation - 1)
    expect(next.ancestors.at(-1)!.part).toBe(1800000)
    expect(next.people.every((p, i) => p.id === i)).toBe(true)
    g = next
  }
})

it('退休可交棒四分之一，离世先扣债与伴侣份额，公益款后优先用持股权益抵扣接班人现金', async () => {
  const { handover, endingAt } = await import('./household.mts')
  const base = handover().progress().g!
  const g = {
    ...base,
    done: false,
    ending: undefined,
    spouse: 2,
    flags: { shared: true },
    premarital: 2000000,
    debt: 100000,
    cash: 6000000,
    holdings: [
      {
        name: '合资',
        value: 300000,
        kind: 1,
        stage: 1,
        auto: false,
        partnerShare: 1 / 3,
        rate: 0.007,
      },
    ],
  }
  const app = createApplication({ initial: { g } })
  const op = { type: 'inherit', id: g.willPlan.heir, slot: 2 } as const
  expect(app.dispatch(op).applied).toBe(false)
  expect(app.dispatch({ type: 'retire' }).applied).toBe(true)
  expect(app.family()!.children[0]).toMatchObject({ part: 1125000, charity: 0 })
  expect(app.dispatch(op).progress.g).toMatchObject({ cash: 1093000, holdings: g.holdings })
  const estate = endingAt(g)
  expect(estate.family()!.children[0]).toMatchObject({
    common: 2000000,
    part: 2700000,
    charity: 400000,
  })
  expect(estate.dispatch(op).progress.g).toMatchObject({ cash: 2668000, holdings: g.holdings })
})

it('原专长是医疗时，专科复现采用制造兜底，也可主动指定其他专业', () => {
  const opening = createApplication().dispatch({
    type: 'start',
    hero: { name: '李夏', seed: 'summer', o: 1, f: 1, gift: 0, begin: 18, mode: 1, quest: 2 },
  })
  const g = { ...opening.progress.g!, focus: 6 }
  const story = g.story!
  expect(story.t).toBe('录取的夏天')
  const index = story.choices.findIndex((o) => o.e.edu === 1)
  const op = { type: 'choose', ref: story.ref, index } as const
  const replay = createApplication({ initial: { g } })
  expect(replay.dispatch({ ...op, field: 6 }).applied).toBe(false)
  expect(replay.dispatch(op).progress.g).toMatchObject({ major: 4, edu: 1, grad: 21 })
  expect(
    createApplication({ initial: { g } }).dispatch({ ...op, field: 12 }).progress.g,
  ).toMatchObject({ major: 12, edu: 1, grad: 21 })
})

it('小额高风险品种与动用备用金同样需要确认；技能、年代和退出月份限制同时生效', () => {
  const base = life({ a: 28, cash: 60000 })
  const app = createApplication({ initial: { g: base } })
  const trade = { type: 'trade', index: 5, buy: true, amount: 200 } as const
  expect(app.dispatch({ ...trade, confirmed: true }).reason).toContain('平行年代')
  expect(app.dispatch({ ...trade, index: 8, confirmed: true }).reason).toContain('商贸')
  expect(app.dispatch({ ...trade, index: 9, confirmed: true }).reason).toContain('财会')
  const skilled = createApplication({
    initial: { g: { ...base, mode: 1, skills: Array(14).fill(60) } },
  })
  for (const index of [5, 8, 9]) {
    expect(skilled.dispatch({ ...trade, index }).reason).toContain('确认')
    expect(skilled.dispatch({ ...trade, index, confirmed: true }).applied).toBe(true)
  }
  expect(skilled.dispatch({ ...trade, index: 8, buy: false }).reason).toContain('12 月')
  expect(skilled.dispatch({ ...trade, index: 4 }).applied).toBe(true)
  expect(skilled.dispatch({ ...trade, index: 4, buy: false }).reason).toContain('季末')
  expect(skilled.dispatch({ ...trade, index: 0, amount: 59000 }).reason).toContain('确认')
  expect(skilled.progress().g!.cash).toBe(59200)
})

it('年内扩张失利的支出不能因重试返还，整顿后仍须等到下一年', () => {
  const app = createApplication({ initial: { g: life({ free: 1 }) }, random: () => 0.99 })
  const { progress } = app.dispatch({ type: 'branch', index: 0, mode: 0 })
  const name = progress.g!.holdings[0].name!
  const order = { type: 'holding', index: 0, action: 'expand', name } as const
  expect(app.dispatch(order).progress.g).toMatchObject({ cash: 93680, holdings: [{ crisis: 1 }] })
  expect(app.dispatch(order).applied).toBe(false)
  expect(app.dispatch({ ...order, action: 'repair' }).progress.g).toMatchObject({
    cash: 93360,
    holdings: [{ crisis: 0 }],
  })
  expect(app.dispatch(order).applied).toBe(false)
})

it('单身收养的子女也计入精简进度', () => {
  const app = createApplication({ initial: { g: life({ a: 35 }) } })
  const result = app.dispatch({ type: 'welcome', kind: '收养' }, 'summary')
  expect(result.progress).toMatchObject({ spouse: -1, children: 1 })
  expect(app.family()!.children).toHaveLength(1)
})

it('重排物件、行业和店铺后仍能按原编号购买电脑、制造业入职和开早点摊', async () => {
  const { catalog } = await import('../src/content/catalog')
  const changed = structuredClone(catalog)
  changed.jobs.reverse()
  changed.items.reverse()
  changed.stores.reverse()
  const app = createApplication({ catalog: changed, initial: { g: life() } })
  expect(app.view.items[2].name).toBe('家用电脑')
  expect(app.dispatch({ type: 'item', index: 2 }).progress.g!.cash).toBe(96100)
  expect(app.career()!.offers[4].name).toBe('制造')
  expect(app.dispatch({ type: 'job', index: 4 }).applied).toBe(true)
  expect(app.dispatch({ type: 'store', index: 0 }).progress.g!.cash).toBe(94100)
  expect(app.view.stores[0][0]).toBe('早点摊')
  expect(() =>
    createApplication({
      catalog: { ...changed, items: [...changed.items, { ...changed.items[0], name: '复制品' }] },
    }),
  ).toThrow()
})

it('35 岁从配置扩充行业、便携收音机与店铺，购买入职后整份备份能导入并重载', async () => {
  const { catalog } = await import('../src/content/catalog')
  const custom = structuredClone(catalog)
  custom.items.push({ ...custom.items[0], id: 8, name: '便携收音机' })
  custom.jobs.push({ ...custom.jobs[4], id: 14, name: '钟表制作' })
  custom.stores.push({ ...custom.stores[0], id: 9, name: '修表店', job: 14 })
  const app = createApplication({ catalog: custom })
  const hero = { name: '刘洋', seed: 'job0', o: 0, f: 0, gift: 1, quest: 2, begin: 35, mode: 0 }
  expect(app.dispatch({ type: 'start', hero }).applied).toBe(true)
  expect(app.dispatch({ type: 'item', index: 8 }).applied).toBe(true)
  expect(app.dispatch({ type: 'job', index: 14 }).applied).toBe(true)
  expect(app.dispatch({ type: 'store', index: 9 }).applied).toBe(true)
  const json = JSON.stringify(app.backup())
  // 导出和导入之间新增条目移至开头，引用仍应指向原物件、行业和店铺。
  const reordered = {
    ...custom,
    jobs: custom.jobs.toReversed(),
    items: custom.items.toReversed(),
    stores: custom.stores.toReversed(),
  }
  const restored = createApplication({ catalog: reordered })
  const preview = restored.dispatch({ type: 'previewImport', json })
  expect(preview.applied).toBe(true)
  expect(restored.dispatch({ type: 'import', token: preview.preview!.token }).applied).toBe(true)
  expect(restored.view.items[8].name).toBe('便携收音机')
  expect(restored.career()!.offers[14].name).toBe('钟表制作')
  expect(restored.view.stores[9][0]).toBe('修表店')
  const cold = createApplication({
    catalog: custom,
    storage: {
      async read() {
        return restored.backup()
      },
      async write() {},
    },
  })
  await cold.ready
  expect(cold.progress().g).toMatchObject({ job: 14, items: [8], biz: { kind: 9 } })
  expect(cold.backup()).toEqual(JSON.parse(json))
  expect(createApplication().dispatch({ type: 'previewImport', json }).applied).toBe(false)
})

it('投资与扩张预览按当前现金、年份和阶段给出实际报价与拒绝原因', () => {
  const app = createApplication({ initial: { g: life({ cash: 4000 }) } })
  const deals = app.accounts()!.branches[0]
  expect(deals.map((q) => q.price)).toEqual([4000, 36000, 10000])
  const bid = { type: 'branch', index: 0, mode: 1 } as const
  expect(deals[1].reason).toBe('资金不足')
  expect(app.dispatch(bid).reason).toBe(deals[1].reason)
  expect(app.dispatch({ ...bid, mode: 0 }).progress.g!.cash).toBe(0)
  const offer = app.accounts()!.holdings[0]
  expect(offer).toMatchObject({ fee: 2320, expand: '资金不足' })
  expect(
    app.dispatch({ type: 'holding', index: 0, name: '早点摊 · 分店1', action: 'expand' }).reason,
  ).toBe(offer.expand)
})

it('预览买入后先购置电脑，确认时余额不足的旧订单不会再扣款，重新报价与实际结算一致', () => {
  const app = createApplication({ initial: { g: life({ a: 35, cash: 100000 }) } })
  const order = { type: 'trade', index: 0, buy: true, amount: 100000, confirmed: true } as const
  expect(app.quote(order)).toMatchObject({ reason: null, cash: 0, confirm: true })
  expect(app.dispatch({ type: 'item', index: 2 }).applied).toBe(true)
  const before = app.backup()
  const stale = app.dispatch(order)
  expect(stale.applied).toBe(false)
  expect(stale.reason).toContain('96,100')
  expect(app.backup()).toEqual(before)

  const available = { ...order, amount: 96100 }
  const price = app.quote(available)
  expect(price).toMatchObject({ reason: null, cash: 0, value: 96100, cost: 96100 })
  const trade = app.dispatch(available)
  expect(trade.applied).toBe(true)
  const g = trade.progress.g!
  expect(price).toMatchObject({ cash: g.cash, value: g.port[0], cost: g.basis[0] })
})
