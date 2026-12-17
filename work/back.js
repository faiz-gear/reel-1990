const init = require('./test'),
  assert = require('assert'),
  fs = require('fs')
;(async () => {
  let { p, browser, ev, c, shot } = await init()
  let errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('network!')
  })
  p.setDefaultTimeout(15000)
  let button = async (t) =>
    p.evaluate((t) => {
      let xs = [
          ...document.querySelectorAll(
            document.querySelector('.sheet') ? '.sheet button' : 'main button',
          ),
        ],
        b =
          xs.find((x) => !x.disabled && (x.innerText.trim() === t || x.title === t)) ||
          xs.find((x) => !x.disabled && x.innerText.includes(t))
      if (!b)
        throw Error(
          t +
            ' missing ' +
            xs
              .map((z) => z.innerText)
              .join('|')
              .slice(0, 350),
        )
      b.click()
    }, t)
  let states = () =>
    ev(() =>
      [1, 2, 3].map((x) => {
        let v = JSON.parse(localStorage.getItem('cn.reel90.v1.slot' + x))
        return v ? [v.g.a, v.g.m, v.g.name, v.g.energy, v.g.skills[v.g.focus]] : null
      }),
    )
  try {
    await p.setViewportSize({ width: 1280, height: 720 })
    await button('开始人生')
    await button('风吹过麦田')
    await button('平行人生')
    await shot('cast2')
    await button('放映这一生')
    await button('书桌')
    await p.waitForSelector('.sheet .option')
    await button('抓一支铅笔')
    for (let i = 0; i < 3; i++) {
      await p.keyboard.press('1')
      await p.keyboard.press('Space')
      await c('.reviewContinue')
    }
    await button('老家')
    await button('拍画片')
    await p.waitForSelector('#needle')
    await button('拍下！')
    await button('切到夜间')
    await shot('night')
    await button('存档')
    await button('存入')
    await button('关闭')
    await p.keyboard.press('1')
    await p.keyboard.press('Space')
    await c('.reviewContinue')
    await button('存档')
    await p.locator('.sheet .item').nth(2).locator('button').last().click()
    let prev = await states()
    console.log('saved', prev)
    let dl = p.waitForEvent('download')
    await button('导出全部')
    await (await dl).saveAs('test-export.json')
    await ev(() => localStorage.clear())
    await p.reload()
    await button('我的存档')
    await p.setInputFiles('#file', 'test-export.json')
    await p.waitForFunction(() => document.querySelector('h2')?.innerText === '导入整份备份')
    await button('确定')
    assert.deepStrictEqual(await states(), prev)
    console.log('restored', await states(), fs.statSync('test-export.json').size)
    await button('继续放映')
    await button('放大')
    await button('缩小')
    await button('打开声音')
    await button('关闭声音')
    for (let t of ['我的', '计划', '关系', '事业', '资产', '手记', '片库']) {
      await button(t)
      await button('关闭')
    }
    assert.deepStrictEqual(errors, [])
    console.log('errors', errors)
  } finally {
    await browser.close()
  }
})()
