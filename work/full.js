const init = require('./test'),
  assert = require('assert')
;(async () => {
  let { browser, p, ev, c, shot } = await init()
  let errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('network ' + r.url())
  })
  p.setDefaultTimeout(10000)
  const btn = async (t) =>
    p.evaluate((t) => {
      let xs = [
        ...document.querySelectorAll(
          document.querySelector('.sheet') ? '.sheet button' : 'main button',
        ),
      ]
      let b =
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
  const snap = () =>
    ev(() => {
      let s = JSON.parse(localStorage['cn.reel90.v1.slot' + (localStorage['cn.reel90.v1.last'] || 1)])
      return [
        s.g.a,
        s.g.story?.t,
        s.g.cash,
        s.g.debt,
        s.g.hp,
        s.g.job,
        s.g.edu,
        s.g.biz?.total,
        s.g.spouse,
        s.g.people.length,
        s.g.done,
        s.forks.length,
      ]
    })
  const progress = async (n) =>
    console.log(
      'Reached',
      await p.evaluate((n) => {
        let ds = () =>
          JSON.parse(localStorage['cn.reel90.v1.slot' + localStorage['cn.reel90.v1.last']]).g
        for (let i = 0; i < 195; i++) {
          let s = ds()
          if (s.a >= n || s.done) return [s.a, s.cash, s.job, s.debt, s.log.length]
          if (s.cash == null || s.hp == null || s.score == null) throw Error('nan')
          let b =
            document.querySelector('.story .option:enabled') ||
            document.querySelector('.time .ticket:enabled')
          if (!b) throw Error('stuck age ' + s.a)
          b.click()
          document.querySelector('.confirmMajor')?.click()
          if (document.querySelector('.sheet')) {
            let gap = [...document.querySelectorAll('.sheet button')].find((x) =>
              x.innerText.includes('按计划继续'),
            )
            if (gap) gap.click()
            document.querySelector('.reviewContinue')?.click()
          }
        }
        throw Error('long loop')
      }, n),
    )
  try {
    await btn('开始人生')
    await btn('骑楼下的小店')
    await btn('放映这一生')
    await progress(6)
    await shot('class')
    await btn('计划')
    await btn('专注')
    await btn('保存计划')
    await btn('关系')
    await btn('沈夏')
    await btn('聊聊近况')
    await btn('关闭')
    await progress(18)
    await shot('college')
    await btn('本科')
    await c('.confirmMajor')
    await btn('快进')
    await btn('过一季度')
    await c('.reviewContinue')
    console.log('quarter', await snap())
    await progress(22)
    await btn('留在家乡')
    await btn('查看职业机会')
    await btn('入职')
    console.log('work', await snap())
    await btn('关系')
    await btn('沈夏')
    for (let i = 0; i < 4; i++) await btn('聊聊近况')
    await btn('表达心意')
    await shot('friend')
    if (await ev(() => document.querySelector('.sheet').innerText.includes('商量结婚')))
      await btn('商量结婚')
    await btn('关闭')
    await progress(25)
    await btn('开一家')
    await btn('筹备创业')
    await btn('筹备')
    await btn('独资开店')
    await btn('委托店长')
    await shot('business')
    await btn('关闭')
    await btn('资产')
    await btn('投资组合')
    await btn('买入')
    await btn('关闭')
    await btn('下一年')
    await c('.reviewContinue')
    let orig = await snap()
    console.log('before save', orig)
    await p.reload()
    await btn('继续放映')
    assert.deepStrictEqual(await snap(), orig)
    await progress(35)
    await shot('35')
    await progress(80)
    console.log('ending', await snap())
    await shot('cin')
    await btn('回看与换主角')
    await btn('沈夏')
    await p.selectOption('#begin', '22')
    await btn('放映这一生')
    console.log('NPC', await snap())
    await btn('片库')
    await btn('重映最近一卷的岔路')
    await btn('18 岁')
    await btn('存入')
    if (await ev(() => document.querySelector('.sheet')?.innerText.includes('覆盖'))) await btn('确定')
    console.log('fork', await snap())
    assert.deepStrictEqual(errors, [])
    console.log('errors', errors)
  } finally {
    await browser.close()
  }
})()
