import { expect, it } from 'vitest'
import { createApplication } from '../src/core/application'
import type { StoragePort } from '../src/core/saves'

const hero = {
  name: '李夏',
  seed: 'abort57',
  o: 0,
  f: 1,
  gift: 1,
  begin: 0,
  quest: 3,
  memory: 0,
  mode: 0,
  danger: 1,
  free: 0,
  approach: 1,
  challenge: 0,
}
function storage() {
  let saved: unknown = null
  const port: StoragePort = {
    async read() {
      return saved
    },
    async write(backup) {
      saved = JSON.parse(JSON.stringify(backup))
    },
  }
  return port
}
it('前一次写入成功，后续选择仍在保存中。中止后保留最新内存进度和原存档', async () => {
  const port = storage()
  const write = port.write
  const opening = gate()
  const next = gate()
  port.write = async (data) => {
    if (data.slots[0]?.g.story) {
      await opening.promise
      await write(data)
    } else {
      next.resolve()
      throw new Error('事务中止')
    }
  }
  const statuses: string[] = []
  const app = createApplication({ storage: port, onStatus: (state) => statuses.push(state) })
  await app.ready
  const start = app.dispatch({ type: 'start', hero })
  expect(start.saveStatus).toBe('saving')
  const decision = app.dispatch({ type: 'choose', ref: start.progress.g!.story!.ref, index: 0 })
  expect(decision.saveStatus).toBe('saving')
  statuses.length = 0
  opening.resolve()
  await next.promise
  expect(app.status()).toBe('saving')
  await app.idle()
  expect(statuses).not.toContain('saved')
  expect(app.status()).toBe('unsaved')
  expect(app.backup()?.slots[0]?.g.result?.t).toBe('攥住爸爸的手指')
  const reloaded = createApplication({ storage: port })
  await reloaded.ready
  expect(reloaded.progress().g?.story?.t).toBe('第一张全家福')
})

function gate() {
  let resolve!: () => void
  const promise = new Promise<void>((done) => (resolve = done))
  return { resolve, promise }
}

it('读取失败和空档不同，不能导出、开局覆盖或写入，重试后可以读回原档', async () => {
  const port = storage()
  const original = createApplication({ storage: port })
  await original.ready
  original.dispatch({ type: 'start', hero })
  await original.idle()
  const read = port.read
  port.read = async () => {
    throw Error('无法读取')
  }
  const app = createApplication({ storage: port })
  expect(app.dispatch({ type: 'start', hero }).applied).toBe(false)
  await app.ready
  expect(app.status()).toBe('unreadable')
  expect(app.backup()).toBeNull()
  expect(app.dispatch({ type: 'start', hero }).applied).toBe(false)
  port.read = read
  app.dispatch({ type: 'retry' })
  await app.idle()
  expect(app.progress().g?.name).toBe(hero.name)
})

it('仍能继续当前一生，先保护未保存的手记再切档、另存或覆盖，重试只写入最新进度', async () => {
  const port = storage()
  const write = port.write
  const app = createApplication({ storage: port })
  await app.ready
  app.dispatch({ type: 'start', hero, slot: 2 })
  await app.idle()
  port.write = async () => {
    throw Error('无法写入')
  }
  const start = app.dispatch({ type: 'start', hero: { ...hero, name: '林河' } })
  await app.idle()
  const decision = app.dispatch({ type: 'choose', ref: start.progress.g!.story!.ref, index: 0 })
  await app.idle()
  expect(decision.applied).toBe(true)
  expect(app.dispatch({ type: 'load', slot: 2 }).applied).toBe(false)
  expect(app.dispatch({ type: 'copy', slot: 3 }).applied).toBe(false)
  expect(app.dispatch({ type: 'start', slot: 1, hero, overwrite: true }).applied).toBe(false)
  expect(app.progress()).toEqual(decision.progress)
  port.write = write
  expect(app.dispatch({ type: 'retry' }).saveStatus).toBe('saving')
  await app.idle()
  expect(app.status()).toBe('saved')
  const fresh = createApplication({ storage: port })
  await fresh.ready
  expect(fresh.progress().g?.result?.t).toBe('攥住爸爸的手指')
  expect(fresh.dispatch({ type: 'copy', slot: 2 }).applied).toBe(false)
  expect(fresh.dispatch({ type: 'copy', slot: 3 }).applied).toBe(true)
  await fresh.idle()
  expect(fresh.dispatch({ type: 'load', slot: 2 }).progress.g?.name).toBe('李夏')
  await fresh.idle()
  const latest = createApplication({ storage: port })
  await latest.ready
  expect(latest.progress().slot).toBe(2)
  expect(latest.backup()?.slots.map((s) => s?.g.name)).toEqual(['林河', '李夏', '林河'])
})

