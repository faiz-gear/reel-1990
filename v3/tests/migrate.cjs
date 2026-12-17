const fs = require('fs'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  { pathToFileURL } = require('url')
require('./launch.cjs')(async ({ p, click, shot, url }) => {
  let old = process.env.PREVIOUS_HTML || '../outputs/人生重映1990.html'
  let legacy
  if (fs.existsSync(old)) {
    await p.goto(pathToFileURL(path.resolve(old)).href)
    await p.locator('.menu .ticket').click()
    await p.locator('.castfoot .ticket').click()
    await p.evaluate(() => {
      for (let i = 0; i < 23; i++) {
        for (let x of [
          '.story .option:enabled',
          '.confirmMajor',
          '.time .ticket',
          '[aria-label="下一笔生活费"] .soft',
          '.reviewContinue',
          '.sheet header .icon',
        ])
          document.querySelector(x)?.click()
      }
    })
    await p.keyboard.press('s')
    let f = p.waitForEvent('download')
    await click('导出全部')
    const download = await f
    legacy = JSON.parse(fs.readFileSync(await download.path(), 'utf8'))
    console.log('exported original 2.1', legacy.slots[0].g.a, legacy.slots[0].forks.length)
  } else legacy = JSON.parse(fs.readFileSync('tests/v21.fixture.json', 'utf8'))
  const z = legacy.slots[0]
  assert(z.forks.length >= 4)
  Object.assign(z.g, {
    a: 54,
    skills: z.g.skills.map((v, i) => (i === 3 ? 124 : v)),
    m: 0,
    cash: 6000000,
    job: 3,
    level: 2,
    debt: 456000,
    house: { city: '杭州', value: 2100000 },
    port: [125000, 0, 240000, 0, 0, 0],
    letters: [z.g.people[2].name + '寄来了一张结婚请柬。'],
    story: null,
    result: null,
    major: 3,
    edu: 2,
    grad: 22,
  })

  await p.goto(url)
  const restore = async (obj) => {
    await p.locator('[title="存档"]').click()
    await p.setInputFiles('#file', {
      name: 'export.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(obj)),
    })
    await p
      .locator('button.primary')
      .getByText('确定', { exact: true })
      .or(p.getByText('确定', { exact: true }))
      .first()
      .click()
  }
  await restore(legacy)
  await p.locator('.menu .ticket').click()
  let read = () => p.evaluate(() => JSON.parse(localStorage['cn.reel90.v3.slot1']))
  let now = await read()
  for (let k of ['cash', 'debt', 'house', 'level', 'job', 'skills', 'name', 'a'])
    assert.deepEqual(now.g[k], z.g[k])
  assert.deepEqual(now.g.basis, now.g.port)
  assert.equal(now.g.mail[0].type, 'wedding')
  assert.deepEqual(
    now.forks.map((x) => x.a),
    z.forks.map((x) => x.a),
  )
  assert(now.forks.every((f) => f.rules && f.port.length === 10))
  await p.keyboard.press('l')
  await click('回复')
  await p.keyboard.press('2')
  await p.keyboard.press('Escape')
  assert.equal((await read()).g.cash, 5999500)
  await p.keyboard.press('s')
  let file = p.waitForEvent('download')
  await click('导出全部')
  let current = JSON.parse(fs.readFileSync(await (await file).path(), 'utf8'))
  await p.reload()
  await restore(current)
  await p.locator('.menu .ticket').click()
  assert.deepEqual((await read()).g, current.slots[0].g)
  console.log(
    'migration/roundtrip ok: 6m cash, 6 asset classes, house, debt, job, 4 forks and invitation',
  )
  await p.keyboard.press('n')
  assert((await read()).g.review.months > 0)
  await p.keyboard.press('Space')
  await p.reload()
  await p.locator('[title="存档"]').click()
  const backup = await read()
  const damaged = structuredClone(current)
  damaged.slots[0].g.port[2] = -200000
  await p.setInputFiles('#file', {
    name: 'damaged.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(damaged)),
  })
  await p.getByText('无法读取这份备份', { exact: false }).waitFor()
  assert.deepEqual(await read(), backup)
  console.log('Damaged portfolio rejected before changing any progress')
}, false)
