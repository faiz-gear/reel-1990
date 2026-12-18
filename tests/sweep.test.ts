import { expect, it } from 'vitest'
import { sweep } from './strategy.mts'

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
  const { summary } = sweep(216)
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
