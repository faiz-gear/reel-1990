import { plots } from '../src/content/plots'
import { expect, it } from 'vitest'
import { createApplication } from '../src/core/application'
import type { Life, Snapshot } from '../src/core/model'

function fixture(seed: string, patch: Partial<Snapshot<Life>> = {}) {
  const hero = {
    name: '刘洋',
    f: 0,
    seed,
    o: 0,
    gift: 1,
    quest: 2,
    begin: 0,
    memory: 0,
    mode: 0,
    approach: 1,
    danger: 1,
    free: 0,
    challenge: 0,
  }
  const app = createApplication({ now: () => 42 })
  const { progress } = app.dispatch({ type: 'start', hero })
  return { ...progress, g: { ...progress.g!, story: null, season: [], ...patch } }
}

it('只接受六项、总计 100 的生活计划和有效专长', () => {
  const initial = fixture('plan', { a: 10 })
  const app = createApplication({ initial })
  const parts = [10, 50, 0, 10, 10, 20]
  const plan = { type: 'plan', parts, focus: 3 } as const
  for (const invalid of [
    { parts: [100] },
    { parts: [10, 50, 0, 10, 10, 21] },
    { parts: [-10, 70, 0, 10, 10, 20] },
    { parts: [10.5, 49.5, 0, 10, 10, 20] },
    { focus: 14 },
  ]) {
    const result = app.dispatch({ ...plan, ...invalid })
    expect(result.applied).toBe(false)
    expect(result.reason).toMatch(/计划|专长/)
    expect(result.progress).toEqual(initial)
  }
  const result = app.dispatch(plan)
  expect(result.applied).toBe(true)
  parts.fill(0)
  expect(app.progress().g).toMatchObject({ plan: [10, 50, 0, 10, 10, 20], focus: 3 })
})

it('重新打开已保存的计划按专长成长，手动与自动推进到下一年得到同一回顾', () => {
  const initial = fixture('plan', { a: 10, m: 10 })
  const app = createApplication({ initial })
  const parts = [10, 50, 0, 10, 10, 20]
  const saved = app.dispatch({ type: 'plan', parts, focus: 3 }).progress
  const advance = { type: 'advance', months: 2 } as const
  const manual = app.dispatch(advance)
  expect(manual).toMatchObject({
    applied: true,
    progress: { g: { a: 11, m: 0, review: { focus: 3, months: 2, plan: [{ parts, months: 2 }] } } },
  })
  expect(manual.progress.g!.skills[3]).toBeGreaterThan(initial.g.skills[3])
  const resumed = createApplication({ initial: saved })
  const auto = resumed.dispatch({ ...advance, auto: true })
  expect(auto.progress).toEqual(manual.progress)
  const step = createApplication({ initial: saved })
  const once = step.dispatch({ ...advance, months: 1 }).progress.g!
  const twice = step.dispatch({ ...advance, months: 1 }).progress.g!
  expect(once.review!.focusGain + twice.review!.focusGain).toBeCloseTo(
    manual.progress.g!.review!.focusGain,
  )
  expect(twice).toMatchObject({
    a: 11,
    m: 0,
    cash: manual.progress.g!.cash,
    mail: manual.progress.g!.mail,
    skills: manual.progress.g!.skills,
  })
})

const sample = {
  id: 9001,
  kind: 'life',
  min: 18,
  max: 50,
  t: '阅览室的一天',
  b: '孩子们在找书。',
  options: ['帮忙找书 m3 r7', '借书回家 j5'],
  follow: false,
}
it('只配置一条普通事件即可按年龄触发并学习专长', () => {
  const initial = fixture('cat0', { a: 26, m: 1, season: [2], cash: 4000, lastTurn: 24192 })
  const app = createApplication({ initial, content: [sample] })
  const { progress } = app.dispatch({ type: 'advance', months: 1 })
  expect(progress.g!.story).toMatchObject({ node: 9001, t: '阅览室的一天' })
  const resumed = createApplication({ content: [sample] })
  const preview = resumed.dispatch({ type: 'previewImport', json: JSON.stringify(app.backup()) })
  expect(preview.applied).toBe(true)
  expect(resumed.dispatch({ type: 'import', token: preview.preview!.token }).applied).toBe(true)
  const read = resumed.dispatch({ type: 'choose', index: 0, ref: progress.g!.story!.ref })
  expect(read.progress.g!.skills[3]).toBeGreaterThan(initial.g.skills[3])
  const young = createApplication({ initial: { g: { ...initial.g, a: 10 } }, content: [sample] })
  expect(young.dispatch({ type: 'advance', months: 1 }).progress.g!.story).toBeNull()
})

