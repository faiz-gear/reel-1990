import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createApplication } from '../src/core/application.ts'
import type { Progress } from '../src/core/model.ts'

const html = 'outputs/人生重映1990-v4.0.html'
const dir = 'qa/months'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 } })
const errors: string[] = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
p.setDefaultTimeout(6000)
const button = (name: string | RegExp) => p.getByRole('button', { name })
const key = (name: string) => p.keyboard.press(name)
async function exportGame(name: string): Promise<Progress> {
  await key('s')
  const [file] = await Promise.all([p.waitForEvent('download'), button('导出全部').click()])
  const path = dir + '/' + name + '.json'
  await file.saveAs(path)
  await key('Escape')
  const { slot, slots, meta } = JSON.parse(await readFile(path, 'utf-8'))
  return { slot, meta, g: slots[slot - 1].g, forks: slots[slot - 1].forks }
}

try {
  await p.goto(pathToFileURL(html).href)
  await button('开始人生').click()
  await p.getByLabel('姓名').fill('陆桥')
  await p.getByLabel('开局').selectOption('6')
  await button('放映这一生').click()
  await p.locator('.story.pending').waitFor()
  const before = await exportGame('before')
  const parts = async () => (await p.locator('.quota strong').allTextContents()).map(Number)
  const selected = [30, 25, 0, 20, 10, 15]
  const choosePlan = async () => {
    await key('p')
    await button('均衡').click()
    await button('增加学业').click()
    await button('减少学业').click()
    const slider = p.getByLabel('专长时间')
    await slider.press('ArrowRight')
    assert.equal(await slider.inputValue(), '25')
    assert.equal(await p.locator('.quota input:focus').count(), 1)
    assert.deepEqual(await parts(), selected)
    assert.match(await p.locator('.projection').innerText(), /压力.*快乐/)
    await p.locator('#major').selectOption('3')
  }
  for (const mode of ['standard', 'large']) {
    await choosePlan()
    await p.screenshot({ animations: 'disabled', path: dir + '/' + mode + '.png' })
    await button('还原').press('Enter')
    assert.deepEqual(await parts(), before.g!.plan)
    assert.equal(await p.getByRole('dialog').locator(':focus').innerText(), '还原')
    await button('多赚一点').click()
    await key('Escape')
    await choosePlan()
    await button('取消').click()
    await key('Escape')
    await button('放映设置').click()
    const font = p.getByRole('switch', { name: '阅读字号' })
    await font.click()
    await button('完成').click()
  }
  assert.deepEqual(await exportGame('discarded'), before)
  await choosePlan()
  await button('保存计划').click()
  await p.getByText('日常安排已更新').waitFor()
  // The toast confirms gameplay. Reload only after IndexedDB confirms the transaction.
  await p.getByRole('status').getByText('已保存', { exact: true }).waitFor()
  await p.reload()
  await button(/继续放映.*陆桥/).click()
  await key('p')
  assert.deepEqual(await parts(), selected)
  assert.equal(await p.locator('#major').inputValue(), '3')
  await key('Escape')
  await p.locator('.story.pending button.option:enabled').first().click()
  const planned = await exportGame('planned')
  const expected = createApplication({ initial: planned }).dispatch({ type: 'advance', months: 1 })
  assert.ok(expected.applied)
  await button(/快进 · N/).click()
  await button('过一个月').click()
  await p.getByRole('dialog', { name: '成长回顾' }).waitFor()
  await p.screenshot({ animations: 'disabled', path: dir + '/review.png' })
  await key('Escape')
  const next = await exportGame('advanced')
  assert.deepEqual(next, JSON.parse(JSON.stringify(expected.progress)))
  if (next.g!.story) await p.locator('.story.pending button.option:enabled').first().click()
  await key('r')
  await p.getByLabel('查找亲友').fill(next.g!.people[0].name)
  await p.locator('.address .option:visible').first().click()
  await button('设为星标').click()
  await button(/★ 星标/).waitFor()
  await p.screenshot({ animations: 'disabled', path: dir + '/relationship.png' })
  await key('Escape')
  const starred = await exportGame('starred')
  assert.equal(starred.g!.people[0].star, true)
  for (let n = 0; n < 2; n++) {
    await key('r')
    await p
      .getByRole('dialog')
      .getByRole('button', { name: /近况与来信/ })
      .click()
    await p.getByRole('dialog', { name: '近况与来信' }).waitFor()
    await key('Escape')
    await button('我的').first().click()
    await button('健康档案').click()
    await p.getByRole('dialog', { name: '健康档案' }).waitFor()
    await p.screenshot({ animations: 'disabled', path: dir + '/clinic.png' })
    await key('Escape')
  }
  assert.deepEqual(await exportGame('views'), starred)
  await key('a')
  await p.getByText(/秒后快进/).waitFor()
  await key('p')
  await key('Escape')
  await p.waitForTimeout(3400)
  assert.deepEqual(await exportGame('interrupted'), starred)
  await key('a')
  await key('a')
  await p.getByRole('dialog', { name: '成长回顾' }).waitFor()
  await p.waitForTimeout(5300)
  assert.ok(await p.getByRole('dialog', { name: '成长回顾' }).isVisible())
  await key('Escape')
  const fast = await exportGame('auto')
  const manual = createApplication({ initial: starred }).dispatch({ type: 'advance', months: 1200 })
  assert.deepEqual(fast, JSON.parse(JSON.stringify(manual.progress)))
  await key('a')
  if (fast.g!.story) await p.locator('.story.pending button.option:enabled').first().click()
  await button('我的').first().click()
  await button('人生安排').click()
  await button(/^2 秒$/).click()
  await key('Escape')
  await key('a')
  await key('n')
  const review = p.getByRole('dialog', { name: '成长回顾' })
  await review.getByText(/秒后继续/).waitFor()
  assert.match(await review.getByRole('timer').innerText(), /秒后继续/)
  await key('a')
  await review.getByText('已切回手动').waitFor()
  await p.waitForTimeout(2200)
  assert.ok(await review.isVisible())
  await key('Escape')
  assert.deepEqual(errors, [])
  console.log('生活计划、字号、焦点、重载、成长回顾与应用进度一致')
} catch (error) {
  await p.screenshot({ animations: 'disabled', path: dir + '/failure.png' })
  await writeFile(dir + '/failure.txt', String(error) + '\n' + errors.join('\n'))
  throw error
} finally {
  await browser.close()
}
