const run = require('./core.cjs')
run(() => {
  const n = Number(process.env.COUNT || 10000)
  const counts = {},
    themesSeen = new Set(),
    titles = new Set(),
    jobsSeen = new Set(),
    stories = new Set(),
    pivots = new Set(),
    late = new Set()
  const deaths = [0, 0, 0],
    costs = [],
    variables = {}
  const started = Date.now()
  let firstAge = 0,
    seenCredit = 0,
    high = 0,
    incidents = 0,
    clock = 0,
    actions = 0,
    zero = 0
  for (let i = 0; i < n; i++) {
    if (i % 1000 === 0)
      console.log('simulated', i, 'elapsed', R((Date.now() - started) / 1000), 's')
    start({
      seed: 'universe.' + i,
      name: '林溪',
      f: i % 2,
      o: i % 9,
      gift: i % 10,
      mode: i % 2,
      begin: 0,
      quest: i % 7,
      memory: i % 8,
      danger: 1,
      approach: 1,
      challenge: Math.floor(i / 3) % 8,
    })
    let visited = new Set(),
      before = 0,
      major = i % 14
    for (let j = 0; !g.done && j < 1600; j++) {
      if (g.story) {
        let s = g.story
        if (s.node || s.pivot) {
          assert(!visited.has(s.t), 'repeated ' + s.t)
          visited.add(s.t)
          if (s.node) stories.add(s.t)
          if (s.pivot) pivots.add(s.t)
        }
        if (s.tag === 'health') incidents++
        if (g.a >= 50) late.add(s.t)
        titles.add(s.t)
        actions++
        let opts = s.choices.map((c, k) => (blocked(c) ? -1 : k)).filter((x) => x >= 0)
        assert(opts.length > 0, s.t)
        let k = choose(opts, 'respond.' + j)
        if (s.t === '录取的夏天' && i % 3 !== 0) k = opts[0]
        decide(k, major)
      } else if (g.mail.length) {
        let m = g.mail[0],
          s = letterStory(m),
          opts = s.choices.map((c, k) => (blocked(c) ? -1 : k)).filter((v) => v >= 0)
        assert(opts.length > 0, m.type)
        assert(answerMail(m, choose(opts, 'letter' + j)), m.type)
      } else {
        if (g.a >= 18 && !enrolled() && !g.retired && g.job < 0) {
          // When qualified the simulation also sits the three entrance assessments.
          let rule = entryRule(major)
          if (rule.needsTest && !rule.missing.length && g.energy >= 20) {
            g.flags['exam' + major] = true
            g.energy -= 20
          }
          let opts = jobs.map((j, k) => k).filter((k) => entryRule(k).ok)
          if (opts.length) {
            let t = opts.includes(major)
              ? major
              : opts.includes(g.focus)
                ? g.focus
                : choose(opts, 'hire' + j)
            if (changeJob(t)) jobsSeen.add(t)
          }
        }
        if (
          g.job >= 0 &&
          g.level < 3 &&
          g.xp >= [75, 180, 330][g.level] &&
          g.skills[g.job] >= [12, 32, 68][g.level]
        )
          g.level++
        if (g.a >= 25 && g.a < 60 && g.cash > 80000 && i % 2 === 0 && !g.strategy[1])
          g.strategy[1] = R(finances().net * 0.15) > 0 ? R(finances().net * 0.15) : 0
        if (g.a >= 25 && g.a < 35 && g.spouse >= 0 && !children().length)
          welcome(g.people[g.spouse])
        if (g.a >= 30 && g.a < 42 && !g.biz && i % 7 === 0 && g.cash > stores[0][1]) {
          g.cash -= stores[0][1]
          g.biz = {
            kind: 0,
            staff: 0,
            ad: 0,
            mode: 0,
            price: 1,
            reach: 40,
            quality: 45,
            partner: -1,
            run: 0,
            total: 0,
          }
        }
        if (g.a >= 35 && g.a < 45 && i % 5 === 0 && g.cash > 120000 && g.holdings.length === 0)
          openBranch(i % 9, 0)
        if (g.a >= 60 && !g.retired && i % 3 !== 0) retire()
        if (g.a >= 54 && !before) {
          before = g.a
          costs.push(total())
        }
        next(1200)
      }
      assert(
        g.cash >= 0 &&
          Number.isSafeInteger(g.cash) &&
          Number.isFinite(total()) &&
          g.debt >= 0 &&
          g.hp >= 0 &&
          g.hp <= 100 &&
          g.energy >= 0 &&
          Number.isFinite(g.skills[g.focus]),
        i + ' ' + g.a,
      )
    }
    assert(g.done, 'never ends ' + i)
    for (let [j, k] of [40, 60, 80].entries()) if (g.a < k) deaths[j]++
    clock += g.a
    for (const t of g.ending.results) themesSeen.add(t)
    if (g.debt > g.cash) seenCredit++
    if (total() > 1e7) high++
    if (g.a < 18) zero++
  }
  costs.sort((a, b) => a - b)
  console.log(
    JSON.stringify(
      {
        n,
        meanAge: clock / n,
        deathsBefore40_60_80: deaths,
        minor: zero,
        decisions: actions,
        incidents,
        debtAboveCashAtEnd: seenCredit,
        tenMillion: high,
        age54percentiles: [0.1, 0.5, 0.9].map((p) => costs[Math.floor((costs.length - 1) * p)]),
        distinct: titles.size,
        late: late.size,
        catalogScenes: stories.size,
        forks: pivots.size,
        pivotMissing: forksText.map((x) => x[1]).filter((t) => !pivots.has(t)),
        endingTags: themesSeen.size,
        jobIds: [...jobsSeen],
        seconds: R((Date.now() - started) / 1000),
      },
      null,
      2,
    ),
  )
})
