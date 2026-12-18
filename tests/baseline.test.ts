// Keep the historical checks on the same ES modules until their scenarios have
// migrated to application operations. No concatenated source or browser hooks.
import assert from 'node:assert/strict'
import { it } from 'vitest'
import { simulation } from '../src/core/session.ts'
import rules from './rules.cjs'
import boundaries from './boundaries.cjs'
import long from './long.cjs'

function session() {
  return Object.assign(
    simulation({
      g: null,
      slot: 1,
      forks: [],
      now: () => 0,
      random: Math.random,
      meta: { runs: [], forks: [], seen: [], xp: 0, unlock: [] },
    }),
    { assert },
  )
}
it('3.0 剧情和 216 局回归', () => rules(session()), 90000)
it('3.0 职业、健康和传承回归', () => boundaries(session()))
it('按基线策略跑前十二局', () => long(session(), 12), 30000)
