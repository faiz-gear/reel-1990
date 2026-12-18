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
