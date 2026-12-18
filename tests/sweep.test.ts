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
