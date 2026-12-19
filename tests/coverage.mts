import { globSync, readFileSync, realpathSync } from 'node:fs'
import { relative } from 'node:path'
import assert from 'node:assert/strict'

// The text reporter omits fully covered files. Check the complete machine report,
// including any module that was never imported by a test.
const coverage = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8'))
const files = new Set(
  Object.keys(coverage)
    .filter((file) => file !== 'total')
    .map((file) => relative(realpathSync('.'), file)),
)
const core = globSync('src/core/**/*.{ts,mts,js,mjs}').filter((file) => !file.endsWith('.d.ts'))
assert(core.length)
assert.deepEqual(
  core.filter((file) => !files.has(file)),
  [],
  '核心模块缺少覆盖率报告',
)
console.log('核对核心覆盖率文件清单', core.length)
