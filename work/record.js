const { chromium } = require('playwright-core'),
  path = require('path'),
  fs = require('fs'),
  assert = require('assert/strict')
;(async () => {
  const out = 'temp/record'
  fs.mkdirSync(out, { recursive: true })
  let browser = await chromium.launch({
      executablePath:
        process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
      headless: true,
    }),
    errors = []
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, offline: true })
    p.setDefaultTimeout(5000)
    p.on('pageerror', (err) => errors.push(err.message))
    await p.goto(require('url').pathToFileURL(path.resolve('../outputs/人生重映1990.html')).href)
    await p.waitForSelector('#view')
    const cd = await p.context().newCDPSession(p)
    let sections = [],
      frames = [],
      counter = 0,
      rec = false,
      actions = []
    const delay = (t) => p.waitForTimeout(t),
      c = async (s) => {
        let l = p.locator(s).first()
        await l.hover({ timeout: 3400 })
        await delay(240)
        actions.push([sections.length, frames.at(-1)?.time || 0])
        await l.click()
      },
      move = () => p.mouse.move(9, 10),
      esc = () => p.keyboard.press('Escape')
    cd.on('Page.screencastFrame', (e) => {
      cd.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {})
      if (!rec) return
      const id = counter++
      fs.writeFileSync(out + '/' + id + '.jpg', Buffer.from(e.data, 'base64'))
      frames.push({ id, time: e.metadata.timestamp })
    })
    await cd.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 93,
      maxWidth: 1920,
      maxHeight: 1080,
      everyNthFrame: 1,
    })
    async function clip(name, fn) {
      await move()
      await delay(400)
      frames = []
      rec = true
      await fn()
      rec = false
      const d = frames.at(-1).time - frames[0].time
      console.log(name, frames.length, d)
      sections.push({ name, d, frames })
      fs.writeFileSync(out + '/edit.json', JSON.stringify({ actions, sections }))
    }
    const b = (t) =>
      p.evaluate((t) => {
        let btns = [
            ...document.querySelectorAll(
              document.querySelector('.sheet') ? '.sheet button:enabled' : 'main button:enabled',
            ),
          ],
          el =
            btns.find((z) => z.textContent.trim() === t || z.title === t) ||
            btns.find((z) => z.textContent.includes(t))
        if (!el) throw Error(t)
        el.click()
      }, t)
    const to = (n) =>
      p.evaluate((n) => {
        for (let i = 0; i < 179; i++) {
          let t = JSON.parse(localStorage['cn.reel90.v1.slot1']).g
          if (t.a >= n || t.done) return
          let a =
            document.querySelector('.opts .option:enabled') ||
            document.querySelector('.time .ticket:enabled')
          a.click()
          document.querySelector('.confirmMajor')?.click()
          if (document.querySelector('.sheet'))
            [...document.querySelectorAll('.sheet button')]
              .find((z) => z.textContent.includes('按计划继续'))
              ?.click()
          document.querySelector('.reviewContinue')?.click()
        }
      }, n)
    await b('开始人生')
    await b('骑楼下的小店')
    await p.fill('#nickname', '林小满')
    await p.selectOption('#gift', '0')
    await b('放映这一生')
    await clip('birth', async () => {
      await delay(1750)
      await c('.story .option:nth-child(2)')
      await move()
      await delay(1550)
    })
    await to(6)
    await delay(3400)
    await clip('school', async () => {
      await delay(850)
      await c('.foldStory')
      await move()
      await delay(340)
      await c('.hot[title="课桌"]')
      await move()
      await p.waitForSelector('.sheet .option')
      await delay(790)
      await c('.sheet .option')
      await move()
      await delay(2050)
    })
    await clip('plan', async () => {
      await c('.navItem:nth-child(2)')
      await delay(1150)
      await c('.patterns button:nth-child(2)')
      await move()
      await delay(1250)
      await c('.planner ~ .row .primary')
      await delay(420)
    })
    await b('老街')
    await delay(600)
    await clip('street', async () => {
      await delay(730)
      await p.mouse.click(1180, 875)
      await delay(1670)
      await c('.navItem:nth-child(3)')
      await delay(750)
      await c('.address .option:nth-child(3)')
      await move()
      await delay(1770)
    })
    await esc()
    await to(18)
    await delay(3700)
    await clip('higher', async () => {
      await delay(1300)
      await c('.story .option')
      await c('.confirmMajor')
      await move()
      await delay(1590)
    })
    await to(22)
    await b('留在家乡')
    await b('查看职业机会')
    await b('入职')
    await to(25)
    await b('开一家')
    await b('筹备创业')
    await clip('opening', async () => {
      await delay(610)
      await c('.item button:enabled')
      await delay(880)
      await c('.sheet button:has-text("独资开店")')
      await delay(1100)
      await c('.sheet button:has-text("委托店长")')
      await move()
      await delay(1380)
    })
    await esc()
    await to(35)
    await b('资产')
    await clip('ledger', async () => {
      await delay(700)
      for (let i = 3; i <= 11; i++) {
        await p.locator('.balance g').nth(i).hover()
        await delay(125)
      }
      await delay(520)
    })
    await esc()
    await b('我的')
    await clip('myself', async () => {
      await delay(2250)
    })
    await esc()
    await to(60)
    await delay(3400)
    await clip('home', async () => {
      await delay(950)
      await c('.navItem:nth-child(6)')
      await delay(740)
      await c('.logTabs button:nth-child(2)')
      await delay(740)
      await c('.logTabs button:nth-child(3)')
      await move()
      await delay(1300)
    })
    await esc()
    await to(80)
    await clip('end', async () => {
      await delay(1340)
      await c('.reelControls .icon:last-of-type')
      await move()
      await delay(1700)
    })
    await b('标题')
    await clip('title', async () => delay(3100))
    await cd.send('Page.stopScreencast')
    assert.deepStrictEqual(errors, [])
    console.log('Complete', counter)
  } finally {
    await browser.close()
  }
})()
