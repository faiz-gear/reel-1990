export default function installGrowth(reel) {
  // Two independent windows: player actions since the last stop, then monthly simulation.
  const growthKeys = [
    'score',
    'xp',
    'iq',
    'fit',
    'art',
    'eq',
    'will',
    'cha',
    'eye',
    'hp',
    'joy',
    'stress',
    'safe',
    'happy',
    'cash',
    'debt',
    'energy',
    'rep',
  ]
  function growthSnapshot() {
    return Object.fromEntries([
      ...growthKeys.map((k) => [k, reel.g[k]]),
      ...reel.g.skills.map((v, i) => ['s' + i, v]),
      ['net', reel.total()],
      ...reel.kin().map((p) => ['p' + p.id, reel.close(p)]),
    ])
  }
  const growthLabel = (k) =>
    reel.stats[k] ||
    (k === 'net'
      ? '净资产'
      : k.startsWith('s')
        ? reel.industry(+k.slice(1))
        : reel.g.people[+k.slice(1)]?.name + ' · 亲近')
  function growthDiff(from, to) {
    return Object.keys(to)
      .filter((k) => Number.isFinite(from?.[k]) && Math.abs(to[k] - from[k]) > 0.000001)
      .map((k) => [k, from[k], to[k]])
  }
  function beginPeriod() {
    const snapshot = growthSnapshot()
    return {
      from: reel.idate(),
      age: reel.g.a,
      focus: reel.g.focus,
      job: reel.g.job,
      study: reel.enrolled(),
      major: reel.degreeField(),
      start: snapshot,
      activity: growthDiff(reel.g.periodStart, snapshot),
      months: 0,
      plan: [],
      focusGain: 0,
      courseGain: 0,
      workGain: 0,
      wages: 0,
      side: 0,
      trade: 0,
      interest: 0,
      principal: 0,
      payout: 0,
      invest: 0,
      royalties: 0,
      spent: 0,
      slow: 0,
      medals: reel.g.medals.length,
    }
  }
  function trackMonth(t, f) {
    const previous = t.plan.at(-1)
    if (previous && previous.parts.join() === reel.g.plan.join()) previous.months++
    else t.plan.push({ parts: reel.g.plan.slice(), months: 1 })
    t.months++
    t.wages += f.w
    t.side += f.side
    t.interest += f.interest
    t.principal += f.pay
    t.royalties += f.roy
    t.trade += f.biz
    t.spent += f.living
  }
  function finishPeriod(t) {
    const end = growthSnapshot()
    t.to = reel.idate()
    t.endAge = reel.g.a
    t.changes = growthDiff(t.start, end)
    t.unlocks = reel.g.medals.slice(t.medals)
    t.stop = reel.g.done
      ? '片尾放映'
      : reel.g.story?.t || (reel.urgentMail() ? '近况与来信' : '自在时光')
    delete t.start
    reel.g.periodStart = end
    reel.g.review = t
  }
  function growthNumber(n) {
    const x = Math.abs(n)
    if (x && x < 0.01) return '＜0.01'
    return x.toLocaleString('en-US', { maximumFractionDigits: 2 })
  }
  function growthValue(k, value, delta = false) {
    return (
      (delta ? (value > 0 ? '+' : '−') : value < 0 ? '−' : '') +
      (['cash', 'debt', 'net'].includes(k) ? '¥' : '') +
      growthNumber(value)
    )
  }
  Object.assign(reel, {
    growthKeys,
    growthSnapshot,
    growthLabel,
    growthDiff,
    beginPeriod,
    trackMonth,
    finishPeriod,
    growthNumber,
    growthValue,
  })
}
