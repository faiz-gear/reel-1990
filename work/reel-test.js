const init = require('./test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs')
;(async () => {
  const { p, browser, c } = await init(),
    errors = []
  const key = (k) => p.keyboard.press(k),
    state = () =>
      p.evaluate(
        () => JSON.parse(localStorage['cn.reel90.v1.slot' + localStorage['cn.reel90.v1.last']]).g,
      )
  const text = (t) => p.getByText(t, { exact: true }).first().click()
  const panel = async (t) => {
    await c('.navItem[title="' + t + '"]')
    await p.waitForSelector('.sheet')
  }
  const pin = async (t) => {
    if (await p.locator('.game:not(.storyFolded)').count()) await c('.foldStory')
    await c('.hot[title="' + t + '"]')
    await p.waitForSelector('.sheet')
  }
  const scene = (t) => p.locator('.sceneBtn').filter({ hasText: t }).first().click()
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('request', (r) => {
    if (/^http/.test(r.url())) errors.push(r.url())
  })
  fs.mkdirSync('checks', { recursive: true })
  const shot = async (n) => {
    await p.mouse.move(0, 0)
    await p.waitForTimeout(460)
    const x = await p.evaluate(() =>
      [
        ...document.querySelectorAll(
          '.sheet,.sheet article,.reviewFoot,.reviewContinue,.sheet kbd,.game .time',
        ),
      ]
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.width &&
            (el.scrollWidth > el.clientWidth + 2 ||
              r.left < 0 ||
              r.right > innerWidth + 2 ||
              r.top < 0 ||
              r.bottom > innerHeight + 2)
          )
        })
        .map((el) => [el.className, el.textContent.slice(0, 18)]),
    )
    await p.screenshot({ path: 'checks/' + n + '.jpg', quality: 94 })
    assert.deepEqual(x, [], n + JSON.stringify(x))
  }
  const playTo = (n) =>
    p.evaluate((n) => {
      const read = () =>
        JSON.parse(localStorage['cn.reel90.v1.slot' + localStorage['cn.reel90.v1.last']]).g
      for (let j = 0; j < 200; j++) {
        if (read().a >= n) return
        const click = (s) => document.querySelector(s)?.click()
        if (read().story) click('.story .option:enabled')
        click('.confirmMajor')
        click('.time .ticket')
        if (document.querySelector('.sheet[aria-label="下一笔生活费"]')) click('.sheet .soft')
        if (!document.querySelector('.reviewContinue')) throw Error('review missing at ' + read().a)
        click('.reviewContinue')
        if (document.querySelector('.sheet')) click('.sheet header .icon')
      }
      throw Error('stuck')
    }, n)
  const current = () => p.locator('.story h2').innerText()
  const launch = async () => {
    await text('厂区的汽笛')
    await p.selectOption('#gift', '1')
    await c('.castfoot .ticket')
  }
  try {
    await c('.menu .ticket')
    await launch()
    const first = []
    for (let i = 0; i < 6; i++) {
      first.push(await current())
      await key('1')
      await key('Space')
      assert.equal((await state()).review.months, 12)
      assert.equal(await p.locator('.reviewContinue').count(), 1)
      await key('Space')
    }
    await c('[title="菜单"]')
    await text('回到标题')
    await p.locator('.menu button').filter({ hasText: '开启新人生' }).click()
    await launch()
    const second = []
    for (let i = 0; i < 3; i++) {
      second.push(await current())
      if (i === 0) {
        await key('n')
        assert.equal((await state()).a, 0)
        await key('a')
        await p.reload()
        await c('.menu .ticket')
        assert.equal(await current(), second[0])
        await key('1')
        await shot('auto')
        await p.waitForSelector('.reviewContinue', { timeout: 5500 })
        assert.equal((await state()).a, 1)
        await p.waitForSelector('.reviewContinue', { state: 'detached', timeout: 7000 })
        assert.ok((await state()).story)
      } else if (i === 1) {
        await key('1')
        await key('p')
        await p.waitForTimeout(3300)
        assert.equal((await state()).a, 1)
        await key('Escape')
        await key('a')
        await key('n')
        await key('Space')
      } else {
        await key('1')
        await c('.speed')
        await text('过一个月')
        assert.equal((await state()).review.months, 1)
        await key('n')
        await key('n')
        assert.equal((await state()).review.months, 11)
        await key('Space')
      }
    }
    console.log('keyboard, automatic next, pause in planner, manual month and next-event verified')
    second.push(await current())
    await scene('厂区')
    await pin('拍画片')
    await shot('strike')
    await p.waitForFunction(() => {
      const left = parseFloat(document.querySelector('.win').style.left)
      const needle = parseFloat(document.querySelector('#needle').style.left)
      return needle > left + 6 && needle < left + 15
    })
    await p.keyboard.down('Space')
    await p.keyboard.down('Space')
    await p.keyboard.up('Space')
    let s = await state()
    assert.equal(s.flags.card, true)
    assert.equal(s.a, 3)
    assert.equal(s.energy, 80)
    assert.ok(s.story)
    await pin('拍画片')
    await key('Escape')
    assert.equal((await state()).energy, 80)
    await scene('家里')
    await pin('相册找对子')
    await shot('pairs')
    const known = new Map()
    for (let i = 1; i <= 8; i++) {
      await key(String(i))
      const tag = await p
        .locator('.photoGrid button')
        .nth(i - 1)
        .getAttribute('title')
      const face = tag.split(' · ')[1]
      if (!known.has(face)) known.set(face, [])
      known.get(face).push(i)
    }
    assert.equal(known.size, 4)
    for (let [a, b] of known.values()) {
      if (!(await p.locator('.photoGrid').count())) break
      if (
        await p
          .locator('.photoGrid button')
          .nth(a - 1)
          .isDisabled()
      )
        continue
      await key(String(a))
      await key(String(b))
    }
    assert.equal((await state()).energy, 60)
    assert.match((await state()).log.at(-1).b, /四对/)
    await key('1')
    await key('Space')
    await key('Space')
    second.push(await current())
    await key('1')
    await key('n')
    await key('Space')
    second.push(await current())
    assert.ok(second.every((name, i) => name !== first[i]))
    console.log('consecutive openings', first, second)
    await playTo(10)
    await key('1')
    assert.equal((await state()).focus, 3)
    await key('p')
    await p.locator('.patterns button').last().click()
    await c('.planner ~ .row .primary')
    await scene('家里')
    await pin('书桌')
    await text('3 次')
    await shot('repeat')
    assert.match(await p.locator('.sheet .option:nth-child(2)').innerText(), /计算机 \+15/)
    s = await state()
    await c('.sheet .option:nth-child(2)')
    const done = await state()
    assert.equal(done.skills[3] - s.skills[3], 15)
    assert.equal(done.energy, 40)
    assert.ok(done.log.at(-1).t.includes('× 3'))
    await pin('书桌')
    assert.equal(await p.locator('.runCount button').count(), 2)
    await key('Escape')
    await scene('校园')
    await pin('机房接线')
    await shot('circuit')
    const moves = await p.evaluate(() => {
      const tiles = [...document.querySelectorAll('.wireGrid button')].map((b) =>
        b.title
          .split(' · ')[1]
          .split('接')
          .map((x) => '上右下左'.indexOf(x)),
      )
      const exit = parseFloat(document.querySelector('.output').style.top) > 50 ? 8 : 2
      const search = (i, dir, visited, path) => {
        if (i < 0 || i > 8 || visited.includes(i)) return null
        for (let j = 0; j < 4; j++) {
          const pair = tiles[i].map((d) => (d + j) % 4)
          if (!pair.includes(dir)) continue
          const out = pair.find((d) => d !== dir)
          const steps = [...path, ...Array(j).fill(String(i + 1))]
          if (i === exit && out === 1 && visited.length === 8) return steps
          if ((out === 1 && i % 3 === 2) || (out === 3 && i % 3 === 0)) continue
          const found = search(i + [-3, 1, 3, -1][out], (out + 2) % 4, [...visited, i], steps)
          if (found) return found
        }
      }
      return search(0, 3, [], [])
    })
    assert.ok(moves.length && moves.length <= 24)
    for (const n of moves) await key(n)
    assert.equal((await state()).energy, 20)
    assert.match((await state()).log.at(-1).b, /亮了/)
    await scene('小馆')
    await pin('蒸笼拼单')
    await shot('orders')
    let sizes = await p.locator('.orderGrid button').allInnerTexts()
    sizes = sizes.map((t) => +t.match(/(\d+) 个/)[1])
    const goal = +(await p.locator('.gameStatus').innerText()).match(/\/ (\d+) 个/)[1]
    find: for (let i = 0; i < 4; i++)
      for (let j = i + 1; j < 5; j++)
        for (let k = j + 1; k < 6; k++)
          if (sizes[i] + sizes[j] + sizes[k] === goal) {
            for (const x of [i, j, k]) await key(String(x + 1))
            break find
          }
    await key('Enter')
    assert.equal((await state()).energy, 0)
    assert.match((await state()).log.at(-1).b, /刚好/)
    const before = await state()
    await key('n')
    s = await state()
    assert.equal(s.a, 11)
    assert.equal(s.review.months, 12)
    assert.deepEqual(s.review.plan[0].parts, before.plan)
    assert.ok(Math.abs(s.skills[3] - before.skills[3] - s.review.focusGain) < 0.00001)
    assert.ok(Math.abs(s.review.focusGain - 10.8) < 0.00001)
    await shot('growth')
    assert.match(await p.locator('.sheet').innerText(), /练习计算机 \+10.8/)
    await p.locator('summary').first().click()
    await shot('expanded')
    await key('Escape')
    await panel('手记')
    await c('.recentReview')
    assert.equal((await state()).a, 11)
    await key('Space')
    await key('Escape')
    console.log(
      'Space strike, repeat guard, pairs, circuit, orders, batch gains and detailed review verified',
    )
    await scene('校园')
    await pin('黑板挑战')
    const seq = await p.locator('.sheet .tag').allTextContents()
    await key('Enter')
    for (const symbol of seq) await key(String(['叶子', '星星', '花朵', '太阳'].indexOf(symbol) + 1))
    assert.match((await state()).log.at(-1).b, /全对/)
    await scene('小馆')
    await pin('柜台找零')
    let [, qty] = (await p.locator('.sheet article p').first().innerText()).match(/买了 (\d+) 笼/)
    let [, unit, porridge] = (await p.locator('.quote').innerText()).match(/包子 ¥(\d+).*粥 ¥(\d+)/)
    let answer = 50 - qty * unit - porridge
    let prices = await p.locator('.gameKey').allTextContents()
    await key(String(prices.findIndex((v) => v.endsWith('¥' + answer)) + 1))
    assert.match((await state()).log.at(-1).b, /算对/)
    console.log('legacy blackboard memory and shop change solved using number keys')
    await key('p')
    await p.locator('.patterns button').nth(1).click()
    await c('.planner ~ .row .primary')
    await playTo(18)
    await key('1')
    await shot('major')
    await p.locator('.majorList button').filter({ hasText: '计算机' }).click()
    await c('.confirmMajor')
    assert.equal((await state()).major, 3)
    await key('Space')
    assert.ok((await state()).review.courseGain > 0)
    await key('Space')
    await playTo(22)
    await key('1')
    await panel('事业')
    assert.equal(
      await p
        .locator('[data-post="12"]:visible,[data-post="6"]:visible,[data-post="0"]:visible')
        .count(),
      0,
    )
    await c('[data-post="3"] .joinJob')
    assert.equal((await state()).job, 3)
    await panel('事业')
    await shot('pcJobs')
    await c('#hirable')
    assert.match(await p.locator('[data-post="12"]').innerText(), /跨专业进修/)
    assert.match(await p.locator('[data-post="6"]').innerText(), /临床医学/)
    assert.deepEqual(
      await p.locator('[data-post="6"],[data-post="12"]').locator('button:enabled').allInnerTexts(),
      [],
    )
    await key('Escape')
    await scene('市区')
    await pin('末班车换乘')
    await shot('buses')
    const route = await p.evaluate(() => {
      const cells = [...document.querySelectorAll('.busGrid span,.busGrid button')].map(
        (el) => +el.innerText.match(/(\d+) 分/)[1],
      )
      let best = Infinity,
        chosen = []
      function branch(path = [], prev = 1, time = 0) {
        if (path.length === 4) {
          if (time < best) {
            best = time
            chosen = path
          }
          return
        }
        for (let k = 0; k < 3; k++)
          if (Math.abs(k - prev) <= 1)
            branch([...path, String(k + 1)], k, time + cells[3 * path.length + k])
      }
      branch()
      return chosen
    })
    for (const n of route) await key(n)
    await key('Enter')
    assert.match((await state()).log.at(-1).b, /准点/)
    await key('p')
    await p.selectOption('#major', '12')
    await c('.planner ~ .row .primary')
    assert.equal((await state()).major, 3)
    await panel('事业')
    assert.ok(await p.locator('[data-post="12"] button').isDisabled())
    await key('Escape')
    await playTo(36)
    await panel('事业')
    await c('[data-post="12"] .examJob')
    const problem = await p.locator('article p').innerText()
    const [, quantity, price] = problem.match(/进货 (\d+) 件，单价 (\d+) 元/)
    await text('¥' + (+quantity * +price - 30))
    await c('[data-post="12"] .joinJob')
    assert.equal((await state()).job, 12)
    assert.deepEqual(errors, [])
    console.log(
      'computer major and career, blocked medical/accounting, city bus, retraining and accounting exam passed',
    )
  } catch (err) {
    console.log((await p.locator('body').innerText()).slice(-780))
    await p.screenshot({ path: 'checks/failure.jpg' })
    throw err
  } finally {
    await browser.close()
  }
})()
