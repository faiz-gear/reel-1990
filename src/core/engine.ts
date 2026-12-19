import type * as M from './model'
import type { Context } from './session'
export default function engine(ctx: Context) {
  const { items, requirements } = ctx.data
  const origin = () => ctx.data.origins[ctx.g.o],
    idate = () => ctx.life.year() + '年' + (ctx.g.m + 1) + '月',
    homeTown = () => origin()[1].split(' · ')[1],
    cap = () =>
      100 +
      (ctx.g.flags?.lux10 ? 20 : 0) +
      ctx.g.items.reduce((total, j) => total + (items[j].energy || 0), 0) +
      (ctx.g.gift === 8 ? 25 : 0)
  const close = (p: M.Snapshot<M.Person>) =>
      ctx.data.R(p.bond * 0.56 + p.trust * 0.3 + p.respect * 0.14),
    bond = (p: M.Snapshot<M.Person>) =>
      p.gone
        ? '追忆'
        : ctx.g.spouse === p.id
          ? '伴侣'
          : ctx.g.lover === p.id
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
    ctx.g.a < 6
      ? '小小探索者'
      : ctx.g.a < 12
        ? '小学生'
        : ctx.g.a < 15
          ? '初中生'
          : ctx.g.a < 18
            ? ctx.g.flags.tech
              ? '职校生'
              : '高中生'
            : enrolled()
              ? ['', '专科生', '大学生', '医学生'][ctx.g.edu]
              : ctx.g.retired
                ? '退休生活'
                : ctx.g.job >= 0
                  ? title()
                  : ctx.g.biz
                    ? '个体经营者'
                    : '自由职业'
  const title = () => ctx.data.jobs[ctx.g.job][2].split('|')[ctx.g.level],
    enrolled = (): boolean => ctx.g.edu > 0 && ctx.g.a < ctx.g.grad,
    rnd = (k: string) => ctx.data.rand(ctx.g.seed + '-' + k),
    choose = <T>(a: readonly T[], k: string) => ctx.data.pick(a, ctx.g.seed + ':' + k),
    awake = () => ctx.g.people.filter((p) => !p.gone && p.at <= ctx.g.a),
    kin = () => awake().filter((p) => p.id < 2 || p.kid || p.id === ctx.g.spouse),
    best = () => ctx.g.skills.indexOf(Math.max(...ctx.g.skills)),
    randomPal = () =>
      choose(
        awake().filter((p) => p.id > 1 && !p.kid && !p.relative),
        'pal' + ctx.g.a,
      ) ||
      kin()[0] ||
      awake()[0]
  function log(t: string, b = '', pic = '', major = false) {
    ctx.g.log.push({ d: idate(), a: ctx.g.a, t, b, pic: pic || place(), major })
    if (ctx.g.log.length > 220)
      ctx.g.log.splice(
        ctx.g.log.findIndex((x) => !x.major) >= 0 ? ctx.g.log.findIndex((x) => !x.major) : 1,
        1,
      )
  }
  function add(k: M.Stat, v: number) {
    if (v) ctx.g[k] = statAfter(k, v)
  }
  function statAfter(k: M.Stat, v: number) {
    return ['cash', 'debt', 'xp', 'rep'].includes(k)
      ? Math.max(0, ctx.g[k] + ctx.data.R(v))
      : k === 'energy'
        ? ctx.data.clamp(ctx.g[k] + v, 0, cap())
        : k === 'score'
          ? ctx.data.clamp(ctx.g[k] + v, 0, 150)
          : ctx.data.clamp(ctx.g[k] + v)
  }
  function skillFactor(i: number) {
    let bonus =
      ctx.g.gift === 0 ||
      (ctx.g.gift === 2 && [1, 8, 9, 13].includes(i)) ||
      (ctx.g.gift === 4 && [4, 5].includes(i))
        ? 1.3
        : 1
    if (ctx.g.style?.includes('书房') && [0, 8].includes(i)) bonus += 0.4
    if (ctx.g.items.some((j) => items[j].skills?.includes(i))) bonus += 0.55
    return bonus
  }
  function training(i: number, x: number) {
    return {
      skill: Math.min(250, ctx.g.skills[i] + x * skillFactor(i)),
      attribute: ctx.data.jobs[i][1],
      gain: x * 0.24,
    }
  }
  function activityPreview(e: M.Snapshot<M.Effect>, count: number) {
    const gains = []
    const lesson = e.learn || (e.skill ? [ctx.g.focus, e.skill] : null)
    const estimate = lesson && training(lesson[0], lesson[1] * count)
    if (lesson && estimate) {
      const [i] = lesson
      const extra = estimate.skill - ctx.g.skills[i]
      gains.push(
        ctx.data.industry(i) + (extra > 0 ? ' +' + ctx.growth.growthNumber(extra) : ' 已满'),
      )
    }
    for (const k of ctx.growth.growthKeys) {
      const delta = (e[k] ?? 0) * count + (k === estimate?.attribute ? estimate.gain : 0)
      if (!delta) continue
      const net = statAfter(k, delta) - ctx.g[k]
      if (net) gains.push(ctx.data.stats[k] + ' ' + ctx.growth.growthValue(k, net, true))
    }
    if (e.who != null) gains.push('与' + ctx.g.people[e.who].name + '增进感情')
    return gains.length
      ? (count > 1 ? '预计合计 · ' : '预计 · ') + gains.join('，')
      : '相关属性已到上限'
  }
  function learn(i: number, x: number) {
    const old = ctx.data.rank(ctx.g.skills[i])
    const { skill, attribute, gain } = training(i, x)
    ctx.g.skills[i] = skill
    add(attribute, gain)
    if (ctx.data.rank(ctx.g.skills[i]) > old) {
      const l = ctx.data.rank(ctx.g.skills[i])
      mark(ctx.data.industry(i) + ' · ' + ctx.data.jobs[i][6].split('|')[l - 1] + ' Lv.' + l)
    }
  }
  function mark(s: string) {
    if (!ctx.g.medals.includes(s)) {
      ctx.g.medals.push(s)
      ctx.g.flash.push('解锁 ' + s)
    }
  }
  function remember(p: M.Person, what: string, n = 7) {
    if (!p || p.gone) return
    p.at = Math.min(ctx.g.a, p.at)
    p.last = ctx.g.a
    p.bond = ctx.data.clamp(p.bond + n)
    p.trust = ctx.data.clamp(p.trust + n * 0.8 + (ctx.g.gift === 5 ? 2 : 0))
    p.respect = ctx.data.clamp(p.respect + Math.max(n / 2, 0))
    p.mem.push([ctx.g.a, what])
    if (p.mem.length > 12) p.mem.splice(1, 1)
  }
  // Education describes a completed course. Changing the skill in the planner is not a degree.
  function degreeField() {
    return ctx.g.edu === 3 ? 6 : ctx.g.edu && ctx.data.jobs[ctx.g.major] ? ctx.g.major : -1
  }
  function degreeLabel() {
    const field = degreeField()
    return (
      ['未升学', '专科', '本科', '临床医学 · 五年制'][ctx.g.edu] +
      (ctx.g.edu && ctx.g.edu !== 3 && field >= 0 ? ' · ' + ctx.data.industry(field) : '')
    )
  }
  function entryRule(i: number) {
    const field = degreeField(),
      level = ctx.data.jobs[i][5],
      retrain = field !== i && requirements[i].retrain,
      points = retrain || requirements[i].points,
      test = requirements[i].exam,
      missing: string[] = []
    if (ctx.g.a < 18) missing.push('满 18 岁')
    if (enrolled()) missing.push('毕业后可申请')
    if (i === 6) {
      if (ctx.g.edu !== 3 || field !== 6 || ctx.g.grad < 23) missing.push('须完成五年制临床医学')
    } else if (ctx.g.edu < level) missing.push(['', '专科及以上', '本科及以上'][level])
    if (ctx.g.skills[i] < points)
      missing.push(
        (retrain ? '跨专业进修 · ' : '') +
          ctx.data.industry(i) +
          ' ' +
          Math.floor(ctx.g.skills[i]) +
          '/' +
          points,
      )
    const needsTest = !!test && !ctx.g.flags['exam' + i]
    const current = ctx.g.job === i && !ctx.g.retired
    return {
      points,
      missing,
      test,
      needsTest,
      current,
      ok: !current && !missing.length && !needsTest,
    }
  }
  function changeJob(i: number) {
    if (i !== -1 && (!ctx.data.jobs[i] || !entryRule(i).ok)) return false
    if (ctx.g.job === i && !ctx.g.retired) return false
    ctx.g.job = i
    ctx.g.track = -1
    ctx.g.xp = 0
    ctx.g.level = 0
    ctx.g.retired = false
    if (i >= 0) {
      if (ctx.g.a >= 40) ctx.g.flags.late = true
      ctx.g.focus = i
      mark(title())
      ctx.g.plan = [35, 20, 10, 15, 10, 10]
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
  function person(
    i: number,
    name: string,
    f: number,
    role: string,
    at: number,
    offset = 0,
  ): M.Person {
    const init = i < 2 || role === '孩子' ? 74 : i < 10 ? 38 : 23
    return {
      favors: 0,
      clash: 0,
      savings: 0,
      vital: 89,
      study: 0,
      partner: -1,
      path: 0,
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
      match: ctx.data.R(rnd('a' + i) * 45) + 45,
      mem: [],
      last: at,
      stage: 0,
      away: false,
      town: ctx.g.city,
      career: '读书',
      single: true,
      seed: ctx.data.hash(ctx.g.seed + 'npc' + i),
      end: 72 + Math.floor(rnd('end' + i) * 20),
      kid: role === '孩子',
      gone: false,
    }
  }
  function start(d: M.Hero) {
    ctx.g = {
      ...ctx.life.defaults(d.approach),
      iq: 0,
      fit: 0,
      art: 0,
      eq: 0,
      will: 0,
      cha: 0,
      eye: 0,
      ...d,
      opening: d.opening ?? ctx.childhood.drawOpening(d.seed),
      major: -1,
      runid: d.seed + '-' + ctx.now(),
      a: 0,
      m: 0,
      plan: [...ctx.data.preset[0]],
      focus: ctx.data.origins[d.o][6],
      skills: ctx.data.jobs.map(() => 0),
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
      city: ctx.data.origins[d.o][1].split(' · ')[1],
      home: 'home',
      view: 'home',
      lover: -1,
      spouse: -1,
      traits: {},
      port: ctx.data.markets.map(() => 0),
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
      family: ctx.data.origins[d.o][5],
      completed: [],
      history: [],
      high: 0,
    }
    ctx.forks = []
    ctx.g.energy = cap()
    ctx.data.ab.forEach(
      (k, i) => (ctx.g[k] = 10 + Math.floor(rnd(k) * 10) + (i === origin()[7] ? 7 : 0)),
    )
    if (d.gift === 1) ctx.g.fit += 12
    ctx.g.skills[ctx.g.focus] = 3
    if (d.from && d.from.trade != null) {
      ctx.g.focus = d.from.trade
      ctx.g.skills[ctx.g.focus] = 6
    }
    ctx.g.safe = 38 + ctx.g.family * 10
    const surnames = '周陈李林王吴宋张许郑钱岳向秦何方谢丁潘黄江赵陆罗韩郭余叶邵沈',
      names = [
        '远|明宇|小川|扬|海生|晓光|浩|洋|航|晓东|晨阳|杰|一鸣|嘉铭|志成|松|波|凯|诚|恺',
        '宁|小雨|岚|晴|如意|梅|思远|雪|晓燕|彤|欣|倩|丹|晨|蕾|佳|静|小满|琳|雯',
      ]
    for (let i = 0; i < 90; i++) {
      let f = i === 1 || i === 2 || i === 4 || (i > 5 && rnd('f' + i) > 0.48) ? 1 : 0,
        name =
          i === 0
            ? ctx.g.name[0] + '建国'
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
      if (ctx.g.people.some((p) => p.name === name) || name === ctx.g.name)
        name = name[0] + '小' + name.at(-1)
      const role =
        ['父亲', '母亲', '同桌', '发小', '同学', '球友', '邻居', '社团好友', '师傅', '同事'][i] ||
        choose(['街坊', '老同学', '同行', '邻居', '兴趣伙伴', '远亲'], i + 'r')
      const p = person(
        i,
        name,
        f,
        role,
        [0, 0, 6, 3, 12, 8, 15, 18, 18, 22][i] ?? (i < 30 ? 7 + (i % 18) : 16 + (i % 28)),
        i === 0 ? 26 : i === 1 ? 24 : i === 8 ? 16 : 0,
      )
      if (i < 2) {
        p.career = origin()[i === 0 ? 2 : 3]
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
        const { name, f, seed, trade, mainTrade } = d.echo
        Object.assign(p, {
          name,
          f,
          seed,
          trade: trade ?? mainTrade ?? p.trade,
          echo: true,
          role: '旧相识',
          at: 6,
        })
      }
      if (i === 2 && d.from) {
        p.name = d.from.name
        p.f = d.from.f
        p.role = '旧相识'
        p.echo = true
        p.trade = d.from.mainTrade ?? 13
      }
      if (i >= 2 && ctx.g.gift === 9) p.bond += 16
      ctx.g.people.push(p)
    }
    if (ctx.g.memory === 3) ctx.g.eye += 8
    ctx.g.people[0].trade = origin()[6]
    ctx.g.people[1].trade = [6, 13, 12, 8, 5, 1, 13, 9, 6][ctx.g.o]
    if (d.from) {
      ctx.g.people[2].name = d.from.name
      ctx.g.people[2].seed = d.from.seed
    }
    ctx.life.initChallenge()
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
      ctx.g.warming = true
      for (let n = 0; n < d.begin; n++) {
        if (n === 15) ctx.g.flags.tech = ctx.g.focus === 4
        if (n === 18) {
          ctx.life.familyBusiness()
          ctx.g.edu = ctx.g.focus === 6 && ctx.g.score >= 77 ? 3 : ctx.g.score >= 60 ? 2 : 1
          ctx.g.major = ctx.g.focus === 6 && ctx.g.edu !== 3 ? 4 : ctx.g.focus
          ctx.g.grad = [0, 21, 22, 23][ctx.g.edu]
          ctx.g.cash += ctx.g.family * 900
        }
        if (n >= ctx.g.grad && n >= 21 && ctx.g.job < 0) {
          const rule = entryRule(ctx.g.focus)
          if (rule.needsTest && !rule.missing.length) {
            ctx.g.flags['exam' + ctx.g.focus] = true
            log('毕业考核', '通过' + rule.test + '，获得应聘机会。')
          }
          if (!changeJob(ctx.g.focus)) changeJob(4)
        }
        for (let j = 0; j < 12; j++) month(true)
      }
      ctx.g.warming = false
      ctx.g.letters = []
      ctx.g.mail = []
      ctx.g.agenda = []
      log('从这里开始', '此前的日子已按家庭和兴趣推演。打开「我的」查看经历与专长。', place(), true)
    }
    ctx.g.flash = []
    ctx.story.setupYear()
    ctx.g.periodStart = ctx.growth.growthSnapshot()
  }
  function place(view = ctx.g.view) {
    if (view === 'home' && ctx.g.flags.villa) return 'villa'
    if (view === 'office' && !ctx.g.biz && !ctx.g.retired && ctx.g.job >= 0)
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
        }[ctx.g.job] || (ctx.g.track === 0 ? 'lab' : 'office')
      )
    if (view === 'birth') return origin()[8]
    if (view === 'school' && enrolled()) return 'dorm'
    if (
      view === 'street' &&
      ctx.g.a < 18 &&
      ctx.g.city === homeTown() &&
      (ctx.g.o === 0 || ctx.g.o === 1)
    )
      return ctx.g.o === 0 ? 'yard' : 'farm'
    if (view === 'shop') return 'shop'
    if (view === 'office' && ctx.g.biz && [0, 5].includes(ctx.g.biz.kind)) return 'shop'
    if (view === 'office' && ctx.g.biz && ctx.g.biz.kind === 8) return 'farm'
    return view === 'home'
      ? ctx.g.items.includes(6) || ctx.g.house || (ctx.g.a >= 25 && ctx.g.cash > 160000)
        ? 'modern'
        : 'home'
      : view === 'street' && ctx.g.a >= 20
        ? 'city'
        : view
  }
  function growPeople() {
    for (const p of ctx.g.people) {
      const age = ctx.g.a + p.offset
      if (p.gone || ctx.g.a < p.at) continue
      if (age >= p.end) {
        if (p.partner >= 0 && ctx.g.people[p.partner]) {
          ctx.g.people[p.partner].partner = -1
          ctx.g.people[p.partner].single = true
        }
        p.gone = true
        if (p.id === ctx.g.spouse) {
          ctx.g.spouse = -1
          ctx.g.flags.shared = false
        }
        if (ctx.g.biz?.partner === p.id) ctx.g.biz.partner = -1
        if (p.id === ctx.g.lover) ctx.g.lover = -1
        if (p.id < 2 || p.mem.length > 2) {
          log(
            '留下的声音',
            p.name +
              ' 走完了一生。' +
              (p.mem.length ? '那年，' + p.mem[p.mem.length - 1][1] + '。' : '旧物件还留在家里。'),
            'home',
            true,
          )
          ctx.g.letters.push('关于' + p.name + '的回忆，还留在通讯录里。')
          add('joy', -8)
        }
        continue
      }
      if (p.id < 2) {
        if (age === 60) p.career = '退休'
        continue
      }
      if (p.last < ctx.g.a - 1) {
        p.bond = ctx.data.clamp(
          p.bond - (p.kid || ctx.g.spouse === p.id ? 1 : ctx.g.memory === 1 ? 0.7 : 1.8),
          5,
          100,
        )
        p.trust = ctx.data.clamp(p.trust - 0.4, 10, 100)
      }
      if (age < 6) {
        p.career = '在家玩耍'
        continue
      }
      if (age === 15 && p.kid)
        ctx.g.letters.push(
          p.name + '想学' + ctx.data.industry(p.trade) + '。去通讯录听听孩子的选择。',
        )
      if (age === 18 && p.kid && p.guided) p.respect += 8
      if (age < 22) p.career = age < 18 ? '在校读书' : p.kid && !p.guided ? '在外实习' : '继续深造'
      else {
        if (age === 22 || (age > 26 && age < 56 && rnd('road' + p.id + age) < 0.05)) {
          p.town = choose([homeTown(), '杭州', '上海', '深圳', '成都', '北京'], p.id + age + 'city')
          if (p.id === ctx.g.spouse || p.id === ctx.g.lover) p.town = ctx.g.city
        }
        if (
          age >= 26 &&
          age <= 42 &&
          p.single &&
          !p.relative &&
          ctx.g.lover !== p.id &&
          ctx.g.spouse !== p.id &&
          rnd('mar' + age + p.id) < 0.12
        ) {
          ctx.ties.marryNPC(p)
        }
        p.stage = ctx.data.clamp(
          Math.floor((age - 21) / 9) + (p.guided ? 1 : 0) + (p.fulfilled ? 1 : 0),
          0,
          3,
        )
        p.career = age >= 62 ? '享受退休' : ctx.data.jobs[p.trade][2].split('|')[p.stage]
      }
    }
  }
  function wage() {
    if (ctx.g.retired) return ctx.g.pension || 0
    if (ctx.g.job < 0) return 0
    return contractPay(ctx.g.job, ctx.g.level)
  }
  const entrySalary = (i: number) => contractPay(i, 0, true)
  function contractPay(i: number, level: number, entering = false) {
    if ((ctx.g.flags.unpaid ?? 0) > ctx.life.stamp()) return 0
    return ctx.data.R(
      salary(i, level, entering) * ((ctx.g.flags.exclusive ?? 0) > ctx.life.stamp() ? 1.25 : 1),
    )
  }
  function salary(i: number, level: number, entering = false) {
    return ctx.data.R(
      ctx.capital.costIndex() *
        ctx.capital.laborRate(i, entering) *
        (2050 + Math.min(18, ctx.g.a - 18) * 160) *
        ctx.data.jobs[i][4] *
        [1, 1.48, 2.24, 3.33][level] *
        (1 + ctx.g.skills[i] / 480) *
        (!entering && ctx.g.plan[0] < 25 ? 0.72 : 1) *
        cityRate() *
        cycle(i),
    )
  }
  function cityRate() {
    return ['北京', '上海', '深圳'].includes(ctx.g.city)
      ? 1.35
      : ['广州', '杭州', '南京', '成都', '武汉'].includes(ctx.g.city)
        ? 1.14
        : 1
  }
  function cycle(i: number) {
    const a = ctx.life.year() - 1990,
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
    return k * (ctx.g.mode || a > 36 ? 0.81 + rnd('econ' + i + Math.floor(a / 3)) * 0.44 : 1)
  }
  function trading() {
    const b = ctx.g.biz
    if (!b) return { net: 0, earn: 0, cost: 0 }
    const [, , i, rent, sales] = ctx.data.stores[b.kind],
      staff = b.staff
    const rev =
      sales *
      cycle(i) *
      (0.6 + ctx.g.skills[i] / 300 + b.quality / 210) *
      (0.8 + b.reach / 200) *
      (0.87 + rnd('sales' + ctx.g.a + ctx.g.m) * 0.28) *
      (1 + staff * 0.38) *
      (ctx.g.gift === 3 ? 1.18 : 1) *
      (b.partner >= 0 ? 1.18 : 1) *
      (ctx.g.plan[2] < 10 && b.mode < 2 ? 0.78 : 1) *
      [1, 1.08, 0.97][b.price]
    const cost = ctx.data.R(
        rent +
          staff * 1750 +
          b.ad +
          rev * [0.32, 0.41, 0.44][b.price] +
          (b.mode >= 2 ? sales * 0.12 : 0),
      ),
      earn = ctx.data.R(rev)
    const net = ctx.data.R((earn - cost) * (b.partner >= 0 ? 0.7 : 1) * (b.mode === 3 ? 0.67 : 1))
    return { net, earn, cost }
  }
  function finances(): M.Finance {
    const a = ctx.g.a,
      w = wage(),
      living = ctx.data.R(
        ctx.capital.costIndex() *
          ((a < 18
            ? 0
            : enrolled()
              ? 450
              : (770 + Math.min(18, a - 18) * 62) * cityRate() +
                (ctx.g.house || ctx.g.flags.villa
                  ? 120
                  : ctx.g.flags.sharehome
                    ? 160
                    : 380 * cityRate())) +
            ctx.g.items.reduce((total, j) => total + (items[j].maintenance || 0), 0) +
            ctx.g.people.filter((p) => p.kid && !p.gone && a + p.offset < 20).length * 680 +
            (ctx.g.spouse >= 0 ? -190 : 0)) +
          ctx.capital.carrying(),
      ),
      side =
        a < 16 || (ctx.g.flags.exclusive ?? 0) > ctx.life.stamp()
          ? 0
          : ctx.data.R(
              (ctx.g.plan[2] / 10) *
                (65 + ctx.g.skills[ctx.g.focus] * 3.35) *
                ctx.g.items.reduce((scale, j) => scale * (items[j].side || 1), 1),
            ),
      hand =
        a < 6
          ? 0
          : a < 18
            ? ctx.data.R(ctx.g.family * (a - 5) * 0.62)
            : enrolled()
              ? 250 + 100 * ctx.g.family
              : 0,
      roy = ctx.data.R(ctx.g.royalty),
      biz = trading().net + ctx.capital.holdingsIncome(),
      pay = ctx.data.R(
        Math.min(
          ctx.g.debt,
          Math.max(80, ctx.g.debt * 0.009, Math.max(w + side + biz - living, 0) * 0.38),
        ),
      ),
      interest = ctx.data.R(Math.max(0, ctx.g.debt - (ctx.g.legacyDebt || 0)) * 0.0029),
      net = w + side + biz + hand + roy - living - pay - interest
    return { w, living, side, hand, roy, biz, pay, interest, net }
  }
  function month(skip = false, tally: M.Period | null = null) {
    const a = ctx.g.a,
      [study, foc, side, rel, sport, rest] = ctx.g.plan,
      f = finances()
    if (tally) ctx.growth.trackMonth(tally, f)
    ctx.g.interestPaid += f.interest
    ctx.g.cash += f.net
    ctx.g.legacyDebt = Math.max(0, (ctx.g.legacyDebt || 0) - f.pay)
    ctx.g.debt = Math.max(0, ctx.g.debt - f.pay)
    if (ctx.g.cash < 0) {
      ctx.g.debt -= ctx.g.cash
      ctx.g.cash = 0
    }
    const beforeInvest = ctx.g.cash,
      priorYield = ctx.g.yield || 0
    ctx.capital.capitalMonth(skip)
    if (tally) {
      const div = (ctx.g.yield || 0) - priorYield
      tally.payout += div
      tally.invest += beforeInvest + div - ctx.g.cash
    }
    ctx.g.high = Math.max(ctx.g.cash, ctx.g.high)
    if (ctx.g.biz) {
      const b = ctx.g.biz
      b.run = trading().net > 0 ? b.run + 1 : 0
      b.total += trading().net
      if (b.run >= 12 && !ctx.g.flags.profit) {
        ctx.g.flags.profit = true
        mark('老店新声')
      }
      b.reach = ctx.data.clamp(b.reach + b.ad / 500 - 1 + (b.mode >= 2 ? 1 : 0))
      b.quality = ctx.data.clamp(b.quality + (b.mode > 0 ? 0.34 : -0.21))
      if (b.mode < 2) add('stress', 0.26)
      if (b.total < -ctx.data.stores[b.kind][1] && !ctx.g.flags.warn) {
        ctx.g.flags.warn = 1
        ctx.g.letters.push('店里累计亏损已超过本金。及时调整或关店也能收获经验。')
      }
    }
    if (a >= 3) {
      let eff = ctx.g.stress > 79 || ctx.g.hp < 40 ? 0.56 : 1
      if (ctx.g.traits.专注 >= 4) eff *= 1.06
      if (eff < 1 && tally) tally.slow++
      const practice = (i: number, x: number, key: 'workGain' | 'courseGain' | 'focusGain') => {
        const prior = ctx.g.skills[i]
        learn(i, x)
        if (tally) tally[key] += ctx.g.skills[i] - prior
      }
      practice(ctx.g.focus, (foc / 50) * eff, 'focusGain')
      if (enrolled() && degreeField() >= 0)
        practice(degreeField(), (0.5 + study / 80) * eff, 'courseGain')
      if (a < 18) {
        add('score', (study / 65) * eff * (ctx.g.gift === 0 ? 1.22 : 1))
        add('iq', study / 350)
        if (ctx.g.flags.tech) learn(4, 0.21)
      }
      if (ctx.g.job >= 0 && !ctx.g.retired) {
        practice(ctx.g.job, (study / 123) * eff, 'workGain')
        add('xp', (study / 19) * eff)
      }
      add('eq', rel / 250)
      add('fit', sport / 180)
      add('will', study / 330)
      add('stress', (study + side - 2 * rest - sport - 1) / 24)
      add('joy', (rest + rel - 25) / 27 - (ctx.g.stress > 72 ? 0.8 : 0))
      const before = ctx.g.hp
      add(
        'hp',
        (sport + rest - 18 - (a > 50 ? 7 : 0) - (a > 68 ? 5 : 0)) / 35 -
          (ctx.g.stress > 70 ? 0.42 : 0) +
          (ctx.g.gift === 1 ? 0.16 : 0),
      )
      if (before >= 45 && ctx.g.hp < 45 && !ctx.g.flags.recovery) {
        ctx.g.letters.push('最近太累了。试试「计划」里的家庭优先，或在家里歇一歇。')
        ctx.g.flags.recovery = 1
      }
      if (ctx.g.hp > 65) ctx.g.flags.recovery = 0
      if (ctx.g.hp < 14 && (skip || ctx.g.rules.care)) {
        ctx.g.plan = ctx.data.preset[3].slice()
        add('hp', 8)
        add('stress', -32)
        ctx.g.letters.push('疲惫让你按下暂停键，暂时启用家庭优先计划，减少工作时间。')
        log('调整节奏', '为了给自己留下休息的时间，重新排了一份计划。')
      }
      add('safe', ctx.g.debt > 10000 ? -0.41 : 0.17)
      add(
        'happy',
        ((ctx.g.safe + ctx.g.hp + ctx.g.joy + 100 - ctx.g.stress) / 4 - ctx.g.happy) * 0.04,
      )
      kin().forEach((p) => (p.bond = ctx.data.clamp(p.bond + (rel - 13) * 0.015)))
    }
    if (!skip) ctx.destiny.careMonth()
    if (++ctx.g.m === 12) {
      ;(ctx.g.wealth ??= []).push([a, ctx.data.R(total())])
      ctx.g.a++
      ctx.g.m = 0
      ctx.g.energy = cap()
      ctx.g.spent = []
      ctx.ties.socialYear(skip)
      if (ctx.g.house)
        ctx.g.house.value = ctx.data.R(ctx.g.house.value * (1 + ctx.capital.market(4, a) * 0.47))
      if (a >= 36) ctx.g.royalty *= 0.98
      growPeople()
      if (ctx.g.a === 18 && ctx.g.challenge === 3)
        ctx.g.people.slice(0, 2).forEach((p) => {
          p.away = false
          p.town = ctx.g.city
        })
      if (ctx.g.a === 6) {
        ctx.g.plan = [...ctx.data.preset[0]]
        mark('校园与街坊')
        ctx.g.view = 'school'
      }
      if (ctx.g.a === 12) mark('兴趣社与特长')
      if (ctx.g.a === 7 || ctx.g.a === 8) ctx.g.view = 'street'
      if (ctx.g.a === 10) ctx.g.view = 'school'
      if (ctx.g.a === 16) mark('课余接单')
      if (ctx.g.a === 18) {
        mark('事业与资产')
        ctx.g.view = 'street'
      }
      if (ctx.g.a === 22 || ctx.g.a === ctx.g.grad) {
        if (ctx.g.a >= 18 && !enrolled()) ctx.g.view = 'office'
      }
      if ([35, 45, 50, 60, 75, 79].includes(ctx.g.a)) ctx.g.view = 'home'
      if (ctx.g.a === 60) mark('退休选择')
      if (ctx.g.a >= 18 && ctx.g.a % 5 === 0)
        ctx.g.history.push([ctx.g.a, ctx.g.cash - ctx.g.debt, headline()])
      if (skip && [6, 12, 15, 18, 22].includes(ctx.g.a))
        log(
          '那年' + ctx.g.a + '岁',
          '兴趣在' + ctx.data.industry(ctx.g.focus) + '，常与' + randomPal().name + '见面。',
        )
    }
  }
  function total() {
    return (
      ctx.g.cash +
      ctx.g.port.reduce((a, b) => a + b, 0) +
      (ctx.g.house?.value || 0) -
      ctx.g.debt +
      ctx.capital.enterpriseValue()
    )
  }
  function retire() {
    if (ctx.g.retired) return
    ctx.g.pension = ctx.data.R(Math.max(1850, wage() * 0.48))
    ctx.g.retired = true
    ctx.g.plan = [10, 20, 5, 30, 15, 20]
    mark('有闲生活')
  }

  return {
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
    activityPreview,
    learn,
    mark,
    remember,
    degreeField,
    degreeLabel,
    entrySalary,
    entryRule,
    changeJob,
    personalities,
    dreams,
    person,
    start,
    place,
    growPeople,
    wage,
    salary,
    cityRate,
    cycle,
    trading,
    finances,
    month,
    total,
    retire,
  }
}
