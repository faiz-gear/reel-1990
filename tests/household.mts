import { createApplication } from '../src/core/application.ts'
import type { Life, Snapshot } from '../src/core/model.ts'

// 3.0 家庭样本。先通过入档操作生成结局所需的完整片库记录，再使用既定的年龄、家庭与金额。
export function endingAt(g: Snapshot<Life>) {
  const ending = createApplication({ initial: { g: { ...g, story: null, m: 11, a: 114 } } })
  const record = ending.dispatch({ type: 'advance', months: 1 }).progress.meta.runs[0]
  const entry = {
    ...record,
    age: g.a,
    year: g.born + g.a,
    net: g.cash - g.debt,
    cause: '走完这一生',
  }
  return createApplication({
    initial: {
      g: { ...g, cause: entry.cause, ending: entry, done: true, story: null },
      meta: { runs: [entry], seen: [], xp: entry.earned, forks: [], unlock: [] },
    },
  })
}
export function handover() {
  const hero = { name: '李夏', seed: 'handover', o: 1, f: 1, gift: 0, begin: 0, mode: 1, quest: 2 }
  const start = createApplication({ now: () => 45 }).dispatch({ type: 'start', hero }).progress.g!
  const parents = createApplication({
    initial: {
      g: {
        ...start,
        a: 28,
        story: null,
        spouse: 2,
        people: start.people.map((p) =>
          p.id === 2 ? { ...p, bond: 90, respect: 90, trust: 90 } : p,
        ),
      },
    },
  })
  const birth = parents.dispatch({ type: 'welcome', kind: '出生' }).progress.g!
  const id = birth.people.at(-1)!.id
  const family = createApplication({
    initial: {
      g: {
        ...birth,
        spouse: -1,
        cash: 6000000,
        a: 60,
        m: 4,
        people: birth.people.map((p) =>
          p.id === id
            ? { ...p, parent: -1, partner: 7, trade: 3, stage: 0, savings: 68000, edu: 2 }
            : p.id === 7
              ? { ...p, single: false, offset: -28, end: 81, at: 25 }
              : p,
        ),
      },
    },
  })
  return endingAt(
    family.dispatch({ type: 'will', heir: id, split: 'prefer', charity: 10 }).progress.g!,
  )
}
