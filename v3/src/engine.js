let g = null,
  meta = { runs: [], xp: 0, seen: [], unlock: [], forks: [] },
  cfg = {},
  slot = 1,
  forks = [],
  saveOk = true
const key = 'cn.reel90.v3.',
  read = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(key + k)) ?? d
    } catch {
      return d
    }
  },
  write = (k, v) => {
    try {
      localStorage.setItem(key + k, JSON.stringify(v))
      return true
    } catch {
      saveOk = false
      return false
    }
  }
const origin = () => origins[g.o],
  idate = () => year() + '年' + (g.m + 1) + '月',
  homeTown = () => origin()[1].split(' · ')[1],
  cap = () =>
    100 +
    (g.flags?.lux10 ? 20 : 0) +
    (g.items.includes(1) ? 10 : 0) +
    (g.items.includes(5) ? 20 : 0) +
    (g.gift === 8 ? 25 : 0)
const close = (p) => R(p.bond * 0.56 + p.trust * 0.3 + p.respect * 0.14),
  bond = (p) =>
    p.gone
      ? '追忆'
      : g.spouse === p.id
        ? '伴侣'
        : g.lover === p.id
          ? '恋人'
          : close(p) > 84
            ? '心有灵犀'
            : close(p) >= 68
              ? '知心'
              : close(p) >= 48
                ? '亲近'
                : close(p) >= 28
                  ? '熟识'
                  : '疏远'
const headline = () =>
  g.a < 6
    ? '小小探索者'
    : g.a < 12
      ? '小学生'
      : g.a < 15
        ? '初中生'
        : g.a < 18
          ? g.flags.tech
            ? '职校生'
            : '高中生'
          : enrolled()
            ? ['', '专科生', '大学生', '医学生'][g.edu]
            : g.retired
              ? '退休生活'
              : g.job >= 0
                ? title()
                : g.biz
                  ? '个体经营者'
                  : '自由职业'
const title = () => jobs[g.job][2].split('|')[g.level],
  enrolled = () => g.edu > 0 && g.a < g.grad,
  rnd = (k) => rand(g.seed + '-' + k),
  choose = (a, k) => pick(a, g.seed + ':' + k),
  awake = () => g.people.filter((p) => !p.gone && p.at <= g.a),
  kin = () => awake().filter((p) => p.id < 2 || p.kid || p.id === g.spouse),
  best = () => g.skills.indexOf(Math.max(...g.skills)),
  randomPal = () =>
    choose(
      awake().filter((p) => p.id > 1 && !p.kid && !p.relative),
      'pal' + g.a,
    ) ||
    kin()[0] ||
    awake()[0]
