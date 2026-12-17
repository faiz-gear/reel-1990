const fs = require('fs'),
  { pathToFileURL } = require('url'),
  path = require('path'),
  assert = require('node:assert/strict')
const init = require('./test')
;(async () => {
  const last = process.env.PREVIOUS_HTML || 'rev/previous/人生重映1990.html'
  if (!fs.existsSync(last)) return console.log('Set PREVIOUS_HTML to a 2.0 build for migration testing')
  fs.mkdirSync('temp', { recursive: true })
  const { p, c, browser } = await init(),
    main = p.url(),
    errors = []
  const read = () => p.evaluate(() => JSON.parse(localStorage['cn.reel90.v1.slot1']))
  p.on('pageerror', (e) => errors.push(e.message))
  try {
    await p.goto(pathToFileURL(path.resolve(last)).href)
    await c('.menu .ticket')
    await p.getByText('厂区的汽笛', { exact: true }).click()
    await p.selectOption('#gift', '0')
    await c('.castfoot .ticket')
    await p.evaluate(() => {
      const click = (s) => document.querySelector(s).click()
      for (let a = 0; a < 22; a++) {
        click('.story .option:enabled')
        click('.time .ticket')
      }
      click('.story .option:enabled')
      click('.navItem[title="事业"]')
      click('.listing .item:nth-child(13) button')
    })
    let prev = await read()
    assert.equal(prev.g.job, 12)
    assert.equal(prev.g.a, 22)
    await p.keyboard.press('s')
    const file = p.waitForEvent('download')
    await p.getByText('导出全部', { exact: true }).click()
    await (await file).saveAs('temp/legacy20.json')
    await p.evaluate(() => localStorage.clear())
    await p.goto(main)
    await c('[title="存档"]')
    await p.setInputFiles('#file', 'temp/legacy20.json')
    await p.getByText('确定', { exact: true }).click()
    await c('.menu .ticket')
    const now = await read()
    assert.deepEqual(now.g, prev.g)
    assert.deepEqual(now.forks, prev.forks)
    await p.keyboard.press('n')
    await p.waitForSelector('.reviewContinue')
    await p.keyboard.press('Space')
    assert.equal((await read()).g.job, 12)
    assert.equal((await read()).g.a, 23)
    assert.ok((await read()).g.review.wages > 0)
    await c('.navItem[title="事业"]')
    await p.getByText('离职', { exact: true }).click()
    await p.getByText('确定', { exact: true }).click()
    assert.equal((await read()).g.job, -1)
    assert.equal(await p.locator('[data-post="12"] .joinJob').count(), 0)
    assert.deepEqual(errors, [])
    console.log(
      '2.0 -> 2.1 JSON: graduate career and four forks retained, paid, annual review opened, eligibility enforced after resignation',
    )
  } finally {
    await browser.close()
  }
})()
