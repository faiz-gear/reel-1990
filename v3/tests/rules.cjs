require('./core.cjs')(() => {
  const base = {
    name: '许阳',
    f: 0,
    o: 1,
    gift: 1,
    quest: 2,
    begin: 0,
    memory: 0,
    mode: 0,
    seed: 'test',
  }
  const result = {}
  for (let age of [40, 60, 80]) result[age] = 0
  for (let i = 0; i < 10000; i++)
    for (let a = 1; a <= 115; a++) {
      if (rand('baseline' + i + '-mortality' + a) < deathRisk(a)) {
        for (let age of [40, 60, 80]) result[age] += Number(a < age)
        break
      }
    }
  console.log({ baseline: 10000, beforeBirthday: result })
  start(base)
  const ids = new Set()
  for (let n of nodes) {
    g.a = n.min
    g.spouse = 2
    g.job = 3
    const s = nodeStory(n, g.people[2])
    assert(s && s.choices.length >= 2, n.t)
    assert(!ids.has(n.t))
    ids.add(n.t)
    for (let c of s.choices)
      for (let [k, v] of Object.entries(c.e)) if (typeof v === 'number') assert(Number.isFinite(v))
  }
  console.log({
    nodes: nodes.length,
    threads: nodes.filter((n) => n.after).length,
    rare: nodes.filter((n) => n.kind === 'fortune').length,
    conditionalEndings: honors.length,
  })
  let titles = new Set(),
    ages = [],
    count = 0,
    successions = 0,
    all = 0,
    late = [],
    events = 0
  for (let i = 0; i < 216; i++) {
    start({
      ...base,
      seed: 'life' + i,
      o: i % 9,
      f: i % 2,
      mode: i % 2,
      gift: i % 10,
      quest: i % 7,
    })
    let guard = 0,
      saw = new Set(),
      past50 = 0
    while (!g.done && guard++ < 1400) {
      if (g.story) {
        let s = g.story
        if (s.node) assert(!saw.has(s.t), s.t)
        saw.add(s.t)
        titles.add(s.t)
        events++
        if (g.a >= 50) past50++
        let options = s.choices.map((c, j) => (blocked(c) ? -1 : j)).filter((j) => j >= 0)
        assert(options.length, s.t)
        let which = choose(options, 'choice' + guard)
        decide(which)
        assert(!g.story)
      } else if (g.mail.length) {
        let m = g.mail[0],
          s = letterStory(m)
        let j = s.choices.findIndex((c) => !blocked(c))
        assert(answerMail(m, j), m.type)
      } else {
        if (g.job < 0 && g.a >= 18 && !enrolled() && !g.retired) {
          const opts = jobs.map((j, k) => k).filter((j) => entryRule(j).ok)
          if (opts.length) changeJob(choose(opts, 'job' + g.a))
        }
        if (g.a >= 22 && g.spouse < 0 && g.lover < 0 && i % 2 === 0 && !g.flags.testMarried) {
          engage(g.people[3])
          g.flags.testMarried = true
          welcome(g.people[3])
        }
        next(1200)
      }
      for (let k of ['cash', 'score', 'iq', 'hp', 'debt', 'energy'])
        assert(Number.isFinite(g[k]), k + ' ' + i + ' ' + g.a)
      assert(g.people.every((p) => Number.isFinite(close(p))))
      assert(Number.isFinite(total()))
    }
    assert(g.done, 'stuck ' + i + ' ' + idate())
    ages.push(g.a)
    if (g.a >= 80) late.push(past50)
    if (adults().length) {
      let old = year()
      assert(inherit(adults()[0].id))
      assert.equal(year(), old)
      successions++
      decide(1)
      next(12)
    }
  }
  console.log({
    runs: ages.length,
    events,
    titles: titles.size,
    meanAge: sum(ages) / ages.length,
    late: sum(late) / late.length,
    succession: successions,
  })
})
