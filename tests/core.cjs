// Transitional direct rule checks for the 3.0 baseline.
const { simulation } = require('../src/core/session.ts')
module.exports = (run) =>
  run(
    simulation({
      now: Date.now,
      random: Math.random,
      assert: require('node:assert/strict'),
      meta: { runs: [], forks: [], seen: [], xp: 0, unlock: [] },
    }),
  )
