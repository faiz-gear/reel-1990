import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { mkdir, mkdtemp, writeFile, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createApplication } from '../src/core/application.ts'

const sizes = [
  [1280, 720],
  [1280, 800],
  [1366, 768],
  [1440, 900],
  [1600, 1200],
  [1920, 1080],
  [2560, 1080],
  [3840, 2160],
]
await mkdir('qa/desktop', { recursive: true })
const dir = await mkdtemp('qa/desktop/run-')
console.log(dir)
const html = pathToFileURL('outputs/人生重映1990-v4.0.html').href
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 } })
p.setDefaultTimeout(6000)
const errors: string[] = [],
  checks: string[] = [],
  overflow: string[] = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const button = (name: string) => p.getByRole('button', { name, exact: true })
const click = (name: string) => button(name).first().click()
const key = (name: string) => p.keyboard.press(name)
const dialog = p.getByRole('dialog')
const close = async () => {
  await key('Escape')
  await dialog.waitFor({ state: 'hidden' })
}

async function measure(panel: string, large: boolean) {
  await dialog.waitFor()
  const heading = await dialog.getAttribute('aria-label')
  assert(heading)
  // Wait for the paper opening and dialog transitions to finish before measuring.
  await p.locator('aside,.sheet').evaluateAll(async (nodes) => {
    await Promise.all(nodes.flatMap((node) => node.getAnimations().map((a) => a.finished)))
  })
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await p.waitForFunction(
      () =>
        Math.abs(document.querySelector('#root')!.getBoundingClientRect().width - innerWidth) < 2,
    )
    const tag = [large ? '大字' : '标准', width + '×' + height, panel, heading].join(' ')
    const failures = await p.evaluate(() => {
      const bad: string[] = []
      for (const node of document.querySelectorAll<HTMLElement>(
        '.sheet,.sheet article,.game .worldbar>.row:first-child,.hud,.game footer,.navItem,.sumInput,.marketRow,.tabs,.sheet .item,.sheet button,.story,.story .option',
      )) {
        const rect = node.getBoundingClientRect()
        if (!rect.width) continue
        if (
          node.scrollWidth - node.clientWidth > 4 ||
          rect.left < -3 ||
          rect.right > innerWidth + 3
        )
          bad.push(
            node.className +
              ' ' +
              node.textContent?.trim().slice(0, 22) +
              ' ' +
              [node.scrollWidth - node.clientWidth, rect.left, rect.right]
                .map(Math.round)
                .join('/'),
          )
      }
      const sheet = document.querySelector('.sheet')!.getBoundingClientRect()
      if (sheet.top < -2 || sheet.bottom > innerHeight + 2) bad.push('弹窗超出屏幕')
      if (!document.querySelector('main')!.inert) bad.push('背后场景仍可操作')
      return bad
    })
    checks.push(tag)
    overflow.push(...failures.map((f) => tag + ' ' + f))
    if ((width === 1280 && height === 720) || (failures.length && overflow.length < 5))
      await p.screenshot({
        path: dir + '/' + panel + '-' + width + '-' + (large ? 'large' : 'default') + '.png',
        animations: 'disabled',
      })
  }
  await p.setViewportSize({ width: 1280, height: 720 })
  await key('Tab')
  assert.equal(await dialog.locator(':focus').count(), 1, panel)
  await key('Shift+Tab')
  assert.equal(await dialog.locator(':focus').count(), 1, panel)
}
try {
  // Same adult household, career and letter as the v3 layout check, through the import UI.
  const hero = { seed: 'layout', name: '胡悦', f: 1, o: 3, gift: 6, quest: 1, mode: 1, begin: 35 }
  const source = createApplication({ now: () => 32 }).dispatch({ type: 'start', hero }).progress.g!
  const app = createApplication({
    now: () => 33,
    initial: {
      g: {
        ...source,
        a: 54,
        m: 0,
        job: 3,
        level: 3,
        cash: 6000000,
        skills: source.skills.map((v, i) => (i === 3 ? 158 : v)),
        spouse: 3,
        mail: [{ type: 'wedding', id: 2, at: 24528, due: 24531 }],
        people: source.people.map((p) => (p.id === 3 ? { ...p, single: false } : p)),
      },
    },
  })
  assert(app.dispatch({ type: 'welcome', kind: '收养' }).applied)
  const g = app.progress().g!
  const household = createApplication({
    now: () => 34,
    initial: { g: { ...g, people: g.people.map((p) => (p.kid ? { ...p, offset: -28 } : p)) } },
  })
  const fixture = household.backup()
  await writeFile(dir + '/fixture.json', JSON.stringify(fixture))
  await p.goto(html)
  await click('我的存档')
  const [chooser] = await Promise.all([p.waitForEvent('filechooser'), click('导入备份')])
  await chooser.setFiles(dir + '/fixture.json')
  await click('确定')
  await p.getByRole('button', { name: /继续放映/ }).click()
  await p.locator('.story.pending').waitFor()
  for (const large of [false, true]) {
    await key('Escape')
    await click('放映设置')
    const font = dialog.getByRole('switch', { name: '阅读字号' })
    if (large) await font.click()
    assert.equal(await font.getAttribute('aria-checked'), String(large))
    await measure('settings', large)
    await click('更改策略')
    await measure('arrangements', large)
    await close()
    await key('r')
    await measure('people', large)
    await dialog.locator('.address .option').first().click()
    await measure('profile', large)
    await close()
    await key('r')
    await click('家庭与传承')
    await measure('family', large)
    await close()
    await key('l')
    await measure('inbox', large)
    await click('回复')
    await measure('reply', large)
    await close()
    await click('我的')
    await measure('self', large)
    await click('健康档案')
    await measure('clinic', large)
    await close()
    await click('事业')
    await measure('career', large)
    await click('第二身份')
    await measure('projects', large)
    await click('旗下资产')
    await measure('firms', large)
    await click('投资新项目')
    await measure('deals', large)
    await close()
    await click('资产')
    await measure('accounts', large)
    await click('品质生活')
    await measure('lifestyle', large)
    await click('投资组合')
    await measure('portfolio', large)
    await click('定投与再平衡')
    await measure('strategy', large)
    await close()
    await click('资产')
    await click('投资组合')
    await p.locator('.marketRow').nth(2).getByText('买入').click()
    await p.getByLabel('交易金额（元）').fill('2000000')
    await measure('order', large)
    await close()
    for (const [shortcut, name] of [
      ['m', 'map'],
      ['p', 'plan'],
      ['手记', 'notebook'],
    ]) {
      if (shortcut === '手记') await click(shortcut)
      else await key(shortcut)
      await measure(name, large)
      await close()
    }
    console.log(large ? '大字' : '标准', checks.length, overflow.length)
  }
  await key('s')
  const [backup] = await Promise.all([p.waitForEvent('download'), click('导出全部')])
  await backup.saveAs(dir + '/after.json')
  assert.deepEqual(
    JSON.parse(await readFile(dir + '/after.json', 'utf8')),
    JSON.parse(JSON.stringify(fixture)),
  )
  assert.deepEqual(errors, [])
  assert.deepEqual(overflow, [])
  assert.equal(checks.length, 336)
} catch (error) {
  await p.screenshot({ path: dir + '/failure.png' })
  console.error(checks.at(-1), errors, await p.locator('body').innerText())
  throw error
} finally {
  await writeFile(dir + '/run.json', JSON.stringify({ checks, errors, overflow }, null, 2))
  await browser.close()
}
