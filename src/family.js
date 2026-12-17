export default function installFamily(reel) {
  const children = () => reel.g.people.filter((p) => p.kid && !p.gone)
  const adults = () => children().filter((p) => p.offset + reel.g.a >= 18)
  function welcome(p, kind = '出生') {
    if (reel.g.a < 22 || children().length >= 3 || reel.g.energy < 20) return false
    const age = kind === '出生' ? 0 : kind === '收养' ? 5 : 9
    let i = reel.g.people.length,
      c = reel.person(
        i,
        reel.g.name[0] +
          reel.choose(
            [
              '小禾',
              '圆圆',
              '小满',
              '新月',
              '知夏',
              '小齐',
              '雨生',
              '一诺',
              '树',
              '晨',
              '青禾',
              '书言',
            ],
            'kid' + i,
          ),
        reel.R(reel.rnd('child' + i)),
        '孩子',
        reel.g.a,
        -reel.g.a + age,
      )
    while (reel.g.people.some((x) => x.name === c.name) || reel.g.name === c.name) c.name += '儿'
    Object.assign(c, {
      career: age < 6 ? '在家玩耍' : '在校读书',
      study: age * 2,
      path: age,
      source: kind,
      parent: p?.id ?? -1,
      vital: 93,
      partner: -1,
      savings: 0,
      favors: 0,
      clash: 0,
    })
    reel.g.people.push(c)
    reel.g.energy -= 20
    if (p) reel.remember(p, '共同照料' + c.name, 12)
    reel.log('给家添把椅子', kind + ' · ' + c.name + ' 来到这个家。', 'home', true)
    return true
  }
  function settlement(c) {
    const live = !reel.g.done,
      kids = children(),
      spouse = reel.g.spouse >= 0,
      p = reel.g.willPlan
    const gross = Math.max(0, reel.total()),
      common = spouse && reel.g.flags.shared ? Math.max(0, gross - (reel.g.premarital || 0)) / 2 : 0
    const pot = live ? gross * 0.25 : (gross - common) * (1 - p.charity / 100)
    const base = pot / (kids.length + Number(spouse) || 1)
    let part = base
    if (p.heir >= 0 && kids.some((x) => x.id === p.heir) && p.split === 'prefer')
      part = base * 0.5 + (p.heir === c.id ? pot * 0.5 : 0)
    return {
      net: gross,
      part: Math.floor(part),
      charity: live ? 0 : reel.R(((gross - common) * p.charity) / 100),
      common: reel.R(common),
    }
  }
  function inherit(id) {
    const c = adults().find((p) => p.id === id)
    if (!c || (!reel.g.done && !reel.g.retired)) return false
    const old = reel.g,
      when = reel.year(),
      age = reel.g.a + c.offset,
      settle = settlement(c)
    let linked = old.people[c.partner],
      mate = linked && !linked.gone ? linked : null
    const spare = old.generation,
      choice = c.trade
    // Retain the actual age of the heir and settle assets once at transfer.
    const basis = {
      name: c.name,
      seed: String(reel.hash(old.seed + 'gen' + id)),
      f: c.f,
      o: old.o,
      gift: c.seed % 10,
      quest: 0,
      begin: 0,
      mode: old.mode,
      danger: old.danger,
      free: old.free,
      approach: old.approach,
      memory: 1,
    }
    reel.start(basis)

    Object.assign(reel.g, {
      generation: spare + 1,
      born: when - age,
      a: age,
      m: old.m,
      story: null,
      season: [],
      city: c.town,
      focus: choice,
      skills: reel.jobs.map(() => 0),
      edu: c.edu ?? (c.guided ? 2 : 1),
      major: choice,
      grad: 0,
      view: 'home',
      hp: c.vital ?? 85,
      cash: Math.max(0, reel.R(c.savings || 0)) + settle.part,
      plan: [35, 20, 10, 15, 10, 10],
      rules: { ...old.rules },
      log: [],
      past: [],
      ancestors: [
        ...old.ancestors,
        {
          name: old.name,
          born: old.born,
          when,
          part: settle.part,
          cause: old.done ? old.cause : '退休交棒',
          title: old.ending?.results?.[0] || headlineForOld(old),
        },
      ].slice(-32),
    })
    reel.g.grad = reel.g.edu === 3 ? 23 : reel.g.edu === 2 ? 22 : 21
    reel.g.skills[choice] = reel.clamp(c.path || age * 3, 25, 250)
    if (
      age >= reel.g.grad &&
      (choice !== 6 || reel.g.edu === 3) &&
      reel.g.edu >= reel.jobs[choice][5]
    ) {
      reel.g.job = choice
      reel.g.level = c.stage
      reel.g.xp = reel.R(reel.g.skills[choice] * 1.6)
      reel.g.retired = age >= 62
      reel.g.pension = 2450
    }
    for (let p of reel.g.people) {
      if (age + p.offset >= p.end) p.gone = true
      if (p.at <= age && p.id >= 2) {
        let a = age + p.offset
        p.career =
          a < 22
            ? '在校读书'
            : reel.jobs[p.trade][2].split('|')[reel.clamp(Math.floor((a - 21) / 9), 0, 3)]
      }
    }
    let other = old.people[c.parent] || old.people[old.spouse],
      backup = reel.g.people[1]
    function relative(p, i, role, offset) {
      let np = reel.person(i, p.name, p.f, role, 0, offset)
      Object.assign(np, {
        relative: true,
        at: 0,
        career: p.career,
        town: p.town,
        trade: p.trade,
        end: p.end,
        gone: p.gone,
        mem: [],
        single: false,
        bond: p.bond ?? 60,
        trust: p.trust ?? 65,
        respect: p.respect ?? 65,
        favors: 0,
        clash: 0,
        vital: p.vital ?? 78,
        partner: -1,
      })
      reel.g.people[i] = np
      return np
    }
    const parent = relative(
      {
        name: old.name,
        f: old.f,
        career: old.done ? '已故' : '退休',
        town: old.city,
        trade: old.focus,
        end: old.done ? old.a : old.a + 1 + reel.R(reel.rnd('later') * 12),
        gone: old.done,
        bond: c.bond,
      },
      0,
      '上一代',
      old.a - age,
    )
    parent.mem = c.mem.map(([a, t]) => [a + c.offset, t])
    if (other) relative(other, 1, '家长', old.a + other.offset - age)
    else Object.assign(backup, { gone: true, role: '未登记', name: '未登记家长', at: 999 })
    for (let x of old.people.filter((x) => x.kid && x.id !== id))
      relative(x, reel.g.people.length, '手足', old.a + x.offset - age)
    if (mate) {
      let p = relative(mate, reel.g.people.length, '伴侣', old.a + mate.offset - age)
      p.relative = false
      reel.g.spouse = p.id
      reel.g.flags.shared = true
      reel.g.premarital = reel.g.cash
    }
    if (c.desc) {
      let kid = reel.person(
        reel.g.people.length,
        reel.g.name[0] + '安宁',
        1,
        '孩子',
        0,
        when - c.desc - age,
      )
      Object.assign(kid, {
        study: 40,
        path: 40,
        vital: 89,
        partner: -1,
        savings: 0,
        favors: 0,
        clash: 0,
        parent: reel.g.spouse,
      })
      reel.g.people.push(kid)
    }
    if (old.willPlan.heir === id) {
      let allocation = settle.part
      for (const co of old.holdings.filter((x) => !x.type)) {
        let value = reel.R(co.value * (co.partnerShare || 1))
        if (value > 0 && allocation >= value) {
          allocation -= value
          reel.g.cash -= value
          reel.g.holdings.push(reel.copy(co))
        }
      }
    }
    reel.g.high = reel.g.cash
    if (mate) reel.g.premarital = reel.g.cash
    reel.log(
      '接过这一卷',
      reel.g.name +
        '，' +
        age +
        ' 岁。带着自己的积蓄和来自上一代的 ' +
        reel.yuan(settle.part) +
        ' 继续生活。',
      'home',
      true,
    )
    reel.evolve(reel.g)
    reel.g.periodStart = reel.growthSnapshot()
    reel.forks = []
    reel.issue(
      reel.E(
        '钥匙还在这里',
        '上一代留下了很多选择。你已经有了自己的人生。',
        reel.C('继续走自己的路', '职业积累', { xp: 12, will: 6 }),
        reel.C('回家翻翻旧相册', '留住家族记忆', { joy: 10, eye: 4 }),
      ),
      true,
    )
    reel.forks.push(reel.copy(reel.g))
    return true
  }
  const headlineForOld = (o) => (o.job >= 0 ? reel.jobs[o.job][2].split('|')[o.level] : '退休生活')
  Object.assign(reel, { children, adults, welcome, settlement, inherit, headlineForOld })
}
