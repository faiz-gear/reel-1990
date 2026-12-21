#!/usr/bin/env node
'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const { constants } = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')

const root = path.resolve(__dirname, '../../../..')
const html = path.join(root, require(path.join(root, 'release.mts')).gamePath)
const chrome =
  process.env.CHROME_PATH ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const hero = '验证小满'
const canvas = process.argv[3] === '--canvas'

async function verify(mode) {
  const base = path.resolve(root, process.env.REEL_QA_DIR || 'qa', 'verify-reel-1990')
  await fs.mkdir(base, { recursive: true })
  const evidence = await fs.mkdtemp(path.join(base, `${mode}-`))
  console.log(`Evidence: ${evidence}`)

  const steps = []
  const errors = []
  const artifacts = []
  let browser, page, failure, storyChoice
  const button = (name) => page.getByRole('button', { name })
  const step = (action, result) => steps.push({ action, result })
  const artifact = (name) => path.join(evidence, name)
  async function shot(name) {
    await page.screenshot({ path: artifact(name), animations: 'disabled' })
    artifacts.push(name)
  }
  async function doctor() {
    assert.equal(page.url(), pathToFileURL(html).href)
    await page.getByRole('heading', { name: '人生重映', exact: true }).waitFor()
    const entry = button(/^(开始人生|继续放映)/)
    await entry.click({ trial: true })
    const renderer = await page.locator('#view').evaluate((surface) =>
      surface.getContext('2d') ? 'Canvas 2D' : surface.getContext('webgl2') || surface.getContext('webgl') ? 'WebGL' : 'unknown',
    )
    assert.equal(renderer, canvas ? 'Canvas 2D' : 'WebGL')
    step('Check active rendering context', renderer)
    assert.deepEqual(errors, [], 'Browser errors')
    step(
      'doctor',
      'Built local HTML opened offline; title and entry button are usable',
    )
  }
  async function gameReady() {
    await page.locator('.game .hud .who').filter({ hasText: hero }).waitFor()
  }
  async function start() {
    await button('开始人生').click()
    await page.getByLabel('姓名').fill(hero)
    await page.getByLabel('开局').selectOption('0')
    await button('放映这一生').click()
    await gameReady()
    step(
      'Start from an empty profile, naming the newborn 验证小满',
      'The game HUD shows 验证小满',
    )
  }
  async function story() {
    const pending = page.locator('.story.pending')
    const title = await pending.locator('h2').innerText()
    const choice = pending.locator('button.option:enabled').first()
    const label = await choice.locator('b').innerText()
    storyChoice = label
    await shot('story-before.png')
    await choice.click()
    await page.locator('.story.settled').getByText('已收进手记').waitFor()
    step(`Choose ${label} in ${title}`, 'The story shows 已收进手记')
    await shot('story-settled.png')
  }
  async function city() {
    await button('城市地图').click()
    const map = page.getByRole('dialog', { name: /^逛逛/ })
    await map.getByRole('button', { name: '住处', exact: true }).waitFor()
    await shot('city-map.png')
    await map.getByRole('button', { name: '住处', exact: true }).click()
    await map.waitFor({ state: 'hidden' })
    await page.locator('.hot[aria-label="书桌"]').click()
    const desk = page.getByRole('dialog', { name: '够到书桌' })
    await desk.getByRole('button', { name: /抓一支铅笔/ }).waitFor()
    step(
      'Open 城市地图, enter 住处, and click 书桌',
      '够到书桌 offers 抓一支铅笔',
    )
    await shot('city-desk.png')
    await page.keyboard.press('Escape')
    await desk.waitFor({ state: 'hidden' })
  }
  async function saves() {
    await page.keyboard.press('s')
    const archive = page.getByRole('dialog', { name: '我的存档' })
    await archive
      .getByText(`${hero} · 1990 年 · 0 岁`, { exact: true })
      .waitFor()
    step(
      'Press S after starting the game',
      'The archive displays the named newborn in slot 1',
    )
    await shot('save-slot.png')

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      archive.getByRole('button', { name: '导出全部' }).click(),
    ])
    assert.match(download.suggestedFilename(), /^人生重映-存档-\d+\.json$/)
    await download.saveAs(artifact('backup.json'))
    artifacts.push('backup.json')
    const backup = JSON.parse(
      await fs.readFile(artifact('backup.json'), 'utf8'),
    )
    assert.equal(backup.version, 'reel-1990-v4')
    assert.equal(backup.slot, 1)
    assert.equal(backup.slots.length, 3)
    assert.equal(backup.slots[0].g.name, hero)
    assert.equal(backup.slots[0].g.a, 0)
    assert.deepEqual(backup.slots.slice(1), [null, null])
    step(
      'Export all saves and parse the downloaded JSON',
      'The v4 backup has 验证小满 in slot 1 and two empty slots',
    )

    await archive.getByRole('button', { name: '回到标题' }).click()
    await page.reload()
    await doctor()
    await button(/继续放映.*验证小满/).click()
    await gameReady()
    step(
      'Return to title, reload the file, and click 继续放映',
      'The game HUD again shows 验证小满',
    )
    if (storyChoice) {
      assert.equal(backup.slots[0].g.result.t, storyChoice)
      assert.equal(await page.locator('.story.settled h2').innerText(), storyChoice)
      step('Check the restored story result', storyChoice)
    }
    await shot('save-resumed.png')
  }

  try {
    await fs.access(html, constants.R_OK).catch(() => {
      throw Error(
        `Missing or unreadable HTML: ${html}. Run npm run build first.`,
      )
    })
    await fs.access(chrome, constants.X_OK).catch(() => {
      throw Error(
        `Chrome is not executable: ${chrome}. Set CHROME_PATH to the Chrome binary.`,
      )
    })
    browser = await chromium.launch({
      executablePath: chrome,
      args: canvas ? ['--disable-webgl'] : ['--enable-unsafe-swiftshader'],
    })
    const context = await browser.newContext({
      offline: true,
      acceptDownloads: true,
      viewport: { width: 1440, height: 900 },
    })
    page = await context.newPage()
    page.setDefaultTimeout(10000)
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto(pathToFileURL(html).href)
    await doctor()
    if (mode === 'doctor') await shot('title.png')
    else {
      await start()
      if (mode === 'story' || mode === 'all') await story()
      if (mode === 'city' || mode === 'all') await city()
      if (mode === 'saves' || mode === 'all') await saves()
    }
    assert.deepEqual(errors, [], 'Browser errors')
  } catch (error) {
    failure = error
    if (page && !page.isClosed()) {
      await shot('failure.png').catch((error) =>
        step('Capture failure screenshot', error.message),
      )
    }
  } finally {
    if (browser) {
      try {
        await browser.close()
        assert.equal(browser.isConnected(), false)
        step(
          'Close the launched browser',
          'Disconnected; disposable profile released',
        )
      } catch (error) {
        step('Close the launched browser', error.message)
        failure ??= error
      }
    }
  }

  for (const name of artifacts) {
    try {
      assert(
        (await fs.stat(artifact(name))).size > 0,
        `Empty artifact: ${name}`,
      )
    } catch (error) {
      step(`Check retained ${name}`, error.message)
      failure ??= error
    }
  }
  await fs.writeFile(
    artifact('run.json'),
    JSON.stringify(
      {
        mode,
        status: failure ? 'failed' : 'passed',
        html,
        chrome,
        steps,
        errors,
        artifacts,
        failure: failure?.message,
      },
      null,
      2,
    ) + '\n',
  )
  assert((await fs.stat(artifact('run.json'))).size > 0)
  if (failure) throw failure
  console.log(`Verified ${mode}; evidence retained after shutdown.`)
}

const mode = process.argv[2] ?? 'saves'
if (
  !['doctor', 'story', 'city', 'saves', 'all'].includes(mode) ||
  process.argv.length > (canvas ? 4 : 3)
) {
  console.error('Usage: verify.cjs [doctor|story|city|saves|all] [--canvas]')
  process.exitCode = 2
} else {
  verify(mode).catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
}
