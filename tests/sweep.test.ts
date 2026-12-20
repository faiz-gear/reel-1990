import { expect, it } from 'vitest'
import assert from 'node:assert/strict'
import { fixedSession, sweep } from './strategy.mts'

it('串行完成十二生，按种子顺序共享阅历并复现命运人生', () => {
  const batch = sweep(12)
  expect(batch.rows.map((row) => row.seed)).toEqual(
    Array.from({ length: 12 }, (_, i) => 'universe.' + i),
  )
  expect(batch.rows[0].previousXP).toBe(0)
  for (const [i, row] of batch.rows.entries()) {
    if (i) expect(row.previousXP).toBe(batch.rows[i - 1].xp)
    expect(row.xp).toBeGreaterThan(row.previousXP)
    expect(row.decisions).toBeGreaterThan(0)
    expect(row.results.length).toBeGreaterThan(0)
  }
  expect(sweep(12)).toEqual(batch)
}, 30000)

it('快速规则回归沿用 216 局规模，覆盖入职、考核、开店、定投、退休和全部转折', () => {
  // 在片库为空、接近保留上限和已滚动多轮时抽样。只有恢复的副本会额外查询面板。
  const samples = new Map([
    [0, 6],
    [30, 22],
    [70, 35],
    [215, 54],
  ])
  let restored: ReturnType<typeof fixedSession> | undefined
  const { summary } = sweep(216, {
    afterStep(index, live, command, outcome) {
      const age = samples.get(index)
      if (age === undefined) return
      const g = outcome.progress
      const label =
        'universe.' + index + ' ' + g.age + ' 岁 第 ' + (g.month + 1) + ' 月 ' + command.type
      if (!restored) {
        if (g.age < age || !g.story) return
        restored = fixedSession(() => index)
        const json = JSON.stringify(live.backup())
        const preview = restored.dispatch({ type: 'previewImport', json })
        assert.ok(preview.preview, label + ' ' + preview.reason)
        assert.ok(
          restored.dispatch({ type: 'import', token: preview.preview.token }).applied,
          label,
        )
        assert.deepEqual(JSON.parse(JSON.stringify(restored.backup())), JSON.parse(json), label)
        return
      }
      restored.scene()
      restored.accounts()
      restored.career()
      restored.family()
      assert.deepEqual(restored.dispatch(command, 'summary'), outcome, label)
      if (g.done) {
        assert.deepEqual(
          JSON.parse(JSON.stringify(restored.backup())),
          JSON.parse(JSON.stringify(live.backup())),
          label,
        )
        samples.delete(index)
        restored = undefined
      }
    },
  })
  expect([...samples.keys()], '需要从每个抽样点恢复并走到片尾').toEqual([])
  expect(summary.n).toBe(216)
  expect(summary.jobs).toBe(14)
  expect(summary.forks).toBe(50)
  for (const command of [
    'job',
    'exam',
    'store',
    'strategy',
    'retire',
    'welcome',
    'reply',
    'promote',
    'branch',
  ])
    expect(summary.accepted[command]).toBeGreaterThan(0)
  expect(summary.films).toBe(32)
}, 90000)

it('串行开局沿用上一卷主角，18 至 42 岁可触发旧相识剧情', () => {
  const { coverage } = sweep(4)
  expect(coverage.echo.count).toBeGreaterThan(0)
  expect(coverage.echo.first?.seed).not.toBe('universe.0')
})