it('发现重复剧情编号、没有对应后续的剧情和非法效果，并定位到配置中的字段', () => {
  for (const [bad, field] of [
    [{ ...sample }, 'id'],
    [{ ...sample, id: 9002, after: 9009 }, 'after'],
    [{ ...sample, id: 9002, follow: true }, 'follow'],
    ...['cNaN', '!fame', 'F99', 'P9', 'T-1', 'm14', '@火星', '%void', '~4', 'foo'].map(
      (token) =>
        [{ ...sample, id: 9002, options: ['第一项 r7', '第二项 ' + token] }, 'options'] as const,
    ),
  ] as const) {
    expect(() => createApplication({ content: [sample, bad] })).toThrow(
      new RegExp('1[\\s\\S]*' + field),
    )
  }
})

it('原有 296 个节点、55 条后续和 30 个奇遇保留，楼下的流浪猫改名重排后仍寄来猫爪印', () => {
  expect(plots).toHaveLength(296)
  expect(plots.filter((p) => p.after)).toHaveLength(55)
  expect(plots.filter((p) => p.kind === 'fortune')).toHaveLength(30)
  const cat = plots.find((n) => n.t === '楼下的流浪猫')!
  const paw = plots.find((n) => n.t === '寄来的猫爪印')!
  const initial = fixture('cat0', { a: 26, m: 1, season: [2], cash: 4000, lastTurn: 24192 })
  const app = createApplication({ initial, content: [cat, paw] })
  const first = app.dispatch({ type: 'advance', months: 1 }).progress
  expect(first.g!.story?.t).toBe('楼下的流浪猫')
  const choice = { type: 'choose', ref: first.g!.story!.ref, index: 1 } as const
  const chosen = app.dispatch(choice).progress
  const content = [...plots]
    .reverse()
    .map((n) => (n.id === cat.id ? { ...n, t: '雨中的流浪猫' } : n))
  const resumed = createApplication({
    initial: { ...chosen, g: { ...chosen.g!, a: 28, m: 9, season: [] } },
    content,
  })
  const due = resumed.dispatch({ type: 'advance', months: 1 }).progress.g!
  expect(due.story).toMatchObject({ node: 153, t: '寄来的猫爪印' })
  expect(due.story!.b).toContain('拍一组领养照')
  expect(due.agenda).toHaveLength(0)
  const again = createApplication({
    initial,
    content: content.filter((n) => n.id === cat.id || n.id === paw.id),
  })
  const renamed = again.dispatch({ type: 'advance', months: 1 }).progress
  expect(renamed.g!.story!.ref).toEqual(first.g!.story!.ref)
  expect(renamed.g!.past).toEqual(first.g!.past)
  const complete = (progress: typeof first, book?: Record<string, readonly string[]>) => {
    const finished = createApplication({
      initial: {
        g: { ...progress.g!, a: 114, m: 11, story: null },
        meta: { ...progress.meta, book },
      },
    })
    return finished.dispatch({ type: 'advance', months: 1 }).progress.meta
  }
  const book = complete(first).book!
  const next = complete(renamed, book)
  expect(next.book!.故事).toEqual(book.故事)
})

const invitation = { type: 'wedding', at: 24204, due: 24207, id: 2 } as const
it('赴宴扣掉 680 元并安排同一个人的后续，不重复扣钱或打断正在处理的剧情', () => {
  const { g } = fixture('letter0', { a: 27, cash: 60000, mail: [invitation] })
  const story = { t: '待决定', b: '', ref: 'pending', choices: [{ l: '决定', desc: '', e: {} }] }
  const app = createApplication({ initial: { g: { ...g, story } } })
  const reply = { type: 'reply', mail: invitation, index: 0 } as const
  const result = app.dispatch(reply)
  expect(result).toMatchObject({
    applied: true,
    progress: {
      g: {
        cash: 59320,
        story,
        agenda: [{ type: 'album', id: 2, at: 24219 }],
        mail: [],
      },
    },
  })
  expect(app.dispatch(reply)).toMatchObject({ applied: false, progress: result.progress })
})