function log(t, b = '', pic = '', major = false) {
  g.log.push({ d: idate(), a: g.a, t, b, pic: pic || place(), major })
  if (g.log.length > 220)
    g.log.splice(g.log.findIndex((x) => !x.major) >= 0 ? g.log.findIndex((x) => !x.major) : 1, 1)
}
function add(k, v) {
  if (!v) return
  g[k] = ['cash', 'debt', 'xp', 'rep'].includes(k)
    ? Math.max(0, g[k] + R(v))
    : k === 'energy'
      ? clamp(g[k] + v, 0, cap())
      : k === 'score'
        ? clamp(g[k] + v, 0, 150)
        : clamp(g[k] + v)
}
function skillFactor(i) {
  let bonus =
    g.gift === 0 ||
    (g.gift === 2 && [1, 8, 9, 13].includes(i)) ||
    (g.gift === 4 && [4, 5].includes(i))
      ? 1.3
      : 1
  if (g.style?.includes('书房') && [0, 8].includes(i)) bonus += 0.4
  if (g.items.some((j) => [[1], [], [3], [1], [9, 13], [], [], [4, 5]][j].includes(i)))
    bonus += 0.55
  return bonus
}
function learn(i, x) {
  const old = rank(g.skills[i])
  g.skills[i] = Math.min(250, g.skills[i] + x * skillFactor(i))
  add(jobs[i][1], x * 0.24)
  if (rank(g.skills[i]) > old) {
    let l = rank(g.skills[i])
    mark(industry(i) + ' · ' + jobs[i][6].split('|')[l - 1] + ' Lv.' + l)
  }
}
function mark(s) {
  if (!g.medals.includes(s)) {
    g.medals.push(s)
    g.flash.push('解锁 ' + s)
  }
}
function remember(p, what, n = 7) {
  if (!p || p.gone) return
  p.at = Math.min(g.a, p.at)
  p.last = g.a
  p.bond = clamp(p.bond + n)
  p.trust = clamp(p.trust + n * 0.8 + (g.gift === 5 ? 2 : 0))
  p.respect = clamp(p.respect + Math.max(n / 2, 0))
  p.mem.push([g.a, what])
  if (p.mem.length > 12) p.mem.splice(1, 1)
}
// Education describes a completed course. Changing the skill in the planner is not a degree.
function degreeField() {
  return g.edu === 3 ? 6 : g.edu && jobs[g.major] ? g.major : -1
}
function degreeLabel() {
  const field = degreeField()
  return (
    ['未升学', '专科', '本科', '临床医学 · 五年制'][g.edu] +
    (g.edu && g.edu !== 3 && field >= 0 ? ' · ' + industry(field) : '')
  )
}
const entrancePoints = [32, 16, 0, 16, 0, 0, 32, 16, 16, 12, 16, 6, 32, 16]
const assessments = { 0: '试讲', 10: '招录笔试', 12: '账务实操' }
function entryRule(i) {
  const field = degreeField(),
    level = jobs[i][5],
    retrain = (i === 12 || i === 0) && field !== i,
    points = retrain ? 60 : entrancePoints[i],
    test = assessments[i],
    missing = []
  if (g.a < 18) missing.push('满 18 岁')
  if (enrolled()) missing.push('毕业后可申请')
  if (i === 6) {
    if (g.edu !== 3 || field !== 6 || g.grad < 23) missing.push('须完成五年制临床医学')
  } else if (g.edu < level) missing.push(['', '专科及以上', '本科及以上'][level])
  if (g.skills[i] < points)
    missing.push(
      (retrain ? '跨专业进修 · ' : '') + industry(i) + ' ' + Math.floor(g.skills[i]) + '/' + points,
    )
  const needsTest = !!test && !g.flags['exam' + i]
  const current = g.job === i && !g.retired
  return {
    points,
    missing,
    test,
    needsTest,
    current,
    ok: !current && !missing.length && !needsTest,
  }
}
function changeJob(i) {
  if (i !== -1 && (!jobs[i] || !entryRule(i).ok)) return false
  if (g.job === i && !g.retired) return false
  g.job = i
  g.track = -1
  g.xp = 0
  g.level = 0
  g.retired = false
  if (i >= 0) {
    if (g.a >= 40) g.flags.late = true
    g.focus = i
    mark(title())
    g.plan = [35, 20, 10, 15, 10, 10]
  }
  return true
}
const personalities = ['热心', '腼腆', '务实', '理想主义', '爱冒险', '细心', '随和', '倔强'],
  dreams = [
    '带全家看海',
    '开一家小店',
    '写出自己的书',
    '给孩子们上课',
    '存够钱回家乡',
    '去远方旅行',
    '办一次个人展',
    '做出自己的产品',
  ]
