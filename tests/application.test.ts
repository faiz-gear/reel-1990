import { describe, expect, it } from 'vitest'
import { createApplication } from '../src/core/application'

const hero = {
  seed: 'first',
  name: '吴梅',
  f: 1,
  o: 0,
  gift: 1,
  quest: 2,
  mode: 0,
  begin: 0,
}

describe('在离线游戏中开始一生', () => {
  it('给定选角、规则、种子与人生片库，开局呈现首个剧情', () => {
    const app = createApplication({
      now: () => 99,
      initial: { meta: { xp: 4, runs: [], forks: [], unlock: [], seen: [] } },
    })
    const result = app.dispatch({ type: 'start', hero: { ...hero, danger: 0 }, slot: 2 })
    expect(result).toMatchObject({
      applied: true,
      reason: null,
      saveStatus: 'memory',
      progress: {
        slot: 2,
        meta: { xp: 4 },
        g: {
          name: '吴梅',
          a: 0,
          m: 0,
          danger: 0,
          runid: 'first-99',
          story: { choices: expect.any(Array) },
        },
      },
    })
  })
})
it('剧情写入手记一次，重复提交给出原因且不影响已返回的只读进度', () => {
  const app = createApplication()
  const { progress: initial } = app.dispatch({ type: 'start', hero })
  const choice = { type: 'choose', index: 0, ref: initial.g!.story!.ref } as const
  const resolved = app.dispatch(choice)
  expect(resolved.progress.g!.result).toMatchObject({
    t: '伸手去碰兔耳朵',
    story: '蒲扇摇啊摇',
    fx: ['体魄 +3', '洞察 +5'],
  })
  expect(resolved.progress.g!.log.at(-1)?.b).toContain('伸手去碰兔耳朵')
  expect(initial.g!.story!.t).toBe('蒲扇摇啊摇')
  expect(Object.isFrozen(resolved.progress.g!.log)).toBe(true)
  expect(app.dispatch(choice)).toMatchObject({
    applied: false,
    reason: '这次选择已经处理',
    progress: resolved.progress,
  })
})

it('选择前重新检查剧情和资源，过期选项与现金不足均保留原进度', () => {
  const { progress } = createApplication().dispatch({ type: 'start', hero })
  const life = progress.g!
  const story = { ...life.story!, choices: [{ l: '买画册', desc: '需现金', e: { cash: -12 } }] }
  const app = createApplication({ initial: { ...progress, g: { ...life, story } } })
  const before = app.progress()
  const choose = { type: 'choose', index: 0, ref: story.ref } as const
  expect(app.dispatch({ ...choose, ref: '上一次' })).toMatchObject({
    applied: false,
    reason: '这个选择已失效',
    progress: before,
  })
  expect(app.dispatch({ ...choose, index: 3 })).toMatchObject({
    applied: false,
    reason: '没有这个选项',
    progress: before,
  })
  expect(app.dispatch(choose)).toMatchObject({
    applied: false,
    reason: '现金不足',
    progress: before,
  })
})

it('命运人生同条件逐步复现，自由人生重选时重新抽取', () => {
  let draw = 0
  function play(free: number) {
    const app = createApplication({ now: () => 100, random: () => draw })
    const opened = app.dispatch({ type: 'start', hero: { ...hero, free } })
    const settled = app.dispatch({ type: 'choose', ref: opened.progress.g!.story!.ref, index: 0 })
    return [opened.progress, settled.progress]
  }
  const fixed = play(0)
  const first = play(1)
  draw = 0.999
  expect(play(0)).toEqual(fixed)
  expect(play(1)[1].g!.result?.fx).not.toEqual(first[1].g!.result?.fx)
})

it('提交失败时保留最新手记和未保存状态，重复提交不会写档或再次发放心愿奖励', async () => {
  const saves: number[] = []
  const app = createApplication({
    storage: {
      async read() {
        return null
      },
      async write(data) {
        saves.push(data.slots[0]!.g.cash)
        throw Error('写入中止')
      },
    },
  })
  await app.ready
  const { progress: initial } = app.dispatch({ type: 'start', hero })
  const choice = { type: 'choose', ref: initial.g!.story!.ref, index: 0 } as const
  const result = app.dispatch(choice)
  expect(result.applied).toBe(true)
  await app.idle()
  expect(app.status()).toBe('unsaved')
  expect(app.dispatch(choice)).toMatchObject({
    applied: false,
    saveStatus: 'unsaved',
    progress: result.progress,
  })
  expect(saves).toEqual([0, 0])
})

