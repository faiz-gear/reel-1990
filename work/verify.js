const assert = require('node:assert/strict'),
  fs = require('fs'),
  vm = require('vm')
let context = vm.createContext({ console, assert, localStorage: { setItem() {} } })
function audit() {
  let titles = new Set(),
    ends = new Set(),
    jobsSeen = new Set(),
    good = 0,
    problems = 0
  for (let i = 0; i < 216; i++) {
    let seed = 'case' + i
    start({
      seed,
      name: '许心',
      f: i % 2,
      o: i % 9,
      gift: i % 10,
      quest: i % 7,
      mode: Math.floor(i / 3) % 2,
      begin: times[Math.floor(i / 9) % 6],
      memory: i % 4,
    })
    for (let j = 0; j < 180 && !g.done; j++) {
      assert.ok(Number.isFinite(g.cash) && Number.isFinite(g.debt) && Number.isFinite(g.score))
      assert.ok(g.people.every((p) => Number.isFinite(close(p))))
      assert.ok(g.skills.every(Number.isFinite))
      if (g.story) {
        titles.add(g.story.t)
        let possible = g.story.choices
          .map((x, i) => (x.need || x.e.cash < -g.cash ? -1 : i))
          .filter((i) => i >= 0)
        assert.ok(possible.length, g.story.t)
        decide(choose(possible, 'choice' + j))
        assert.equal(g.story, null)
      }
      if (g.a >= 18 && !enrolled() && !g.retired && (g.job < 0 || g.a === 42)) {
        const eligible = jobs.map((_, i) => i).filter((i) => entryRule(i).ok)
        if (eligible.length) {
          let x = choose(eligible, 'job' + j)
          assert.ok(changeJob(x))
          assert.equal(g.job, x)
          jobsSeen.add(g.job)
        }
      }
      if (g.a >= 25 && !g.biz && i % 2 && g.cash >= stores[i % stores.length][1]) {
        g.cash -= stores[i % stores.length][1]
        g.biz = {
          kind: i % stores.length,
          staff: i % 6,
          ad: (i % 5) * 500,
          mode: i % 4,
          price: i % 3,
          reach: 40,
          quality: 45,
          partner: i % 4 ? -1 : 3,
          run: 0,
          total: 0,
        }
      }
      if (g.a === 27 && j % 2) {
        let p = person(g.people.length, '许小满', 1, '孩子', g.a, -g.a)
        g.people.push(p)
        g.spouse = 2
      }
      if (g.job >= 0 && !g.retired && g.xp > 110 && g.level < 3) g.level++
      if (j % 7 === 0) g.plan = preset[i % 5].slice()
      g.letters = []
      next(i % 2 ? 12 : 1200)
      check()
    }
    assert.equal(g.a, 80)
    assert.ok(g.done && g.ending.earned > 0)
    assert.ok(g.ending.log.length > 0)
    assert.ok(g.cash >= 0 && Number.isFinite(g.ending.net))
    g.ending.results.forEach((x) => ends.add(x))
    good += g.questDone ? 1 : 0
    problems += g.hp < 10 ? 1 : 0
  }
  console.log(
    'runs',
    216,
    'distinct story titles',
    titles.size,
    'endings',
    ends.size,
    'jobs',
    jobsSeen.size,
    'quests done',
    good,
    'health under 10 at end',
    problems,
  )
}
vm.runInContext(
  ['data', 'engine', 'childhood', 'story', 'growth']
    .map((k) => fs.readFileSync('src/' + k + '.js', 'utf8'))
    .join('\n') +
    '\n(' +
    audit.toString() +
    ')()',
  context,
)
