import { expect, it } from 'vitest'
import { createApplication } from '../src/core/application.ts'

function opened() {
  const app = createApplication({ now: () => 10 })
  app.dispatch({
    type: 'start',
    hero: { seed: 'first', name: '吴梅', f: 1, o: 0, gift: 1, quest: 2, mode: 0, begin: 0 },
  })
  return app
}

it('够到书桌后抓一支铅笔只花一次精力，手记只增加一条并保留眼前的剧情', () => {
  const app = opened()
  const before = app.progress().g!
  const command = {
    type: 'practice',
    ref: app.scene()!.ref,
    activity: 'study',
    index: 0,
    times: 1,
  } as const
  const once = app.dispatch(command)
  const life = once.progress.g!
  expect(once.applied).toBe(true)
  expect(life.energy).toBe(80)
  expect(life.log.length).toBe(before.log.length + 1)
  expect(life.log.at(-1)).toMatchObject({ t: '抓一支铅笔', b: expect.stringContaining('创造力 +') })
  expect(life.story).toEqual(before.story)
  expect(app.dispatch(command)).toMatchObject({
    applied: false,
    reason: expect.stringContaining('失效'),
    progress: once.progress,
  })
})

function at(
  age: number,
  options: Partial<NonNullable<ReturnType<ReturnType<typeof opened>['progress']>['g']>> = {},
  random = () => 0.5,
) {
  const before = opened().progress()
  const initial = { ...before, g: { ...before.g!, a: age, focus: 3, free: 1, ...options } }
  return createApplication({ initial, random })
}
it('批量练习先检查次数、精力和活动资格，逐次抽取波动，合并一条手记', () => {
  let draws = 0
  const app = at(10, {}, () => {
    draws++
    return 0.5
  })
  const command = {
    type: 'practice',
    activity: 'study',
    ref: app.scene()!.ref,
    index: 1,
    times: 3,
  } as const
  const initial = app.progress()
  for (const change of [
    { times: 0 },
    { times: 1.5 },
    { times: 6 },
    { activity: 'project' },
    { index: -1 },
  ]) {
    expect(app.dispatch({ ...command, ...change })).toMatchObject({
      applied: false,
      reason: expect.any(String),
      progress: initial,
    })
  }
  expect(draws).toBe(0)
  const life = app.dispatch(command).progress.g!
  expect(life.energy).toBe(40)
  expect(life.skills[3] - initial.g!.skills[3]).toBe(15)
  expect(life.log.length).toBe(initial.g!.log.length + 1)
  expect(life.log.at(-1)).toMatchObject({
    t: '练习计算机 × 3',
    b: expect.stringContaining('计算机 +15'),
  })
  expect(draws).toBeGreaterThanOrEqual(3)
  const after = app.progress()
  expect(app.dispatch({ ...command, ref: app.scene()!.ref })).toMatchObject({
    applied: false,
    reason: expect.stringContaining('精力不足'),
    progress: after,
  })
})

it('逛地图、切换厂区和住处不推进人生，过期或异地的活动无法执行', () => {
  const app = at(3, {}, () => {
    throw Error('不应抽取模拟随机数')
  })
  const before = app.progress()
  const ref = app.scene()!.ref
  expect(app.dispatch({ type: 'visit', to: 'school' }).applied).toBe(false)
  expect(app.dispatch({ type: 'visit', to: 'street' })).toMatchObject({
    applied: true,
    progress: before,
  })
  expect(app.scene()!.place).toBe('yard')
  const desk = {
    type: 'practice',
    ref: app.scene()!.ref,
    activity: 'study',
    index: 1,
    times: 1,
  } as const
  expect(app.dispatch(desk)).toMatchObject({ applied: false, progress: before })
  expect(app.dispatch({ type: 'visit', to: 'home' })).toMatchObject({
    applied: true,
    progress: before,
  })
  expect(app.dispatch({ ...desk, ref })).toMatchObject({ applied: false, progress: before })
})

it('第一次去海岸需确认车费，现金不足、取消或重新游览均不再扣钱', () => {
  const young = at(15, { cash: 2000 })
  expect(young.dispatch({ type: 'beachTrip', ref: young.scene()!.ref }).applied).toBe(false)
  const poor = at(20, { cash: 1199 })
  expect(poor.dispatch({ type: 'beachTrip', ref: poor.scene()!.ref })).toMatchObject({
    applied: false,
    progress: poor.progress(),
  })
  const app = at(20, { cash: 1300 })
  expect(app.dispatch({ type: 'visit', to: 'villa' }).applied).toBe(false)
  const before = app.progress()
  expect(app.dispatch({ type: 'visit', to: 'beach' })).toMatchObject({
    applied: false,
    progress: before,
  })
  const ticket = { type: 'beachTrip', ref: app.scene()!.ref } as const
  const paid = app.dispatch(ticket)
  expect(paid.progress.g).toMatchObject({ cash: 100, flags: { sea: 1 }, view: 'beach' })
  expect(app.dispatch(ticket)).toMatchObject({ applied: false, progress: paid.progress })
  expect(app.dispatch({ type: 'beachTrip', ref: app.scene()!.ref }).applied).toBe(false)
  expect(app.dispatch({ type: 'visit', to: 'home' }).applied).toBe(true)
  expect(app.dispatch({ type: 'visit', to: 'beach' })).toMatchObject({
    applied: true,
    progress: paid.progress,
  })
})

