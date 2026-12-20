import assert from 'node:assert/strict'
import { createApplication, type Operation } from '../src/core/application.ts'
import type { Library, Snapshot } from '../src/core/model.ts'

// Fixed 3.0 player policy, independent of free-life and animation draws.
function pick(options: readonly number[], key: string) {
  assert(options.length > 0, '没有可选项 ' + key)
  let h = 2166136261
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  let t = (h >>> 0) + 0x6d2b79f5
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  const roll = ((t ^ (t >>> 14)) >>> 0) / 4294967296
  return options[Math.floor(roll * options.length)]
}
type Application = ReturnType<typeof createApplication>
type Step = ReturnType<typeof step>
function step(app: Application, operation: Operation) {
  const result = app.dispatch(operation, 'summary')
  const g = result.progress
  assert(g, result.reason ?? '没有进行中的人生')
  if (!(
    Number.isSafeInteger(g.cash) &&
    g.cash >= 0 &&
    Number.isFinite(g.total) &&
    g.debt >= 0 &&
    g.hp >= 0 &&
    g.hp <= 100 &&
    g.energy >= 0 &&
    Number.isFinite(g.skill)
  ))
    throw Error(JSON.stringify(g))
  return { ...result, progress: g }
}
export interface Trace {
  index: number
  seed: string
  library: Snapshot<Library>
  commands: Operation[]
}
export function fixedSession(now: () => number, library?: Snapshot<Library>) {
  return createApplication({
    now,
    initial: library ? { meta: library } : undefined,
    random: () => {
      throw Error('命运人生意外使用自由抽取')
    },
  })
}

