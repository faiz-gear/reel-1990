import { assertDelivery } from './delivery.mts'
import { ESLint } from 'eslint'
import { expect, it } from 'vitest'

const eslint = new ESLint()

async function errors(code: string, filePath = 'src/core/engine.ts') {
  const [result] = await eslint.lintText(code, { filePath })
  return result.messages.filter((m) => m.severity === 2).map((m) => m.ruleId)
}

it.each([
  'document.title',
  'window.location',
  'globalThis.localStorage',
  'sessionStorage.clear()',
  'indexedDB.open("game")',
  'Date.now()',
  'new Date()',
  'performance.now()',
  'crypto.getRandomValues(bytes)',
  'Math.random()',
  'const {random} = Math; random()',
])('模拟不能直接访问平台来源 %s', async (code) => {
  expect(await errors(code)).toContainEqual(expect.stringMatching(/^no-restricted-/))
})

it.each([
  "import 'vue'",
  "import 'pinia'",
  "import 'pixi.js'",
  "export * from '@vue/runtime-dom'",
  "import type { Page } from '../components/Page.vue'; export type { Page }",
  "import '../indexedDB.ts'",
  "import('pixi.js')",
])('核心和配置不能引入界面或平台 %s', async (code) => {
  for (const file of ['src/core/story.ts', 'src/content/plots.ts']) {
    expect(await errors(code, file)).toContainEqual(expect.stringMatching(/^no-restricted-/))
  }
})

it('应用能提供默认时钟与抽取，模拟能使用注入值，舞台仍能使用浏览器', async () => {
  expect(
    await errors('export const source = [Date.now, Math.random]', 'src/core/application.ts'),
  ).toEqual([])
  expect(await errors('export const draw = ctx.random() + ctx.now()')).toEqual([])
  expect(
    await errors("import 'pixi.js'; window.requestAnimationFrame(Math.random)", 'src/stage.ts'),
  ).toEqual([])
})

it.each([
  'window.lab = {}',
  "globalThis['lab'] = {}",
  'window.__TEST__ = {}',
  'import.meta.hot.accept()',
  '<SCRIPT type="module" SRC = "./entry.js"></SCRIPT>',
])('生产 HTML 拒绝测试入口和外部脚本 %s', (code) => {
  expect(() => assertDelivery(code + '<!-- pixi.js 8.1 -->')).toThrow(/离线/)
})

it('生产 HTML 保留内嵌脚本和 PixiJS 版本', () => {
  expect(() => assertDelivery('<script>window.onload()</script><!-- pixi.js 8.1 -->')).not.toThrow()
  expect(() => assertDelivery('<script></script>')).toThrow(/PixiJS/)
})
