import { handover } from './household.mts'
import { createApplication } from '../src/core/application.ts'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import type { Backup } from '../src/core/saves.ts'
const html = pathToFileURL('outputs/人生重映1990-v4.0.html').href
await mkdir('qa/enterprise', { recursive: true })
const dir = await mkdtemp('qa/enterprise/run-')
console.log(dir)
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 } })
p.setDefaultTimeout(4000)
const errors: string[] = []
const evidence: string[] = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text())
})
const button = (name: string | RegExp) =>
  p.getByRole('button', { name, exact: typeof name === 'string' })
const click = (name: string | RegExp) => button(name).first().click()
const close = () => p.keyboard.press('Escape')
const shot = async (name: string) => {
  await p.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled' })
  evidence.push(name)
}
async function backup(name: string): Promise<Backup> {
  await p.keyboard.press('s')
  const [download] = await Promise.all([p.waitForEvent('download'), click('导出全部')])
  const path = dir + '/' + name + '.json'
  await download.saveAs(path)
  await close()
  return JSON.parse(await readFile(path, 'utf8'))
}
async function importGame(data: unknown, name: string) {
  await p.getByText('已保存', { exact: true }).waitFor()
  await p.reload()
  await click('我的存档')
  const path = dir + '/' + name + '.json'
  await writeFile(path, JSON.stringify(data))
  const [input] = await Promise.all([p.waitForEvent('filechooser'), click('导入备份')])
  await input.setFiles(path)
  await click('确定')
  await click(/继续放映/)
}
try {
  await p.goto(html)
  await click('开始人生')
  await p.getByLabel('姓名').fill('陆桥')
  await p.getByLabel('开局').selectOption('35')
  await click('放映这一生')
  await p.locator('.story.pending').waitFor()
  const before = await backup('adult')
  await click('事业')
  await p.getByLabel('只看可入职').uncheck()
  assert.equal(await p.locator('[data-post]').count(), 14)
  await shot('hire')
  await click('第二身份')
  const care = p.locator('.item').filter({ hasText: '家庭照护' })
  await care.getByRole('button').click()
  await close()
  const performed = await backup('project')
  assert.equal(performed.slots[0]!.g.energy, before.slots[0]!.g.energy - 15)
  assert.deepEqual(performed.slots[0]!.g.story, before.slots[0]!.g.story)
  await click('事业')
  await click('经营')
  await click('筹备')
  await click(/独资开店/)
  await shot('shop')
  await close()
  const shop = await backup('store')
  assert.equal(shop.slots[0]!.g.cash, performed.slots[0]!.g.cash - 2000)
  await click('资产')
  await click('投资组合')
  await p.locator('.marketRow').nth(2).getByText('买入').click()
  const amount = p.getByLabel('交易金额（元）')
  await amount.fill('001000')
  await p
    .locator('#estimate')
    .getByText(/持仓成本/)
    .waitFor()
  await close()
  const source = shop.slots[0]!.g
  const first = createApplication({
    initial: {
      g: {
        ...source,
        a: 54,
        m: 0,
        cash: 6000000,
        job: 3,
        edu: 2,
        grad: 22,
        major: 3,
        flags: {},
        focus: 3,
        skills: Array(14).fill(120),
        mail: [{ type: 'wedding', at: 24528, due: 24531, id: 2 }],
      },
    },
  })
  first.dispatch({ type: 'reply', mail: first.progress().g!.mail[0], index: 0 })
  await importGame(first.backup(), 'after-feast')
  await click('资产')
  await click('投资组合')
  const tech = p.locator('.marketRow').nth(2)
  await tech.getByText('买入').click()
  await amount.fill('1.5')
  assert.ok(await button('确认买入').isDisabled())
  await amount.fill('2000000')
  await amount.dispatchEvent('compositionstart')
  await amount.press('Enter')
  await amount.dispatchEvent('compositionend')
  assert.ok(await amount.isVisible())
  await shot('order')
  await amount.press('Enter')
  await shot('confirm')
  await click('取消')
  await close()
  assert.equal((await backup('cancelled')).slots[0]!.g.cash, 5999320)
  await click('资产')
  await click('投资组合')
  await tech.getByText('买入').click()
  await amount.fill('2000000')
  await click('确认买入')
  await click('确定')
  await tech.getByText('卖出').click()
  await click('25%')
  assert.equal(await amount.inputValue(), '500000')
  await click('确认卖出')
  await click('确定')
  await shot('portfolio')
  await close()
  const after = (await backup('after')).slots[0]!.g
  assert.deepEqual([after.cash, after.port[2], after.basis[2]], [4499320, 1500000, 1500000])
  await click('事业')
  await p.getByLabel('只看可入职').uncheck()
  const teacher = p.locator('[data-post="0"]')
  await teacher.getByText('参加考核').click()
  await shot('assessment')
  await click(/拿等大的纸/)
  await teacher.getByText('入职').click()
  const hired = (await backup('hired')).slots[0]!.g
  assert.equal(hired.job, 0)
  await click('事业')
  await click('旗下资产')
  for (const kind of ['开设分店', '合资持股', '收购公司']) {
    await click('投资新项目')
    await click(kind)
    await click('投资')
    await click('确定')
  }
  await shot('firms')
  await click('转让')
  await click('确定')
  await close()
  await click('资产')
  await click('品质生活')
  await p.locator('.lux').filter({ hasText: '山景别墅' }).getByRole('button').click()
  await click('确定')
  const owned = (await backup('owned')).slots[0]!.g
  assert.equal(owned.holdings.length, 3)
  assert.equal(owned.cash, 1253120)
  await click('资产')
  await p.getByText(/每月维护费/).waitFor()
  await shot('balance')
  await close()
  await importGame(handover().backup(), 'parent')
  await click('家族传承')
  await p.getByText(/公益款.*600,000/).waitFor()
  await shot('family')
  await click('接班')
  await click('确定')
  await button('存入').nth(1).click()
  await p.getByText('已保存', { exact: true }).waitFor()
  await p.reload()
  await click(/继续放映/)
  await p.getByText('钥匙还在这里').first().waitFor()
  await shot('child')
  const second = await backup('inherited')
  const child = second.slots[1]!.g
  assert.deepEqual(
    [
      second.slot,
      child.born + child.a,
      child.m,
      child.a,
      child.cash,
      child.job,
      child.people[child.spouse].role,
    ],
    [2, 2050, 4, 32, 5468000, 3, '伴侣'],
  )
  assert.equal(second.slots[0]!.g.done, true)
  assert.deepEqual(errors, [])
} catch (error) {
  await shot('failure')
  console.error(await p.locator('body').innerText(), errors)
  throw error
} finally {
  await writeFile(dir + '/run.json', JSON.stringify({ evidence, errors }, null, 2))
  await browser.close()
}