it('从尚未到期的承诺恢复，跨年和多项到期重合时只发一次来信', () => {
  const wedding = { ...invitation, at: 24215, due: 24218 }
  const app = createApplication({
    initial: fixture('letter0', { a: 27, m: 11, cash: 60000, mail: [wedding] }),
  })
  const frozen = app.dispatch({ type: 'reply', mail: wedding, index: 3 }).progress
  expect(frozen.g!.promises).toEqual([{ id: 2, at: 24216 }])
  const continued = createApplication({ initial: frozen })
  const promised = continued.dispatch({ type: 'advance', months: 1 }).progress
  expect(promised).toEqual(app.dispatch({ type: 'advance', months: 1 }).progress)
  expect(promised.g!.promises).toHaveLength(0)
  const mail = promised.g!.mail.find((m) => m.type === 'promise')!
  expect(mail).toMatchObject({ id: 2, at: 24216, due: 24218 })
  const kept = continued.dispatch({ type: 'reply', mail, index: 0 })
  expect(kept.progress.g!.archive[0].text).toMatch(/按约定见面/)
  expect(kept.progress.g!.people[2].bond).toBeGreaterThan(promised.g!.people[2].bond)
  expect(kept.progress.g!.energy).toBe(promised.g!.energy - 10)
  expect(continued.dispatch({ type: 'reply', mail, index: 0 }).applied).toBe(false)
})

it('本月到期的承诺阻止自动推进，确认稍后处理后下个月只记一次失约', () => {
  const app = createApplication({
    initial: fixture('letter0', { a: 27, cash: 60000, mail: [invitation] }),
  })
  const reply = app.dispatch({ type: 'reply', mail: invitation, index: 3 })
  expect(reply.applied).toBe(true)
  const pending = app.dispatch({ type: 'advance', auto: true, months: 12 }).progress.g!
  expect(pending).toMatchObject({ m: 2, mail: [{ type: 'promise', id: 2, due: 24207 }] })
  const mail = pending.mail[0]
  expect(app.dispatch({ type: 'advance', months: 1, auto: true }).applied).toBe(false)
  expect(app.dispatch({ type: 'advance', months: 1 }).applied).toBe(false)
  expect(app.dispatch({ type: 'postponeMail', mail }).applied).toBe(true)
  expect(app.dispatch({ type: 'advance', months: 1 }).progress.g!.mail).toHaveLength(1)
  const missed = app.dispatch({ type: 'advance', months: 1 }).progress
  expect(missed.g!.people[2].clash).toBe(pending.people[2].clash + 2)
  expect(missed.g!.people[2].bond).toBeLessThan(pending.people[2].bond)
  expect(missed.g!.missed).toEqual(['约好的事'])
  expect(app.dispatch({ type: 'reply', mail, index: 0 }).progress).toEqual(missed)
})

it.each(['letter0', 'letter2'])(
  '借款到期按原人物的信任如约归还或逾期，恢复后资金只动一次 · %s',
  (seed) => {
    const app = createApplication({
      initial: fixture(seed, { a: 27, cash: 60000, mail: [invitation] }),
    })
    app.dispatch({ type: 'reply', mail: invitation, index: 3 })
    const promise = app.dispatch({ type: 'advance', months: 1 }).progress.g!.mail[0]
    const kept = app.dispatch({ type: 'reply', mail: promise, index: 0 }).progress
    const loan = { type: 'loan', id: 2, at: 24205, due: 24207 } as const
    const lender = createApplication({ initial: { g: { ...kept.g!, mail: [loan] } } })
    const lent = lender.dispatch({ type: 'reply', mail: loan, index: 0 }).progress.g!
    expect(lent.cash).toBe(kept.g!.cash - 20000)
    expect(lent.people[2].loan).toBe(20000)
    expect(lent.agenda).toEqual([{ at: 24217, id: 2, type: 'repay' }])
    const month = fixture(seed, { ...lent, a: 28, m: 0 })
    const before = createApplication({ initial: { g: { ...month.g, agenda: [] } } }).dispatch({
      type: 'advance',
      months: 1,
    }).progress.g!
    const after = createApplication({ initial: month }).dispatch({ type: 'advance', months: 1 })
      .progress.g!
    expect(after.people[2].loan).toBe(0)
    expect(after.agenda).toHaveLength(0)
    if (seed === 'letter0') {
      expect(after.log.at(-1)!.t).toBe('借条上的日期')
      expect(after.cash).toBe(before.cash + 20000)
      expect(after.people[2].bond).toBeGreaterThan(before.people[2].bond)
    } else {
      expect(after.cash).toBe(before.cash)
      expect(after.story!.t).toBe('没能兑现的借条')
      const resumed = createApplication({ initial: { g: after } })
      const choice = { type: 'choose', ref: after.story!.ref, index: 0 } as const
      const paid = resumed.dispatch(choice).progress
      expect(paid.g!.cash).toBe(before.cash + 4000)
      expect(resumed.dispatch(choice).progress).toEqual(paid)
    }
  },
)

