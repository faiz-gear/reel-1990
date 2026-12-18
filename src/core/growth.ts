import type * as M from './model'
import type { Context } from './session'
export default function growth(ctx: Context) {
  const growthKeys: M.Stat[] = [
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
  function growthSnapshot(): M.GrowthSnapshot {
    return Object.fromEntries<number>([
      ...growthKeys.map<[string, number]>((k) => [k, ctx.g[k]]),
      ...ctx.g.skills.map<[string, number]>((v, i) => ['s' + i, v]),
      ['net', ctx.engine.total()],
      ...ctx.engine.kin().map<[string, number]>((p) => ['p' + p.id, ctx.engine.close(p)]),
    ])
  }
  const growthLabel = (k: string) =>
    (ctx.data.isStatName(k) ? ctx.data.stats[k] : undefined) ||
    (k === 'net'
      ? '净资产'
      : k.startsWith('s')
        ? ctx.data.industry(+k.slice(1))
        : ctx.g.people[+k.slice(1)]?.name + ' · 亲近')
  function growthDiff(from: M.GrowthSnapshot | undefined, to: M.GrowthSnapshot): M.Change[] {
    if (!from) return []
    return Object.keys(to)
      .filter((k) => Number.isFinite(from?.[k]) && Math.abs(to[k] - from[k]) > 0.000001)
      .map((k) => [k, from[k], to[k]])
  }
  function beginPeriod(): M.Period {
    const snapshot = growthSnapshot()
    return {
      from: ctx.engine.idate(),
      age: ctx.g.a,
      focus: ctx.g.focus,
      job: ctx.g.job,
      study: ctx.engine.enrolled(),
      major: ctx.engine.degreeField(),
      start: snapshot,
      activity: growthDiff(ctx.g.periodStart, snapshot),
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
      medals: ctx.g.medals.length,
    }
  }
  function trackMonth(t: M.Period, f: M.Finance) {
    const previous = t.plan.at(-1)
    if (previous && previous.parts.join() === ctx.g.plan.join()) previous.months++
    else t.plan.push({ parts: ctx.g.plan.slice(), months: 1 })
    t.months++
    t.wages += f.w
    t.side += f.side
    t.interest += f.interest
    t.principal += f.pay
    t.royalties += f.roy
    t.trade += f.biz
    t.spent += f.living
  }
  function finishPeriod(t: M.Period) {
    const end = growthSnapshot()
    const { start, ...period } = t
    ctx.g.periodStart = end
    ctx.g.review = {
      ...period,
      to: ctx.engine.idate(),
      endAge: ctx.g.a,
      changes: growthDiff(start, end),
      unlocks: ctx.g.medals.slice(t.medals),
      stop: ctx.g.done
        ? '片尾放映'
        : ctx.g.story?.t || (ctx.ties.urgentMail() ? '近况与来信' : '自在时光'),
    }
  }
  function growthNumber(n: number) {
    const x = Math.abs(n)
    if (x && x < 0.01) return '＜0.01'
    return x.toLocaleString('en-US', { maximumFractionDigits: 2 })
  }
  function growthValue(k: string, value: number, delta = false) {
    return (
      (delta ? (value > 0 ? '+' : '−') : value < 0 ? '−' : '') +
      (['cash', 'debt', 'net'].includes(k) ? '¥' : '') +
      growthNumber(value)
    )
  }
  return {
    growthKeys,
    growthSnapshot,
    growthLabel,
    growthDiff,
    beginPeriod,
    trackMonth,
    finishPeriod,
    growthNumber,
    growthValue,
  }
}
