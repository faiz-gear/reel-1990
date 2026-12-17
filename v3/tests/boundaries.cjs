require('./core.cjs')(() => {
  let seed = 'c',
    fresh = () =>
      start({ name: '刘洋', f: 0, seed, o: 0, gift: 1, quest: 3, begin: 0, memory: 0, mode: 0 })
  fresh()
  for (let i = 0; i < 14; i++) {
    g.a = 23
    g.edu = i === 6 ? 3 : 2
    g.grad = i === 6 ? 23 : 22
    g.major = i
    g.skills[i] = 100
    g.flags['exam' + i] = 1
    g.job = -1
    assert(changeJob(i))
    assert(wage() > 0)
  }
  g.edu = 2
  g.major = 3
  g.grad = 22
  g.skills.fill(15)
  g.skills[3] = 122
  g.flags = {}
  assert(!entryRule(6).ok && !entryRule(12).ok && !entryRule(0).ok)
  assert(changeJob(3))
  g.skills[12] = 65
  assert(entryRule(12).needsTest && !changeJob(12))
  g.flags.exam12 = true
  assert(changeJob(12))
  assert(!entryRule(6).ok)
  console.log('All 14 professions and retraining gates OK')
  fresh()
  g.a = 54
  g.cash = 6000000
  g.m = 11
  g.job = 3
  g.focus = 3
  g.skills[3] = 121
  const t = total()
  for (let n of [0, -4, 1.2, Infinity, NaN, 6000001]) assert(!trade(2, n, true))
  assert(trade(2, 2000000, true))
  assert.equal(g.cash, 4000000)
  assert(trade(2, 500000, false))
  assert.equal(g.basis[2], 1500000)
  assert.equal(total(), t)
  const ret = rateMonth(2)
  capitalMonth(false)
  assert.equal(g.port[2], R(1500000 * (1 + ret)))
  assert.notEqual(g.port[2], R(1500000 * (1 + market(2))))
  const dividend = R((1500000 * 0.009) / 12)
  assert.equal(g.cash, 4500000 + dividend)
  let basis = g.basis[2]
  assert(trade(2, g.port[2], false))
  assert.equal(g.basis[2], 0)
  assert.equal(g.rounding[2], 0)
  assert.equal(g.realized[2], R(1500000 * (1 + ret)) - basis + dividend)
  g.strategy[1] = 10000000
  const reserve = reserveCash()
  capitalMonth(false)
  assert.equal(g.cash, reserve)
  assert(!g.debt)
  g.strategy[0] = g.strategy[1]
  rebalance()
  assert(Math.abs(g.port[1] - g.port[0]) <= 1)
  let first = total()
  g.strategy.fill(0)
  g.cash = 6000000
  assert(acquire(5))
  assert.equal(place(), 'villa')
  assert(!acquire(5))
  assert(openBranch(2, 0))
  assert(openBranch(4, 2))
  assert(openBranch(6, 1))
  assert(g.holdings.length === 4)
  assert(holdingsIncome() > 0)
  console.log(
    'Bulk trading, negative and partial amounts, December mark, realized P/L, rebalance, reserve, property and holdings OK',
  )
  fresh()
  g.a = 27
  g.cash = 60000
  g.story = null
  let p = g.people[2]
  sendMail('wedding', p)
  const snap = copy(g)
  assert(answerMail(g.mail[0], 0))
  assert.equal(g.cash, 59320)
  assert.equal(g.view, 'hall')
  assert(g.agenda.some((q) => q.type === 'album'))
  g = snap
  assert(answerMail(g.mail[0], 3))
  assert.equal(g.promises.length, 1)
  g.m++
  drawLife()
  assert.equal(g.mail[0].type, 'promise')
  assert(answerMail(g.mail[0], 0))
  assert(g.people[2].bond > 40)
  sendMail('loan', g.people[2])
  answerMail(g.mail[0], 0)
  assert.equal(g.cash, 40000)
  g.a++
  drawLife()
  assert(g.story?.t === '没能兑现的借条' || g.cash === 60000)
  console.log('Invitation payouts, long-term follow-up, promise and loan states OK')
  let jitterRewards = new Set(),
    jitterCosts = new Set(),
    fails = 0
  for (let i = 0; i < 100; i++) {
    g.seed = 'var' + i
    const e = { cash: 3400, risk: 2, stress: -12 }
    let orig = { t: '试单', node: 1, choices: [C('接单', '', e)] }
    let r = resolveChoice(orig, orig.choices[0], 0)
    assert.deepEqual(r, resolveChoice(orig, orig.choices[0], 0))
    jitterRewards.add(r.e.cash)
    jitterCosts.add(jitter({ cash: -900 }, 's').cash)
    if (r.fail) fails++
  }
  assert(jitterRewards.size > 50 && jitterCosts.size > 45 && fails > 0 && fails < 100)
  console.log({
    cashPositiveAndLoss: jitterRewards.size,
    costValues: jitterCosts.size,
    misses: fails,
  })
  for (let i = 0; i < conditions.length; i++)
    for (let j = 0; j < 3; j++) {
      fresh()
      g.a = 48
      g.story = null
      g.cash = 0
      assert(openIncident(i))
      let leave = g.condition.waiting
      assert(leave)
      decide(j)
      assert(!g.condition.waiting)
      assert(g.debt >= 0)
      for (let k = 0; k < 18; k++) careMonth()
      assert.equal(g.condition, null)
      assert.equal(g.records.length, 1)
    }
  console.log('14 clinical or accident events × 3 decisions with zero cash OK')
  fresh()
  for (let i = 1; i <= 4; i++) {
    g.a = 29
    g.cash = 2000000
    g.story = null
    g.energy = 100
    g.spouse = -1
    g.retired = false
    assert(welcome(null, '出生'))
    let id = g.people.at(-1).id
    g.a = 58
    g.people[id].path = 78
    g.people[id].savings = 65000
    g.willPlan = { heir: id, charity: 10, split: 'prefer' }
    let y = year()
    g.cause = '测试人生'
    endLife()
    let will = settlement(g.people[id])
    assert(inherit(id))
    assert.equal(year(), y)
    assert.equal(g.a, 29)
    assert.equal(g.cash, 65000 + will.part)
    assert.equal(g.generation, i + 1)
    assert.equal(g.people[0].gone, true)
    assert.equal(g.ancestors.length, i)
    assert(g.people.every((p, i) => p.id === i))
    assert(Number.isFinite(total()))
  }
  console.log('Four consecutive handovers preserve clock and estate shares across five generations')
  for (const [k, t, b, yes, style, fx, no, alt] of forksText) {
    for (const [l, v] of [
      [yes, fx],
      [no, alt],
    ]) {
      fresh()
      g.a = 38
      g.cash = 1e7
      g.story = null
      g.job = 3
      let p = g.people[2]
      engage(p)
      const c = nodeChoice(l + ' ' + v, p)
      let s = E(t, b, c)
      s.pivot = true
      s.pid = p.id
      issue(s, true)
      decide(0)
      assert(Number.isFinite(total()) && g.cash >= 0, t)
    }
  }
  console.log(forksText.length + ' turning points, both choices applied')

  for (let i = 0; i < 12; i++) {
    fresh()
    g.story = null
    g.a = 42
    g.edu = 2
    g.grad = 22
    g.skills.fill(98)
    g.cash = 100000
    for (let j = 0; j < 30 && !g.agenda.length; j++) {
      g.energy = 100
      undertake(i)
    }
    assert.equal(g.habits[i], 4)
    assert.equal(g.agenda[0].at, stamp() + 2)
    g.m = 2
    drawLife()
    assert.equal(g.story.project, i)
    const state = copy(g)
    for (let j = 0; j < 3; j++) {
      g = copy(state)
      decide(j)
      assert(!g.story && Number.isFinite(total()))
    }
  }
  console.log('12 second identities: four milestones, delayed vignette, 36 responses')
  start({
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
  assert.equal(g.holdings.filter((x) => x.name === '家传酱园').length, 1)
  g.cash = 0
  const firm = g.holdings[0]
  firm.stage = 4
  growFirm(firm)
  assert.equal(firm.stage, 5)
  assert.equal(g.cash, 0)
  fresh()
  g.a = 18
  g.story = null
  g.people.forEach((p) => (p.gone = true))
  g.a = 102
  g.hp = 20
  assert(!randomPal())
  assert(!optional().choices.some((x) => x.e.who != null))
  fresh()
  g.a = 52
  g.cash = 6000000
  g.skills[3] = 0
  g.story = null
  const ticket = nodeStory(nodes.find((q) => q.t === '一张旧车票'))
  issue(ticket, true)
  decide(3)
  assert(g.retired)
  assert.equal(g.agenda.at(-1).selected, 4)
  assert(g.result.b.includes('讲台'))
  console.log(
    'Adult challenge start, noncash fundraising, solitary old age and conditional early retirement OK',
  )
})