it('同月有多个待办时，跨年剧情完成后立即呈现到期的决定', () => {
  const due = { at: 24216, type: 'album', id: 2 } as const
  const app = createApplication({
    initial: fixture('letter0', { a: 27, m: 11, cash: 60000, agenda: [due] }),
  })
  const jan = app.dispatch({ type: 'advance', months: 1 }).progress.g!
  expect(jan.story!.t).not.toBe('那张合影的底片')
  const next = app.dispatch({ type: 'choose', ref: jan.story!.ref, index: 0 }).progress.g!
  expect(next.story).toMatchObject({ t: '那张合影的底片' })
  expect(next.m).toBe(0)
  expect(next.agenda).not.toContainEqual(due)
})

const incidentSeeds = [
  810, 1675, 1054, 866, 685, 1672, 2618, 1126, 2760, 1824, 159, 804, 1624, 1761,
]
function patient(i: number) {
  return fixture('med' + incidentSeeds[i], { a: 60, job: 4, cash: 0, flags: { unpaid: 24602 } })
}
for (const [index, therapy] of ['medLeave', 'medOut', 'medKin'].entries()) {
  it.each(incidentSeeds.map((_, i) => i))(
    '第 %i 类病情或事故，零现金用 ' + therapy + ' 记账，疗程结束只归档一次',
    (i) => {
      const app = createApplication({ initial: patient(i) })
      const start = app.dispatch({ type: 'advance', months: 1 }).progress.g!
      expect(start).toMatchObject({ condition: { i, waiting: true }, cash: 0 })
      const story = start.story!
      expect(story.choices).toHaveLength(3)
      const pay = { type: 'choose', ref: story.ref, index } as const
      const treated = app.dispatch(pay).progress
      const g = treated.g!
      expect(g.condition).toMatchObject({ therapy, waiting: false })
      expect(g.debt).toBeGreaterThan(start.debt)
      expect(g.debt - start.debt).toBe(story.choices[index].e.bill)
      expect(app.dispatch(pay).progress).toEqual(treated)
      const months = g.condition!.months
      const halfway = app.dispatch({
        type: 'advance',
        months: Math.max(1, Math.floor(months / 2)),
      }).progress
      if (halfway.g!.condition) {
        const remaining = { type: 'advance', months: halfway.g!.condition.months } as const
        const resumed = createApplication({ initial: JSON.parse(JSON.stringify(halfway)) })
        const full = app.dispatch(remaining).progress
        expect(JSON.stringify(resumed.dispatch(remaining).progress)).toBe(JSON.stringify(full))
      }
      expect(app.progress().g!.condition).toBeNull()
      expect(app.progress().g!.records).toHaveLength(1)
    },
  )
}

it('社区体检每年仅扣 10 精力一次，精力不足不记已完成，投保后发生的病情获赔', () => {
  const initial = patient(3)
  const exhausted = createApplication({ initial: { g: { ...initial.g, energy: 9 } } })
  expect(exhausted.dispatch({ type: 'screen' })).toMatchObject({
    applied: false,
    reason: expect.stringMatching(/精力/),
  })
  expect(exhausted.progress().g!.screened).toBeUndefined()
  const app = createApplication({ initial })
  const checked = app.dispatch({ type: 'screen' })
  expect(checked).toMatchObject({
    applied: true,
    progress: { g: { screened: 2050, energy: initial.g.energy - 10 } },
  })
  expect(app.dispatch({ type: 'screen' })).toMatchObject({
    applied: false,
    progress: checked.progress,
  })
  const insured = app.dispatch({ type: 'insurance', enabled: true })
  expect(insured.progress.g).toMatchObject({ coverage: 180, insurance: 1 })
  const g = app.dispatch({ type: 'advance', months: 1 }).progress.g!
  const choice = g.story!.choices[0]
  const treated = app.dispatch({ type: 'choose', ref: g.story!.ref, index: 0 })
  expect(treated.progress.g!.claims).toBe(choice.e.bill! * 3)
})

