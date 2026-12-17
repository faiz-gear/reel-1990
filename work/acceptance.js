const { chromium } = require('playwright-core'),
  fs = require('node:fs'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  url = require('node:url')
const game = url.pathToFileURL(path.resolve('../outputs/人生重映1990.html')).href
const v1 = 'before/人生重映1990.html'
fs.mkdirSync('temp', { recursive: true })
const photos = fs.mkdirSync('checks', { recursive: true })
async function check(fallback = false) {
  let browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: fallback
      ? ['--disable-webgl']
      : process.platform === 'darwin'
        ? ['--use-angle=metal']
        : ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  let p = await browser.newPage({ viewport: { width: 1366, height: 768 }, offline: true }),
    errors = []
  const press = (k) => p.keyboard.press(k),
    c = (s) => p.locator(s).first().click(),
    delay = (ms) => p.waitForTimeout(ms)
  const selected = (s) =>
    p
      .locator('[title="' + s + '"]')
      .first()
      .click()
  const shot = async (name) => {
    await p.mouse.move(10, 10)
    await delay(650)
    await p.screenshot({ path: 'checks/' + name + '.jpg', quality: 92 })
  }
  const gameReady = () => p.waitForSelector('#view')
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('cn.reel90.v1.slot1')).g)
  p.setDefaultTimeout(6300)
  p.on('request', (r) => {
    if (/^http/.test(r.url())) errors.push(r.url())
  })
  p.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  try {
    let last
    if (!fallback && fs.existsSync(v1)) {
      await p.goto(url.pathToFileURL(path.resolve(v1)).href)
      await gameReady()
      await c('.menu .ticket')
      await c('.castfoot .ticket')
      await press('3')
      await press('Space')
      last = await state()
      await press('s')
      const dl = p.waitForEvent('download')
      await p.getByText('导出全部', { exact: true }).click()
      await (await dl).saveAs('temp/v1-export.json')
      await p.evaluate(() => localStorage.clear())
    }
    await p.goto(game)
    await gameReady()
    const webgl = await p.evaluate(() => !!document.querySelector('#view').getContext('webgl2'))
    assert.equal(webgl, !fallback)
    console.log('renderer', webgl ? 'WebGL' : 'Canvas')
    if (!fallback && last) {
      await selected('存档')
      await p.setInputFiles('#file', 'temp/v1-export.json')
      await p.getByText('确定', { exact: true }).click()
      await c('.menu .ticket')
      assert.deepEqual(await state(), last)
      console.log('v1 -> v2 exact state')
    } else {
      await c('.menu .ticket')
      await p.selectOption('#f', '1')
      await c('.castfoot .ticket')
    }
    if (fallback) {
      await c('.story .option')
      await c('.time .ticket')
      await shot('fallback')
      assert.equal((await state()).a, 1)
      assert.deepEqual(errors, [])
      console.log('Canvas fallback accepted')
      return
    }
    await c('.navItem:nth-child(4)')
    await shot('careers')
    await c('.fieldGrid button:nth-child(2)')
    await c('.wish button')
    assert.equal((await state()).focus, 1)
    await c('.navItem:nth-child(5)')
    await shot('allowance')
    await c('.mission button')
    await shot('store')
    await press('Escape')
    await c('.date')
    await p.waitForSelector('.timeline')
    await press('Escape')
    await selected('菜单')
    await p.getByText('放映设置', { exact: true }).click()
    await p.getByText('精简', { exact: true }).click()
    await p.getByText('已关闭', { exact: true }).first().click()
    await p.getByText('标准', { exact: true }).click()
    await p.locator('#vol').focus()
    await press('Home')
    await shot('preferences')
    await p.getByText('完成', { exact: true }).click()
    await c('.foldStory')
    await delay(410)
    await c('.adjustLens')
    await selected('切到夜间')
    await c('.adjustLens')
    await shot('interact')
    await selected('老相册')
    await p.waitForSelector('.sheet')
    await c('.sheet .option')
    assert.equal((await state()).energy, 80)
    await c('.adjustLens')
    await selected('放大')
    await selected('放大')
    await p.mouse.move(481, 310)
    await p.mouse.down()
    await p.mouse.move(680, 385, { steps: 12 })
    await p.mouse.up()
    assert(
      await p.evaluate(
        () =>
          document.querySelector('#view').style.transform ===
          document.querySelector('#land').style.transform,
      ),
    )
    await selected('缩小')
    await selected('缩小')
    await selected('切到日间')
    await c('.adjustLens')
    await c('.unfold')
    await selected('全屏')
    await p.waitForFunction(() => !!document.fullscreenElement)
    await p.evaluate(() => document.exitFullscreen())
    await press('p')
    for (let i = 0; i < 18; i++) {
      let el = p.locator('.quota input').nth(i % 6)
      await el.focus()
      await press(i < 6 ? 'End' : i < 12 ? 'Home' : 'ArrowRight')
      assert.deepEqual(
        await p.evaluate(() => {
          let ns = [...document.querySelectorAll('.quota strong')].map((x) => Number(x.textContent))
          return [ns.reduce((s, a) => s + a, 0), ns.every((v) => v >= 0 && v <= 100)]
        }),
        [100, true],
      )
    }
    await p.getByText('均衡', { exact: true }).click()
    await p.selectOption('#major', '4')
    await c('.planner ~ .row .primary')
    assert.equal((await state()).focus, 4)
    await press('s')
    await shot('saves')
    await p.setInputFiles('#file', {
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    })
    await p.waitForFunction(() => document.querySelector('#toast').textContent.includes('无法读取'))
    assert.equal((await state()).focus, 4)
    if (last) {
      await p.evaluate(() => {
        const put = Storage.prototype.setItem
        let count = 0
        Storage.prototype.setItem = function (...a) {
          if (++count === 3) throw new DOMException('test', 'QuotaExceededError')
          return put.apply(this, a)
        }
      })
      await p.setInputFiles('#file', 'temp/v1-export.json')
      await p.getByText('确定', { exact: true }).click()
      await p.waitForFunction(() =>
        document.querySelector('#toast').textContent.includes('保留了原有进度'),
      )
      assert.equal((await state()).focus, 4)
      console.log('Import failure rolled back')
    }
    await p.reload()
    await gameReady()
    await c('.menu .ticket')
    assert(
      await p.evaluate(() =>
        document.querySelector('#root').matches('.reading.contrast:not(.compactPins)'),
      ),
    )
    for (let size of [
      [1280, 720],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
      [2560, 1080],
      [1600, 1200],
      [3840, 2160],
      [1280, 800],
    ]) {
      await p.setViewportSize({ width: size[0], height: size[1] })
      await delay(230)
      let bad = await p.evaluate(() =>
        [
          ...document.querySelectorAll(
            '.hud,.hud button,.time,.sceneInfo,.dock,.world,.worldbar,.game aside,.marker:not(.rightPin)',
          ),
        ]
          .filter((x) => {
            let r = x.getBoundingClientRect()
            return (
              r.width > 1 &&
              (r.x < -2 || r.y < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2)
            )
          })
          .map((x) => x.className),
      )
      console.log(size.join('x'), bad)
      assert.deepEqual(bad, [])
    }
    assert.deepEqual(errors, [])
    console.log('interaction tests accepted')
  } finally {
    await browser.close()
  }
}
;(async () => {
  await check(true)
  await check()
})()
