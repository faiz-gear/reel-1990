import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { canReuse, hashFiles } from './evidence.mts'

let dir: string
const inputs = {
  tree: 'same-tree',
  htmlSha256: 'built-file',
  command: 'npm run long',
  script: 'node tests/long.mts',
  environment: { node: '26', count: '10000' },
}
const current = { commit: 'merge', clean: true, inputs }
function writeRecord(fields = {}) {
  const record = { ...current, commit: 'original', passed: true, files: hashFiles(dir), ...fields }
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(record))
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'reel-evidence-'))
  mkdirSync(join(dir, 'artifacts', 'long'), { recursive: true })
  writeFileSync(join(dir, 'artifacts', 'command.log'), '10000 lives')
  writeFileSync(join(dir, 'artifacts', 'long', 'summary.json'), '{}')
  writeRecord()
})
afterEach(() => rmSync(dir, { recursive: true }))

it('合并后提交不同但树、成品、命令、环境和证据一致，可以复用', () => {
  expect(canReuse(dir, current)).toBe(true)
})

it.each([
  { tree: 'edited-tree' },
  { htmlSha256: 'other-file' },
  { command: 'npm run check' },
  { script: 'node other.mts' },
  { environment: { ...inputs.environment, count: '10' } },
  { environment: { ...inputs.environment, node: '27' } },
])('验证输入变化时重跑 %j', (delta) => {
  expect(canReuse(dir, { ...current, inputs: { ...inputs, ...delta } })).toBe(false)
})

it('任一工作区有未提交改动或原检查失败时重跑', () => {
  expect(canReuse(dir, { ...current, clean: false })).toBe(false)
  writeRecord({ clean: false })
  expect(canReuse(dir, current)).toBe(false)
  writeRecord({ passed: false })
  expect(canReuse(dir, current)).toBe(false)
})

it('证据被替换、缺失或清单损坏时重跑', () => {
  writeFileSync(join(dir, 'artifacts', 'command.log'), 'changed')
  expect(canReuse(dir, current)).toBe(false)
  writeRecord()
  rmSync(join(dir, 'artifacts', 'long', 'summary.json'))
  expect(canReuse(dir, current)).toBe(false)
  writeRecord()
  writeFileSync(join(dir, 'manifest.json'), '{')
  expect(canReuse(dir, current)).toBe(false)
  expect(canReuse(join(dir, 'missing'), current)).toBe(false)
})
