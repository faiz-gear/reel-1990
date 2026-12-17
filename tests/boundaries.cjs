module.exports = (reel) => {
  let seed = 'c',
    fresh = () =>
      reel.start({
        name: '刘洋',
        f: 0,
        seed,
        o: 0,
        gift: 1,
        quest: 3,
        begin: 0,
        memory: 0,
        mode: 0,
      })
  fresh()
  for (let i = 0; i < 14; i++) {
    reel.g.a = 23
    reel.g.edu = i === 6 ? 3 : 2
    reel.g.grad = i === 6 ? 23 : 22
    reel.g.major = i
    reel.g.skills[i] = 100
    reel.g.flags['exam' + i] = 1
    reel.g.job = -1
    reel.assert(reel.changeJob(i))
    reel.assert(reel.wage() > 0)
  }
  reel.g.edu = 2
  reel.g.major = 3
  reel.g.grad = 22
  reel.g.skills.fill(15)
  reel.g.skills[3] = 122
  reel.g.flags = {}
  reel.assert(!reel.entryRule(6).ok && !reel.entryRule(12).ok && !reel.entryRule(0).ok)
  reel.assert(reel.changeJob(3))
  reel.g.skills[12] = 65
  reel.assert(reel.entryRule(12).needsTest && !reel.changeJob(12))
  reel.g.flags.exam12 = true
  reel.assert(reel.changeJob(12))
  reel.assert(!reel.entryRule(6).ok)
  console.log('All 14 professions and retraining gates OK')
  fresh()
  reel.g.a = 54
  reel.g.cash = 6000000
  reel.g.m = 11
  reel.g.job = 3
  reel.g.focus = 3
  reel.g.skills[3] = 121
  const t = reel.total()
  for (let n of [0, -4, 1.2, Infinity, NaN, 6000001]) reel.assert(!reel.trade(2, n, true))
  reel.assert(reel.trade(2, 2000000, true))
  reel.assert.equal(reel.g.cash, 4000000)
  reel.assert(reel.trade(2, 500000, false))
  reel.assert.equal(reel.g.basis[2], 1500000)
  reel.assert.equal(reel.total(), t)
  const ret = reel.rateMonth(2)
  reel.capitalMonth(false)
  reel.assert.equal(reel.g.port[2], reel.R(1500000 * (1 + ret)))
  reel.assert.notEqual(reel.g.port[2], reel.R(1500000 * (1 + reel.market(2))))
  const dividend = reel.R((1500000 * 0.009) / 12)
  reel.assert.equal(reel.g.cash, 4500000 + dividend)
  let basis = reel.g.basis[2]
  reel.assert(reel.trade(2, reel.g.port[2], false))
  reel.assert.equal(reel.g.basis[2], 0)
  reel.assert.equal(reel.g.rounding[2], 0)
  reel.assert.equal(reel.g.realized[2], reel.R(1500000 * (1 + ret)) - basis + dividend)
  reel.g.strategy[1] = 10000000
  const reserve = reel.reserveCash()
  reel.capitalMonth(false)
  reel.assert.equal(reel.g.cash, reserve)
  reel.assert(!reel.g.debt)
  reel.g.strategy[0] = reel.g.strategy[1]
  reel.rebalance()
  reel.assert(Math.abs(reel.g.port[1] - reel.g.port[0]) <= 1)
  let first = reel.total()
  reel.g.strategy.fill(0)
  reel.g.cash = 6000000
  reel.assert(reel.acquire(5))
  reel.assert.equal(reel.place(), 'villa')
  reel.assert(!reel.acquire(5))
  reel.assert(reel.openBranch(2, 0))
  reel.assert(reel.openBranch(4, 2))
  reel.assert(reel.openBranch(6, 1))
  reel.assert(reel.g.holdings.length === 4)
  reel.assert(reel.holdingsIncome() > 0)
  console.log(
    'Bulk trading, negative and partial amounts, December mark, realized P/L, rebalance, reserve, property and holdings OK',
  )
  fresh()
  reel.g.a = 27
  reel.g.cash = 60000
  reel.g.story = null
  let p = reel.g.people[2]
  reel.sendMail('wedding', p)
  const snap = reel.copy(reel.g)
  reel.assert(reel.answerMail(reel.g.mail[0], 0))
  reel.assert.equal(reel.g.cash, 59320)
  reel.assert.equal(reel.g.view, 'hall')
  reel.assert(reel.g.agenda.some((q) => q.type === 'album'))
  reel.g = snap
  reel.assert(reel.answerMail(reel.g.mail[0], 3))
  reel.assert.equal(reel.g.promises.length, 1)
  reel.g.m++
  reel.drawLife()
  reel.assert.equal(reel.g.mail[0].type, 'promise')
  reel.assert(reel.answerMail(reel.g.mail[0], 0))
  reel.assert(reel.g.people[2].bond > 40)
  reel.sendMail('loan', reel.g.people[2])
  reel.answerMail(reel.g.mail[0], 0)
  reel.assert.equal(reel.g.cash, 40000)
  reel.g.a++
  reel.drawLife()
  reel.assert(reel.g.story?.t === '没能兑现的借条' || reel.g.cash === 60000)
  console.log('Invitation payouts, long-term follow-up, promise and loan states OK')
  let jitterRewards = new Set(),
    jitterCosts = new Set(),
    fails = 0
  for (let i = 0; i < 100; i++) {
    reel.g.seed = 'var' + i
    const e = { cash: 3400, risk: 2, stress: -12 }
    let orig = { t: '试单', node: 1, choices: [reel.C('接单', '', e)] }
    let r = reel.resolveChoice(orig, orig.choices[0], 0)
    reel.assert.deepEqual(r, reel.resolveChoice(orig, orig.choices[0], 0))
    jitterRewards.add(r.e.cash)
    jitterCosts.add(reel.jitter({ cash: -900 }, 's').cash)
    if (r.fail) fails++
  }
  reel.assert(jitterRewards.size > 50 && jitterCosts.size > 45 && fails > 0 && fails < 100)
  console.log({
    cashPositiveAndLoss: jitterRewards.size,
    costValues: jitterCosts.size,
    misses: fails,
  })
  for (let i = 0; i < reel.conditions.length; i++)
    for (let j = 0; j < 3; j++) {
      fresh()
      reel.g.a = 48
      reel.g.story = null
      reel.g.cash = 0
      reel.assert(reel.openIncident(i))
      let leave = reel.g.condition.waiting
      reel.assert(leave)
      reel.decide(j)
      reel.assert(!reel.g.condition.waiting)
      reel.assert(reel.g.debt >= 0)
      for (let k = 0; k < 18; k++) reel.careMonth()
      reel.assert.equal(reel.g.condition, null)
      reel.assert.equal(reel.g.records.length, 1)
    }
  console.log('14 clinical or accident events × 3 decisions with zero cash OK')
  fresh()
  for (let i = 1; i <= 4; i++) {
    reel.g.a = 29
    reel.g.cash = 2000000
    reel.g.story = null
    reel.g.energy = 100
    reel.g.spouse = -1
    reel.g.retired = false
    reel.assert(reel.welcome(null, '出生'))
    let id = reel.g.people.at(-1).id
    reel.g.a = 58
    reel.g.people[id].path = 78
    reel.g.people[id].savings = 65000
    reel.g.willPlan = { heir: id, charity: 10, split: 'prefer' }
    let y = reel.year()
    reel.g.cause = '测试人生'
    reel.endLife()
    let will = reel.settlement(reel.g.people[id])
    reel.assert(reel.inherit(id))
    reel.assert.equal(reel.year(), y)
    reel.assert.equal(reel.g.a, 29)
    reel.assert.equal(reel.g.cash, 65000 + will.part)
    reel.assert.equal(reel.g.generation, i + 1)
    reel.assert.equal(reel.g.people[0].gone, true)
    reel.assert.equal(reel.g.ancestors.length, i)
    reel.assert(reel.g.people.every((p, i) => p.id === i))
    reel.assert(Number.isFinite(reel.total()))
  }
  console.log('Four consecutive handovers preserve clock and estate shares across five generations')
  for (const [k, t, b, yes, style, fx, no, alt] of reel.forksText) {
    for (const [l, v] of [
      [yes, fx],
      [no, alt],
    ]) {
      fresh()
      reel.g.a = 38
      reel.g.cash = 1e7
      reel.g.story = null
      reel.g.job = 3
      let p = reel.g.people[2]
      reel.engage(p)
      const c = reel.nodeChoice(l + ' ' + v, p)
      let s = reel.E(t, b, c)
      s.pivot = true
      s.pid = p.id
      reel.issue(s, true)
      reel.decide(0)
      reel.assert(Number.isFinite(reel.total()) && reel.g.cash >= 0, t)
    }
  }
  console.log(reel.forksText.length + ' turning points, both choices applied')

  for (let i = 0; i < 12; i++) {
    fresh()
    reel.g.story = null
    reel.g.a = 42
    reel.g.edu = 2
    reel.g.grad = 22
    reel.g.skills.fill(98)
    reel.g.cash = 100000
    for (let j = 0; j < 30 && !reel.g.agenda.length; j++) {
      reel.g.energy = 100
      reel.undertake(i)
    }
    reel.assert.equal(reel.g.habits[i], 4)
    reel.assert.equal(reel.g.agenda[0].at, reel.stamp() + 2)
    reel.g.m = 2
    reel.drawLife()
    reel.assert.equal(reel.g.story.project, i)
    const state = reel.copy(reel.g)
    for (let j = 0; j < 3; j++) {
      reel.g = reel.copy(state)
      reel.decide(j)
      reel.assert(!reel.g.story && Number.isFinite(reel.total()))
    }
  }
  console.log('12 second identities: four milestones, delayed vignette, 36 responses')
  reel.start({
    name: '李惠',
    seed: 'business',
    f: 1,
    o: 1,
    gift: 0,
    quest: 1,
    mode: 0,
    challenge: 6,
    begin: 35,
  })
  reel.assert.equal(reel.g.holdings.filter((x) => x.name === '家传酱园').length, 1)
  reel.g.cash = 0
  const firm = reel.g.holdings[0]
  firm.stage = 4
  reel.growFirm(firm)
  reel.assert.equal(firm.stage, 5)
  reel.assert.equal(reel.g.cash, 0)
  fresh()
  reel.g.a = 18
  reel.g.story = null
  reel.g.people.forEach((p) => (p.gone = true))
  reel.g.a = 102
  reel.g.hp = 20
  reel.assert(!reel.randomPal())
  reel.assert(!reel.optional().choices.some((x) => x.e.who != null))
  fresh()
  reel.g.a = 52
  reel.g.cash = 6000000
  reel.g.skills[3] = 0
  reel.g.story = null
  const ticket = reel.nodeStory(reel.nodes.find((q) => q.t === '一张旧车票'))
  reel.issue(ticket, true)
  reel.decide(3)
  reel.assert(reel.g.retired)
  reel.assert.equal(reel.g.agenda.at(-1).selected, 4)
  reel.assert(reel.g.result.b.includes('讲台'))
  console.log(
    'Adult challenge start, noncash fundraising, solitary old age and conditional early retirement OK',
  )
}
if (require.main === module) require('./core.cjs')(module.exports)
