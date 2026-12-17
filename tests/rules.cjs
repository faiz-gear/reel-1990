module.exports = (reel) => {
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
      if (reel.rand('baseline' + i + '-mortality' + a) < reel.deathRisk(a)) {
        for (let age of [40, 60, 80]) result[age] += Number(a < age)
        break
      }
    }
  console.log({ baseline: 10000, beforeBirthday: result })
  reel.start(base)
  const ids = new Set()
  for (let n of reel.nodes) {
    reel.g.a = n.min
    reel.g.spouse = 2
    reel.g.job = 3
    const s = reel.nodeStory(n, reel.g.people[2])
    reel.assert(s && s.choices.length >= 2, n.t)
    reel.assert(!ids.has(n.t))
    ids.add(n.t)
    for (let c of s.choices)
      for (let [k, v] of Object.entries(c.e))
        if (typeof v === 'number') reel.assert(Number.isFinite(v))
  }
  console.log({
    nodes: reel.nodes.length,
    threads: reel.nodes.filter((n) => n.after).length,
    rare: reel.nodes.filter((n) => n.kind === 'fortune').length,
    conditionalEndings: reel.honors.length,
  })
  let titles = new Set(),
    ages = [],
    count = 0,
    successions = 0,
    all = 0,
    late = [],
    events = 0
  for (let i = 0; i < 216; i++) {
    reel.start({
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
    while (!reel.g.done && guard++ < 1400) {
      if (reel.g.story) {
        let s = reel.g.story
        if (s.node) reel.assert(!saw.has(s.t), s.t)
        saw.add(s.t)
        titles.add(s.t)
        events++
        if (reel.g.a >= 50) past50++
        let options = s.choices.map((c, j) => (reel.blocked(c) ? -1 : j)).filter((j) => j >= 0)
        reel.assert(options.length, s.t)
        let which = reel.choose(options, 'choice' + guard)
        reel.decide(which)
        reel.assert(!reel.g.story)
      } else if (reel.g.mail.length) {
        let m = reel.g.mail[0],
          s = reel.letterStory(m)
        let j = s.choices.findIndex((c) => !reel.blocked(c))
        reel.assert(reel.answerMail(m, j), m.type)
      } else {
        if (reel.g.job < 0 && reel.g.a >= 18 && !reel.enrolled() && !reel.g.retired) {
          const opts = reel.jobs.map((j, k) => k).filter((j) => reel.entryRule(j).ok)
          if (opts.length) reel.changeJob(reel.choose(opts, 'job' + reel.g.a))
        }
        if (
          reel.g.a >= 22 &&
          reel.g.spouse < 0 &&
          reel.g.lover < 0 &&
          i % 2 === 0 &&
          !reel.g.flags.testMarried
        ) {
          reel.engage(reel.g.people[3])
          reel.g.flags.testMarried = true
          reel.welcome(reel.g.people[3])
        }
        reel.next(1200)
      }
      for (let k of ['cash', 'score', 'iq', 'hp', 'debt', 'energy'])
        reel.assert(Number.isFinite(reel.g[k]), k + ' ' + i + ' ' + reel.g.a)
      reel.assert(reel.g.people.every((p) => Number.isFinite(reel.close(p))))
      reel.assert(Number.isFinite(reel.total()))
    }
    reel.assert(reel.g.done, 'stuck ' + i + ' ' + reel.idate())
    ages.push(reel.g.a)
    if (reel.g.a >= 80) late.push(past50)
    if (reel.adults().length) {
      let old = reel.year()
      reel.assert(reel.inherit(reel.adults()[0].id))
      reel.assert.equal(reel.year(), old)
      successions++
      reel.decide(1)
      reel.next(12)
    }
  }
  console.log({
    runs: ages.length,
    events,
    titles: titles.size,
    meanAge: reel.sum(ages) / ages.length,
    late: reel.sum(late) / late.length,
    succession: successions,
  })
}
if (require.main === module) require('./core.cjs')(module.exports)