export function sweep(
  count: number,
  hooks: {
    failure?: (trace: Trace) => void
    progress?: (finished: number) => void
    afterStep?: (index: number, app: Application, command: Operation, result: Step) => void
  } = {},
) {
  assert(Number.isSafeInteger(count) && count > 0)
  const titles = new Set<string>(),
    late = new Set<string>(),
    pivots = new Set<string>(),
    nodes = new Set<number>(),
    jobs = new Set<number>(),
    tags = new Set<string>()
  type Example = { seed: string; age: number; month: number; job: number; retired: boolean }
  type Occurrence = { count: number; first?: Example }
  const lateJobs: Record<string, Occurrence> = {}
  const echo: Occurrence = { count: 0 }
  const ordinaryTitles = new Set<string>()
  const rows: {
    seed: string
    previousXP: number
    xp: number
    decisions: number
    operations: number
    age: number
    sample?: number
    sampleAge?: number
    results: readonly string[]
    net: number
    debtAboveCash: boolean
  }[] = []
  const accepted: Record<string, number> = {},
    rejected: Record<string, number> = {}
  let index = 0,
    incidents = 0
  const app = fixedSession(() => index)
  let library = app.progress().meta
  for (; index < count; index++) {
    const i = index,
      seed = 'universe.' + i,
      major = i % 14
    const commands: Operation[] = []
    function act(op: Operation, mayDecline = false): Step['progress'] {
      commands.push(op)
      const result = step(app, op)
      const { applied, reason, progress } = result
      if (!applied) {
        assert(mayDecline, reason ?? op.type)
        const label = op.type + ' ' + reason
        rejected[label] = (rejected[label] ?? 0) + 1
      } else accepted[op.type] = (accepted[op.type] ?? 0) + 1
      hooks.afterStep?.(i, app, op, result)
      return progress
    }
    try {
      let g = act({
        type: 'start',
        overwrite: true,
        hero: {
          seed,
          name: '林溪',
          f: i % 2,
          o: i % 9,
          gift: i % 10,
          mode: i % 2,
          begin: 0,
          quest: i % 7,
          memory: i % 8,
          danger: 1,
          approach: 1,
          challenge: Math.floor(i / 3) % 8,
        },
      })
      const visited = new Set<string>()
      const visitedNodes = new Set<number>()
      let decisions = 0,
        sample: number | undefined,
        sampleAge: number | undefined
      for (let j = 0; !g.done && j < 1600; j++) {
        const story = g.story,
          letter = g.letter
        if (story) {
          if (story.node || story.pivot) {
            assert(!visited.has(story.title), '剧情重复 ' + story.title)
            visited.add(story.title)
            if (story.node) {
              nodes.add(story.node)
              ordinaryTitles.add(story.title)
              visitedNodes.add(story.node)
            }
            if (story.pivot) pivots.add(story.title)
          }
          titles.add(story.title)
          if (g.age >= 50) late.add(story.title)
          // Trace titles whose age coverage differed in the original 3.0 sample.
          const { node, title } = story
          if (title === '似曾相识的背影') {
            assert(library.runs[0] && g.age >= 18 && g.age <= 42)
            echo.count++
            echo.first ??= { seed, age: g.age, month: g.month, job: g.job, retired: g.retired }
          }
          const education = title === '教育 · 一件小事' || (node && node >= 80 && node <= 83)
          const sport = node && node >= 110 && node <= 113
          if (education || sport) {
            // 81 and 111 are delayed follow-ups, even if work changes in the meantime.
            if (node === 81 || node === 111) assert(visitedNodes.has(node - 1), title)
            else {
              assert(!g.retired && g.job === (education ? 0 : 7), title)
              if (node)
                assert(education ? g.age >= 22 && g.age <= 66 : g.age >= 18 && g.age <= 62, title)
            }
            if (g.age >= 50) {
              const seen = (lateJobs[title] ??= { count: 0 })
              seen.count++
              seen.first ??= { seed, age: g.age, month: g.month, job: g.job, retired: g.retired }
            }
          }
          if (story.tag === 'health') incidents++
          decisions++
          const k = pick(story.options, seed + ':respond.' + j)
          const choice = story.title === '录取的夏天' && i % 3 !== 0 ? story.options[0] : k
          g = act({
            type: 'choose',
            ref: story.ref,
            index: choice,
            field: major === 6 ? undefined : major,
          })
          continue
        }
        if (letter) {
          g = act({
            type: 'reply',
            mail: letter.mail,
            index: pick(letter.options, seed + ':letter' + j),
          })
          continue
        }
        if (g.age >= 18 && !g.enrolled && !g.retired && g.job < 0) {
          let offers = app.career()!.offers
          const rule = offers[major]
          if (rule.needsTest && !rule.missing.length && g.energy >= 20) {
            g = act({ type: 'exam', index: major, answer: 0 })
            offers = app.career()!.offers
          }
          const opts = offers.filter((x) => x.ok).map((x) => x.index)
          if (opts.length) {
            const job = opts.includes(major)
              ? major
              : opts.includes(g.focus)
                ? g.focus
                : pick(opts, seed + ':hire' + j)
            g = act({ type: 'job', index: job })
            jobs.add(job)
          }
        }
        if (g.promotion) g = act({ type: 'promote' })
        if (g.age >= 25 && g.age < 60 && g.cash > 80000 && i % 2 === 0 && !g.strategy[1]) {
          const amounts = g.strategy.slice()
          amounts[1] = Math.max(0, Math.round(app.accounts()!.finance.net * 0.15))
          g = act({ type: 'strategy', amounts, reserve: g.reserve, rebalance: g.rebalance })
        }
        if (g.age >= 25 && g.age < 35 && g.spouse >= 0 && !g.children)
          g = act({ type: 'welcome', kind: '出生' }, true)
        if (g.age >= 30 && g.age < 42 && !g.business && i % 7 === 0 && g.cash > 2000)
          g = act({ type: 'store', index: 0 })
        if (g.age >= 35 && g.age < 45 && i % 5 === 0 && g.cash > 120000 && !g.holdings)
          g = act({ type: 'branch', index: i % 9, mode: 0 }, true)
        if (g.age >= 60 && !g.retired && i % 3 !== 0) g = act({ type: 'retire' })
        if (g.age >= 54 && sample === undefined) {
          sample = g.total
          sampleAge = g.age
        }
        g = act({ type: 'advance', months: 1200 })
      }
      assert(g.done && g.results?.length, '未到片尾')
      for (const tag of g.results) tags.add(tag)
      const next = app.progress().meta
      assert.equal(next.runs[0].seed, seed)
      assert.equal(next.xp, library.xp + next.runs[0].earned)
      rows.push({
        seed,
        previousXP: library.xp,
        xp: next.xp,
        decisions,
        operations: commands.length,
        age: g.age,
        sample,
        sampleAge,
        results: g.results,
        net: g.total,
        debtAboveCash: g.debt > g.cash,
      })
      library = next
      if ((i + 1) % 100 === 0) hooks.progress?.(i + 1)
    } catch (error) {
      hooks.failure?.({ index: i, seed, library, commands })
      throw Error(seed + ' 第 ' + commands.length + ' 次操作失败', { cause: error })
    }
  }
  const costs = rows
    .flatMap((row) => (row.sample === undefined ? [] : [row.sample]))
    .sort((a, b) => a - b)
  const summary = {
    n: rows.length,
    decisions: rows.reduce((n, x) => n + x.decisions, 0),
    meanAge: rows.reduce((n, x) => n + x.age, 0) / count,
    deathsBefore40_60_80: [40, 60, 80].map((limit) => rows.filter((row) => row.age < limit).length),
    minor: rows.filter((row) => row.age < 18).length,
    incidents,
    debtAboveCashAtEnd: rows.filter((x) => x.debtAboveCash).length,
    tenMillion: rows.filter((x) => x.net > 1e7).length,
    samples: costs.length,
    age54percentiles: [0.1, 0.5, 0.9].map((p) => costs[Math.floor((costs.length - 1) * p)]),
    jobs: jobs.size,
    jobIds: [...jobs],
    forks: pivots.size,
    endingTags: tags.size,
    distinct: titles.size,
    late: late.size,
    catalogScenes: ordinaryTitles.size,
    catalogIds: nodes.size,
    accepted,
    rejected,
    libraryXP: library.xp,
    films: library.runs.length,
  }
  return {
    summary,
    rows,
    coverage: {
      titles: [...titles],
      late: [...late],
      pivots: [...pivots],
      tags: [...tags],
      nodes: [...nodes],
      ordinaryTitles: [...ordinaryTitles],
      lateJobs,
      echo,
    },
  }
}