it('发病后新加入的保障不追溯赔付，腰背旧伤可以继续康复训练', () => {
  const app = createApplication({ initial: patient(5) })
  const { story } = app.dispatch({ type: 'advance', months: 1 }).progress.g!
  app.dispatch({ type: 'insurance', enabled: true })
  const started = app.dispatch({ type: 'choose', ref: story!.ref, index: 2 }).progress.g!
  expect(started.claims).toBe(0)
  const treated = app.dispatch({ type: 'advance', months: started.condition!.months }).progress.g!
  expect(treated.scars).toEqual(['腰背旧伤'])
  const recovery = app.dispatch({ type: 'rehab', scar: '腰背旧伤' })
  expect(recovery.progress.g!.energy).toBe(treated.energy - 15)
  expect(recovery.progress.g!.log.at(-1)?.t).toBe('康复训练')
})

it('标星联系人触发优先提醒，来信与人物记录只在确认后发生变化', () => {
  const app = createApplication({
    initial: fixture('letter0', { a: 27, cash: 60000, mail: [invitation] }),
  })
  const star = app.dispatch({ type: 'relationship', id: 2, action: 'star' })
  expect(star.progress.g!.people[2].star).toBe(true)
  expect(star.progress.g!.mail).toEqual([invitation])
  expect(app.dispatch({ type: 'advance', months: 1, auto: true })).toMatchObject({
    applied: false,
    progress: star.progress,
  })
  const chat = app.dispatch({ type: 'relationship', id: 2, action: 'chat' })
  expect(chat.progress.g!.energy).toBe(star.progress.g!.energy - 15)
  expect(chat.progress.g!.people[2].mem.length).toBeGreaterThan(
    star.progress.g!.people[2].mem.length,
  )
  expect(app.dispatch({ type: 'relationship', id: 2, action: 'marry' })).toMatchObject({
    applied: false,
    progress: chat.progress,
  })
})

it('自定义人生安排可手动归档，自动快进仅在明确选择回顾时长时自动结束回顾', () => {
  const app = createApplication({ initial: fixture('mailPrefs', { a: 20 }) })
  const automatic = app.dispatch({ type: 'review', seconds: 2 })
  expect(automatic.progress.g!.rules).toMatchObject({ review: 2, autoReview: true })
  const manual = app.dispatch({ type: 'review', seconds: 0 })
  expect(manual.progress.g!.rules).toMatchObject({ autoReview: false })
  const settings = app.dispatch({ type: 'rule', key: 'autoRead', enabled: false })
  expect(settings.progress.g).toMatchObject({ approach: -1, rules: { autoRead: false } })
  const resumed = createApplication({
    initial: { g: { ...settings.progress.g!, letters: ['校友来访'] } },
  })
  const result = resumed.dispatch({ type: 'archive' })
  expect(result.progress.g).toMatchObject({
    letters: [],
    archive: [{ title: '近况', text: '校友来访' }],
  })
  expect(resumed.dispatch({ type: 'archive' }).applied).toBe(false)
  expect(resumed.dispatch({ type: 'approach', index: 2 }).progress.g).toMatchObject({
    approach: 2,
    rules: { plan: true, care: true, autoRead: true },
  })
})

it('先作准备只预约一次，拒绝过期决定，三个月后能从恢复的待办继续', () => {
  const story = {
    ref: 'hold',
    t: '一张旧车票',
    b: '准备回乡',
    node: 138,
    choices: [
      { l: '回乡', desc: '经验', e: { risk: 1 } },
      { l: '等一等', desc: '停留', e: {} },
    ],
  }
  const start = fixture('prepare', { story, a: 26, m: 2 })
  const app = createApplication({ initial: start })
  const wait = { type: 'prepare', ref: 'hold' } as const
  const queued = app.dispatch(wait)
  expect(queued.applied).toBe(true)
  expect(queued.progress.g).toMatchObject({
    a: 26,
    m: 2,
    story: null,
    agenda: [{ at: 24197, returning: true, story: { back: true } }],
  })
  expect(app.dispatch(wait)).toMatchObject({ applied: false, progress: queued.progress })
  expect(app.dispatch({ type: 'choose', ref: 'hold', index: 0 }).applied).toBe(false)
  const restored = createApplication({ initial: queued.progress })
  expect(restored.dispatch({ type: 'advance', months: 3 }).progress.g).toMatchObject({
    a: 26,
    m: 5,
    story: { t: story.t, back: true },
  })
  expect(restored.dispatch(wait).applied).toBe(false)
})

