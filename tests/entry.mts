import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { launchOffline, html, exportProgress } from './offline.mts'
import assert from 'node:assert/strict'
import { createApplication } from '../src/core/application.ts'

const dir = 'qa/entry'
await mkdir(dir, { recursive: true })
const { browser, errors, newPage } = await launchOffline()
const p = await newPage()
const button = (name: string | RegExp) => p.getByRole('button', { name })
const key = (name: string) => p.keyboard.press(name)
const exportGame = (name: string) => exportProgress(p, dir, name)

try {
  const code = await readFile(new URL(html), 'utf8')
  assert.doesNotMatch(code, /window\.lab|import\.meta\.hot|<script[^>]+\bsrc=/)
  assert.match(code, /pixi\.js 8\./)
  await p.goto(html)
  for (let i = 0; i < 3; i++) {
    await button('放映设置').click()
    const dialog = p.getByRole('dialog', { name: '放映设置' })
    await dialog.waitFor()
    for (let j = 0; j < 14; j++) {
      await key(j < 12 ? 'Tab' : 'Shift+Tab')
      assert.ok(await dialog.locator(':focus').count())
    }
    const font = dialog.getByRole('switch', { name: '阅读字号' })
    assert.equal(await font.getAttribute('aria-checked'), String(i !== 0))
    if (!i) await font.click()
    await key('Escape')
    await dialog.waitFor({ state: 'hidden' })
    if (!i) await p.reload()
  }
  await button('开始人生').click()
  await button(/更改规则/).click()
  await button(/^命运人生$/).click()
  await button('保存规则').click()
  const input = p.getByLabel('姓名')
  await input.fill('李')
  await input.press('1')
  await input.press('Enter')
  assert.equal(await input.inputValue(), '李1')
  await button('放映这一生').click()
  const first = p.locator('.story.pending button.option').first()
  await first.waitFor()
  await button('收起故事').click()
  const folded = button(/待选择/)
  await folded.waitFor()
  assert.equal(await folded.getAttribute('aria-expanded'), 'false')
  assert.equal(await button('收起故事').count(), 0)
  await folded.click()
  await button(/选择剧情/).click()
  await p.locator('.story.pending button.option:focus').waitFor()
  assert.equal(await button(/选择剧情/).getAttribute('aria-expanded'), 'true')
  // Composition key events cannot be produced through keyboard.press.
  await p.locator('body').dispatchEvent('keydown', { key: '1', code: 'Digit1', isComposing: true })
  await first.waitFor()
  const initial = await exportGame('before')
  const app = createApplication({ initial })
  const expected = app.dispatch({ type: 'choose', ref: initial.g!.story!.ref, index: 0 })
  assert.ok(expected.applied)
  await key('1')
  await p.getByText('已收进手记').waitFor()
  await key('1')
  await p.getByText('这次选择已经处理').waitFor()
  await button('浏览人生手记').click()
  await p
    .getByRole('dialog', { name: '人生手记' })
    .getByText(expected.progress.g!.result!.t, { exact: false })
    .first()
    .waitFor()
  await key('Escape')
  await p.screenshot({ path: dir + '/keyboard.png' })
  const keyboard = await exportGame('keyboard')
  assert.deepEqual(keyboard, JSON.parse(JSON.stringify(expected.progress)))
  await key('s')
  const [picker] = await Promise.all([p.waitForEvent('filechooser'), button(/导入备份/).click()])
  await picker.setFiles(dir + '/before.json')
  await button('确定').click()
  await button(/继续放映.*李1/).click()
  await first.click()
  await p.getByText('已收进手记').waitFor()
  assert.deepEqual(await exportGame('mouse'), keyboard)
  assert.deepEqual(errors, [])
  console.log('Settings, focus, IME, story, notebook and three-way replay passed')
} catch (error) {
  await p.screenshot({ path: dir + '/failure.png' })
  await writeFile(dir + '/failure.txt', String(error) + '\n' + errors.join('\n'))
  throw error
} finally {
  await browser.close()
}
