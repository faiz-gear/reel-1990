const assert = require('node:assert/strict')
require('./launch.cjs')(
  async ({ p, shot, click }) => {
    await p.evaluate(() => {
      let n = 90127
      Math.random = () => (n = Math.imul(n, 16807) >>> 0) / 2 ** 32
    })
    await p.waitForFunction(() => document.getElementById('view')?.getContext('2d') != null)
    console.log('Canvas 2D fallback active')
    await click('开始人生')
    await p.locator('.castfoot .ticket').click()
    let r = await p.evaluate(() => {
      let q = (s) => document.querySelector(s),
        act = (s) => {
          let t = q(s)
          if (t) {
            t.click()
            return true
          }
          return false
        },
        data = () => JSON.parse(localStorage['cn.reel90.v3.slot1']).g
      let log = [],
        age = -1,
        events = 0,
        last = ''
      for (let i = 0; i < 2500; i++) {
        const g = data()
        if (g.a !== age) {
          age = g.a
          if (!(age % 10))
            log.push([age, g.log.length, g.cash, localStorage['cn.reel90.v3.slot1'].length])
        }
        if (g.done) return { log, events, age, cause: g.cause, end: g.ending.results }
        if (q('.sheet')) {
          if (act('.reviewContinue') || act('.confirmMajor')) continue
          let title = q('.sheet').getAttribute('aria-label')
          if (title === '下一笔生活费' || title === '还有一件约定') {
            act('.sheet .soft')
            continue
          }
          if (title === '近况与来信' && q('.envelope')) {
            act('.envelope button')
            continue
          }
          if (act('.sheet .gameKey:not(:disabled)')) continue
          if (act('.sheet header button.icon')) continue
        } else if (g.story) {
          events++
          if (act('.story .option:not(:disabled)')) continue
        } else if (act('.time .speed')) {
          act('.sheet .grid2 button:last-child')
          continue
        }
        throw new Error(
          'stalled ' +
            JSON.stringify([
              age,
              g.story?.t,
              q('.sheet')?.innerText,
              localStorage['cn.reel90.v3.slot1'].length,
            ]),
        )
      }
      return { log, events, age, last, stuck: true }
    })
    console.log(r)
    assert(!r.stuck)
    if (await p.locator('.reviewContinue').count()) await p.keyboard.press('Space')
    await shot('end')
    await click('回看与换主角')
    await shot('bio')
    await p.keyboard.press('Escape')
    await click('回到岔路')
    await p.locator('.sheet .option').first().click()
    await p.locator('.sheet button.soft').nth(1).click()
    assert.equal(await p.locator('main.game').count(), 1)
    console.log('rewind ok')
  },
  false,
  true,
)
