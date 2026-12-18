import { remember, change, pairs, wire, steam, transfer } from './solve.mts'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { chromium, type Page } from 'playwright-core'
import type { Life } from '../src/core/model.ts'

const html = pathToFileURL('outputs/人生重映1990-v4.0.html').href

await mkdir('qa/activities', { recursive: true })
const root = await mkdtemp('qa/activities/run-')
console.log('Activities evidence', root)
for (const backend of ['WebGL', 'Canvas 2D']) {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: [backend === 'WebGL' ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
  })
  const dir = root + '/' + backend.replace(' 2D', '')
  await mkdir(dir, { recursive: true })
  let page!: Page
  const errors: string[] = []
  const checks: string[] = []
  const key = (name: string) => page.keyboard.press(name)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const shot = (name: string) =>
    page.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled' })
  const visit = async (name: string) => {
    await key('m')
    await page
      .getByRole('dialog', { name: /^逛逛/ })
      .getByRole('button', { name, exact: true })
      .click()
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
  }
  const pin = async (name: string) => {
    await page.locator('.hot[aria-label="' + name + '"]').click()
    await page.getByRole('dialog').waitFor()
  }
  async function start(age: number) {
    page = await browser.newPage({
      offline: true,
      acceptDownloads: true,
      viewport: { width: 1440, height: 900 },
    })
    page.setDefaultTimeout(6000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.goto(html)
    await page.getByRole('heading', { name: '人生重映', exact: true }).waitFor()
    const renderer = await page
      .locator('canvas#view')
      .evaluate((c: HTMLCanvasElement) =>
        c.getContext('2d')
          ? 'Canvas 2D'
          : c.getContext('webgl2') || c.getContext('webgl')
            ? 'WebGL'
            : 'unknown',
      )
    assert.equal(renderer, backend)
    await button('开始人生').click()
    await page.getByRole('button', { name: /厂区的汽笛/ }).click()
    await page.getByLabel('姓名').fill('小岚')
    await page.getByLabel('开局').selectOption(String(age))
    await page.getByLabel('天赋').selectOption('1')
    await button('放映这一生').click()
    await page.locator('.hud .who').filter({ hasText: '小岚' }).waitFor()
    checks.push('开局 ' + age + ' 岁')
  }
  async function download(name: string): Promise<Life> {
    await key('s')
    const [file] = await Promise.all([page.waitForEvent('download'), button('导出全部').click()])
    const path = dir + '/' + name + '.json'
    await file.saveAs(path)
    await key('Escape')
    const backup = JSON.parse(await readFile(path, 'utf8'))
    return backup.slots[backup.slot - 1].g
  }
  try {
    await start(6)
    const initial = await download('before-stage')
    await visit('住处')
    await button('菜单').click()
    await button('放映设置').click()
    const motion = page.getByRole('switch', { name: '动态效果' })
    if ((await motion.getAttribute('aria-checked')) === 'true') await motion.click()
    await button('完成').click()
    await page.mouse.move(5, 5)
    await page.locator('.touchRing,.shimmer').first().waitFor({ state: 'detached' })
    const capture = () =>
      page.screenshot({ clip: { x: 350, y: 370, width: 650, height: 315 }, animations: 'disabled' })
    const still = await capture()
    // Verify stillness over a visible interval, even while the stage loop is running.
    await page.waitForTimeout(630)
    assert.ok(still.equals(await capture()), '动态效果关闭后人物和场景应保持静止')
    await button('镜头工具').click()
    await button('放大').click()
    const view = page.locator('canvas#view')
    const enlarged = await view.boundingBox()
    await page.mouse.move(706, 557)
    await page.mouse.down()
    await page.mouse.move(636, 512, { steps: 5 })
    await page.mouse.up()
    const shifted = await view.boundingBox()
    assert.ok(shifted!.x < enlarged!.x - 6)
    await shot('pan')
    await button('重置镜头').click()
    assert.ok((await view.boundingBox())!.width < shifted!.width)
    await page.mouse.click(1080, 650)
    assert.equal(await page.getByRole('dialog').count(), 0)
    await visit('校园')
    await pin('图书角')
    await key('Escape')
    assert.deepEqual(await download('after-stage'), initial)
    checks.push('关动效、放大、拖动、重置、移动和切场景均不改变进度')
    await page.close()
    await start(22)
    const adult = await download('adult')
    await visit('街巷')
    await pin('末班车换乘')
    await shot('route')
    await transfer(page)
    const route = await download('route')
    assert.equal(route.energy, adult.energy - 20)
    assert.deepEqual(route.story, adult.story)
    assert.equal(route.log.at(-1)!.pic, 'city')
    assert.match(route.log.at(-1)!.b, /准点/)
    checks.push('末班车换乘与按住回车')
    await page.close()
    await start(15)
    const teen = await download('teen')
    await visit('校园')
    await pin('黑板挑战')
    await shot('memory')
    await remember(page)
    const memory = await download('memory')
    assert.deepEqual(memory.story, teen.story)
    assert.equal(memory.energy, 80)
    assert.match(memory.log.at(-1)!.b, /全对/)
    await visit('小馆')
    await pin('柜台找零')
    await shot('change')
    await change(page)
    const cashier = await download('change')
    assert.equal(cashier.energy, 60)
    assert.equal(cashier.log.at(-1)!.pic, 'shop')
    assert.match(cashier.log.at(-1)!.b, /算对/)
    assert.ok(cashier.cash > teen.cash)
    assert.deepEqual(cashier.story, teen.story)
    await pin('蒸笼拼单')
    await shot('orders')
    await steam(page)
    const orders = await download('orders')
    assert.equal(orders.energy, 40)
    assert.equal(orders.log.at(-1)!.pic, 'shop')
    assert.match(orders.log.at(-1)!.b, /刚好/)
    assert.ok(orders.cash > cashier.cash)
    await visit('校园')
    await pin('机房接线')
    await shot('wire')
    await wire(page)
    const circuit = await download('circuit')
    assert.equal(circuit.energy, 20)
    assert.equal(circuit.log.at(-1)!.pic, 'school')
    assert.match(circuit.log.at(-1)!.b, /亮了/)
    assert.deepEqual(circuit.story, teen.story)
    assert.equal(circuit.log.length, teen.log.length + 4)
    checks.push('蒸笼拼单、机房接线与鼠标选择后按回车')
    checks.push('黑板挑战、柜台找零与快速重复的数字键')
    await page.close()
    await start(6)
    const young = await download('young')
    await visit('街巷')
    await pin('拍画片')
    await key('Escape')
    assert.deepEqual(await download('escaped'), young)
    await pin('拍画片')
    await shot('flick')
    await page.waitForFunction(() => {
      const left = parseFloat(document.querySelector<HTMLElement>('.gauge .win')!.style.left)
      const x = parseFloat(document.querySelector<HTMLElement>('#needle')!.style.left)
      return x > left + 7 && x < left + 16
    })
    await page.keyboard.down('Space')
    await page.keyboard.down('Space')
    await page.keyboard.up('Space')
    const flick = await download('flick')
    assert.equal(flick.flags.card, true)
    assert.equal(flick.energy, 80)
    assert.deepEqual(flick.story, young.story)
    assert.match(flick.log.at(-1)!.b, /翻面/)
    await visit('住处')
    await pin('相册找对子')
    await shot('pairs')
    await pairs(page)
    const photos = await download('photos')
    assert.equal(photos.energy, 60)
    assert.equal(photos.log.at(-1)!.pic, 'home')
    assert.match(photos.log.at(-1)!.b, /四对/)
    assert.deepEqual(photos.story, young.story)
    assert.equal(photos.log.length, young.log.length + 2)
    checks.push('相册找对子与鼠标翻牌')
    checks.push('拍画片在绿区按住空格只结算一次')
    await page.close()
    await start(6)
    const before = await download('initial')
    await visit('住处')
    await pin('书桌')
    await button('3 次').click()
    await shot('desk')
    await key('Escape')
    assert.deepEqual(await download('cancel'), before)
    await pin('书桌')
    await button('3 次').click()
    const option = page.locator('.activitySheet .option').nth(1)
    assert.match(await option.innerText(), /制造 \+15/)
    await option.click()
    const after = await download('batch')
    assert.equal(after.energy, before.energy - 60)
    assert.equal(after.log.length, before.log.length + 1)
    assert.equal(after.log.at(-1)!.t, '练习制造 × 3')
    assert.deepEqual(after.story, before.story)
    assert.ok(after.skills[4] - before.skills[4] >= 12 && after.skills[4] - before.skills[4] <= 18)
    await pin('书桌')
    assert.equal(await page.locator('.runCount button').count(), 2)
    await page.locator('.activitySheet .option').first().click()
    await pin('书桌')
    await page.locator('.activitySheet .option').first().click()
    await pin('书桌')
    assert.equal(await page.locator('.activitySheet .option:disabled').count(), 2)
    await key('Escape')
    const exhausted = await download('exhausted')
    assert.equal(exhausted.energy, 0)
    assert.equal(exhausted.log.length, after.log.length + 2)
    checks.push('书桌取消、批量练习、剩余次数、单次练习与精力耗尽')
    await page.close()
    assert.deepEqual(errors, [])
    console.log(backend, checks)
  } catch (error) {
    if (page! && !page.isClosed()) await shot('failure')
    errors.push(String(error))
    throw error
  } finally {
    await browser.close()
    await writeFile(dir + '/run.json', JSON.stringify({ backend, checks, errors }, null, 2))
  }
}
