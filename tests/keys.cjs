const assert = require('node:assert/strict')
require('./launch.cjs')(async ({ p, run, shot, click }) => {
  const c = (s) => p.locator(s).first().click(),
    key = (k) => p.keyboard.press(k),
    state = () => run('g'),
    pin = async (t) => {
      await run('folded=true;showStage()')
      await c('.hot[title="' + t + '"]')
      await p.waitForSelector('.sheet')
    },
    scene = (t) => p.locator('.sceneBtn').filter({ hasText: t }).first().click(),
    text = (t) => p.getByText(t, { exact: true }).first().click()
  let s
  await run("start({seed:'first',name:'吴梅',f:1,o:0,gift:1,quest:2,mode:0,begin:0});paint()")
  await key('a')
  await key('1')
  await p.waitForSelector('.reviewContinue', { timeout: 5500 })
  assert.equal((await state()).a, 1)
  await p.waitForSelector('.reviewContinue', { state: 'detached', timeout: 8000 })
  await key('1')
  await key('p')
  await p.waitForTimeout(3400)
  assert.equal((await state()).a, 1)
  await key('Escape')
  await key('a')
  await run("g.a=3;g.view='street';g.story=episode();paint()")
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
  s = await state()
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
  await run('g.a=10;g.energy=100;g.story=episode();paint()')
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
  assert(done.skills[3] - s.skills[3] >= 12 && done.skills[3] - s.skills[3] <= 18)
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
  await run('g.energy=100;paint()')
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
  await run("g.a=22;g.story=null;g.view='street';g.energy=100;paint()")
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
  console.log('7 minigames, batch practice, keyboard, auto and interruption passed')
}, true)