function person(i, name, f, role, at, offset = 0) {
  let init = i < 2 || role === '孩子' ? 74 : i < 10 ? 38 : 23
  return {
    id: i,
    name,
    f,
    role,
    at,
    offset,
    person: choose(personalities, 'p' + i),
    dream: choose(dreams, 'd' + i),
    trade: choose([0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13], 'j' + i),
    bond: init,
    trust: init,
    respect: init,
    match: R(rnd('a' + i) * 45) + 45,
    mem: [],
    last: at,
    stage: 0,
    away: false,
    town: g.city,
    career: '读书',
    single: true,
    seed: hash(g.seed + 'npc' + i),
    end: 72 + Math.floor(rnd('end' + i) * 20),
    kid: role === '孩子',
    gone: false,
  }
}
function start(d) {
  g = {
    ...d,
    opening: d.opening ?? drawOpening(d.seed),
    major: -1,
    runid: d.seed + '-' + Date.now(),
    a: 0,
    m: 0,
    plan: [...preset[0]],
    focus: origins[d.o][6],
    skills: jobs.map(() => 0),
    cash: 0,
    debt: 0,
    score: 0,
    edu: 0,
    grad: 0,
    xp: 0,
    rep: 0,
    hp: 93,
    joy: 78,
    stress: 5,
    safe: 65,
    happy: 72,
    energy: 100,
    items: [],
    job: -1,
    level: 0,
    people: [],
    log: [],
    flash: [],
    flags: {},
    medals: [],
    city: origins[d.o][1].split(' · ')[1],
    home: 'home',
    view: 'home',
    lover: -1,
    spouse: -1,
    traits: {},
    port: markets.map(() => 0),
    house: null,
    biz: null,
    past: [],
    done: false,
    story: null,
    work: 0,
    spent: [],
    royalty: 0,
    check: [],
    result: null,
    arc: [],
    questDone: false,
    letters: [],
    family: origins[d.o][5],
    completed: [],
    history: [],
    high: 0,
  }
  forks = []
  g.energy = cap()
  ab.forEach((k, i) => (g[k] = 10 + Math.floor(rnd(k) * 10) + (i === origin()[7] ? 7 : 0)))
  if (d.gift === 1) g.fit += 12
  g.skills[g.focus] = 3
  if (d.from && d.from.trade != null) {
    g.focus = d.from.trade
    g.skills[g.focus] = 6
  }
  g.safe = 38 + g.family * 10
  const surnames = '周陈李林王吴宋张许郑钱岳向秦何方谢丁潘黄江赵陆罗韩郭余叶邵沈',
    names = [
      '远|明宇|小川|扬|海生|晓光|浩|洋|航|晓东|晨阳|杰|一鸣|嘉铭|志成|松|波|凯|诚|恺',
      '宁|小雨|岚|晴|如意|梅|思远|雪|晓燕|彤|欣|倩|丹|晨|蕾|佳|静|小满|琳|雯',
    ]
  for (let i = 0; i < 90; i++) {
    let f = i === 1 || i === 2 || i === 4 || (i > 5 && rnd('f' + i) > 0.48) ? 1 : 0,
      name =
        i === 0
          ? g.name[0] + '建国'
          : i === 1
            ? '徐秀兰'
            : i === 2
              ? '沈夏'
              : i === 3
                ? '王浩'
                : i === 4
                  ? '林珊'
                  : i === 5
                    ? '赵磊'
                    : choose([...surnames], i + 's') + choose(names[f].split('|'), i + 'n')
    if (i > 5 && (i === 6 || i === 7)) f = i - 6
    if (g.people.some((p) => p.name === name) || name === g.name)
      name = name[0] + '小' + name.at(-1)
    const role =
      ['父亲', '母亲', '同桌', '发小', '同学', '球友', '邻居', '社团好友', '师傅', '同事'][i] ||
      choose(['街坊', '老同学', '同行', '邻居', '兴趣伙伴', '远亲'], i + 'r')
    let p = person(
      i,
      name,
      f,
      role,
      [0, 0, 6, 3, 12, 8, 15, 18, 18, 22][i] ?? (i < 30 ? 7 + (i % 18) : 16 + (i % 28)),
      i === 0 ? 26 : i === 1 ? 24 : i === 8 ? 16 : 0,
    )
    if (i < 2) {
      p.career = origin()[i + 2]
      p.dream = i === 0 ? '开一家自己的小店' : '带着相机去看海'
      p.single = false
    }
    if (i === 2) {
      p.trade = 13
      p.dream = '画完一本漫画'
      p.person = '倔强'
    }
    if (i === 3) p.trade = 3
    if (i === 4 && d.echo) {
      Object.assign(p, d.echo, { echo: true, role: '旧相识', at: 6 })
    }
    if (i === 2 && d.from) {
      p.name = d.from.name
      p.f = d.from.f
      p.role = '旧相识'
      p.echo = true
      p.trade = d.from.mainTrade ?? 13
    }
    if (i >= 2 && g.gift === 9) p.bond += 16
    g.people.push(p)
  }
  if (g.memory === 3) g.eye += 8
  g.people[0].trade = origin()[6]
  g.people[1].trade = [6, 13, 12, 8, 5, 1, 13, 9, 6][g.o]
  if (d.from) {
    g.people[2].name = d.from.name
    g.people[2].seed = d.from.seed
  }
  evolve(g)
  initChallenge()
  log('第一格底片', origin()[4], 'home', true)
  if (d.from)
    log(
      '另一边的故事',
      '你曾经从 ' +
        d.from.name +
        ' 的视角度过一生。那段人生里，你们' +
        (d.from.mem || '有过一面之缘') +
        '。',
      'school',
      true,
    )
  if (d.begin > 0) {
    g.warming = true
    for (let n = 0; n < d.begin; n++) {
      if (n === 15) g.flags.tech = g.focus === 4
      if (n === 18) {
        familyBusiness()
        g.edu = g.focus === 6 && g.score >= 77 ? 3 : g.score >= 60 ? 2 : 1
        g.major = g.focus === 6 && g.edu !== 3 ? 4 : g.focus
        g.grad = [0, 21, 22, 23][g.edu]
        g.cash += g.family * 900
      }
      if (n >= g.grad && n >= 21 && g.job < 0) {
        const rule = entryRule(g.focus)
        if (rule.needsTest && !rule.missing.length) {
          g.flags['exam' + g.focus] = true
          log('毕业考核', '通过' + rule.test + '，获得应聘机会。')
        }
        if (!changeJob(g.focus)) changeJob(4)
      }
      for (let j = 0; j < 12; j++) month(true)
    }
    g.warming = false
    g.letters = []
    g.mail = []
    g.agenda = []
    log('从这里开始', '此前的日子已按家庭和兴趣推演。打开「我的」查看经历与专长。', place(), true)
  }
  g.flash = []
  setupYear()
  g.periodStart = growthSnapshot()
}
function place() {
  if (g.view === 'home' && g.flags.villa) return 'villa'
  if (g.view === 'office' && !g.biz && !g.retired && g.job >= 0)
    return (
      {
        0: 'school',
        1: 'studio',
        4: 'mill',
        6: 'clinic',
        7: 'park',
        8: 'studio',
        9: 'studio',
        11: 'farm',
        12: 'bank',
        13: 'studio',
      }[g.job] || (g.track === 0 ? 'lab' : 'office')
    )
  if (g.view === 'birth') return origin()[8]
  if (g.view === 'school' && enrolled()) return 'dorm'
  if (g.view === 'street' && g.a < 18 && g.city === homeTown() && (g.o === 0 || g.o === 1))
    return g.o === 0 ? 'yard' : 'farm'
  if (g.view === 'shop') return 'shop'
  if (g.view === 'office' && g.biz && [0, 5].includes(g.biz.kind)) return 'shop'
  if (g.view === 'office' && g.biz && g.biz.kind === 8) return 'farm'
  return g.view === 'home'
    ? g.items.includes(6) || g.house || (g.a >= 25 && g.cash > 160000)
      ? 'modern'
      : 'home'
    : g.view === 'street' && g.a >= 20
      ? 'city'
      : g.view
}
function growPeople() {
  for (let p of g.people) {
    let age = g.a + p.offset
    if (p.gone || g.a < p.at) continue
    if (age >= p.end) {
      if (p.partner >= 0 && g.people[p.partner]) {
        g.people[p.partner].partner = -1
        g.people[p.partner].single = true
      }
      p.gone = true
      if (p.id === g.spouse) {
        g.spouse = -1
        g.flags.shared = false
      }
      if (g.biz?.partner === p.id) g.biz.partner = -1
      if (p.id === g.lover) g.lover = -1
      if (p.id < 2 || p.mem.length > 2) {
        log(
          '留下的声音',
          p.name +
            ' 走完了一生。' +
            (p.mem.length ? '那年，' + p.mem.at(-1)[1] + '。' : '旧物件还留在家里。'),
          'home',
          true,
        )
        g.letters.push('关于' + p.name + '的回忆，还留在通讯录里。')
        add('joy', -8)
      }
      continue
    }
    if (p.id < 2) {
      if (age === 60) p.career = '退休'
      continue
    }
    if (p.last < g.a - 1) {
      p.bond = clamp(p.bond - (p.kid || g.spouse === p.id ? 1 : g.memory === 1 ? 0.7 : 1.8), 5, 100)
      p.trust = clamp(p.trust - 0.4, 10, 100)
    }
    if (age < 6) {
      p.career = '在家玩耍'
      continue
    }
    if (age === 15 && p.kid)
      g.letters.push(p.name + '想学' + industry(p.trade) + '。去通讯录听听孩子的选择。')
    if (age === 18 && p.kid && p.guided) p.respect += 8
    if (age < 22) p.career = age < 18 ? '在校读书' : p.kid && !p.guided ? '在外实习' : '继续深造'
    else {
      if (age === 22 || (age > 26 && age < 56 && rnd('road' + p.id + age) < 0.05)) {
        p.town = choose([homeTown(), '杭州', '上海', '深圳', '成都', '北京'], p.id + age + 'city')
        if (p.id === g.spouse || p.id === g.lover) p.town = g.city
      }
      if (
        age >= 26 &&
        age <= 42 &&
        p.single &&
        !p.relative &&
        g.lover !== p.id &&
        g.spouse !== p.id &&
        rnd('mar' + age + p.id) < 0.12
      ) {
        marryNPC(p)
      }
      p.stage = clamp(Math.floor((age - 21) / 9) + (p.guided ? 1 : 0) + (p.fulfilled ? 1 : 0), 0, 3)
      p.career = age >= 62 ? '享受退休' : jobs[p.trade][2].split('|')[p.stage]
    }
  }
}
function wage() {
  if (g.retired) return g.pension || 0
  if (g.job < 0) return 0
  if (g.flags.unpaid > stamp()) return 0
  return R(salary(g.job, g.level) * (g.flags.exclusive > stamp() ? 1.25 : 1))
}
function salary(i, level) {
  return R(
    costIndex() *
      laborRate() *
      (2050 + Math.min(18, g.a - 18) * 160) *
      jobs[i][4] *
      [1, 1.48, 2.24, 3.33][level] *
      (1 + g.skills[i] / 480) *
      (g.plan[0] < 25 ? 0.72 : 1) *
      cityRate() *
      cycle(i),
  )
}
function cityRate() {
  return ['北京', '上海', '深圳'].includes(g.city)
    ? 1.35
    : ['广州', '杭州', '南京', '成都', '武汉'].includes(g.city)
      ? 1.14
      : 1
}
function cycle(i) {
  let a = year() - 1990,
    k =
      a === 30 && [5, 7, 9].includes(i)
        ? 0.56
        : a >= 20 && a <= 28 && i === 3
          ? 1.31
          : a >= 27 && [9, 13].includes(i)
            ? 1.2
            : a >= 33 && [2, 3, 4].includes(i)
              ? 1.18
              : 1
  return k * (g.mode || a > 36 ? 0.81 + rnd('econ' + i + Math.floor(a / 3)) * 0.44 : 1)
}
function trading() {
  let b = g.biz
  if (!b) return { net: 0, earn: 0, cost: 0 }
  let [s, base, i, rent, sales] = stores[b.kind],
    staff = b.staff
  let rev =
    sales *
    cycle(i) *
    (0.6 + g.skills[i] / 300 + b.quality / 210) *
    (0.8 + b.reach / 200) *
    (0.87 + rnd('sales' + g.a + g.m) * 0.28) *
    (1 + staff * 0.38) *
    (g.gift === 3 ? 1.18 : 1) *
    (b.partner >= 0 ? 1.18 : 1) *
    (g.plan[2] < 10 && b.mode < 2 ? 0.78 : 1) *
    [1, 1.08, 0.97][b.price]
  let cost = R(
      rent +
        staff * 1750 +
        b.ad +
        rev * [0.32, 0.41, 0.44][b.price] +
        (b.mode >= 2 ? sales * 0.12 : 0),
    ),
    earn = R(rev)
  let net = R((earn - cost) * (b.partner >= 0 ? 0.7 : 1) * (b.mode === 3 ? 0.67 : 1))
  return { net, earn, cost }
}
function finances() {
  let a = g.a,
    w = wage(),
    living = R(
      costIndex() *
        ((a < 18
          ? 0
          : enrolled()
            ? 450
            : (770 + Math.min(18, a - 18) * 62) * cityRate() +
              (g.house || g.flags.villa ? 120 : g.flags.sharehome ? 160 : 380 * cityRate())) +
          (g.items.includes(5) ? 480 : 0) +
          g.people.filter((p) => p.kid && !p.gone && a + p.offset < 20).length * 680 +
          (g.spouse >= 0 ? -190 : 0)) +
        carrying(),
    ),
    side =
      a < 16 || g.flags.exclusive > stamp()
        ? 0
        : R((g.plan[2] / 10) * (65 + g.skills[g.focus] * 3.35) * (g.items.includes(2) ? 1.45 : 1)),
    hand =
      a < 6 ? 0 : a < 18 ? R(g.family * (a - 5) * 0.62) : enrolled() ? 250 + 100 * g.family : 0,
    roy = R(g.royalty),
    biz = trading().net + holdingsIncome(),
    pay = R(
      Math.min(g.debt, Math.max(80, g.debt * 0.009, Math.max(w + side + biz - living, 0) * 0.38)),
    ),
    interest = R(Math.max(0, g.debt - (g.legacyDebt || 0)) * 0.0029),
    net = w + side + biz + hand + roy - living - pay - interest
  return { w, living, side, hand, roy, biz, pay, interest, net }
}
function month(skip = false, tally = null) {
  const a = g.a,
    [study, foc, side, rel, sport, rest] = g.plan,
    f = finances()
  if (tally) trackMonth(tally, f)
  g.interestPaid += f.interest
  g.cash += f.net
  g.legacyDebt = Math.max(0, (g.legacyDebt || 0) - f.pay)
  g.debt = Math.max(0, g.debt - f.pay)
  if (g.cash < 0) {
    g.debt -= g.cash
    g.cash = 0
  }
  const beforeInvest = g.cash,
    priorYield = g.yield || 0
  capitalMonth(skip)
  if (tally) {
    const div = (g.yield || 0) - priorYield
    tally.payout += div
    tally.invest += beforeInvest + div - g.cash
  }
  g.high = Math.max(g.cash, g.high)
  if (g.biz) {
    let b = g.biz
    b.run = trading().net > 0 ? b.run + 1 : 0
    b.total += trading().net
    if (b.run >= 12 && !g.flags.profit) {
      g.flags.profit = true
      mark('老店新声')
    }
    b.reach = clamp(b.reach + b.ad / 500 - 1 + (b.mode >= 2 ? 1 : 0))
    b.quality = clamp(b.quality + (b.mode > 0 ? 0.34 : -0.21))
    if (b.mode < 2) add('stress', 0.26)
    if (b.total < -stores[b.kind][1] && !g.flags.warn) {
      g.flags.warn = 1
      g.letters.push('店里累计亏损已超过本金。及时调整或关店也能收获经验。')
    }
  }
  if (a >= 3) {
    let eff = g.stress > 79 || g.hp < 40 ? 0.56 : 1
    if (g.traits.专注 >= 4) eff *= 1.06
    if (eff < 1 && tally) tally.slow++
    const practice = (i, x, key) => {
      const prior = g.skills[i]
      learn(i, x)
      if (tally) tally[key] += g.skills[i] - prior
    }
    practice(g.focus, (foc / 50) * eff, 'focusGain')
    if (enrolled() && degreeField() >= 0)
      practice(degreeField(), (0.5 + study / 80) * eff, 'courseGain')
    if (a < 18) {
      add('score', (study / 65) * eff * (g.gift === 0 ? 1.22 : 1))
      add('iq', study / 350)
      if (g.flags.tech) learn(4, 0.21)
    }
    if (g.job >= 0 && !g.retired) {
      practice(g.job, (study / 123) * eff, 'workGain')
      add('xp', (study / 19) * eff)
    }
    add('eq', rel / 250)
    add('fit', sport / 180)
    add('will', study / 330)
    add('stress', (study + side - 2 * rest - sport - 1) / 24)
    add('joy', (rest + rel - 25) / 27 - (g.stress > 72 ? 0.8 : 0))
    let before = g.hp
    add(
      'hp',
      (sport + rest - 18 - (a > 50 ? 7 : 0) - (a > 68 ? 5 : 0)) / 35 -
        (g.stress > 70 ? 0.42 : 0) +
        (g.gift === 1 ? 0.16 : 0),
    )
    if (before >= 45 && g.hp < 45 && !g.flags.recovery) {
      g.letters.push('最近太累了。试试「计划」里的家庭优先，或在家里歇一歇。')
      g.flags.recovery = 1
    }
    if (g.hp > 65) g.flags.recovery = 0
    if (g.hp < 14 && (skip || g.rules.care)) {
      g.plan = preset[3].slice()
      add('hp', 8)
      add('stress', -32)
      g.letters.push('疲惫让你按下暂停键，暂时启用家庭优先计划，减少工作时间。')
      log('调整节奏', '为了给自己留下休息的时间，重新排了一份计划。')
    }
    add('safe', g.debt > 10000 ? -0.41 : 0.17)
    add('happy', ((g.safe + g.hp + g.joy + 100 - g.stress) / 4 - g.happy) * 0.04)
    kin().forEach((p) => (p.bond = clamp(p.bond + (rel - 13) * 0.015)))
  }
  if (!skip) careMonth()
  if (++g.m === 12) {
    ;(g.wealth ??= []).push([a, R(total())])
    g.a++
    g.m = 0
    g.energy = cap()
    g.spent = []
    socialYear(skip)
    if (g.house) g.house.value = R(g.house.value * (1 + market(4, a) * 0.47))
    if (a >= 36) g.royalty *= 0.98
    growPeople()
    if (g.a === 18 && g.challenge === 3)
      g.people.slice(0, 2).forEach((p) => {
        p.away = false
        p.town = g.city
      })
    if (g.a === 6) {
      g.plan = [...preset[0]]
      mark('校园与街坊')
      g.view = 'school'
    }
    if (g.a === 12) mark('兴趣社与特长')
    if (g.a === 7 || g.a === 8) g.view = 'street'
    if (g.a === 10) g.view = 'school'
    if (g.a === 16) mark('课余接单')
    if (g.a === 18) {
      mark('事业与资产')
      g.view = 'street'
    }
    if (g.a === 22 || g.a === g.grad) {
      if (g.a >= 18 && !enrolled()) g.view = 'office'
    }
    if ([35, 45, 50, 60, 75, 79].includes(g.a)) g.view = 'home'
    if (g.a === 60) mark('退休选择')
    if (g.a >= 18 && g.a % 5 === 0) g.history.push([g.a, g.cash - g.debt, headline()])
    if (skip && [6, 12, 15, 18, 22].includes(g.a))
      log(
        '那年' + g.a + '岁',
        '兴趣在' + industry(g.focus) + '，常与' + randomPal().name + '见面。',
      )
  }
}
function total() {
  return (
    g.cash + g.port.reduce((a, b) => a + b, 0) + (g.house?.value || 0) - g.debt + enterpriseValue()
  )
}
function retire() {
  if (g.retired) return
  g.pension = R(Math.max(1850, wage() * 0.48))
  g.retired = true
  g.plan = [10, 20, 5, 30, 15, 20]
  mark('有闲生活')
}