it('从岔路另存保留原档、时间和人物关系，恢复选择不重复结算', () => {
  const app = createApplication({ now: () => 42 })
  const opening = app.dispatch({ type: 'start', hero: { ...hero, begin: 6 } }).progress
  const fork = opening.forks[0]
  const original = app.dispatch({ type: 'choose', ref: opening.g!.story!.ref, index: 0 }).progress
  expect(app.dispatch({ type: 'replay', index: 0, slot: 1 }).applied).toBe(false)
  expect(app.dispatch({ type: 'replay', index: 2, slot: 2 }).applied).toBe(false)
  const restored = app.dispatch({ type: 'replay', index: 0, slot: 2 })
  expect(restored.applied).toBe(true)
  expect(restored.progress.g?.runid).not.toBe(fork.runid)
  expect({ ...restored.progress.g, runid: fork.runid }).toEqual(fork)
  expect(restored.progress.meta.xp).toBe(0)
  expect(app.dispatch({ type: 'load', slot: 1 }).progress).toEqual(original)
})

it('整份导入等待提交，取消、事务中止或旧确认不能替换原进度', async () => {
  const other = createApplication()
  other.dispatch({ type: 'start', hero: { ...hero, begin: 6 }, slot: 3 })
  const json = JSON.stringify(other.backup())
  const port = storage()
  const app = createApplication({ storage: port })
  await app.ready
  const original = app.dispatch({ type: 'start', hero }).progress
  await app.idle()
  const preview = () => app.dispatch({ type: 'previewImport', json }).preview!
  const first = preview()
  expect(first.names).toEqual([null, null, hero.name])
  app.dispatch({ type: 'cancelImport' })
  expect(app.dispatch({ type: 'import', token: first.token }).applied).toBe(false)
  const write = port.write
  port.write = async () => {
    throw Error('导入中止')
  }
  expect(app.dispatch({ type: 'import', token: preview().token }).saveStatus).toBe('importing')
  expect(app.progress()).toEqual(original)
  expect(app.dispatch({ type: 'choose', index: 0, ref: original.g!.story!.ref }).applied).toBe(
    false,
  )
  await app.idle()
  expect(app.status()).toBe('importError')
  const fresh = createApplication({ storage: port })
  await fresh.ready
  expect(fresh.progress()).toEqual(app.progress())
  port.write = write
  const stale = preview()
  app.dispatch({ type: 'choose', index: 0, ref: original.g!.story!.ref })
  await app.idle()
  expect(app.dispatch({ type: 'import', token: stale.token }).applied).toBe(false)
  app.dispatch({ type: 'import', token: preview().token })
  await app.idle()
  expect(app.status()).toBe('saved')
  const again = createApplication({ storage: port })
  await again.ready
  expect(again.backup()).toEqual(JSON.parse(json))
})

it('拒绝未知版本、非法数值、损坏的岔路和失效的人物或剧情引用，不能把损坏的本地记录当空档', async () => {
  const app = createApplication()
  app.dispatch({ type: 'start', hero: { ...hero, begin: 6 } })
  const original = app.backup()!
  const slot = original.slots[0]!
  const g = slot.g
  const damaged = (patch: object) => ({
    ...original,
    slots: [{ ...slot, g: { ...g, ...patch } }, null, null],
  })
  for (const backup of [
    { ...original, version: 'reel-1990-v3' },
    { ...original, slot: 2 },
    { ...original, slots: [slot, null] },
    { ...original, slots: [slot, null, { ...slot, forks: [{ ...g, skills: [] }] }] },
    { ...original, meta: { ...original.meta, forks: [{ ...g, born: 1 }] } },
    damaged({ cash: Number.MAX_SAFE_INTEGER + 1 }),
    damaged({ story: { ...g.story, choices: [{ l: '错误', desc: '', e: { learn: [14, 2] } }] } }),
    damaged({ story: { ...g.story, choices: [{ l: '错误', desc: '', e: { invented: 1 } }] } }),
    damaged({ story: { ...g.story, node: 900 } }),
    damaged({
      story: { ...g.story, choices: [{ l: '无效', desc: '', e: { action: 'invalid' } }] },
    }),
    damaged({ story: { ...g.story, choices: [{ l: '无效', desc: '', e: { action: 'joint' } }] } }),
    damaged({ flags: { constructor: 1 } }),
    damaged({ agenda: [{ type: 'repay', id: 2, at: 24001 }] }),

    damaged({ plan: [1, 2, 3, 4, 5, 6] }),
    damaged({ spouse: 900 }),
    damaged({
      people: [{ ...(g.people as object[])[0], id: 2 }, ...(g.people as object[]).slice(1)],
    }),
    damaged({ items: [10] }),
    damaged({ mail: [{ id: 10000, type: 'loan', at: 2001, due: 2002 }] }),
    damaged({ agenda: [{ at: 2001, node: 900 }] }),
    damaged({ name: '<bad>' }),
    damaged({ log: [] }),
    damaged({ port: [-1, 0, 0, 0, 0, 0, 0, 0, 0, 0] }),
    damaged({ basis: [] }),
    damaged({ done: true }),
    damaged({ flags: undefined }),
  ]) {
    const result = app.dispatch({ type: 'previewImport', json: JSON.stringify(backup) })
    expect(result.applied).toBe(false)
    expect(result.preview).toBeUndefined()
  }
  expect(app.backup()).toEqual(original)
  const bad = createApplication({ storage: { ...storage(), read: async () => damaged({ m: 12 }) } })
  await bad.ready
  expect(bad.status()).toBe('unreadable')
  expect(bad.backup()).toBeNull()
})

