const { _electron } = require('playwright-core'),
  path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const win = process.platform === 'win32',
  bin =
    process.env.GAME_APP ||
    path.resolve(
      'dist/' +
        (win ? 'Reel1990-Win64/Reel1990.exe' : 'Reel1990-Mac/人生重映1990.app/Contents/MacOS/Electron'),
    )
fs.mkdirSync('temp', { recursive: true })
const tmp = fs.mkdtempSync(path.resolve('temp/reel-'))
const open = async () => {
  const app = await _electron.launch({
    executablePath: bin,
    args: ['--user-data-dir=' + tmp, '--no-first-run'],
    env: { ...process.env, TMPDIR: path.resolve('temp') },
    timeout: 24000,
  })
  try {
    const p = await app.firstWindow({ timeout: 15000 })
    p.setDefaultTimeout(12000)
    p.on('pageerror', (e) => console.log('error', e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 240))
    })
    await p.waitForSelector('#view')
    console.log(
      'loaded',
      p.url(),
      await p.title(),
      await p.evaluate(() => [
        innerWidth,
        innerHeight,
        !!document.querySelector('#view').getContext('webgl2'),
      ]),
    )
    assert.equal(p.url(), 'reel://theatre/play')
    return { p, app }
  } catch (e) {
    await app.close()
    throw e
  }
}
;(async () => {
  const { app, p } = await open()
  let state
  try {
    await p.locator('.menu .ticket').click()
    await p.locator('.castfoot .ticket').click()
    await p.keyboard.press('1')
    await p.keyboard.press('Space')
    await p.locator('.reviewContinue').waitFor()
    await p.keyboard.press('Space')
    await p.locator('.hud').waitFor()
    await p.locator('.navItem').nth(1).click()
    await p.locator('.quota').first().waitFor()
    await p.keyboard.press('Escape')
    await p.waitForTimeout(900)
    await p.screenshot({ path: 'temp/app-screen.jpg', quality: 92 })
    state = await p.evaluate(() => JSON.parse(localStorage['cn.reel90.v1.slot1']).g)
    assert.equal(state.a, 1)
    console.log('saved', state.name, state.a)
  } finally {
    await app.close()
  }
  const { app: next, p: again } = await open()
  try {
    await again.waitForTimeout(1100)
    await again.screenshot({ path: 'temp/relaunch.jpg', quality: 90 })
    await again.locator('.menu .ticket').click()
    await again.waitForSelector('.who')
    assert.deepEqual(
      await again.evaluate(() => JSON.parse(localStorage['cn.reel90.v1.slot1']).g),
      state,
    )
    console.log('desktop relaunch verified')
  } finally {
    await next.close()
  }
})().catch((e) => {
  console.error(String(e.stack).slice(0, 1300))
  process.exitCode = 1
})
