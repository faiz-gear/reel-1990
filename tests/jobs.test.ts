import { expect, it } from 'vitest'
import { createApplication } from '../src/core/application'

function factoryWorker(age: number) {
  const app = createApplication({ now: () => 77 })
  const hero = {
    name: '刘洋',
    seed: 'job0',
    o: 0,
    f: 0,
    gift: 1,
    quest: 2,
    begin: 35,
    mode: 0,
    approach: 1,
    danger: 1,
    free: 0,
    challenge: 0,
  }
  let g = app.dispatch({ type: 'start', hero }, 'summary').progress!
  for (let i = 0; i < 500 && !g.done && (g.age < age || (g.age === age && g.month < 3)); i++) {
    const { story, letter } = g
    const result = app.dispatch(
      story
        ? { type: 'choose', ref: story.ref, index: story.tag === 'health' ? 2 : story.options[0] }
        : letter
          ? { type: 'reply', mail: letter.mail, index: letter.options[0] }
          : g.job < 0
            ? { type: 'job', index: 4 }
            : { type: 'advance', months: 1200 },
      'summary',
    )
    expect(result.applied, result.reason ?? '').toBe(true)
    g = result.progress!
  }
  expect(g).toMatchObject({ age, month: 3, job: 4 })
  return app
}

it('调岗通知发出后转行，原单位离职选项作废且不发补偿，仍可继续生活', () => {
  const app = factoryWorker(37)
  const { story, cash } = app.progress().g!
  expect(story?.t).toBe('调岗通知')
  const leave = {
    type: 'choose',
    ref: story!.ref,
    index: story!.choices.findIndex((c) => c.l === '接受补偿离开'),
  } as const
  expect(leave.index).toBeGreaterThanOrEqual(0)
  const hired = app.dispatch({ type: 'job', index: 2 })
  expect(hired.applied).toBe(true)
  const stale = app.dispatch(leave)
  expect(stale.applied).toBe(false)
  expect(stale.reason).toBeTruthy()
  expect(hired.alerts.join()).toContain('调岗通知')
  expect(stale.progress.g).toMatchObject({ cash, job: 2, story: null })
  expect(app.dispatch({ type: 'advance', months: 1 }).applied).toBe(true)
})

it('行动受限时按目标岗位估算薪酬，双向转行后的工资与报价一致', () => {
  const app = factoryWorker(65)
  expect(app.progress().g!.scars).toContain('行动受限')
  const trade = app.career()!.offers[2].salary
  expect(app.dispatch({ type: 'job', index: 2 }).applied).toBe(true)
  expect(app.career()!.wage).toBe(11607)
  expect(trade).toBe(11607)
  const factory = app.career()!.offers[4].salary
  expect(app.dispatch({ type: 'job', index: 4 }).applied).toBe(true)
  expect(app.career()!.wage).toBe(factory)
})