it('查看进度不发奖或归档来信，确认剧情时只提交一次完整结算', async () => {
  const { progress } = createApplication().dispatch({ type: 'start', hero })
  const received: number[] = []
  const app = createApplication({
    initial: { ...progress, g: { ...progress.g!, flags: { profit: true }, letters: ['好消息'] } },
    storage: {
      async read() {
        return null
      },
      async write(data) {
        received.push(data.slots[0]!.g.cash)
      },
    },
  })
  await app.ready
  const before = app.progress()
  expect(before.g).toMatchObject({ cash: 0, letters: ['好消息'] })
  const choice = { type: 'choose', index: 0, ref: before.g!.story!.ref } as const
  const result = app.dispatch(choice)
  await app.idle()
  expect(app.status()).toBe('saved')
  expect(result.progress.g).toMatchObject({ cash: 200, questDone: true, letters: [] })
  app.dispatch(choice)
  expect(received).toEqual([200])
})
it('拒绝非法姓名和不存在的出身或档位', () => {
  const app = createApplication()
  for (const options of [
    { hero: { ...hero, name: '' } },
    { hero: { ...hero, o: 12 } },
    { hero, slot: 4 },
  ]) {
    const result = app.dispatch({ type: 'start', ...options })
    expect(result.applied).toBe(false)
    expect(result.reason).toBeTruthy()
    expect(result.progress.g).toBeNull()
  }
})

it('开局能从人生片库带入旧相识，输入的角色资料保持不变', () => {
  const previous = createApplication()
  const opened = previous.dispatch({ type: 'start', hero })
  const end = createApplication({
    initial: { g: { ...opened.progress.g!, story: null, a: 114, m: 11 } },
  })
  const { progress: final } = end.dispatch({ type: 'advance', months: 1 })
  const past = { ...final.meta.runs[0], name: '王晓', f: 0, seed: 'past', mainTrade: 5 }
  const app = createApplication({
    initial: { meta: { xp: 4, runs: [past], seen: [], forks: [], unlock: [] } },
  })
  const { progress } = app.dispatch({ type: 'start', hero })
  expect(progress.g!.people).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        name: past.name,
        role: '旧相识',
        trade: 5,
        echo: true,
      }),
    ]),
  )
  expect(hero).not.toHaveProperty('echo')
})

it('精简结果保留可选剧情、资源与净资产，下一次操作不改写上次结果', () => {
  const app = createApplication()
  const first = app.dispatch({ type: 'start', hero }, 'summary')
  expect(first.progress).toMatchObject({
    age: 0,
    month: 0,
    cash: 0,
    debt: 0,
    total: 0,
    story: { title: '蒲扇摇啊摇', options: expect.arrayContaining([0]) },
  })
  expect(Object.isFrozen(first.progress!.story!.options)).toBe(true)
  const decision = { type: 'choose', ref: first.progress!.story!.ref, index: 0 } as const
  expect(app.dispatch(decision, 'summary').progress?.story).toBeNull()
  expect(app.dispatch(decision, 'summary').reason).toBe('这次选择已经处理')
  expect(app.progress().g!.result!.t).toBe('伸手去碰兔耳朵')
  expect(first.progress!.story!.title).toBe('蒲扇摇啊摇')
})

it('同一个操作入口向界面提供只读角色与选项，不泄漏可变的人物或职业目录', () => {
  const app = createApplication()
  app.dispatch({ type: 'start', hero: { ...hero, begin: 22 } })
  const view = app.view
  expect(Object.isFrozen(view.jobs[0])).toBe(true)
  expect(Object.isFrozen(view.awake()[0])).toBe(true)
  expect(view.headline()).toBeTruthy()
  expect(view.year()).toBe(2012)
  const before = app.progress()
  const friend = before.g!.people[2]
  expect(view.relationships(friend.id)!.menu.length).toBeGreaterThan(0)
  expect(view.close(friend)).toBeGreaterThanOrEqual(0)
  expect(app.progress()).toEqual(before)
})

it('拒绝不能恢复的选角，不改变当前档位与备份', () => {
  const app = createApplication()
  app.dispatch({ type: 'start', hero })
  const before = app.backup()
  for (const bad of [
    { danger: 3 },
    { challenge: 9 },
    { approach: 9 },
    { approach: -1 },
    { mode: -1 },
    { memory: 8 },
    { free: 2 },
    { f: -1 },
    { opening: [4] },
    { seed: '<bad>' },
    { unknown: 1 },
  ]) {
    const result = app.dispatch({ type: 'start', slot: 2, hero: { ...hero, ...bad } })
    expect(result.applied).toBe(false)
    expect(result.reason).toBeTruthy()
    expect(app.progress().slot).toBe(1)
    expect(app.backup()).toEqual(before)
  }
})