it('地图上解锁的活动按当前技能和道具报价，费用不足不改变场景、现金或精力', () => {
  const app = at(19, { cash: 105, style: ['录音室'] })
  const use = (activity: string, index: number, times = 1) =>
    app.dispatch({ type: 'practice', activity, index, times, ref: app.scene()!.ref })
  app.dispatch({ type: 'visit', to: 'shop' })
  const before = app.progress()
  expect(use('meal', 1, 2)).toMatchObject({ applied: false, reason: '现金不足', progress: before })
  expect(app.scene()!.place).toBe('shop')
  expect(use('meal', 1).progress.g).toMatchObject({ cash: 50, energy: 80, view: 'shop' })
  app.dispatch({ type: 'visit', to: 'studio' })
  expect(app.practiceMenu('sound')).toMatchObject({ title: '录一段歌', skill: 1 })
  expect(use('sound', 0, 2).applied).toBe(false)
  expect(use('sound', 0).progress.g).toMatchObject({ energy: 70 })
  expect(use('draw', 1).progress.g).toMatchObject({ energy: 40, cash: 200 })
  expect(use('draw', 1).progress.g).toMatchObject({ energy: 10, cash: 394 })
  expect(use('capture', 0).applied).toBe(false)
  expect(app.practiceMenu('study')).toBeNull()
  const young = at(12)
  young.dispatch({ type: 'visit', to: 'studio' })
  expect(
    young.dispatch({
      type: 'practice',
      activity: 'draw',
      index: 1,
      times: 1,
      ref: young.scene()!.ref,
    }).applied,
  ).toBe(false)
})

it('七项小游戏只在当前场景结算一局，输赢都不打断剧情，重复输入不能领取第二份奖励', () => {
  for (const [age, to, game, title, win] of [
    [3, 'street', 'flick', '拍画片', '翻面'],
    [3, 'home', 'pairs', '相册找对子', '四对'],
    [10, 'school', 'memory', '黑板上的图案', '全对'],
    [10, 'school', 'circuit', '机房接线', '亮了'],
    [10, 'shop', 'orders', '蒸笼拼单', '刚好'],
    [10, 'shop', 'change', '柜台找零', '算对'],
    [22, 'street', 'route', '末班车换乘', '准点'],
  ] as const) {
    const app = at(age)
    const before = app.progress().g!
    expect(app.dispatch({ type: 'visit', to }).applied).toBe(true)
    const command = { type: 'finishGame', game, won: true, ref: app.scene()!.ref } as const
    const result = app.dispatch(command)
    expect(result.applied).toBe(true)
    expect(result.progress.g).toMatchObject({
      energy: 80,
      story: before.story,
      a: age,
      m: before.m,
      view: to,
    })
    expect(result.progress.g!.log.at(-1)).toMatchObject({
      t: title,
      b: expect.stringContaining(win),
    })
    expect(app.dispatch(command)).toMatchObject({ applied: false, progress: result.progress })
    const lost = app.dispatch({ ...command, ref: app.scene()!.ref, won: false })
    expect(lost.progress.g!.log.at(-1)!.b).not.toContain(win)
    expect(lost.progress.g!.energy).toBe(60)
  }
})

it('另存后重读原档，旧书桌操作始终失效，不受中途查看场景影响', () => {
  for (const inspect of [false, true]) {
    const app = opened()
    const ref = app.scene()!.ref
    expect(app.dispatch({ type: 'copy', slot: 2 }).applied).toBe(true)
    if (inspect) app.scene()
    expect(app.dispatch({ type: 'load', slot: 1 }).applied).toBe(true)
    const old = app.dispatch({ type: 'practice', activity: 'study', ref, index: 0, times: 1 })
    expect(old).toMatchObject({
      applied: false,
      reason: expect.stringContaining('失效'),
      progress: { g: { energy: 100 } },
    })
  }
})

it('书桌预计的技能和能力增量与无波动结算一致，不提前消耗精力和抽取', () => {
  const app = at(10, { iq: 99, skills: Array(14).fill(249) })
  const initial = app.progress()
  const menu = app.practiceMenu('study')!
  const preview = app.view.activityPreview(menu.choices[1][1], 3)
  expect(preview).toContain('计算机 +1')
  expect(preview).toContain('智力 +1')
  expect(app.progress()).toEqual(initial)
  const result = app.dispatch({
    type: 'practice',
    ref: app.scene()!.ref,
    activity: 'study',
    index: 1,
    times: 3,
  })
  expect(result.progress.g!.iq).toBe(100)
  expect(result.progress.g!.skills[3]).toBe(250)
})
