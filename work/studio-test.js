const init = require('./test'),
  assert = require('node:assert/strict'),
  fs = require('fs')
;(async () => {
  const { p, browser, c, ev } = await init(),
    errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  fs.mkdirSync('prints', { recursive: true })
  const shot = async (name) => {
    await p.mouse.move(6, 6)
    await p.waitForTimeout(850)
    await p.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect?.getTiming().iterations === 1)
          .map((a) => a.finished.catch(() => {})),
      )
    })
    await ev(() =>
      document.querySelector('#toast.shown') ? new Promise((r) => setTimeout(r, 2940)) : true,
    )
    const sizes = await ev(() => {
      let aside = document.querySelector('aside'),
        article = document.querySelector('article')
      const out = [
        ...document.querySelectorAll('.hud,aside,.sheet,.dock,.time,.front,.castbox,.endBox'),
      ]
        .filter((z) => {
          let r = z.getBoundingClientRect()
          return (
            !z.inert && (r.x < -2 || r.y < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2)
          )
        })
        .map((x) => x.className)
      let story = document.querySelector('.story')
      return {
        out,
        overflow: article
          ? [article.scrollWidth - article.clientWidth, article.scrollHeight - article.clientHeight]
          : story
            ? [story.scrollWidth - story.clientWidth, story.scrollHeight - story.clientHeight]
            : [],
      }
    })
    console.log(name, JSON.stringify(sizes))
    if (sizes.out.length || sizes.overflow[0] > 2) errors.push([name, sizes])
    await p.screenshot({ path: 'prints/' + name + '.jpg', quality: 96 })
  }
  const btn = async (t) =>
    p.evaluate((t) => {
      const qs = [
        ...document.querySelectorAll(
          document.querySelector('.sheet') ? '.sheet button:enabled' : 'main button:enabled',
        ),
      ]
      let b =
        qs.find((el) => el.title === t || el.textContent.trim() === t) ||
        qs.find((el) => el.textContent.includes(t))
      if (!b) throw new Error(t + ' missing ' + document.body.innerText.slice(0, 280))
      b.click()
    }, t)
  const advance = async (n) =>
    p.evaluate((n) => {
      const read = () =>
        JSON.parse(localStorage['cn.reel90.v1.slot' + localStorage['cn.reel90.v1.last']]).g
      let overflow = []
      for (let i = 0; i < 180; i++) {
        const a = read()
        if (a.a >= n || a.done) return overflow
        let story = document.querySelector('.story')
        if (story.scrollHeight - story.clientHeight > 3)
          overflow.push([a.a, story.scrollHeight - story.clientHeight])
        let b =
          document.querySelector('.story .option:enabled') ||
          document.querySelector('.time .ticket:enabled')
        b.click()
        document.querySelector('.confirmMajor')?.click()
        if (document.querySelector('.sheet'))
          [...document.querySelectorAll('.sheet button')]
            .find((x) => x.innerText.includes('按计划继续'))
            ?.click()
        document.querySelector('.reviewContinue')?.click()
      }
      throw Error('no end')
    }, n)
  const key = (k) => p.keyboard.press(k)
  try {
    await p.setViewportSize({ width: 1920, height: 1080 })
    await c('.menu .ticket')
    await btn('骑楼下的小店')
    await p.fill('#nickname', '林小满')
    await p.locator('#gift').selectOption('0')
    await c('.castfoot .ticket')
    await p.waitForSelector('#view')
    await shot('01-home')
    await c('.foldStory')
    await p.waitForTimeout(440)
    await c('.hot[title="书桌"]')
    await p.waitForSelector('.sheet')
    await key('Escape')
    await c('.unfold')
    await c('.option')
    await shot('02-result')
    await c('.time .ticket')
    await c('.reviewContinue')
    console.log('over', await advance(6))
    await shot('03-school')
    await key('p')
    await shot('04-planner')
    await p.locator('.quota input').first().focus()
    await key('ArrowRight')
    assert.equal(
      await ev(() =>
        [...document.querySelectorAll('.quota strong')].reduce((a, z) => a + Number(z.textContent), 0),
      ),
      100,
    )
    await btn('专注')
    await btn('保存计划')
    await c('.sceneBtn:nth-child(2)')
    await c('.foldStory')
    await shot('05-street')
    await key('r')
    await shot('06-people')
    await p.fill('#addressFind', '沈夏')
    assert.equal(await p.locator('.address button:visible').count(), 1)
    await btn('沈夏')
    await btn('聊聊近况')
    await shot('07-friend')
    await key('Escape')
    await key('f')
    await shot('08-full')
    await key('Escape')
    console.log('over', await advance(18))
    await shot('09-college')
    await btn('本科')
    await c('.confirmMajor')
    console.log('over', await advance(22))
    await btn('留在家乡')
    await btn('查看职业机会')
    if (!(await p.isChecked('#hirable'))) await c('#hirable')
    await shot('19-jobs')
    assert((await p.locator('.listing .item:visible').count()) > 0)
    await btn('入职')
    console.log('over', await advance(25))
    await btn('开一家')
    await btn('筹备创业')
    await btn('筹备')
    await btn('独资开店')
    await btn('委托店长')
    await shot('10-company')
    await key('Escape')
    console.log('over', await advance(35))
    await shot('11-grownup')
    await c('.who')
    await shot('12-stats')
    await key('Escape')
    await btn('资产')
    await shot('13-finance')
    await key('Escape')
    await btn('手记')
    await shot('14-log')
    await btn('童年')
    assert(
      await ev(() =>
        Array.from(document.querySelectorAll('.lineLog small')).every(
          (e) => parseInt(e.textContent) <= 1995,
        ),
      ),
    )
    await key('Escape')
    await p.setViewportSize({ width: 1280, height: 720 })
    await btn('菜单')
    await btn('放映设置')
    await btn('标准')
    await btn('完成')
    await shot('15-small')
    await c('.who')
    await shot('16-grown')
    await key('Escape')
    await btn('菜单')
    await btn('放映设置')
    await btn('大号')
    await btn('完成')
    await p.setViewportSize({ width: 2560, height: 1080 })
    await shot('17-wide')
    await p.setViewportSize({ width: 1920, height: 1080 })
    console.log('over', await advance(80))
    await shot('18-end')
    await c('.playToggle')
    await p.locator('#reelPos').focus()
    await p.keyboard.press('End')
    assert.equal(
      await ev(
        () => document.querySelector('#reelPos').value === document.querySelector('#reelPos').max,
      ),
      true,
    )
    await c('[title="上一个片段"]')
    assert(
      await ev(
        () =>
          Number(document.querySelector('#reelPos').value) ===
          Number(document.querySelector('#reelPos').max) - 1,
      ),
    )
    assert.deepStrictEqual(errors, [])
    console.log('passed')
  } finally {
    await browser.close()
  }
})()
