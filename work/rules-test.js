const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
function run() {
  function create(begin = 0, index = 0) {
    start({
      seed: 'school-' + index,
      name: '方舟',
      o: index % 9,
      f: index % 2,
      gift: 1,
      quest: 3,
      mode: 0,
      begin,
      memory: 0,
    })
  }
  const unique = Array.from({ length: 6 }, () => new Set())
  let prev = []
  for (let i = 0; i < 72; i++) {
    const opening = drawOpening('new' + i, prev)
    assert.ok(opening.every((x, k) => x !== prev[k]))
    create(0, i)
    g.opening = opening
    for (let a = 0; a < 6; a++) {
      g.a = a
      const scene = childhood(episode())
      unique[a].add(scene.t)
      assert.ok(scene.choices.length >= 2)
      assert.equal(childhood(episode()).t, scene.t)
      for (const choice of scene.choices) assert.ok(choice.desc && choice.reply)
    }
    prev = opening
  }
  unique.forEach((pool) => assert.equal(pool.size, 4))
  console.log('24 opening scenes across 6 ages, 72 draws, replay and nonrepetition verified')
  function year() {
    g.letters = []
    if (g.story) decide(0)
    next(12 - g.m)
    assert.ok(g.review.months > 0)
  }
  for (let i = 0; i < jobs.length; i++) {
    create(18, i)
    assert.equal(g.a, 18)
    assert.ok(!g.story.choices[i === 6 ? 1 : 0].need)
    decide(i === 6 ? 1 : 0, i)
    assert.equal(degreeField(), i)
    assert.equal(changeJob(i), false)
    while (g.a < g.grad) year()
    assert.equal(g.a, i === 6 ? 23 : 22)
    if (assessments[i]) {
      assert.equal(changeJob(i), false)
      assert.ok(entryRule(i).needsTest)
      g.flags['exam' + i] = true
    }
    assert.ok(changeJob(i), 'can enter ' + industry(i))
    assert.equal(g.job, i)
    assert.ok(wage() > 0)
    const wageNow = wage()
    assert.equal(changeJob(i), false)
    assert.equal(wage(), wageNow)
    retire()
    assert.ok(changeJob(i))
    assert.ok(!g.retired)
  }
  console.log('14 graduate routes and employment checks passed')
  create(18)
  decide(0, 3)
  g.focus = 6
  while (g.a < 22) year()
  assert.equal(degreeField(), 3)
  g.skills[6] = 250
  assert.equal(changeJob(6), false)
  g.skills[12] = 59.99
  assert.equal(changeJob(12), false)
  g.skills[12] = 60
  assert.equal(changeJob(12), false)
  g.flags.exam12 = true
  assert.ok(changeJob(12))
  delete g.major
  delete g.periodStart
  delete g.opening
  const pay = wage()
  year()
  assert.equal(g.job, 12)
  assert.ok(pay > 0 && wage() > 0)
  assert.equal(degreeField(), -1)
  console.log('unrelated degree, qualification threshold and legacy employment verified')
  for (const points of [0, 20, 45]) {
    create(6)
    decide(0)
    g.plan = [30, points, 0, 10, 5, 55 - points]
    const from = g.skills[g.focus],
      before = copy(g)
    next(3)
    assert.equal(g.review.months, 3)
    assert.ok(Math.abs(g.review.focusGain - (points * 3) / 50) < 1e-6)
    assert.ok(Math.abs(g.skills[g.focus] - from - g.review.focusGain) < 1e-6)
    g = before
    next(1)
    next(2)
    assert.equal(g.review.months, 2)
    assert.ok(Math.abs(g.skills[g.focus] - from - (points * 3) / 50) < 1e-6)
  }
  create(6)
  decide(0)
  g.skills[g.focus] = 249.85
  next(3)
  assert.equal(g.skills[g.focus], 250)
  assert.ok(Math.abs(g.review.focusGain - 0.15) < 1e-6)
  g.hp = 13
  g.plan = [100, 0, 0, 0, 0, 0]
  next(1200)
  assert.equal(g.review.months, 1)
  assert.ok(g.letters.length)
  assert.equal(g.review.plan[0].parts[0], 100)
  assert.deepEqual(g.plan, preset[3])
  create(35)
  while (g.a < 40) year()
  while (!g.done) {
    if (g.story) decide(0)
    const monthBefore = g.a * 12 + g.m
    g.letters = []
    next(1200)
    assert.ok(g.done || g.story || g.letters.length)
    assert.equal(g.review.months, g.a * 12 + g.m - monthBefore)
    if (!g.done && g.review.months > 12) break
  }
  assert.ok(!g.done && g.review.months > 12)
  console.log(
    'actual gains at three practice levels, caps, forced rest, monthly, quarterly and multi-year stops passed',
  )
}
vm.runInNewContext(
  ['data', 'engine', 'childhood', 'story', 'growth']
    .map((k) => fs.readFileSync('src/' + k + '.js', 'utf8'))
    .join('\n') +
    '\n(' +
    run.toString() +
    ')()',
  { console, assert, localStorage: { setItem() {} } },
)
