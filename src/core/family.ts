import type * as M from './model'
import type { Context } from './session'
export default function family(ctx: Context) {
  const children = () => ctx.g.people.filter((p) => p.kid && !p.gone)
  const adults = () => children().filter((p) => p.offset + ctx.g.a >= 18)
  function welcome(p: M.Person | null | undefined, kind = '出生') {
    if (ctx.g.a < 22 || children().length >= 3 || ctx.g.energy < 20) return false
    const age = kind === '出生' ? 0 : kind === '收养' ? 5 : 9
    const i = ctx.g.people.length,
      c = ctx.engine.person(
        i,
        ctx.g.name[0] +
          ctx.engine.choose(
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
        ctx.data.R(ctx.engine.rnd('child' + i)),
        '孩子',
        ctx.g.a,
        -ctx.g.a + age,
      )
    while (ctx.g.people.some((x) => x.name === c.name) || ctx.g.name === c.name) c.name += '儿'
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
    ctx.g.people.push(c)
    ctx.g.energy -= 20
    if (p) ctx.engine.remember(p, '共同照料' + c.name, 12)
    ctx.engine.log('给家添把椅子', kind + ' · ' + c.name + ' 来到这个家。', 'home', true)
    return true
  }
  function settlement(c: M.Person) {
    const live = !ctx.g.done,
      kids = children(),
      spouse = ctx.g.spouse >= 0,
      p = ctx.g.willPlan
    const gross = Math.max(0, ctx.engine.total()),
      common = spouse && ctx.g.flags.shared ? Math.max(0, gross - (ctx.g.premarital || 0)) / 2 : 0
    const pot = live ? gross * 0.25 : (gross - common) * (1 - p.charity / 100)
    const base = pot / (kids.length + Number(spouse) || 1)
    let part = base
    if (p.heir >= 0 && kids.some((x) => x.id === p.heir) && p.split === 'prefer')
      part = base * 0.5 + (p.heir === c.id ? pot * 0.5 : 0)
    return {
      net: gross,
      part: Math.floor(part),
      charity: live ? 0 : ctx.data.R(((gross - common) * p.charity) / 100),
      common: ctx.data.R(common),
    }
  }
  function inherit(id: number) {
    const c = adults().find((p) => p.id === id)
    if (!c || (!ctx.g.done && !ctx.g.retired)) return false
    const old = ctx.g,
      when = ctx.life.year(),
      age = ctx.g.a + c.offset,
      settle = settlement(c)
    const linked = old.people[c.partner],
      mate = linked && !linked.gone ? linked : null
    const spare = old.generation,
      choice = c.trade
    // Retain the actual age of the heir and settle assets once at transfer.
    const basis = {
      name: c.name,
      seed: String(ctx.data.hash(old.seed + 'gen' + id)),
      f: c.f,
      o: old.o,
      gift: Number(c.seed) % 10,
      quest: 0,
      begin: 0,
      mode: old.mode,
      danger: old.danger,
      free: old.free,
      approach: old.approach,
      memory: 1,
    }
    ctx.engine.start(basis)

    Object.assign(ctx.g, {
      generation: spare + 1,
      born: when - age,
      a: age,
      m: old.m,
      story: null,
      season: [],
      city: c.town,
      focus: choice,
      skills: ctx.data.jobs.map(() => 0),
      edu: c.edu ?? (c.guided ? 2 : 1),
      major: choice,
      grad: 0,
      view: 'home',
      hp: c.vital ?? 85,
      cash: Math.max(0, ctx.data.R(c.savings || 0)) + settle.part,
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
    ctx.g.grad = ctx.g.edu === 3 ? 23 : ctx.g.edu === 2 ? 22 : 21
    ctx.g.skills[choice] = ctx.data.clamp(c.path || age * 3, 25, 250)
    if (
      age >= ctx.g.grad &&
      (choice !== 6 || ctx.g.edu === 3) &&
      ctx.g.edu >= ctx.data.jobs[choice][5]
    ) {
      ctx.g.job = choice
      ctx.g.level = c.stage
      ctx.g.xp = ctx.data.R(ctx.g.skills[choice] * 1.6)
      ctx.g.retired = age >= 62
      ctx.g.pension = 2450
    }
    for (const p of ctx.g.people) {
      if (age + p.offset >= p.end) p.gone = true
      if (p.at <= age && p.id >= 2) {
        const a = age + p.offset
        p.career =
          a < 22
            ? '在校读书'
            : ctx.data.jobs[p.trade][2].split('|')[ctx.data.clamp(Math.floor((a - 21) / 9), 0, 3)]
      }
    }
    const other = old.people[c.parent ?? -1] || old.people[old.spouse],
      backup = ctx.g.people[1]
    function relative(p: M.Relative, i: number, role: string, offset: number) {
      const np = ctx.engine.person(i, p.name, p.f, role, 0, offset)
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
      ctx.g.people[i] = np
      return np
    }
    const parent = relative(
      {
        name: old.name,
        f: old.f,
        career: old.done ? '已故' : '退休',
        town: old.city,
        trade: old.focus,
        end: old.done ? old.a : old.a + 1 + ctx.data.R(ctx.engine.rnd('later') * 12),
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
    for (const x of old.people.filter((x) => x.kid && x.id !== id))
      relative(x, ctx.g.people.length, '手足', old.a + x.offset - age)
    if (mate) {
      const p = relative(mate, ctx.g.people.length, '伴侣', old.a + mate.offset - age)
      p.relative = false
      ctx.g.spouse = p.id
      ctx.g.flags.shared = true
      ctx.g.premarital = ctx.g.cash
    }
    if (c.desc) {
      const kid = ctx.engine.person(
        ctx.g.people.length,
        ctx.g.name[0] + '安宁',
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
        parent: ctx.g.spouse,
      })
      ctx.g.people.push(kid)
    }
    if (old.willPlan.heir === id) {
      let allocation = settle.part
      for (const co of old.holdings.filter((x) => !x.type)) {
        const value = ctx.data.R(co.value * (co.partnerShare || 1))
        if (value > 0 && allocation >= value) {
          allocation -= value
          ctx.g.cash -= value
          ctx.g.holdings.push(ctx.data.copy(co))
        }
      }
    }
    ctx.g.high = ctx.g.cash
    if (mate) ctx.g.premarital = ctx.g.cash
    ctx.engine.log(
      '接过这一卷',
      ctx.g.name +
        '，' +
        age +
        ' 岁。带着自己的积蓄和来自上一代的 ' +
        ctx.data.yuan(settle.part) +
        ' 继续生活。',
      'home',
      true,
    )
    ctx.g.periodStart = ctx.growth.growthSnapshot()
    ctx.forks = []
    ctx.life.issue(
      ctx.story.E(
        '钥匙还在这里',
        '上一代留下了很多选择。你已经有了自己的人生。',
        ctx.story.C('继续走自己的路', '职业积累', { xp: 12, will: 6 }),
        ctx.story.C('回家翻翻旧相册', '留住家族记忆', { joy: 10, eye: 4 }),
      ),
      true,
    )
    ctx.forks.push(ctx.data.copy(ctx.g))
    return true
  }
  const headlineForOld = (o: M.Life) =>
    o.job >= 0 ? ctx.data.jobs[o.job][2].split('|')[o.level] : '退休生活'

  return { children, adults, welcome, settlement, inherit, headlineForOld }
}
