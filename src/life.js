export default function installLife(reel) {
  // Save schema 3. Calendar time and biological age diverge after succession.
  const year = () => reel.g.born + reel.g.a,
    stamp = () => year() * 12 + reel.g.m,
    sum = (a) => a.reduce((v, k) => v + k, 0)
  const presets3 = [
    {
      label: '沉浸人生',
      autoRead: false,
      decline: false,
      care: false,
      friends: false,
      sport: false,
      child: false,
      firm: false,
      plan: false,
      review: 5,
    },
    {
      label: '经营人生',
      autoRead: true,
      decline: false,
      care: false,
      friends: true,
      sport: false,
      child: false,
      firm: true,
      plan: false,
      review: 5,
    },
    {
      label: '故事人生',
      autoRead: true,
      decline: true,
      care: true,
      friends: true,
      sport: true,
      child: true,
      firm: true,
      plan: true,
      review: 2,
    },
  ]
  const relics = [
    '不携带',
    '旧照片',
    '旧账本',
    '旧车票',
    '父亲的表',
    '第一张工资单',
    '未寄出的信',
    '未完成的小说',
  ]
  const scenarios = [
    '寻常人家',
    '被催收的日子',
    '一个人的家长会',
    '等待父母的暑假',
    '琴键上的神童',
    '每年搬一次家',
    '接过老字号',
    '童年病历',
  ]
  function evolve(x, old = false) {
    if (!x) return
    const n = x.port.length
    while (x.port.length < reel.markets.length) x.port.push(0)
    const base = {
      version: 3,
      born: 1990,
      generation: 1,
      ancestors: [],
      danger: 1,
      free: 0,
      approach: 1,
      challenge: 0,
      rules: { ...presets3[x.approach ?? 1] },
      holdings: [],
      strategy: reel.markets.map(() => 0),
      basis: x.port.slice(),
      realized: reel.markets.map(() => 0),
      flows: [],
      reserve: 6,
      legacyDebt: old ? x.debt : 0,
      interestPaid: 0,
      track: -1,
      losses: 0,
      successes: 0,
      serial: 0,
      mail: [],
      archive: [],
      agenda: [],
      promises: [],
      roads: {},
      scars: [],
      condition: null,
      records: [],
      visits: [],
      claims: 0,
      legacySince: old ? 1990 + x.a + '年' + (x.m + 1) + '月' : '',
      style: [],
      appearances: {},
      kinship: [],
      familyFund: 0,
      willPlan: { heir: -1, charity: 0, split: 'equal' },
      insurance: 0,
      coverage: 0,
      early: [],
      partners: [],
      invested: 0,
      habits: {},
      decisions: [],
      season: [],
      links: [],
      missed: [],
      fans: 0,
    }
    for (const k in base) if (x[k] == null) x[k] = base[k]
    for (const p of x.people) {
      p.favors ??= 0
      p.clash ??= 0
      p.savings ??= 0
      p.vital ??= 89
      p.study ??= 0
      p.partner ??= -1
      p.path ??= 0
    }
    if (old && n === 6) {
      for (let i = x.letters.length - 1; i >= 0; i--) {
        const m = x.letters[i].match(/^(.+)寄来了一张结婚请柬/),
          p = m && x.people.find((y) => y.name === m[1])
        if (p && !p.gone) {
          x.letters.splice(i, 1)
          x.mail.push({
            type: 'wedding',
            id: p.id,
            due: (x.born + x.a) * 12 + x.m + 3,
            at: (x.born + x.a) * 12 + x.m,
          })
        }
      }
      if (x.story?.choices?.at(-1)?.l === '独处一会儿')
        x.story = reel.E(
          '旧车票的背面',
          '搬家时，你发现票背留着一行字。那时的你想在故乡办一间阅览室。',
          reel.C('找老朋友打听空屋', '筹备读书会', { flag: 'bookroom', eq: 4 }),
          reel.C('把车票做成书签', '留在身旁', { joy: 6, art: 2 }),
        )
    }
    return x
  }
  function migrate(v) {
    const old = v.version === 'reel-1990-v1'
    for (const z of v.slots)
      if (z) {
        evolve(z.g, old)
        z.forks.forEach((x) => evolve(x, old))
      }
    v.meta.forks.forEach((x) => evolve(x, old))
    return v
  }
  function initChallenge() {
    if (reel.g.challenge === 1) reel.g.debt = 32000
    if (reel.g.challenge === 2) {
      reel.g.people[0].gone = true
      reel.g.people[0].end = 25
      reel.g.family = 1
    }
    if (reel.g.challenge === 3) {
      reel.g.people[0].away = reel.g.people[1].away = true
      reel.g.people[0].town = reel.g.people[1].town = '广州'
    }
    if (reel.g.challenge === 4) {
      reel.g.skills[1] = 28
      reel.g.focus = 1
      reel.g.art += 12
    }
    if (reel.g.challenge === 5) reel.g.flags.drift = 1
    if (reel.g.challenge === 6) {
      reel.g.family = 5
      reel.g.flags.heir = 1
    }
    if (reel.g.challenge === 7) {
      reel.g.hp = 56
      reel.g.scars.push('先天体弱')
    }
    if (reel.g.memory === 4) reel.g.people[1].trust += 8
    if (reel.g.memory === 5) reel.g.flags.interview = 1
    if (reel.g.memory === 6) reel.g.people[2].bond += 10
    if (reel.g.memory === 7) reel.g.skills[8] += 12
    if (reel.g.challenge)
      reel.log(scenarios[reel.g.challenge], '这一次的开端，和从前有些不同。', reel.place(), true)
  }
  function familyBusiness() {
    if (reel.g.a === 18 && reel.g.flags.heir && !reel.g.medals.includes('老字号传人')) {
      reel.g.holdings.push({
        name: '家传酱园',
        value: 240000,
        kind: 5,
        stage: 1,
        rate: 0.006,
        auto: true,
      })
      reel.mark('老字号传人')
    }
  }
  function scheduleYear(s) {
    reel.g.season = []
    familyBusiness()
    if (reel.g.flags.drift && reel.g.a < 16)
      reel.g.city = reel.choose(['南京', '青岛', '杭州', '北京', '武汉'], 'drift' + reel.g.a)
    if (s) issue(s, true)

    let count =
      reel.g.a < 6
        ? 0
        : reel.g.a < 15
          ? 1
          : reel.g.a < 23
            ? 2
            : reel.g.a < 36
              ? 3
              : reel.g.a < 56
                ? 2
                : 1
    if (reel.rnd('density' + reel.g.a) < 0.33) count++
    if (reel.g.rules.plan && count > 0) count = Math.ceil(count * 0.6)
    for (let j = 1; j <= count; j++) reel.g.season.push(reel.R((12 * j) / (count + 1)))
    if (!reel.g.story && reel.g.a >= 6) drawLife()
  }
  function issue(s, core = false) {
    if (!s || reel.g.story) return false
    if (s.back) {
      if (
        (s.pid != null && reel.g.people[s.pid].gone) ||
        (s.tag === 'love' && s.pid != null && reel.g.spouse !== s.pid && reel.g.lover !== s.pid) ||
        (s.tag === 'career' &&
          s.jobAtIssue >= 0 &&
          (reel.g.job !== s.jobAtIssue || reel.g.retired)) ||
        (s.tag === 'hustle' && !reel.g.biz)
      ) {
        reel.log('情况有变', '「' + s.t + '」暂缓期间情况改变，原来的决定已经不适用。')
        return false
      }
      s.b =
        '三个月后，' +
        (s.coach != null ? reel.g.people[s.coach].name + '帮你理清了思路。' : '该做决定了。') +
        s.b
    }
    const initialTitle = s.t
    if (reel.g.challenge === 2 && reel.g.generation === 1 && reel.g.a <= 18) {
      const fix = (t) =>
        String(t).replaceAll('爸爸', '舅舅').replaceAll('父亲', '舅舅').replaceAll('父母', '家人')
      s.b = fix(s.b)
      s.t = fix(s.t)
      for (const c of s.choices) {
        c.l = fix(c.l)
        c.reply = fix(c.reply)
        if (c.e.who === 0) c.e.who = 1
      }
    }
    if (!s.back) s.jobAtIssue = reel.g.job
    s.core = !!core
    const key = s.node ? 'node-' + s.node : s.t
    s.ref ??= stamp() + ' ' + key
    if (!s.choices.some((c) => !blocked(c)))
      s.choices.push(
        reel.C(
          '先把生活安顿好',
          '放弃这次机会',
          { safe: -2, stress: 2 },
          '你把手头的事逐件收尾，重新安排了日子。',
        ),
      )
    reel.g.story = s
    if (!s.back) {
      reel.g.past.push(key)
      if (!s.node && s.t !== initialTitle) reel.g.past.push(initialTitle)
    }
    return true
  }
  function blocked(c) {
    return (
      c.need ||
      (c.e.cash < -reel.g.cash ? '现金不足' : c.e.energy < -reel.g.energy ? '精力不足' : '')
    )
  }
  function defer(months, data) {
    reel.g.agenda.push({ at: stamp() + months, ...data })
  }
  function drawDue() {
    if (reel.g.story || reel.g.done) return
    const queue = reel.g.agenda.sort((a, b) => a.at - b.at)
    while (queue.length && queue[0].at <= stamp()) {
      const q = queue.shift()
      const s = q.story || (q.node ? reel.followNode(q) : reel.followSocial(q))
      if (s && issue(s, true)) return
    }
  }
  function drawLife() {
    drawDue()
    if (reel.g.story || reel.g.done) return
    if (reel.g.m === 0 || reel.g.season.includes(reel.g.m)) {
      let s = reel.selectNode()
      if (s) issue(s, !!s.major)
    }
  }
  function tickWorld() {
    if (reel.g.done) return
    // Due mail and repayments settle even when a January episode or incident needs a decision.
    reel.settleDeadlines()
    reel.processMail()
    if (!reel.g.m) {
      if (reel.mortality()) return
      reel.setupYear()
    }
    if (!reel.g.story && reel.incident()) return
    if (reel.g.m) drawLife()
    else drawDue()
  }
  function odds(tag, e, s) {
    const p = reel.g.people[e.who],
      social = !!p
    let skill = e.learn?.[0] ?? (reel.g.job >= 0 ? reel.g.job : reel.g.focus)
    const capab =
      tag === 'health'
        ? (reel.g.hp + reel.g.fit) / 2
        : social
          ? (reel.g.eq + reel.close(p) + p.trust) / 3
          : tag === 'school'
            ? reel.g.score * 0.55 + reel.g.iq * 0.45
            : Math.min(100, reel.g.skills[skill] * 0.65 + reel.g.eye * 0.32 + reel.g.will * 0.18)
    const weight =
      {
        school: 0.8,
        love: 0.5,
        career: 0.65,
        hustle: 0.55,
        fortune: 0.1,
        health: 0.2,
        market: 0.35,
        practice: 0.9,
      }[tag] ?? (social ? 0.62 : 0.68)
    let pWin = reel.clamp(
      0.55 +
        (capab - 35) * weight * 0.006 -
        (reel.g.stress > 76 ? 0.1 : 0) -
        (reel.g.hp < 38 ? 0.12 : 0) +
        (reel.g.flags.interview && tag === 'career' ? 0.05 : 0),
      0.2,
      0.94,
    )
    if (s?.coach != null) pWin = Math.min(0.96, pWin + 0.12)
    return { pWin, capab, skill, weight }
  }
  function toss(ref) {
    return reel.g.free ? reel.random() : reel.rnd('roll-' + ref)
  }
  function jitter(e, ref, width = 0.25) {
    const v = { ...e },
      vary = (x, k, w = width) => {
        const y = x * (1 + (2 * toss(ref + k) - 1) * w)
        return Math.sign(x) * Math.max(1, reel.R(Math.abs(y)))
      }
    for (const k of [...Object.keys(reel.stats), 'n']) {
      if (!v[k] || k === 'energy' || k === 'debt' || (k === 'cash' && v.fixed)) continue
      v[k] = vary(v[k], k, k === 'cash' ? Math.min(0.7, width * 1.4) : width)
    }
    if (e.learn) v.learn = [e.learn[0], vary(e.learn[1], 'study')]
    if (e.second) v.second = [e.second[0], vary(e.second[1], 'extraStudy')]
    if (e.royalty && !e.fixedRate) v.royalty = vary(e.royalty, 'royalty')
    if (e.who != null && e.n == null) v.n = vary(7, 'bond', 0.34)
    return v
  }
  function resolveChoice(s, c, i) {
    let src = c.e,
      key = s.ref + '-' + i,
      tag = s.tag || 'life'
    if (!s.ref) key = stamp() + s.t + i
    let { pWin, capab, skill } = odds(tag, src, s),
      risk = src.risk || 0
    let r = toss(key + 'outcome')
    let fail = risk > 0 && r > reel.clamp(pWin + 0.16 - 0.095 * risk, 0.12, 0.96)
    let big = fail ? r > 0.94 : risk && r < 0.08
    let e = jitter(
      { ...src, fixed: src.fixed || (!s.node && !s.pivot && src.cash < 0 && !src.variable) },
      key,
      tag === 'practice' ? 0.16 : risk ? 0.38 : src.who != null ? 0.31 : 0.24,
    )
    let why = [],
      grade = '',
      text = c.reply || ''

    if (risk) {
      grade = fail ? (big ? '重大挫折' : '事与愿违') : big ? '出乎意料' : '顺利'
      if (s.coach != null) why.push(reel.g.people[s.coach].name + '的建议提高了把握')
      why.push(
        (src.who != null
          ? '人情与默契'
          : tag === 'health'
            ? '身体储备'
            : tag === 'school'
              ? '学习准备'
              : reel.industry(skill) + '与判断') +
          ' ' +
          reel.R(capab) +
          ' / 100',
      )
      if (reel.g.hp < 38) why.push('身体欠佳，临场发挥受限')
      if (reel.g.stress > 76) why.push('高压下更容易失手')
      why.push(['', '稳妥尝试', '需要承担风险', '押上了不少筹码'][risk])
      why.push(
        '本次把握 ' +
          reel.R(reel.clamp(pWin + 0.16 - 0.095 * risk, 0.12, 0.96) * 100) +
          '% · ' +
          (fail ? '没能把握住时机' : big ? '时机正好' : '准备派上了用场'),
      )
      if (fail) {
        if (e.cash > 0) e.cash = -reel.R(e.cash * (big ? 0.73 : 0.19))
        for (let k of ['rep', 'joy', 'safe', 'happy', 'n'])
          if (e[k] > 0) e[k] = -Math.ceil(e[k] * 0.65)
        if (e.learn) e.learn[1] = Math.max(1, reel.R(e.learn[1] * 0.45))
        if (e.xp > 0) e.xp = -Math.ceil(e.xp * (big ? 0.4 : 0.15))
        if (e.stress < 0) e.stress = 0
        delete e.move
        delete e.royalty
        e.stress = (e.stress || 0) + (big ? 15 : 6)
        if (!e.joy) e.joy = -(big ? 9 : 4)
        if (reel.g.gift === 7) e.xp = (e.xp || 0) + 6
        text = src.miss || reel.choose(failures[tag] || failures.life, key + 'why')
      } else if (big) {
        if (e.cash > 0 && !e.fixed) e.cash = reel.R(e.cash * 1.65)
        e.rep = (e.rep || 0) + 5
        e.joy = (e.joy || 0) + 4
      }
    }
    if (e.cash < -reel.g.cash && !e.fixed && !risk) e.cash = -reel.g.cash
    if (e.cash < -reel.g.cash) {
      e.debt = (e.debt || 0) - e.cash - reel.g.cash
      e.cash = -reel.g.cash
    }
    if (!text)
      text =
        s.node || s.pivot
          ? reel.nodeReply(s, c, e)
          : /[+−-]\s*\d/.test(c.desc)
            ? '你选择了“' + c.l + '”。'
            : c.desc
    if (e.royalty) why.push('新增月版税 ' + reel.yuan(e.royalty))
    if (e.debt > 0) why.push('新增负债 ' + reel.yuan(e.debt))
    else if (e.cash < 0 && riskySpend(src, e)) why.push('花费按实际情况结算。')
    return { e, text, why, grade, fail, big }
  }
  const failures = {
    life: [
      '结果和预想的有些远。你在回家的路上又把经过想了一遍。',
      '忙了许久，事情在临门一脚时又有了变数。',
    ],
    school: [
      '准备好的部分没用上，你把没答出来的地方记在了本子上。',
      '压力比想象中大。放学铃响时，你还坐在原位。',
    ],
    career: [
      '交接时出了岔子，返工占掉了原本的休息日。',
      '最后一次评审没能通过。你向团队说明了原委。',
    ],
    hustle: [
      '账上的缺口比预计来得早，先垫进去的钱也难收回来。',
      '需求突然变了。合伙人算了几遍，还是摇了摇头。',
    ],
    love: ['话说出口，电话那头却沉默了。你们需要一点时间。'],
    market: ['一阵急跌之后，原来的预算不再够用。'],
    fortune: ['这次没赶上。你站了一会儿，把写着地址的纸条折好。'],
  }
  function commitChoice(s, c, i, r) {
    let e = r.e
    reel.g.serial++
    reel.g.high = Math.max(reel.g.high, reel.g.cash)
    if (r.fail) reel.g.losses++
    else if (e.risk) reel.g.successes++
    if (s.pivot) reel.pivotAct(e, r, reel.g.people[e.person ?? s.pid])
    if (e.track != null && !r.fail) {
      reel.g.track = e.track
      reel.g.trackXP = reel.g.habits[e.track] || 0
    }
    if (s.node) reel.finishNode(s, c, i, r)
    if (e.action) reel.applyAct(e, s, r)
    if (e.scene && !r.fail) reel.g.view = e.scene
    if (e.retire && reel.g.a < 60) reel.g.flags.earlyRetire = true
    if (e.style && !r.fail && !reel.g.style.includes(e.style)) {
      reel.g.style.push(e.style)
      reel.mark(e.style)
    }
    if (e.who != null) {
      let p = reel.g.people[e.who]
      p.favors += e.favor || 0
      p.clash = Math.max(0, p.clash + (r.fail ? 2 : e.n < 0 ? 1 : -1))
    }
    if (s.core || s.major || r.big || e.action) {
      reel.g.decisions.push([reel.idate(), s.t, c.l, r.grade])
      if (reel.g.decisions.length > 320) reel.g.decisions.splice(1, 1)
    }
    if (reel.g.a >= 18 && reel.g.debt > 90000 && !reel.g.flags.relief) {
      reel.g.flags.relief = 1
      defer(1, { type: 'relief' })
    }
  }
  function actionOutcome(e, name) {
    let fixed = e.cash < 0
    return jitter({ ...e, fixed }, stamp() + name + ++reel.g.serial, 0.18)
  }
  function optionHint(s, c) {
    const e = c.e,
      parts = []
    if (e.cash < 0) parts.push((e.fixed || (!s.node && !s.pivot) ? '' : '约') + reel.yuan(-e.cash))
    if (e.energy < 0) parts.push(-e.energy + ' 精力')
    if (e.risk) {
      let { pWin } = odds(s.tag, e, s)
      parts.push(['', '略有风险', '可能受挫', '高风险'][e.risk] + (e.cash > 0 ? ' · 或倒贴' : ''))
      if (reel.g.rules.detail || reel.g.eye >= 55 || reel.g.skills[12] >= 60)
        parts.push(
          '把握 ' + reel.R(100 * reel.clamp(pWin + 0.16 - 0.095 * e.risk, 0.12, 0.96)) + '%',
        )
    }
    if (!parts.length || s.node || s.pivot || e.action)
      parts.unshift(c.desc.replace(/([+−-])([0-9]+)/g, '约$1$2'))
    if (e.action === 'dismiss' && reel.g.job < 0) parts.push('已经离职')
    return [...new Set(parts)].join(' · ')
  }

  function riskySpend(src, e) {
    return src.cash < 0 && !e.fixed && src.cash !== e.cash
  }
  Object.assign(reel, {
    year,
    stamp,
    sum,
    presets3,
    relics,
    scenarios,
    evolve,
    migrate,
    initChallenge,
    familyBusiness,
    scheduleYear,
    issue,
    blocked,
    defer,
    drawDue,
    drawLife,
    tickWorld,
    odds,
    toss,
    jitter,
    resolveChoice,
    failures,
    commitChoice,
    actionOutcome,
    optionHint,
    riskySpend,
  })
}
