import type * as M from './model'
import type { Context } from './session'
export default function life(ctx: Context) {
  const year = () => ctx.g.born + ctx.g.a,
    stamp = () => year() * 12 + ctx.g.m,
    sum = (a: readonly number[]) => a.reduce((v, k) => v + k, 0)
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
  function defaults(approach = 1) {
    return {
      version: 3,
      born: 1990,
      generation: 1,
      ancestors: [],
      danger: 1,
      free: 0,
      approach: 1,
      challenge: 0,
      rules: { ...presets3[approach] },
      holdings: [],
      strategy: ctx.data.markets.map(() => 0),
      basis: ctx.data.markets.map(() => 0),
      realized: ctx.data.markets.map(() => 0),
      flows: [],
      reserve: 6,
      legacyDebt: 0,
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
      legacySince: '',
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
    } satisfies Partial<M.Life>
  }
  function initChallenge() {
    if (ctx.g.challenge === 1) ctx.g.debt = 32000
    if (ctx.g.challenge === 2) {
      ctx.g.people[0].gone = true
      ctx.g.people[0].end = 25
      ctx.g.family = 1
    }
    if (ctx.g.challenge === 3) {
      ctx.g.people[0].away = ctx.g.people[1].away = true
      ctx.g.people[0].town = ctx.g.people[1].town = '广州'
    }
    if (ctx.g.challenge === 4) {
      ctx.g.skills[1] = 28
      ctx.g.focus = 1
      ctx.g.art += 12
    }
    if (ctx.g.challenge === 5) ctx.g.flags.drift = 1
    if (ctx.g.challenge === 6) {
      ctx.g.family = 5
      ctx.g.flags.heir = 1
    }
    if (ctx.g.challenge === 7) {
      ctx.g.hp = 56
      ctx.g.scars.push('先天体弱')
    }
    if (ctx.g.memory === 4) ctx.g.people[1].trust += 8
    if (ctx.g.memory === 5) ctx.g.flags.interview = 1
    if (ctx.g.memory === 6) ctx.g.people[2].bond += 10
    if (ctx.g.memory === 7) ctx.g.skills[8] += 12
    if (ctx.g.challenge)
      ctx.engine.log(
        scenarios[ctx.g.challenge],
        '这一次的开端，和从前有些不同。',
        ctx.engine.place(),
        true,
      )
  }
  function familyBusiness() {
    if (ctx.g.a === 18 && ctx.g.flags.heir && !ctx.g.medals.includes('老字号传人')) {
      ctx.g.holdings.push({
        name: '家传酱园',
        value: 240000,
        kind: 5,
        stage: 1,
        rate: 0.006,
        auto: true,
      })
      ctx.engine.mark('老字号传人')
    }
  }
  function scheduleYear(s: M.Story | null | undefined) {
    ctx.g.season = []
    familyBusiness()
    if (ctx.g.flags.drift && ctx.g.a < 16)
      ctx.g.city = ctx.engine.choose(['南京', '青岛', '杭州', '北京', '武汉'], 'drift' + ctx.g.a)
    if (s) issue(s, true)

    let count =
      ctx.g.a < 6
        ? 0
        : ctx.g.a < 15
          ? 1
          : ctx.g.a < 23
            ? 2
            : ctx.g.a < 36
              ? 3
              : ctx.g.a < 56
                ? 2
                : 1
    if (ctx.engine.rnd('density' + ctx.g.a) < 0.33) count++
    if (ctx.g.rules.plan && count > 0) count = Math.ceil(count * 0.6)
    for (let j = 1; j <= count; j++) ctx.g.season.push(ctx.data.R((12 * j) / (count + 1)))
    if (!ctx.g.story && ctx.g.a >= 6) drawLife()
  }
  function issue(s: M.Story | null | undefined, core = false) {
    if (!s || ctx.g.story) return false
    if (s.back) {
      if (
        (s.pid != null && ctx.g.people[s.pid].gone) ||
        (s.tag === 'love' && s.pid != null && ctx.g.spouse !== s.pid && ctx.g.lover !== s.pid) ||
        (s.tag === 'career' &&
          (s.jobAtIssue ?? -1) >= 0 &&
          (ctx.g.job !== s.jobAtIssue || ctx.g.retired)) ||
        (s.tag === 'hustle' && !ctx.g.biz)
      ) {
        ctx.engine.log('情况有变', '「' + s.t + '」暂缓期间情况改变，原来的决定已经不适用。')
        return false
      }
      s.b =
        '三个月后，' +
        (s.coach != null ? ctx.g.people[s.coach].name + '帮你理清了思路。' : '该做决定了。') +
        s.b
    }
    const initialTitle = s.t
    if (ctx.g.challenge === 2 && ctx.g.generation === 1 && ctx.g.a <= 18) {
      const fix = (t: string) =>
        String(t).replaceAll('爸爸', '舅舅').replaceAll('父亲', '舅舅').replaceAll('父母', '家人')
      s.b = fix(s.b)
      s.t = fix(s.t)
      for (const c of s.choices) {
        c.l = fix(c.l)
        c.reply = fix(c.reply ?? '')
        if (c.e.who === 0) c.e.who = 1
      }
    }
    if (!s.back) s.jobAtIssue = ctx.g.job
    s.core = !!core
    const key = s.node ? 'node-' + s.node : s.t
    s.ref ??= stamp() + ' ' + key
    if (!s.choices.some((c) => !blocked(c)))
      s.choices.push(
        ctx.story.C(
          '先把生活安顿好',
          '放弃这次机会',
          { safe: -2, stress: 2 },
          '你把手头的事逐件收尾，重新安排了日子。',
        ),
      )
    ctx.g.story = Object.assign(s, { ref: s.ref })
    if (!s.back) {
      ctx.g.past.push(key)
      if (!s.node && s.t !== initialTitle) ctx.g.past.push(initialTitle)
    }
    return true
  }
  function blocked(c: M.Snapshot<M.Choice>) {
    return (
      c.need ||
      (c.e.cash != null && c.e.cash < -ctx.g.cash
        ? '现金不足'
        : c.e.energy != null && c.e.energy < -ctx.g.energy
          ? '精力不足'
          : '')
    )
  }
  function defer(months: number, data: M.Pending) {
    ctx.g.agenda.push({ at: stamp() + months, ...data })
  }
  function drawDue() {
    if (ctx.g.story || ctx.g.done) return
    const queue = ctx.g.agenda.sort((a, b) => a.at - b.at)
    while (queue.length && queue[0].at <= stamp()) {
      const q = queue.shift()!
      const s = q.story || (q.node != null ? ctx.almanac.followNode(q) : ctx.ties.followSocial(q))
      if (s && issue(s, true)) return
    }
  }
  function drawLife() {
    drawDue()
    if (ctx.g.story || ctx.g.done) return
    if (ctx.g.m === 0 || ctx.g.season.includes(ctx.g.m)) {
      const s = ctx.almanac.selectNode()
      if (s) issue(s, !!s.major)
    }
  }
  function tickWorld() {
    if (ctx.g.done) return
    // Due mail and repayments settle even when a January episode or incident needs a decision.
    ctx.ties.settleDeadlines()
    ctx.ties.processMail()
    if (!ctx.g.m) {
      if (ctx.destiny.mortality()) return
      ctx.story.setupYear()
    }
    if (!ctx.g.story && ctx.destiny.incident()) return
    if (ctx.g.m) drawLife()
    else drawDue()
  }
  function odds(tag: string | undefined, e: M.Snapshot<M.Effect>, s: M.Snapshot<M.Story>) {
    const p = ctx.g.people[e.who ?? -1],
      social = !!p
    const skill = e.learn?.[0] ?? (ctx.g.job >= 0 ? ctx.g.job : ctx.g.focus)
    const capab =
      tag === 'health'
        ? (ctx.g.hp + ctx.g.fit) / 2
        : social
          ? (ctx.g.eq + ctx.engine.close(p) + p.trust) / 3
          : tag === 'school'
            ? ctx.g.score * 0.55 + ctx.g.iq * 0.45
            : Math.min(100, ctx.g.skills[skill] * 0.65 + ctx.g.eye * 0.32 + ctx.g.will * 0.18)
    const weights: Partial<Record<string, number>> = {
      school: 0.8,
      love: 0.5,
      career: 0.65,
      hustle: 0.55,
      fortune: 0.1,
      health: 0.2,
      market: 0.35,
      practice: 0.9,
    }
    const weight = weights[tag ?? ''] ?? (social ? 0.62 : 0.68)
    let pWin = ctx.data.clamp(
      0.55 +
        (capab - 35) * weight * 0.006 -
        (ctx.g.stress > 76 ? 0.1 : 0) -
        (ctx.g.hp < 38 ? 0.12 : 0) +
        (ctx.g.flags.interview && tag === 'career' ? 0.05 : 0),
      0.2,
      0.94,
    )
    if (s?.coach != null) pWin = Math.min(0.96, pWin + 0.12)
    return { pWin, capab, skill, weight }
  }
  function toss(ref: string) {
    return ctx.g.free ? ctx.random() : ctx.engine.rnd('roll-' + ref)
  }
  function jitter(e: M.Effect, ref: string, width = 0.25): M.Effect {
    const v = { ...e },
      vary = (x: number, k: string, w = width) => {
        const y = x * (1 + (2 * toss(ref + k) - 1) * w)
        return Math.sign(x) * Math.max(1, ctx.data.R(Math.abs(y)))
      }
    for (const k of [...Object.keys(ctx.data.stats), 'n']) {
      if (
        !(k === 'n' || ctx.data.isStatName(k)) ||
        !v[k] ||
        k === 'energy' ||
        k === 'debt' ||
        (k === 'cash' && v.fixed)
      )
        continue
      v[k] = vary(v[k], k, k === 'cash' ? Math.min(0.7, width * 1.4) : width)
    }
    if (e.learn) v.learn = [e.learn[0], vary(e.learn[1], 'study')]
    if (e.second) v.second = [e.second[0], vary(e.second[1], 'extraStudy')]
    if (e.royalty && !e.fixedRate) v.royalty = vary(e.royalty, 'royalty')
    if (e.who != null && e.n == null) v.n = vary(7, 'bond', 0.34)
    return v
  }
  function resolveChoice(s: M.Story, c: M.Choice, i: number): M.Resolution {
    const src = c.e,
      key = s.ref ? s.ref + '-' + i : stamp() + s.t + i,
      tag = s.tag || 'life'
    const { pWin, capab, skill } = odds(tag, src, s),
      risk = src.risk || 0
    const r = toss(key + 'outcome')
    const fail = risk > 0 && r > ctx.data.clamp(pWin + 0.16 - 0.095 * risk, 0.12, 0.96)
    const big = fail ? r > 0.94 : risk && r < 0.08
    const e = jitter(
      {
        ...src,
        fixed:
          src.fixed || (!s.node && !s.pivot && src.cash != null && src.cash < 0 && !src.variable),
      },
      key,
      tag === 'practice' ? 0.16 : risk ? 0.38 : src.who != null ? 0.31 : 0.24,
    )
    const why: string[] = []
    let grade = '',
      text = c.reply || ''

    if (risk) {
      grade = fail ? (big ? '重大挫折' : '事与愿违') : big ? '出乎意料' : '顺利'
      if (s.coach != null) why.push(ctx.g.people[s.coach].name + '的建议提高了把握')
      why.push(
        (src.who != null
          ? '人情与默契'
          : tag === 'health'
            ? '身体储备'
            : tag === 'school'
              ? '学习准备'
              : ctx.data.industry(skill) + '与判断') +
          ' ' +
          ctx.data.R(capab) +
          ' / 100',
      )
      if (ctx.g.hp < 38) why.push('身体欠佳，临场发挥受限')
      if (ctx.g.stress > 76) why.push('高压下更容易失手')
      why.push(['', '稳妥尝试', '需要承担风险', '押上了不少筹码'][risk])
      why.push(
        '本次把握 ' +
          ctx.data.R(ctx.data.clamp(pWin + 0.16 - 0.095 * risk, 0.12, 0.96) * 100) +
          '% · ' +
          (fail ? '没能把握住时机' : big ? '时机正好' : '准备派上了用场'),
      )
      if (fail) {
        if (e.cash != null && e.cash > 0) e.cash = -ctx.data.R(e.cash * (big ? 0.73 : 0.19))
        for (const k of ['rep', 'joy', 'safe', 'happy', 'n'] as const) {
          const val = e[k]
          if (val != null && val > 0) e[k] = -Math.ceil(val * 0.65)
        }
        if (e.learn) e.learn[1] = Math.max(1, ctx.data.R(e.learn[1] * 0.45))
        if (e.xp != null && e.xp > 0) e.xp = -Math.ceil(e.xp * (big ? 0.4 : 0.15))
        if (e.stress != null && e.stress < 0) e.stress = 0
        delete e.move
        delete e.royalty
        e.stress = (e.stress || 0) + (big ? 15 : 6)
        if (!e.joy) e.joy = -(big ? 9 : 4)
        if (ctx.g.gift === 7) e.xp = (e.xp || 0) + 6
        text = src.miss || ctx.engine.choose(failures[tag] || failures.life, key + 'why')
      } else if (big) {
        if (e.cash != null && e.cash > 0 && !e.fixed) e.cash = ctx.data.R(e.cash * 1.65)
        e.rep = (e.rep || 0) + 5
        e.joy = (e.joy || 0) + 4
      }
    }
    if (e.cash != null && e.cash < -ctx.g.cash && !e.fixed && !risk) e.cash = -ctx.g.cash
    if (e.cash != null && e.cash < -ctx.g.cash) {
      e.debt = (e.debt || 0) - e.cash - ctx.g.cash
      e.cash = -ctx.g.cash
    }
    if (!text)
      text =
        s.node || s.pivot
          ? ctx.almanac.nodeReply(s, c, e)
          : /[+−-]\s*\d/.test(c.desc)
            ? '你选择了“' + c.l + '”。'
            : c.desc
    if (e.royalty) why.push('新增月版税 ' + ctx.data.yuan(e.royalty))
    if (e.debt != null && e.debt > 0) why.push('新增负债 ' + ctx.data.yuan(e.debt))
    else if (e.cash != null && e.cash < 0 && riskySpend(src, e)) why.push('花费按实际情况结算。')
    return { e, text, why, grade, fail, big }
  }
  const failures: Record<string, string[]> = {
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
  function commitChoice(s: M.Story, c: M.Choice, i: number, r: M.Resolution) {
    const e = r.e
    ctx.g.serial++
    ctx.g.high = Math.max(ctx.g.high, ctx.g.cash)
    if (r.fail) ctx.g.losses++
    else if (e.risk) ctx.g.successes++
    if (s.pivot) ctx.crossroads.pivotAct(e, r, ctx.g.people[e.person ?? s.pid ?? -1])
    if (e.track != null && !r.fail) {
      ctx.g.track = e.track
      ctx.g.trackXP = ctx.g.habits[e.track] || 0
    }
    if (s.node) ctx.almanac.finishNode(s, c, i, r)
    if (e.action) ctx.ties.applyAct(e, s, r)
    if (e.scene && !r.fail) ctx.g.view = e.scene
    if (e.retire && ctx.g.a < 60) ctx.g.flags.earlyRetire = true
    if (e.style && !r.fail && !ctx.g.style.includes(e.style)) {
      ctx.g.style.push(e.style)
      ctx.engine.mark(e.style)
    }
    if (e.who != null) {
      const p = ctx.g.people[e.who]
      p.favors += e.favor || 0
      p.clash = Math.max(0, p.clash + (r.fail ? 2 : e.n != null && e.n < 0 ? 1 : -1))
    }
    if (s.core || s.major || r.big || e.action) {
      ctx.g.decisions.push([ctx.engine.idate(), s.t, c.l, r.grade])
      if (ctx.g.decisions.length > 320) ctx.g.decisions.splice(1, 1)
    }
    if (ctx.g.a >= 18 && ctx.g.debt > 90000 && !ctx.g.flags.relief) {
      ctx.g.flags.relief = 1
      defer(1, { type: 'relief' })
    }
  }
  function actionOutcome(e: M.Effect, name: string) {
    const fixed = e.cash != null && e.cash < 0
    return jitter({ ...e, fixed }, stamp() + name + ++ctx.g.serial, 0.18)
  }
  function optionHint(s: M.Snapshot<M.Story>, c: M.Snapshot<M.Choice>) {
    const e = c.e,
      parts: string[] = []
    if (e.cash != null && e.cash < 0)
      parts.push((e.fixed || (!s.node && !s.pivot) ? '' : '约') + ctx.data.yuan(-e.cash))
    if (e.energy != null && e.energy < 0) parts.push(-e.energy + ' 精力')
    if (e.risk) {
      const { pWin } = odds(s.tag, e, s)
      parts.push(
        ['', '略有风险', '可能受挫', '高风险'][e.risk] +
          (e.cash != null && e.cash > 0 ? ' · 或倒贴' : ''),
      )
      if (ctx.g.rules.detail || ctx.g.eye >= 55 || ctx.g.skills[12] >= 60)
        parts.push(
          '把握 ' +
            ctx.data.R(100 * ctx.data.clamp(pWin + 0.16 - 0.095 * e.risk, 0.12, 0.96)) +
            '%',
        )
    }
    if (!parts.length || s.node || s.pivot || e.action)
      parts.unshift(c.desc.replace(/([+−-])([0-9]+)/g, '约$1$2'))
    if (e.action === 'dismiss' && ctx.g.job < 0) parts.push('已经离职')
    return [...new Set(parts)].join(' · ')
  }

  function riskySpend(src: M.Effect, e: M.Effect) {
    return src.cash != null && src.cash < 0 && !e.fixed && src.cash !== e.cash
  }

  return {
    defaults,
    year,
    stamp,
    sum,
    presets3,
    relics,
    scenarios,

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
  }
}
