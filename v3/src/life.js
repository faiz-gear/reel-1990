// Save schema 3. Calendar time and biological age diverge after succession.
const year = () => g.born + g.a,
  stamp = () => year() * 12 + g.m,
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
  while (x.port.length < markets.length) x.port.push(0)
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
    strategy: markets.map(() => 0),
    basis: x.port.slice(),
    realized: markets.map(() => 0),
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
      x.story = E(
        '旧车票的背面',
        '搬家时，你发现票背留着一行字。那时的你想在故乡办一间阅览室。',
        C('找老朋友打听空屋', '筹备读书会', { flag: 'bookroom', eq: 4 }),
        C('把车票做成书签', '留在身旁', { joy: 6, art: 2 }),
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
  if (g.challenge === 1) g.debt = 32000
  if (g.challenge === 2) {
    g.people[0].gone = true
    g.people[0].end = 25
    g.family = 1
  }
  if (g.challenge === 3) {
    g.people[0].away = g.people[1].away = true
    g.people[0].town = g.people[1].town = '广州'
  }
  if (g.challenge === 4) {
    g.skills[1] = 28
    g.focus = 1
    g.art += 12
  }
  if (g.challenge === 5) g.flags.drift = 1
  if (g.challenge === 6) {
    g.family = 5
    g.flags.heir = 1
  }
  if (g.challenge === 7) {
    g.hp = 56
    g.scars.push('先天体弱')
  }
  if (g.memory === 4) g.people[1].trust += 8
  if (g.memory === 5) g.flags.interview = 1
  if (g.memory === 6) g.people[2].bond += 10
  if (g.memory === 7) g.skills[8] += 12
  if (g.challenge) log(scenarios[g.challenge], '这一次的开端，和从前有些不同。', place(), true)
}
function familyBusiness() {
  if (g.a === 18 && g.flags.heir && !g.medals.includes('老字号传人')) {
    g.holdings.push({ name: '家传酱园', value: 240000, kind: 5, stage: 1, rate: 0.006, auto: true })
    mark('老字号传人')
  }
}
function scheduleYear(s) {
  g.season = []
  familyBusiness()
  if (g.flags.drift && g.a < 16)
    g.city = choose(['南京', '青岛', '杭州', '北京', '武汉'], 'drift' + g.a)
  if (s) issue(s, true)

  let count = g.a < 6 ? 0 : g.a < 15 ? 1 : g.a < 23 ? 2 : g.a < 36 ? 3 : g.a < 56 ? 2 : 1
  if (rnd('density' + g.a) < 0.33) count++
  if (g.rules.plan && count > 0) count = Math.ceil(count * 0.6)
  for (let j = 1; j <= count; j++) g.season.push(R((12 * j) / (count + 1)))
  if (!g.story && g.a >= 6) drawLife()
}
function issue(s, core = false) {
  if (!s || g.story) return false
  if (s.back) {
    if (
      (s.pid != null && g.people[s.pid].gone) ||
      (s.tag === 'love' && s.pid != null && g.spouse !== s.pid && g.lover !== s.pid) ||
      (s.tag === 'career' && s.jobAtIssue >= 0 && (g.job !== s.jobAtIssue || g.retired)) ||
      (s.tag === 'hustle' && !g.biz)
    ) {
      log('情况有变', '「' + s.t + '」暂缓期间情况改变，原来的决定已经不适用。')
      return false
    }
    s.b =
      '三个月后，' +
      (s.coach != null ? g.people[s.coach].name + '帮你理清了思路。' : '该做决定了。') +
      s.b
  }
  const initialTitle = s.t
  if (g.challenge === 2 && g.generation === 1 && g.a <= 18) {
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
  if (!s.back) s.jobAtIssue = g.job
  s.core = !!core
  s.ref ??= stamp() + ' ' + s.t
  if (!s.choices.some((c) => !blocked(c)))
    s.choices.push(
      C(
        '先把生活安顿好',
        '放弃这次机会',
        { safe: -2, stress: 2 },
        '你把手头的事逐件收尾，重新安排了日子。',
      ),
    )
  g.story = s
  if (!s.back) {
    g.past.push(s.t)
    if (s.t !== initialTitle) g.past.push(initialTitle)
  }
  return true
}
function blocked(c) {
  return c.need || (c.e.cash < -g.cash ? '现金不足' : c.e.energy < -g.energy ? '精力不足' : '')
}
function defer(months, data) {
  g.agenda.push({ at: stamp() + months, ...data })
}
function drawLife() {
  if (g.story || g.done) return
  g.agenda.sort((a, b) => a.at - b.at)
  const k = g.agenda.findIndex((x) => x.at <= stamp())
  if (k >= 0) {
    let q = g.agenda.splice(k, 1)[0]
    const s = q.story || (q.node ? followNode(q) : followSocial(q))
    if (s && issue(s, true)) return
  }
  if (g.m === 0 || g.season.includes(g.m)) {
    let s = selectNode()
    if (s) issue(s, !!s.major)
  }
}
function tickWorld() {
  if (g.done) return
  processMail()
  if (!g.m) {
    if (mortality()) return
    setupYear()
  }
  if (!g.story && incident()) return
  if (g.m) drawLife()
}
function odds(tag, e, s) {
  const p = g.people[e.who],
    social = !!p
  let skill = e.learn?.[0] ?? (g.job >= 0 ? g.job : g.focus)
  const capab =
    tag === 'health'
      ? (g.hp + g.fit) / 2
      : social
        ? (g.eq + close(p) + p.trust) / 3
        : tag === 'school'
          ? g.score * 0.55 + g.iq * 0.45
          : Math.min(100, g.skills[skill] * 0.65 + g.eye * 0.32 + g.will * 0.18)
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
  let pWin = clamp(
    0.55 +
      (capab - 35) * weight * 0.006 -
      (g.stress > 76 ? 0.1 : 0) -
      (g.hp < 38 ? 0.12 : 0) +
      (g.flags.interview && tag === 'career' ? 0.05 : 0),
    0.2,
    0.94,
  )
  if (s?.coach != null) pWin = Math.min(0.96, pWin + 0.12)
  return { pWin, capab, skill, weight }
}
function toss(ref) {
  return g.free ? Math.random() : rnd('roll-' + ref)
}
function jitter(e, ref, width = 0.25) {
  const v = { ...e },
    vary = (x, k, w = width) => {
      const y = x * (1 + (2 * toss(ref + k) - 1) * w)
      return Math.sign(x) * Math.max(1, R(Math.abs(y)))
    }
  for (const k of [...Object.keys(stats), 'n']) {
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
  let fail = risk > 0 && r > clamp(pWin + 0.16 - 0.095 * risk, 0.12, 0.96)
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
    if (s.coach != null) why.push(g.people[s.coach].name + '的建议提高了把握')
    why.push(
      (src.who != null
        ? '人情与默契'
        : tag === 'health'
          ? '身体储备'
          : tag === 'school'
            ? '学习准备'
            : industry(skill) + '与判断') +
        ' ' +
        R(capab) +
        ' / 100',
    )
    if (g.hp < 38) why.push('身体欠佳，临场发挥受限')
    if (g.stress > 76) why.push('高压下更容易失手')
    why.push(['', '稳妥尝试', '需要承担风险', '押上了不少筹码'][risk])
    why.push(
      '本次把握 ' +
        R(clamp(pWin + 0.16 - 0.095 * risk, 0.12, 0.96) * 100) +
        '% · ' +
        (fail ? '没能把握住时机' : big ? '时机正好' : '准备派上了用场'),
    )
    if (fail) {
      if (e.cash > 0) e.cash = -R(e.cash * (big ? 0.73 : 0.19))
      for (let k of ['rep', 'joy', 'safe', 'happy', 'n'])
        if (e[k] > 0) e[k] = -Math.ceil(e[k] * 0.65)
      if (e.learn) e.learn[1] = Math.max(1, R(e.learn[1] * 0.45))
      if (e.xp > 0) e.xp = -Math.ceil(e.xp * (big ? 0.4 : 0.15))
      if (e.stress < 0) e.stress = 0
      delete e.move
      delete e.royalty
      e.stress = (e.stress || 0) + (big ? 15 : 6)
      if (!e.joy) e.joy = -(big ? 9 : 4)
      if (g.gift === 7) e.xp = (e.xp || 0) + 6
      text = src.miss || choose(failures[tag] || failures.life, key + 'why')
    } else if (big) {
      if (e.cash > 0 && !e.fixed) e.cash = R(e.cash * 1.65)
      e.rep = (e.rep || 0) + 5
      e.joy = (e.joy || 0) + 4
    }
  }
  if (e.cash < -g.cash && !e.fixed && !risk) e.cash = -g.cash
  if (e.cash < -g.cash) {
    e.debt = (e.debt || 0) - e.cash - g.cash
    e.cash = -g.cash
  }
  if (!text)
    text =
      s.node || s.pivot
        ? nodeReply(s, c, e)
        : /[+−-]\s*\d/.test(c.desc)
          ? '你选择了“' + c.l + '”。'
          : c.desc
  if (e.royalty) why.push('新增月版税 ' + yuan(e.royalty))
  if (e.debt > 0) why.push('新增负债 ' + yuan(e.debt))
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
  g.serial++
  g.high = Math.max(g.high, g.cash)
  if (r.fail) g.losses++
  else if (e.risk) g.successes++
  if (s.pivot) pivotAct(e, r, g.people[e.person ?? s.pid])
  if (e.track != null && !r.fail) {
    g.track = e.track
    g.trackXP = g.habits[e.track] || 0
  }
  if (s.node) finishNode(s, c, i, r)
  if (e.action) applyAct(e, s, r)
  if (e.scene && !r.fail) g.view = e.scene
  if (e.retire && g.a < 60) g.flags.earlyRetire = true
  if (e.style && !r.fail && !g.style.includes(e.style)) {
    g.style.push(e.style)
    mark(e.style)
  }
  if (e.who != null) {
    let p = g.people[e.who]
    p.favors += e.favor || 0
    p.clash = Math.max(0, p.clash + (r.fail ? 2 : e.n < 0 ? 1 : -1))
  }
  if (s.core || s.major || r.big || e.action) {
    g.decisions.push([idate(), s.t, c.l, r.grade])
    if (g.decisions.length > 320) g.decisions.splice(1, 1)
  }
  if (g.a >= 18 && g.debt > 90000 && !g.flags.relief) {
    g.flags.relief = 1
    defer(1, { type: 'relief' })
  }
}
function actionOutcome(e, name) {
  let fixed = e.cash < 0
  return jitter({ ...e, fixed }, stamp() + name + ++g.serial, 0.18)
}
function optionHint(s, c) {
  const e = c.e,
    parts = []
  if (e.cash < 0) parts.push((e.fixed || (!s.node && !s.pivot) ? '' : '约') + yuan(-e.cash))
  if (e.energy < 0) parts.push(-e.energy + ' 精力')
  if (e.risk) {
    let { pWin } = odds(s.tag, e, s)
    parts.push(['', '略有风险', '可能受挫', '高风险'][e.risk] + (e.cash > 0 ? ' · 或倒贴' : ''))
    if (g.rules.detail || g.eye >= 55 || g.skills[12] >= 60)
      parts.push('把握 ' + R(100 * clamp(pWin + 0.16 - 0.095 * e.risk, 0.12, 0.96)) + '%')
  }
  if (!parts.length || s.node || s.pivot || e.action)
    parts.unshift(c.desc.replace(/([+−-])([0-9]+)/g, '约$1$2'))
  if (e.action === 'dismiss' && g.job < 0) parts.push('已经离职')
  return [...new Set(parts)].join(' · ')
}

function riskySpend(src, e) {
  return src.cash < 0 && !e.fixed && src.cash !== e.cash
}
