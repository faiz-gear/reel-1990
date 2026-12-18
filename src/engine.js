export default function installEngine(reel) {
  const { items, requirements } = reel
  const origin = () => reel.origins[reel.g.o],
    idate = () => reel.year() + '年' + (reel.g.m + 1) + '月',
    homeTown = () => origin()[1].split(' · ')[1],
    cap = () =>
      100 +
      (reel.g.flags?.lux10 ? 20 : 0) +
      reel.g.items.reduce((total, j) => total + (items[j].energy || 0), 0) +
      (reel.g.gift === 8 ? 25 : 0)
  const close = (p) => reel.R(p.bond * 0.56 + p.trust * 0.3 + p.respect * 0.14),
    bond = (p) =>
      p.gone
        ? '追忆'
        : reel.g.spouse === p.id
          ? '伴侣'
          : reel.g.lover === p.id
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
    reel.g.a < 6
      ? '小小探索者'
      : reel.g.a < 12
        ? '小学生'
        : reel.g.a < 15
          ? '初中生'
          : reel.g.a < 18
            ? reel.g.flags.tech
              ? '职校生'
              : '高中生'
            : enrolled()
              ? ['', '专科生', '大学生', '医学生'][reel.g.edu]
              : reel.g.retired
                ? '退休生活'
                : reel.g.job >= 0
                  ? title()
                  : reel.g.biz
                    ? '个体经营者'
                    : '自由职业'
  const title = () => reel.jobs[reel.g.job][2].split('|')[reel.g.level],
    enrolled = () => reel.g.edu > 0 && reel.g.a < reel.g.grad,
    rnd = (k) => reel.rand(reel.g.seed + '-' + k),
    choose = (a, k) => reel.pick(a, reel.g.seed + ':' + k),
    awake = () => reel.g.people.filter((p) => !p.gone && p.at <= reel.g.a),
    kin = () => awake().filter((p) => p.id < 2 || p.kid || p.id === reel.g.spouse),
    best = () => reel.g.skills.indexOf(Math.max(...reel.g.skills)),
    randomPal = () =>
      choose(
        awake().filter((p) => p.id > 1 && !p.kid && !p.relative),
        'pal' + reel.g.a,
      ) ||
      kin()[0] ||
      awake()[0]
  function log(t, b = '', pic = '', major = false) {
    reel.g.log.push({ d: idate(), a: reel.g.a, t, b, pic: pic || place(), major })
    if (reel.g.log.length > 220)
      reel.g.log.splice(
        reel.g.log.findIndex((x) => !x.major) >= 0 ? reel.g.log.findIndex((x) => !x.major) : 1,
        1,
      )
  }
  function add(k, v) {
    if (!v) return
    reel.g[k] = ['cash', 'debt', 'xp', 'rep'].includes(k)
      ? Math.max(0, reel.g[k] + reel.R(v))
      : k === 'energy'
        ? reel.clamp(reel.g[k] + v, 0, cap())
        : k === 'score'
          ? reel.clamp(reel.g[k] + v, 0, 150)
          : reel.clamp(reel.g[k] + v)
  }
  function skillFactor(i) {
    let bonus =
      reel.g.gift === 0 ||
      (reel.g.gift === 2 && [1, 8, 9, 13].includes(i)) ||
      (reel.g.gift === 4 && [4, 5].includes(i))
        ? 1.3
        : 1
    if (reel.g.style?.includes('书房') && [0, 8].includes(i)) bonus += 0.4
    if (reel.g.items.some((j) => items[j].skills?.includes(i))) bonus += 0.55
    return bonus
  }
  function learn(i, x) {
    const old = reel.rank(reel.g.skills[i])
    reel.g.skills[i] = Math.min(250, reel.g.skills[i] + x * skillFactor(i))
    add(reel.jobs[i][1], x * 0.24)
    if (reel.rank(reel.g.skills[i]) > old) {
      let l = reel.rank(reel.g.skills[i])
      mark(reel.industry(i) + ' · ' + reel.jobs[i][6].split('|')[l - 1] + ' Lv.' + l)
    }
  }
  function mark(s) {
    if (!reel.g.medals.includes(s)) {
      reel.g.medals.push(s)
      reel.g.flash.push('解锁 ' + s)
    }
  }
  function remember(p, what, n = 7) {
    if (!p || p.gone) return
    p.at = Math.min(reel.g.a, p.at)
    p.last = reel.g.a
    p.bond = reel.clamp(p.bond + n)
    p.trust = reel.clamp(p.trust + n * 0.8 + (reel.g.gift === 5 ? 2 : 0))
    p.respect = reel.clamp(p.respect + Math.max(n / 2, 0))
    p.mem.push([reel.g.a, what])
    if (p.mem.length > 12) p.mem.splice(1, 1)
  }
  // Education describes a completed course. Changing the skill in the planner is not a degree.
  function degreeField() {
    return reel.g.edu === 3 ? 6 : reel.g.edu && reel.jobs[reel.g.major] ? reel.g.major : -1
  }
  function degreeLabel() {
    const field = degreeField()
    return (
      ['未升学', '专科', '本科', '临床医学 · 五年制'][reel.g.edu] +
      (reel.g.edu && reel.g.edu !== 3 && field >= 0 ? ' · ' + reel.industry(field) : '')
    )
  }
  function entryRule(i) {
    const field = degreeField(),
      level = reel.jobs[i][5],
      retrain = field !== i && requirements[i].retrain,
      points = retrain || requirements[i].points,
      test = requirements[i].exam,
      missing = []
    if (reel.g.a < 18) missing.push('满 18 岁')
    if (enrolled()) missing.push('毕业后可申请')
    if (i === 6) {
      if (reel.g.edu !== 3 || field !== 6 || reel.g.grad < 23) missing.push('须完成五年制临床医学')
    } else if (reel.g.edu < level) missing.push(['', '专科及以上', '本科及以上'][level])
    if (reel.g.skills[i] < points)
      missing.push(
        (retrain ? '跨专业进修 · ' : '') +
          reel.industry(i) +
          ' ' +
          Math.floor(reel.g.skills[i]) +
          '/' +
          points,
      )
    const needsTest = !!test && !reel.g.flags['exam' + i]
    const current = reel.g.job === i && !reel.g.retired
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
    if (i !== -1 && (!reel.jobs[i] || !entryRule(i).ok)) return false
    if (reel.g.job === i && !reel.g.retired) return false
    reel.g.job = i
    reel.g.track = -1
    reel.g.xp = 0
    reel.g.level = 0
    reel.g.retired = false
    if (i >= 0) {
      if (reel.g.a >= 40) reel.g.flags.late = true
      reel.g.focus = i
      mark(title())
      reel.g.plan = [35, 20, 10, 15, 10, 10]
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
      match: reel.R(rnd('a' + i) * 45) + 45,
      mem: [],
      last: at,
      stage: 0,
      away: false,
      town: reel.g.city,
      career: '读书',
      single: true,
      seed: reel.hash(reel.g.seed + 'npc' + i),
      end: 72 + Math.floor(rnd('end' + i) * 20),
      kid: role === '孩子',
      gone: false,
    }
  }
  function start(d) {
    reel.g = {
      ...d,
      opening: d.opening ?? reel.drawOpening(d.seed),
      major: -1,
      runid: d.seed + '-' + reel.now(),
      a: 0,
      m: 0,
      plan: [...reel.preset[0]],
      focus: reel.origins[d.o][6],
      skills: reel.jobs.map(() => 0),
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
      city: reel.origins[d.o][1].split(' · ')[1],
      home: 'home',
      view: 'home',
      lover: -1,
      spouse: -1,
      traits: {},
      port: reel.markets.map(() => 0),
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
      family: reel.origins[d.o][5],
      completed: [],
      history: [],
      high: 0,
    }
    reel.forks = []
    reel.g.energy = cap()
    reel.ab.forEach(
      (k, i) => (reel.g[k] = 10 + Math.floor(rnd(k) * 10) + (i === origin()[7] ? 7 : 0)),
    )
    if (d.gift === 1) reel.g.fit += 12
    reel.g.skills[reel.g.focus] = 3
    if (d.from && d.from.trade != null) {
      reel.g.focus = d.from.trade
      reel.g.skills[reel.g.focus] = 6
    }
    reel.g.safe = 38 + reel.g.family * 10
    const surnames = '周陈李林王吴宋张许郑钱岳向秦何方谢丁潘黄江赵陆罗韩郭余叶邵沈',
      names = [
        '远|明宇|小川|扬|海生|晓光|浩|洋|航|晓东|晨阳|杰|一鸣|嘉铭|志成|松|波|凯|诚|恺',
        '宁|小雨|岚|晴|如意|梅|思远|雪|晓燕|彤|欣|倩|丹|晨|蕾|佳|静|小满|琳|雯',
      ]
    for (let i = 0; i < 90; i++) {
      let f = i === 1 || i === 2 || i === 4 || (i > 5 && rnd('f' + i) > 0.48) ? 1 : 0,
        name =
          i === 0
            ? reel.g.name[0] + '建国'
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
      if (reel.g.people.some((p) => p.name === name) || name === reel.g.name)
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
      if (i >= 2 && reel.g.gift === 9) p.bond += 16
      reel.g.people.push(p)
    }
    if (reel.g.memory === 3) reel.g.eye += 8
    reel.g.people[0].trade = origin()[6]
    reel.g.people[1].trade = [6, 13, 12, 8, 5, 1, 13, 9, 6][reel.g.o]
    if (d.from) {
      reel.g.people[2].name = d.from.name
      reel.g.people[2].seed = d.from.seed
    }
    reel.evolve(reel.g)
    reel.initChallenge()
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
      reel.g.warming = true
      for (let n = 0; n < d.begin; n++) {
        if (n === 15) reel.g.flags.tech = reel.g.focus === 4
        if (n === 18) {
          reel.familyBusiness()
          reel.g.edu = reel.g.focus === 6 && reel.g.score >= 77 ? 3 : reel.g.score >= 60 ? 2 : 1
          reel.g.major = reel.g.focus === 6 && reel.g.edu !== 3 ? 4 : reel.g.focus
          reel.g.grad = [0, 21, 22, 23][reel.g.edu]
          reel.g.cash += reel.g.family * 900
        }
        if (n >= reel.g.grad && n >= 21 && reel.g.job < 0) {
          const rule = entryRule(reel.g.focus)
          if (rule.needsTest && !rule.missing.length) {
            reel.g.flags['exam' + reel.g.focus] = true
            log('毕业考核', '通过' + rule.test + '，获得应聘机会。')
          }
          if (!changeJob(reel.g.focus)) changeJob(4)
        }
        for (let j = 0; j < 12; j++) month(true)
      }
      reel.g.warming = false
      reel.g.letters = []
      reel.g.mail = []
      reel.g.agenda = []
      log('从这里开始', '此前的日子已按家庭和兴趣推演。打开「我的」查看经历与专长。', place(), true)
    }
    reel.g.flash = []
    reel.setupYear()
    reel.g.periodStart = reel.growthSnapshot()
  }
  function place() {
    if (reel.g.view === 'home' && reel.g.flags.villa) return 'villa'
    if (reel.g.view === 'office' && !reel.g.biz && !reel.g.retired && reel.g.job >= 0)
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
        }[reel.g.job] || (reel.g.track === 0 ? 'lab' : 'office')
      )
    if (reel.g.view === 'birth') return origin()[8]
    if (reel.g.view === 'school' && enrolled()) return 'dorm'
    if (
      reel.g.view === 'street' &&
      reel.g.a < 18 &&
      reel.g.city === homeTown() &&
      (reel.g.o === 0 || reel.g.o === 1)
    )
      return reel.g.o === 0 ? 'yard' : 'farm'
    if (reel.g.view === 'shop') return 'shop'
    if (reel.g.view === 'office' && reel.g.biz && [0, 5].includes(reel.g.biz.kind)) return 'shop'
    if (reel.g.view === 'office' && reel.g.biz && reel.g.biz.kind === 8) return 'farm'
    return reel.g.view === 'home'
      ? reel.g.items.includes(6) || reel.g.house || (reel.g.a >= 25 && reel.g.cash > 160000)
        ? 'modern'
        : 'home'
      : reel.g.view === 'street' && reel.g.a >= 20
        ? 'city'
        : reel.g.view
  }
  function growPeople() {
    for (let p of reel.g.people) {
      let age = reel.g.a + p.offset
      if (p.gone || reel.g.a < p.at) continue
      if (age >= p.end) {
        if (p.partner >= 0 && reel.g.people[p.partner]) {
          reel.g.people[p.partner].partner = -1
          reel.g.people[p.partner].single = true
        }
        p.gone = true
        if (p.id === reel.g.spouse) {
          reel.g.spouse = -1
          reel.g.flags.shared = false
        }
        if (reel.g.biz?.partner === p.id) reel.g.biz.partner = -1
        if (p.id === reel.g.lover) reel.g.lover = -1
        if (p.id < 2 || p.mem.length > 2) {
          log(
            '留下的声音',
            p.name +
              ' 走完了一生。' +
              (p.mem.length ? '那年，' + p.mem.at(-1)[1] + '。' : '旧物件还留在家里。'),
            'home',
            true,
          )
          reel.g.letters.push('关于' + p.name + '的回忆，还留在通讯录里。')
          add('joy', -8)
        }
        continue
      }
      if (p.id < 2) {
        if (age === 60) p.career = '退休'
        continue
      }
      if (p.last < reel.g.a - 1) {
        p.bond = reel.clamp(
          p.bond - (p.kid || reel.g.spouse === p.id ? 1 : reel.g.memory === 1 ? 0.7 : 1.8),
          5,
          100,
        )
        p.trust = reel.clamp(p.trust - 0.4, 10, 100)
      }
      if (age < 6) {
        p.career = '在家玩耍'
        continue
      }
      if (age === 15 && p.kid)
        reel.g.letters.push(p.name + '想学' + reel.industry(p.trade) + '。去通讯录听听孩子的选择。')
      if (age === 18 && p.kid && p.guided) p.respect += 8
      if (age < 22) p.career = age < 18 ? '在校读书' : p.kid && !p.guided ? '在外实习' : '继续深造'
      else {
        if (age === 22 || (age > 26 && age < 56 && rnd('road' + p.id + age) < 0.05)) {
          p.town = choose([homeTown(), '杭州', '上海', '深圳', '成都', '北京'], p.id + age + 'city')
          if (p.id === reel.g.spouse || p.id === reel.g.lover) p.town = reel.g.city
        }
        if (
          age >= 26 &&
          age <= 42 &&
          p.single &&
          !p.relative &&
          reel.g.lover !== p.id &&
          reel.g.spouse !== p.id &&
          rnd('mar' + age + p.id) < 0.12
        ) {
          reel.marryNPC(p)
        }
        p.stage = reel.clamp(
          Math.floor((age - 21) / 9) + (p.guided ? 1 : 0) + (p.fulfilled ? 1 : 0),
          0,
          3,
        )
        p.career = age >= 62 ? '享受退休' : reel.jobs[p.trade][2].split('|')[p.stage]
      }
    }
  }
  function wage() {
    if (reel.g.retired) return reel.g.pension || 0
    if (reel.g.job < 0) return 0
    return contractPay(reel.g.job, reel.g.level)
  }
  const entrySalary = (i) => contractPay(i, 0, true)
  function contractPay(i, level, entering = false) {
    if (reel.g.flags.unpaid > reel.stamp()) return 0
    return reel.R(salary(i, level, entering) * (reel.g.flags.exclusive > reel.stamp() ? 1.25 : 1))
  }
  function salary(i, level, entering = false) {
    return reel.R(
      reel.costIndex() *
        reel.laborRate(entering) *
        (2050 + Math.min(18, reel.g.a - 18) * 160) *
        reel.jobs[i][4] *
        [1, 1.48, 2.24, 3.33][level] *
        (1 + reel.g.skills[i] / 480) *
        (!entering && reel.g.plan[0] < 25 ? 0.72 : 1) *
        cityRate() *
        cycle(i),
    )
  }
  function cityRate() {
    return ['北京', '上海', '深圳'].includes(reel.g.city)
      ? 1.35
      : ['广州', '杭州', '南京', '成都', '武汉'].includes(reel.g.city)
        ? 1.14
        : 1
  }
  function cycle(i) {
    let a = reel.year() - 1990,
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
    return k * (reel.g.mode || a > 36 ? 0.81 + rnd('econ' + i + Math.floor(a / 3)) * 0.44 : 1)
  }
  function trading() {
    let b = reel.g.biz
    if (!b) return { net: 0, earn: 0, cost: 0 }
    let [, , i, rent, sales] = reel.stores[b.kind],
      staff = b.staff
    let rev =
      sales *
      cycle(i) *
      (0.6 + reel.g.skills[i] / 300 + b.quality / 210) *
      (0.8 + b.reach / 200) *
      (0.87 + rnd('sales' + reel.g.a + reel.g.m) * 0.28) *
      (1 + staff * 0.38) *
      (reel.g.gift === 3 ? 1.18 : 1) *
      (b.partner >= 0 ? 1.18 : 1) *
      (reel.g.plan[2] < 10 && b.mode < 2 ? 0.78 : 1) *
      [1, 1.08, 0.97][b.price]
    let cost = reel.R(
        rent +
          staff * 1750 +
          b.ad +
          rev * [0.32, 0.41, 0.44][b.price] +
          (b.mode >= 2 ? sales * 0.12 : 0),
      ),
      earn = reel.R(rev)
    let net = reel.R((earn - cost) * (b.partner >= 0 ? 0.7 : 1) * (b.mode === 3 ? 0.67 : 1))
    return { net, earn, cost }
  }
  function finances() {
    let a = reel.g.a,
      w = wage(),
      living = reel.R(
        reel.costIndex() *
          ((a < 18
            ? 0
            : enrolled()
              ? 450
              : (770 + Math.min(18, a - 18) * 62) * cityRate() +
                (reel.g.house || reel.g.flags.villa
                  ? 120
                  : reel.g.flags.sharehome
                    ? 160
                    : 380 * cityRate())) +
            reel.g.items.reduce((total, j) => total + (items[j].maintenance || 0), 0) +
            reel.g.people.filter((p) => p.kid && !p.gone && a + p.offset < 20).length * 680 +
            (reel.g.spouse >= 0 ? -190 : 0)) +
          reel.carrying(),
      ),
      side =
        a < 16 || reel.g.flags.exclusive > reel.stamp()
          ? 0
          : reel.R(
              (reel.g.plan[2] / 10) *
                (65 + reel.g.skills[reel.g.focus] * 3.35) *
                reel.g.items.reduce((scale, j) => scale * (items[j].side || 1), 1),
            ),
      hand =
        a < 6
          ? 0
          : a < 18
            ? reel.R(reel.g.family * (a - 5) * 0.62)
            : enrolled()
              ? 250 + 100 * reel.g.family
              : 0,
      roy = reel.R(reel.g.royalty),
      biz = trading().net + reel.holdingsIncome(),
      pay = reel.R(
        Math.min(
          reel.g.debt,
          Math.max(80, reel.g.debt * 0.009, Math.max(w + side + biz - living, 0) * 0.38),
        ),
      ),
      interest = reel.R(Math.max(0, reel.g.debt - (reel.g.legacyDebt || 0)) * 0.0029),
      net = w + side + biz + hand + roy - living - pay - interest
    return { w, living, side, hand, roy, biz, pay, interest, net }
  }
  function month(skip = false, tally = null) {
    const a = reel.g.a,
      [study, foc, side, rel, sport, rest] = reel.g.plan,
      f = finances()
    if (tally) reel.trackMonth(tally, f)
    reel.g.interestPaid += f.interest
    reel.g.cash += f.net
    reel.g.legacyDebt = Math.max(0, (reel.g.legacyDebt || 0) - f.pay)
    reel.g.debt = Math.max(0, reel.g.debt - f.pay)
    if (reel.g.cash < 0) {
      reel.g.debt -= reel.g.cash
      reel.g.cash = 0
    }
    const beforeInvest = reel.g.cash,
      priorYield = reel.g.yield || 0
    reel.capitalMonth(skip)
    if (tally) {
      const div = (reel.g.yield || 0) - priorYield
      tally.payout += div
      tally.invest += beforeInvest + div - reel.g.cash
    }
    reel.g.high = Math.max(reel.g.cash, reel.g.high)
    if (reel.g.biz) {
      let b = reel.g.biz
      b.run = trading().net > 0 ? b.run + 1 : 0
      b.total += trading().net
      if (b.run >= 12 && !reel.g.flags.profit) {
        reel.g.flags.profit = true
        mark('老店新声')
      }
      b.reach = reel.clamp(b.reach + b.ad / 500 - 1 + (b.mode >= 2 ? 1 : 0))
      b.quality = reel.clamp(b.quality + (b.mode > 0 ? 0.34 : -0.21))
      if (b.mode < 2) add('stress', 0.26)
      if (b.total < -reel.stores[b.kind][1] && !reel.g.flags.warn) {
        reel.g.flags.warn = 1
        reel.g.letters.push('店里累计亏损已超过本金。及时调整或关店也能收获经验。')
      }
    }
    if (a >= 3) {
      let eff = reel.g.stress > 79 || reel.g.hp < 40 ? 0.56 : 1
      if (reel.g.traits.专注 >= 4) eff *= 1.06
      if (eff < 1 && tally) tally.slow++
      const practice = (i, x, key) => {
        const prior = reel.g.skills[i]
        learn(i, x)
        if (tally) tally[key] += reel.g.skills[i] - prior
      }
      practice(reel.g.focus, (foc / 50) * eff, 'focusGain')
      if (enrolled() && degreeField() >= 0)
        practice(degreeField(), (0.5 + study / 80) * eff, 'courseGain')
      if (a < 18) {
        add('score', (study / 65) * eff * (reel.g.gift === 0 ? 1.22 : 1))
        add('iq', study / 350)
        if (reel.g.flags.tech) learn(4, 0.21)
      }
      if (reel.g.job >= 0 && !reel.g.retired) {
        practice(reel.g.job, (study / 123) * eff, 'workGain')
        add('xp', (study / 19) * eff)
      }
      add('eq', rel / 250)
      add('fit', sport / 180)
      add('will', study / 330)
      add('stress', (study + side - 2 * rest - sport - 1) / 24)
      add('joy', (rest + rel - 25) / 27 - (reel.g.stress > 72 ? 0.8 : 0))
      let before = reel.g.hp
      add(
        'hp',
        (sport + rest - 18 - (a > 50 ? 7 : 0) - (a > 68 ? 5 : 0)) / 35 -
          (reel.g.stress > 70 ? 0.42 : 0) +
          (reel.g.gift === 1 ? 0.16 : 0),
      )
      if (before >= 45 && reel.g.hp < 45 && !reel.g.flags.recovery) {
        reel.g.letters.push('最近太累了。试试「计划」里的家庭优先，或在家里歇一歇。')
        reel.g.flags.recovery = 1
      }
      if (reel.g.hp > 65) reel.g.flags.recovery = 0
      if (reel.g.hp < 14 && (skip || reel.g.rules.care)) {
        reel.g.plan = reel.preset[3].slice()
        add('hp', 8)
        add('stress', -32)
        reel.g.letters.push('疲惫让你按下暂停键，暂时启用家庭优先计划，减少工作时间。')
        log('调整节奏', '为了给自己留下休息的时间，重新排了一份计划。')
      }
      add('safe', reel.g.debt > 10000 ? -0.41 : 0.17)
      add(
        'happy',
        ((reel.g.safe + reel.g.hp + reel.g.joy + 100 - reel.g.stress) / 4 - reel.g.happy) * 0.04,
      )
      kin().forEach((p) => (p.bond = reel.clamp(p.bond + (rel - 13) * 0.015)))
    }
    if (!skip) reel.careMonth()
    if (++reel.g.m === 12) {
      ;(reel.g.wealth ??= []).push([a, reel.R(total())])
      reel.g.a++
      reel.g.m = 0
      reel.g.energy = cap()
      reel.g.spent = []
      reel.socialYear(skip)
      if (reel.g.house)
        reel.g.house.value = reel.R(reel.g.house.value * (1 + reel.market(4, a) * 0.47))
      if (a >= 36) reel.g.royalty *= 0.98
      growPeople()
      if (reel.g.a === 18 && reel.g.challenge === 3)
        reel.g.people.slice(0, 2).forEach((p) => {
          p.away = false
          p.town = reel.g.city
        })
      if (reel.g.a === 6) {
        reel.g.plan = [...reel.preset[0]]
        mark('校园与街坊')
        reel.g.view = 'school'
      }
      if (reel.g.a === 12) mark('兴趣社与特长')
      if (reel.g.a === 7 || reel.g.a === 8) reel.g.view = 'street'
      if (reel.g.a === 10) reel.g.view = 'school'
      if (reel.g.a === 16) mark('课余接单')
      if (reel.g.a === 18) {
        mark('事业与资产')
        reel.g.view = 'street'
      }
      if (reel.g.a === 22 || reel.g.a === reel.g.grad) {
        if (reel.g.a >= 18 && !enrolled()) reel.g.view = 'office'
      }
      if ([35, 45, 50, 60, 75, 79].includes(reel.g.a)) reel.g.view = 'home'
      if (reel.g.a === 60) mark('退休选择')
      if (reel.g.a >= 18 && reel.g.a % 5 === 0)
        reel.g.history.push([reel.g.a, reel.g.cash - reel.g.debt, headline()])
      if (skip && [6, 12, 15, 18, 22].includes(reel.g.a))
        log(
          '那年' + reel.g.a + '岁',
          '兴趣在' + reel.industry(reel.g.focus) + '，常与' + randomPal().name + '见面。',
        )
    }
  }
  function total() {
    return (
      reel.g.cash +
      reel.g.port.reduce((a, b) => a + b, 0) +
      (reel.g.house?.value || 0) -
      reel.g.debt +
      reel.enterpriseValue()
    )
  }
  function retire() {
    if (reel.g.retired) return
    reel.g.pension = reel.R(Math.max(1850, wage() * 0.48))
    reel.g.retired = true
    reel.g.plan = [10, 20, 5, 30, 15, 20]
    mark('有闲生活')
  }
  Object.assign(reel, {
    origin,
    idate,
    homeTown,
    cap,
    close,
    bond,
    headline,
    title,
    enrolled,
    rnd,
    choose,
    awake,
    kin,
    best,
    randomPal,
    log,
    add,
    skillFactor,
    learn,
    mark,
    remember,
    degreeField,
    degreeLabel,

    entryRule,
    changeJob,
    personalities,
    dreams,
    person,
    start,
    place,
    growPeople,
    entrySalary,
    wage,
    salary,
    cityRate,
    cycle,
    trading,
    finances,
    month,
    total,
    retire,
  })
}