it('请教最亲近的成年朋友需 10 精力，准备中的建议随备份恢复', () => {
  const story = {
    ref: 'consult',
    t: '一张旧车票',
    b: '准备回乡',
    node: 138,
    choices: [
      { l: '回乡', desc: '经验', e: { risk: 1 } },
      { l: '等一等', desc: '停留', e: {} },
    ],
  }
  const initial = fixture('prepare', { story, a: 26, m: 2 })
  const g = {
    ...initial.g,
    people: initial.g.people.map((x) =>
      x.id === 2 ? { ...x, trust: 100, bond: 100, respect: 100 } : x,
    ),
  }
  const act = { type: 'prepare', ref: 'consult', consult: true } as const
  const tired = createApplication({ initial: { g: { ...g, energy: 9 } } })
  expect(tired.dispatch(act)).toMatchObject({
    applied: false,
    reason: expect.stringContaining('精力'),
    progress: tired.progress(),
  })
  const app = createApplication({ initial: { g } })
  expect(app.dispatch(act).progress.g).toMatchObject({
    energy: 90,
    story: null,
    agenda: [{ story: { coach: 2 } }],
  })
  const restored = createApplication()
  const preview = restored.dispatch({ type: 'previewImport', json: JSON.stringify(app.backup()) })
  expect(preview.applied).toBe(true)
  expect(restored.dispatch({ type: 'import', token: preview.preview!.token }).applied).toBe(true)
  expect(restored.dispatch({ type: 'advance', months: 3 }).progress.g!.story?.b).toContain(
    '沈夏帮你理清了思路',
  )
})

it('第六个选项及其待办按当前剧情配置读回，拒绝越界分支', async () => {
  const cat = plots.find((p) => p.id === 152)!
  const paw = plots.find((p) => p.id === 153)!
  const content = [
    { ...cat, options: [...cat.options, '给它洗澡', '带它散步', '给它梳毛', '做猫窝 j5'] },
    paw,
  ]
  const initial = fixture('cat0', { a: 26, m: 1, season: [2], cash: 4000, lastTurn: 24192 })
  const app = createApplication({ initial, content })
  const story = app.dispatch({ type: 'advance', months: 1 }).progress.g!.story!
  expect(story.choices[5].l).toBe('做猫窝')
  const chosen = app.dispatch({ type: 'choose', index: 5, ref: story.ref })
  expect(chosen.progress.g!.agenda).toMatchObject([{ origin: 152, node: 153, selected: 5 }])
  const json = JSON.stringify(app.backup())
  const cold = createApplication({
    content,
    storage: {
      async read() {
        return JSON.parse(json)
      },
      async write() {},
    },
  })
  await cold.ready
  expect(cold.status()).toBe('saved')
  expect(cold.backup()).toEqual(JSON.parse(json))
  expect(createApplication().dispatch({ type: 'previewImport', json }).applied).toBe(false)
})

it('新增行业可以被同一份剧情配置引用', async () => {
  const { catalog } = await import('../src/content/catalog')
  const custom = structuredClone(catalog)
  custom.jobs.push({ ...custom.jobs[4], id: 14, name: '钟表制作' })
  const content = [
    { ...sample, options: ['做钟表 m14', '选专长 F14'] },
    { ...sample, id: 9002, kind: 'job14' },
  ]
  const app = createApplication({ catalog: custom, content })
  const opened = app.dispatch({
    type: 'start',
    hero: { name: '刘洋', seed: 'job0', o: 0, f: 0, gift: 1, quest: 2, begin: 35, mode: 0 },
  })
  expect(opened.progress.g!.skills).toHaveLength(15)
  expect(() => createApplication({ content })).toThrow()
})
