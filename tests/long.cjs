module.exports = (reel, n=Number(process.env.COUNT || 10000)) => {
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
      console.log('simulated', i, 'elapsed', reel.R((Date.now() - started) / 1000), 's')
    reel.start({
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
    for (let j = 0; !reel.g.done && j < 1600; j++) {
      if (reel.g.story) {
        let s = reel.g.story
        if (s.node || s.pivot) {
          reel.assert(!visited.has(s.t), 'repeated ' + s.t)
          visited.add(s.t)
          if (s.node) stories.add(s.t)
          if (s.pivot) pivots.add(s.t)
        }
        if (s.tag === 'health') incidents++
        if (reel.g.a >= 50) late.add(s.t)
        titles.add(s.t)
        actions++
        let opts = s.choices.map((c, k) => (reel.blocked(c) ? -1 : k)).filter((x) => x >= 0)
        reel.assert(opts.length > 0, s.t)
        let k = reel.choose(opts, 'respond.' + j)
        if (s.t === '录取的夏天' && i % 3 !== 0) k = opts[0]
        reel.decide(k, major)
      } else if (reel.g.mail.length) {
        let m = reel.g.mail[0],
          s = reel.letterStory(m),
          opts = s.choices.map((c, k) => (reel.blocked(c) ? -1 : k)).filter((v) => v >= 0)
        reel.assert(opts.length > 0, m.type)
        reel.assert(reel.answerMail(m, reel.choose(opts, 'letter' + j)), m.type)
      } else {
        if (reel.g.a >= 18 && !reel.enrolled() && !reel.g.retired && reel.g.job < 0) {
          // When qualified the simulation also sits the three entrance assessments.
          let rule = reel.entryRule(major)
          if (rule.needsTest && !rule.missing.length && reel.g.energy >= 20) {
            reel.g.flags['exam' + major] = true
            reel.g.energy -= 20
          }
          let opts = reel.jobs.map((j, k) => k).filter((k) => reel.entryRule(k).ok)
          if (opts.length) {
            let t = opts.includes(major)
              ? major
              : opts.includes(reel.g.focus)
                ? reel.g.focus
                : reel.choose(opts, 'hire' + j)
            if (reel.changeJob(t)) jobsSeen.add(t)
          }
        }
        if (
          reel.g.job >= 0 &&
          reel.g.level < 3 &&
          reel.g.xp >= [75, 180, 330][reel.g.level] &&
          reel.g.skills[reel.g.job] >= [12, 32, 68][reel.g.level]
        )
          reel.g.level++
        if (
          reel.g.a >= 25 &&
          reel.g.a < 60 &&
          reel.g.cash > 80000 &&
          i % 2 === 0 &&
          !reel.g.strategy[1]
        )
          reel.g.strategy[1] =
            reel.R(reel.finances().net * 0.15) > 0 ? reel.R(reel.finances().net * 0.15) : 0
        if (reel.g.a >= 25 && reel.g.a < 35 && reel.g.spouse >= 0 && !reel.children().length)
          reel.welcome(reel.g.people[reel.g.spouse])
        if (
          reel.g.a >= 30 &&
          reel.g.a < 42 &&
          !reel.g.biz &&
          i % 7 === 0 &&
          reel.g.cash > reel.stores[0][1]
        ) {
          reel.g.cash -= reel.stores[0][1]
          reel.g.biz = {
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
        if (
          reel.g.a >= 35 &&
          reel.g.a < 45 &&
          i % 5 === 0 &&
          reel.g.cash > 120000 &&
          reel.g.holdings.length === 0
        )
          reel.openBranch(i % 9, 0)
        if (reel.g.a >= 60 && !reel.g.retired && i % 3 !== 0) reel.retire()
        if (reel.g.a >= 54 && !before) {
          before = reel.g.a
          costs.push(reel.total())
        }
        reel.next(1200)
      }
      reel.assert(
        reel.g.cash >= 0 &&
          Number.isSafeInteger(reel.g.cash) &&
          Number.isFinite(reel.total()) &&
          reel.g.debt >= 0 &&
          reel.g.hp >= 0 &&
          reel.g.hp <= 100 &&
          reel.g.energy >= 0 &&
          Number.isFinite(reel.g.skills[reel.g.focus]),
        i + ' ' + reel.g.a,
      )
    }
    reel.assert(reel.g.done, 'never ends ' + i)
    for (let [j, k] of [40, 60, 80].entries()) if (reel.g.a < k) deaths[j]++
    clock += reel.g.a
    for (const t of reel.g.ending.results) themesSeen.add(t)
    if (reel.g.debt > reel.g.cash) seenCredit++
    if (reel.total() > 1e7) high++
    if (reel.g.a < 18) zero++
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
        pivotMissing: reel.forksText.map((x) => x[1]).filter((t) => !pivots.has(t)),
        endingTags: themesSeen.size,
        jobIds: [...jobsSeen],
        seconds: reel.R((Date.now() - started) / 1000),
      },
      null,
      2,
    ),
  )
}
if (require.main === module) require('./core.cjs')(module.exports)
