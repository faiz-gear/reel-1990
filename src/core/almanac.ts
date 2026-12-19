import { defaultContent, readContent, effectKeys, ticket } from './content.ts'
import type * as M from './model'
import type { Context } from './session'
export default function almanac(ctx: Context) {
  const { nodes, byId } = ctx.content
    ? readContent(ctx.content, ctx.data.jobs.length)
    : defaultContent
  const key = (id: number) => 'node-' + id
  const storyTitle = (id: string) =>
    id.startsWith('node-') ? (byId.get(Number(id.slice(5)))?.t ?? '往日片段') : id
  function nodeChoice(opt: string, p?: M.Person | null): M.Choice {
    const [l, ...bits] = opt.split(' '),
      e: M.Effect = {},
      hint = []
    for (const bit of bits) {
      const code = bit[0],
        key = (effectKeys as Partial<Record<string, M.EffectValue>>)[code],
        val = bit.slice(1),
        n = +val
      if (key) e[key] = n
      if (code === 'm') {
        if (e.learn) e.second = [n, 5]
        else e.learn = [n, 6]
        hint.push(ctx.data.industry(n))
      }
      if ('bdp'.includes(code) && p && !p.gone) {
        e.who = p.id
        e.n = n
        hint.push(p.name)
      }
      if (code === 'P') e.plan = n
      if (code === 'F') e.focus = n
      if (code === 'T') e.track = n
      if (code === '@') {
        e.move = val === '故乡' ? ctx.engine.homeTown() : val
        hint.push(e.move)
      }
      if (code === '%') e.scene = val
      if (code === '#') e.style = val
      if (code === '!') {
        e.action = val
        if (p) e.person = p.id
        if (val === 'dismiss') hint.push('离开岗位')
      }
    }
    if (e.cash != null && e.cash < 0)
      e.fixed =
        Math.abs(e.cash) >= 10000 ||
        ['fundKid', 'angel', 'courtyard', 'inn', 'cinema', 'scholar'].includes(e.action ?? '')
    if (e.cash != null && e.cash > 0) hint.push('预计 ' + ctx.data.yuan(e.cash))
    if (e.stress != null && e.stress >= 7) hint.push('压力上升')
    if (e.hp != null && e.hp < 0) hint.push('消耗健康')
    for (const k of Object.keys(e))
      if (hint.length < 2 && ctx.data.isStatName(k) && k !== 'cash' && k !== 'stress')
        hint.push(ctx.data.stats[k] + ((e[k] ?? 0) < 0 ? '下降' : ''))
    return ctx.story.C(l, hint.slice(0, 3).join(' · ') || '留下一段记忆', e)
  }
  function nodeStory(node: M.Plot, p: M.Person | null = null, prev = ''): M.Story | null {
    const n = node
    p =
      p ||
      (n.kind === 'love'
        ? ctx.g.people[ctx.g.spouse >= 0 ? ctx.g.spouse : ctx.g.lover]
        : n.kind === 'child'
          ? ctx.engine.choose(
              ctx.family
                .children()
                .filter((x) => x.offset + ctx.g.a >= 6 && x.offset + ctx.g.a < 19),
              'kidEv' + ctx.life.stamp(),
            )
          : ctx.engine.randomPal())
    if (n.kind === 'love' && (!p || p.gone || ![ctx.g.lover, ctx.g.spouse].includes(p.id)))
      return null
    const tag = n.kind.startsWith('job') ? 'career' : n.kind
    const who = n.kind === 'child' || n.kind === 'love' ? p?.name + ' · ' : ''
    const s = ctx.story.E(n.t, who + prev + n.b, ...n.options.map((opt) => nodeChoice(opt, p)))
    Object.assign(s, {
      node: n.id,
      tag,
      pid: p?.id,
      major: !!(prev || n.after || tag === 'fortune' || tag === 'career'),
      rare: tag === 'fortune',
    })
    if (n.id === ticket) {
      if (ctx.g.skills[3] >= 40)
        s.choices.push(
          ctx.story.C('为老教室做一套离线课程', '计算机 · 作品收入', {
            learn: [3, 8],
            action: 'royalty',
            risk: 1,
            rep: 8,
            branch: 3,
          }),
        )
      if (ctx.g.a >= 45 && ctx.engine.total() > 3000000 && !ctx.g.retired)
        s.choices.push(
          ctx.story.C('提前退休，回乡支教', '改变职业和城市', {
            retire: true,
            move: ctx.engine.homeTown(),
            style: '乡村教师',
            rep: 12,
            branch: 4,
          }),
        )
    }
    if (n.kind === 'career' && (ctx.g.job < 0 || ctx.g.retired) && n.id !== 73 && !prev) return null
    return s
  }
  function followNode(q: M.FollowUp) {
    const n = byId.get(q.node)
    if (!n) return
    if (
      ctx.g.past.includes(key(n.id)) ||
      (n.kind === 'child' && (!ctx.g.people[q.pid ?? -1] || ctx.g.people[q.pid ?? -1].gone))
    )
      return
    const s = nodeStory(n, ctx.g.people[q.pid ?? -1], q.prev + '。')
    if (!s) return
    const p = ctx.g.people[q.pid ?? -1]
    if (q.failed) {
      s.b = q.prev + '。当年的失误让你更谨慎了。' + n.b
      for (const c of s.choices) c.e.eye = (c.e.eye || 0) + 3
    }
    if (q.origin === ticket && q.selected < 5) {
      const choices: [string, M.Effect][] = [
        ['带着老同学回来做志愿者', { rep: 9, eq: 7 }],
        ['把捐出的机房接通县图书馆', { learn: [3, 9], rep: 14 }],
        ['把第一次回信读给孩子们听', { learn: [8, 8], joy: 8 }],
        ['请第一批学员维护系统', { royalty: 90, rep: 11 }],
        ['在镇上长期开一间公益课堂', { learn: [0, 12], style: '小镇先生' }],
      ]
      const [l, e] = choices[q.selected || 0]
      s.choices.push(ctx.story.C(l, '还记得当年的决定', e, '当年的约定，今天有了下一段故事。'))
    } else if (
      q.selected === 1 &&
      p &&
      !p.gone &&
      p.at <= ctx.g.a &&
      ctx.engine.close(p) > 57 &&
      n.kind !== 'love'
    )
      s.choices.push(
        ctx.story.C(
          '把这段经历告诉' + p.name,
          '旧友 · 共同记忆',
          { who: p.id, n: 9, joy: 6 },
          p.name + '把当年的故事又讲了一遍，你听出了几个忘记的细节。',
        ),
      )
    return s
  }
  function selectNode(): M.Story | null {
    const date = ctx.life.stamp(),
      a = ctx.g.a,
      taken = new Set(ctx.g.past),
      partner = ctx.g.spouse >= 0 || ctx.g.lover >= 0
    if (a < 6) return null
    const all = nodes.filter((n) => !n.follow && !taken.has(key(n.id)) && n.min <= a && a <= n.max)
    if (ctx.engine.rnd('turn' + date) < 0.185 && (!ctx.g.lastTurn || date - ctx.g.lastTurn >= 13)) {
      const event = ctx.crossroads.pivot(ctx.engine.randomPal())
      if (event) {
        ctx.g.lastTurn = date
        return event
      }
    }
    const cats = []
    if (a >= 18 && ctx.engine.rnd('rare' + date) < (ctx.g.memory === 3 ? 0.12 : 0.075))
      cats.push('fortune')
    if (!ctx.g.retired && ctx.g.job >= 0 && ctx.engine.rnd('work' + date) < 0.46)
      cats.push('job' + ctx.g.job)
    if (partner && ctx.engine.rnd('love' + date) < 0.34) cats.push('love')
    if (
      ctx.family.children().some((p) => a + p.offset >= 6 && a + p.offset < 19) &&
      ctx.engine.rnd('kids' + date) < 0.36
    )
      cats.push('child')
    if (ctx.g.job >= 0 && !ctx.g.retired && ctx.engine.rnd('career' + date) < 0.28)
      cats.push('career')
    if (a >= 19 && ctx.engine.rnd('money' + date) < 0.21) cats.push('market')
    if (a < 18 || ctx.engine.enrolled()) cats.push('school')
    cats.push('life', 'market')
    if (ctx.g.job >= 0 && !ctx.g.retired) cats.push('job' + ctx.g.job, 'career')
    if (partner) cats.push('love')
    for (const kind of cats) {
      const pool = all.filter(
        (n) =>
          n.kind === kind &&
          !(n.id === 192 && ctx.g.spouse >= 0) &&
          !(n.id === 186 && ctx.family.children().length) &&
          !(n.id === 187 && !ctx.engine.kin().some((p) => p.id < 2)) &&
          !(n.id === 251 && ctx.g.cash < 400),
      )
      if (!pool.length) continue
      const fresh = pool.filter((n) => !ctx.meta.seen.includes(key(n.id)))
      let n = ctx.engine.choose(fresh.length ? fresh : pool, 'live' + date)
      if (a >= 49 && a <= 57 && kind === 'life' && pool.some((n) => n.id === ticket))
        n = pool.find((n) => n.id === ticket) ?? n
      return nodeStory(n)
    }
    return null
  }
  function finishNode(s: M.Story, c: M.Choice, i: number, r: M.Resolution) {
    const n = byId.get(s.node ?? -1)
    if (!n) return
    if (n.after && (i !== 2 || n.id === ticket) && (i < n.options.length || c.e.branch != null)) {
      const later = 18 + ctx.data.R(47 * ctx.engine.rnd('later' + n.id))
      const prev = '那年在「' + s.t + '」你选了“' + c.l + '”' + (r.fail ? '，却没能如愿' : '')
      ctx.life.defer(later, {
        node: n.after,
        pid: s.pid,
        prev,
        failed: r.fail,
        selected: c.e.branch ?? i,
        origin: n.id,
      })
      r.why.push('这段经历将留在记忆里，日后可能再遇到相关的人和事。')
    }
    if (c.e.second) ctx.engine.learn(...c.e.second)
    if (n.kind === 'child') {
      if (s.pid == null) throw Error('Missing child')
      const p = ctx.g.people[s.pid]
      p.study = ctx.data.clamp(p.study + (i ? 3 : 6))
      p.vital = ctx.data.clamp(p.vital + (i ? -2 : 3))
    }
  }
  function nodeReply(s: M.Story, c: M.Choice, e: M.Effect) {
    if (s.pivot && e.style)
      return (
        '从' +
        ctx.engine.idate() +
        '起，你的履历里多了一个新身份。' +
        e.style +
        '，是接下来这段日子的起点。'
      )
    const idx = e.branch ?? s.choices.findIndex((x) => x.l === c.l)
    if (s.node != null && outcomes[s.node]?.[idx])
      return ctx.g.challenge === 2
        ? outcomes[s.node][idx].replaceAll('爸爸', '舅舅')
        : outcomes[s.node][idx]
    if (e.action === 'dismiss') return '工牌交回去了。往后的日程上，第一次留出了整周的空白。'
    if (e.action === 'royalty') return '署名落在合同上。从下个月起，作品会给你带来持续的版税。'
    if (e.cash != null && e.cash > 0)
      return (
        '扣掉来回的开销，手里多了 ' +
        ctx.data.yuan(e.cash) +
        '。' +
        (e.hp != null && e.hp < 0 ? '好几天没睡整觉了。' : '')
      )
    if (e.who != null)
      return (
        ctx.g.people[e.who].name +
        (e.n != null && e.n < 0
          ? '没有再接话。有些分歧，暂时还过不去。'
          : ctx.engine.choose(
              [
                '笑了起来。这件事以后有了两个记得它的人。',
                '把这件事记在心上。',
                '又聊起了你们最早相识时的事。',
                '走到门口，特意回身跟你说了声谢谢。',
              ],
              s.node ? key(s.node) : s.t,
            ))
      )
    if (e.learn)
      return ctx.engine.choose(
        [
          '今天遇见的难处，比书本上写的多一点。好在下次你知道从哪里开始了。',
          '把最后一处改好，你才发现天色已经暗了。',
          '这件事让你重新认识了' + ctx.data.industry(e.learn[0]) + '，也添了点继续做下去的耐心。',
          '“' + c.l + '”。想了很久的事，今天终于动了手。',
        ],
        s.node ? key(s.node) + idx : s.t + c.l,
      )
    if (e.royalty) return '收到了第一份版税清单。'
    return e.stress != null && e.stress < 0
      ? '回去的路上，脚步轻了些。'
      : e.happy
        ? '后来想起来，仍然觉得值得。'
        : e.rep
          ? '这件事渐渐传开，街坊们再见面时，愿意先听听你的想法。'
          : e.hp != null && e.hp < 0
            ? '忙完才察觉身体有些吃不消。'
            : e.will
              ? '这一次，你按自己的想法做了决定。'
              : e.fit
                ? '出了一身汗，回家连饭都多吃了半碗。'
                : e.art
                  ? '灵感总在意想不到的时候来。'
                  : e.score
                    ? '回到座位，你在练习本上添了几行。'
                    : e.eye
                      ? '一件寻常的事里，原来也藏着这么多门道。'
                      : '你在今天的日记上写下了“' + c.l + '”。'
  }
  const outcomes: Record<number, string[]> = {
    138: [
      '墙上的值日表还没擦。你在最后一排坐下，听他们一起念完最后一课。',
      '新机房贴出了第一张课程表。教室里那个最小的孩子，已经会敲自己的名字了。',
      '你在信的末尾留下了今天的地址。这一次，回信知道该去哪里找你。',
      '第一份作业来自一台没有联网的旧电脑。学生给每个文件夹画了不同颜色的图标。',
      '你第一次站在讲台上，黑板擦扬起一点灰。那句话，终于从车票背面走进了教室。',
    ],
    92: [
      '发布会改到下周。那台一直闪退的旧手机，终于顺利打开了首页。',
      '第一批用户用上了新版本。你们在会议室里留了一盏灯，等最后一批数据回来。',
      '天快亮时测试全部通过。早餐放在桌上，你却没力气拆开。',
    ],
    94: [
      '新主人接手了项目。你把曾经熬过的夜换成了一笔干干净净的收入。',
      '第一位付费客户是一家小书店。老板要的功能只有一个，换电脑时别弄丢账。',
      '你收到了一份来自陌生人的修改建议。这次有人和你一起修了。',
    ],
    139: [
      '你把两张车票的价格写在黑板上，说这就是今天的第一道题。',
      '老教室被剪进一段短片里，新的粉笔字盖住了旧日的涂鸦。',
    ],
    59: [
      '面试官把你的作品传了一圈，追问起其中最难的一步。',
      '出门时口袋里多了一张便签，背面密密麻麻列了几本书。',
    ],
    1: [
      '打开时只剩了一块肉。她把它夹到你的饭盒里，一人一半。',
      '老师没有在班上提起这件事。星期一，同桌也有了一份热饭。',
      '你睡着后，爸爸才回来。饭盒边压了一张画着笑脸的纸条。',
    ],
    72: [
      '你把工牌留在桌上，抱着纸箱离开。银行卡里多了一笔钱，工资却停了。',
      '新组的人给你腾出了靠窗的位置，路要重新走一遍。',
      '家里的餐桌成了新的办公桌。下月的生活费，要靠自己接单了。',
    ],
    183: [
      '两本账放在同一张桌子上，你们先给彼此留了一笔不用解释的零花钱。',
      '各自留好储蓄，你们约定公用开销每月对一次账。',
    ],
  }
  return {
    effectKeys,
    byId,
    nodes,
    storyTitle,
    nodeChoice,
    nodeStory,
    followNode,
    selectNode,
    finishNode,
    nodeReply,
    outcomes,
  }
}
