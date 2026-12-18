import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { chromium, type Page, type BrowserContext } from 'playwright-core'
import { createApplication } from '../src/core/application.ts'
import type { Backup } from '../src/core/saves.ts'

const html = pathToFileURL('outputs/人生重映1990-v4.0.html').href
const dir = 'qa/recovery/'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const errors: string[] = []
const steps: string[] = []
async function open(context: BrowserContext) {
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(html)
  await page.getByRole('heading', { name: '人生重映', exact: true }).waitFor()
  return page
}
function button(p: Page, name: string | RegExp) {
  return p.getByRole('button', { name, exact: typeof name === 'string' })
}
async function select(p: Page, path: string) {
  const [picker] = await Promise.all([p.waitForEvent('filechooser'), button(p, /导入备份/).click()])
  await picker.setFiles(dir + path + '.json')
}
async function download(p: Page, path: string, label = '导出全部'): Promise<Backup> {
  const [file] = await Promise.all([p.waitForEvent('download'), button(p, label).click()])
  const name = dir + path + '.json'
  await file.saveAs(name)
  return JSON.parse(await readFile(name, 'utf8'))
}
// Fault at the browser boundary, after a real put succeeded but before commit.
async function abortNextWrite(p: Page) {
  await p.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (...args) {
      IDBObjectStore.prototype.put = put
      const request = put.apply(this, args)
      request.addEventListener('success', () => this.transaction.abort(), { once: true })
      return request
    }
  })
}
const ctx = await browser.newContext({ offline: true, viewport: { width: 1280, height: 720 } })
let p: Page | undefined
try {
  const app = createApplication({ now: () => 123 })
  const hero = {
    name: '李夏',
    seed: 'abort57',
    o: 0,
    f: 1,
    gift: 1,
    begin: 0,
    quest: 3,
    memory: 0,
    mode: 0,
    danger: 1,
    free: 0,
    approach: 1,
    challenge: 0,
  }
  const opening = app.dispatch({ type: 'start', hero, slot: 2 })
  app.dispatch({ type: 'choose', ref: opening.progress.g!.story!.ref, index: 0 })
  await writeFile(dir + 'before.json', JSON.stringify(app.backup()))
  p = await open(ctx)
  await button(p, '我的存档').click()
  await select(p, 'before')
  await button(p, '确定').click()
  await button(p, /继续放映.*李夏/).click()
  await abortNextWrite(p)
  await p.keyboard.press('n')
  await p.getByText('阅历 +4', { exact: true }).waitFor({ state: 'attached' })
  await button(p, '重试保存').waitFor()
  await p.keyboard.press('Escape')
  await button(p, '暂停或播放').click()
  await button(p, '下一个片段').click()
  assert.equal(await p.getByRole('slider', { name: '回放进度' }).inputValue(), '1')
  await p.screenshot({ path: dir + 'unsaved.png', animations: 'disabled' })
  await button(p, '回看与换主角').click()
  await p.getByText('片尾净资产', { exact: false }).waitFor()
  await button(p, '重试保存').waitFor()
  await p.keyboard.press('Escape')
  await button(p, '我的存档').click()
  await button(p, /导入备份/).click()
  await button(p, '取消').click()
  await p.getByText('阅历 +4', { exact: true }).waitFor()
  const latest = await download(p, 'latest', '导出最新备份')
  assert.equal(latest.meta.xp, 4)
  assert.equal(latest.meta.runs.length, 1)
  assert.equal(latest.slots[1]?.g.done, true)
  const other = await open(ctx)
  await button(other, '我的存档').click()
  assert.deepEqual(await download(other, 'rolled-back'), JSON.parse(JSON.stringify(app.backup())))
  await other.close()
  steps.push('片尾真实 IndexedDB 事务中止。第二个页面读到上一次提交，原页面仍可导出结局与 4 点阅历')
  await button(p, '重试保存').click()
  await p.getByText('已保存', { exact: true }).waitFor()
  await p.reload()
  await button(p, '我的存档').click()
  assert.deepEqual(await download(p, 'retried'), latest)
  steps.push('重试并刷新后与未保存的导出完全一致')
  await p.keyboard.press('Escape')
  await button(p, /人生片库/).click()
  await p.getByText('人生阅历', { exact: true }).waitFor()
  await button(p, '回看').click()
  await p.getByText('片尾净资产', { exact: false }).waitFor()
  await p.keyboard.press('Escape')
  steps.push('片尾暂停、切换片段、回看片库，未保存时能取消切换')
  const preview = app.dispatch({ type: 'previewImport', json: JSON.stringify(latest) })
  assert.ok(preview.preview)
  app.dispatch({ type: 'import', token: preview.preview.token })
  const branch = app.dispatch({
    type: 'start',
    hero: { ...hero, seed: 'lifebranch7179', name: '许言', begin: 6 },
    slot: 1,
  })
  assert.equal(branch.progress.forks.length, 1)
  await writeFile(dir + 'two-slots.json', JSON.stringify(app.backup()))
  await button(p, '我的存档').click()
  await select(p, 'two-slots')
  await button(p, '取消').click()
  assert.deepEqual(await download(p, 'cancelled'), latest)
  await select(p, 'two-slots')
  await abortNextWrite(p)
  await button(p, '确定').click()
  await p.getByText(/导入中止/).waitFor()
  assert.deepEqual(await download(p, 'aborted'), latest)
  await p.reload()
  await button(p, '我的存档').click()
  assert.deepEqual(await download(p, 'aborted-reload'), latest)
  steps.push('导入前确认替换范围，取消和事务中止均保留原档')
  await select(p, 'two-slots')
  await button(p, '确定').click()
  await button(p, /继续放映.*许言/).click()
  for (let i = 0; i < 2; i++) {
    await p.locator('.story.pending button.option:enabled').first().click()
    await p.keyboard.press('n')
    await p.getByRole('dialog', { name: '成长回顾' }).waitFor()
    await p.keyboard.press('Escape')
  }
  await button(p, '我的存档').click()
  const library = await download(p, 'library')
  assert.equal(library.meta.runs.length, 2)
  assert.equal(library.meta.forks.length, 1)
  assert.equal(library.meta.xp, 9)
  await p.close()
  const second = await browser.newContext({ offline: true, viewport: { width: 1280, height: 720 } })
  p = await open(second)
  await button(p, '我的存档').click()
  await select(p, 'library')
  await button(p, '确定').click()
  await button(p, /继续放映.*许言/).waitFor()
  await p.reload()
  await button(p, '我的存档').click()
  assert.deepEqual(await download(p, 'restored'), library)
  await p.keyboard.press('Escape')
  await button(p, /人生片库/).click()
  assert.equal(
    await p
      .locator('.sheet .item img')
      .evaluateAll(
        (images) => images.filter((x) => x instanceof HTMLImageElement && !x.naturalWidth).length,
      ),
    0,
  )
  await p.screenshot({ path: dir + 'library.png', animations: 'disabled' })
  await button(p, '重映最近一卷的岔路').click()
  await button(p, /同桌的半块橡皮/).click()
  await button(p, '存入').first().click()
  await button(p, '取消').click()
  await button(p, /人生片库/).click()
  await button(p, '重映最近一卷的岔路').click()
  await button(p, /同桌的半块橡皮/).click()
  await abortNextWrite(p)
  await button(p, '存入').last().click()
  await button(p, '重试保存').waitFor()
  await p.keyboard.press('s')
  await button(p, '载入').first().click()
  await button(p, '取消').click()
  const replay = await download(p, 'replay', '导出最新备份')
  assert.equal(replay.slot, 3)
  assert.deepEqual(replay.slots.slice(0, 2), library.slots.slice(0, 2))
  assert.deepEqual(replay.meta, library.meta)
  const fork = library.meta.forks[0]
  assert.notEqual(replay.slots[2]!.g.runid, fork.runid)
  assert.deepEqual({ ...replay.slots[2]!.g, runid: fork.runid }, fork)
  await button(p, '重试保存').click()
  await p.getByText('已保存', { exact: true }).waitFor()
  await p.reload()
  await button(p, '我的存档').click()
  assert.deepEqual(await download(p, 'replay-reloaded'), replay)
  steps.push(
    '另一份浏览器资料恢复两个结局与岔路，取消覆盖后另存至第三档，故障重试保留原结局和 9 点阅历',
  )
  const failure = await second.newPage()
  await failure.addInitScript(() => {
    const read = IDBObjectStore.prototype.getAll
    IDBObjectStore.prototype.getAll = function (...args) {
      IDBObjectStore.prototype.getAll = read
      const request = read.apply(this, args)
      request.onsuccess = () => this.transaction.abort()
      return request
    }
  })
  await failure.goto(html)
  await failure.getByText('存档读取失败').waitFor()
  await button(failure, '我的存档').click()
  assert.equal(await button(failure, '导出全部').count(), 0)
  await button(failure, '重新读取').click()
  await button(failure, /继续放映.*许言/).waitFor()
  steps.push('读取中止时阻止伪完整备份，重试找回主角')
  assert.deepEqual(errors, [])
} catch (error) {
  if (p) await p.screenshot({ path: dir + 'failure.png' })
  errors.push(String(error))
  throw error
} finally {
  await browser.close()
  await writeFile(dir + 'run.json', JSON.stringify({ steps, errors }, null, 2))
  console.log(dir, steps, errors)
}