it('片尾事务中止后，原档与片库仍完整，重试仅保存一次结局和 4 点阅历', async () => {
  const port = storage()
  const write = port.write
  const app = createApplication({ storage: port, now: () => 42 })
  await app.ready
  const opened = app.dispatch({ type: 'start', hero, slot: 2 })
  app.dispatch({ type: 'choose', ref: opened.progress.g!.story!.ref, index: 0 })
  await app.idle()
  const before = app.backup()
  port.write = async () => {
    throw Error('事务中止')
  }
  const result = app.dispatch({ type: 'advance', months: 1200 })
  await app.idle()
  expect(result.applied).toBe(true)
  expect(app.status()).toBe('unsaved')
  const latest = app.backup()!
  expect(latest.slots[1]?.g).toMatchObject({
    name: '李夏',
    done: true,
    a: 1,
    m: 0,
    ending: { earned: 4, results: ['未展开的纸飞机', '走完这一程'] },
  })
  expect(latest.meta.xp).toBe(4)
  expect(latest.meta.runs).toHaveLength(1)
  expect(latest.meta.runs[0]).toEqual(latest.slots[1]?.g.ending)
  const cold = createApplication({ storage: port })
  await cold.ready
  expect(cold.backup()).toEqual(before)
  port.write = write
  app.dispatch({ type: 'retry' })
  await app.idle()
  expect(app.dispatch({ type: 'retry' }).applied).toBe(false)
  const restored = createApplication({ storage: port })
  await restored.ready
  expect(restored.backup()).toEqual(latest)
  expect(restored.dispatch({ type: 'advance', months: 1 }).applied).toBe(false)
  expect(restored.progress().meta.xp).toBe(4)
})

it('剧情后续必须指向其前置剧情配置的节点', () => {
  const app = createApplication()
  const opened = app.dispatch({ type: 'start', hero })
  const follow = {
    node: 153,
    origin: 152,
    at: 24226,
    pid: 2,
    prev: '拍一组领养照',
    failed: false,
    selected: 1,
  }
  const attempt = (origin: number) => {
    const source = createApplication({
      initial: {
        ...opened.progress,
        g: { ...opened.progress.g!, agenda: [{ ...follow, origin }] },
      },
    })
    return app.dispatch({ type: 'previewImport', json: JSON.stringify(source.backup()) })
  }
  expect(attempt(152).applied).toBe(true)
  expect(attempt(155).applied).toBe(false)
})

it('同一进行中的一生不能占两档，片尾另存允许保留同一卷', () => {
  const app = createApplication()
  const opened = app.dispatch({ type: 'start', hero })
  app.dispatch({ type: 'choose', ref: opened.progress.g!.story!.ref, index: 0 })
  const before = app.backup()!
  const duplicate = { ...before, slots: [before.slots[0], before.slots[0], null] }
  expect(app.dispatch({ type: 'previewImport', json: JSON.stringify(duplicate) }).applied).toBe(
    false,
  )
  expect(app.backup()).toEqual(before)
  expect(app.dispatch({ type: 'advance', months: 1200 }).progress.g!.done).toBe(true)
  expect(app.dispatch({ type: 'copy', slot: 2 }).applied).toBe(true)
  expect(app.dispatch({ type: 'previewImport', json: JSON.stringify(app.backup()) }).applied).toBe(
    true,
  )
})

it('当前剧情、待办和岔路中的子女剧情必须引用实际子女', () => {
  const app = createApplication()
  app.dispatch({ type: 'start', hero: { ...hero, begin: 6 } })
  const before = app.backup()!
  const slot = before.slots[0]!
  const g = slot.g
  for (const pid of [undefined, 2]) {
    const story = { ...g.story!, node: 194, tag: 'child', pid }
    for (const damaged of [
      { ...slot, g: { ...g, story } },
      { ...slot, g: { ...g, agenda: [{ story, at: 24100 }] } },
      {
        ...slot,
        g: {
          ...g,
          agenda: [
            { node: 195, origin: 194, selected: 0, pid, prev: '旧事', failed: false, at: 24100 },
          ],
        },
      },
      { ...slot, forks: [{ ...g, story }] },
    ]) {
      const json = JSON.stringify({ ...before, slots: [damaged, null, null] })
      expect(app.dispatch({ type: 'previewImport', json }).applied).toBe(false)
    }
  }
  expect(app.backup()).toEqual(before)
})
