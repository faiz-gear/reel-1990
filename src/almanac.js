import { defaultContent, readContent, effectKeys } from './core/content.ts'
export default function installAlmanac(reel) {
  const { nodes, byId } = reel.content ? readContent(reel.content) : defaultContent
  const ticket = 138
  const key = (id) => 'node-' + id
  const storyTitle = (id) =>
    id.startsWith('node-') ? (byId.get(Number(id.slice(5)))?.t ?? '往日片段') : id
  function nodeChoice(opt, p) {
    let [l, ...bits] = opt.split(' '),
      e = {},
      hint = []
    for (const bit of bits) {
      let code = bit[0],
        key = effectKeys[code],
        val = bit.slice(1),
        n = +val
      if (key) e[key] = n
      if (code === 'm') {
        if (e.learn) e.second = [n, 5]
        else e.learn = [n, 6]
        hint.push(reel.industry(n))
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
        e.move = val === '故乡' ? reel.homeTown() : val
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
    if (e.cash < 0)
      e.fixed =
        Math.abs(e.cash) >= 10000 ||
        ['fundKid', 'angel', 'courtyard', 'inn', 'cinema', 'scholar'].includes(e.action)
    if (e.cash > 0) hint.push('预计 ' + reel.yuan(e.cash))
    if (e.stress >= 7) hint.push('压力上升')
    if (e.hp < 0) hint.push('消耗健康')
    for (const k of Object.keys(e))
      if (hint.length < 2 && reel.stats[k] && k !== 'cash' && k !== 'stress')
        hint.push(reel.stats[k] + (e[k] < 0 ? '下降' : ''))
    return reel.C(l, hint.slice(0, 3).join(' · ') || '留下一段记忆', e)
  }
  function nodeStory(node, p = null, prev = '') {
    let n = node
    p =
      p ||
      (n.kind === 'love'
        ? reel.g.people[reel.g.spouse >= 0 ? reel.g.spouse : reel.g.lover]
        : n.kind === 'child'
          ? reel.choose(
              reel.children().filter((x) => x.offset + reel.g.a >= 6 && x.offset + reel.g.a < 19),
              'kidEv' + reel.stamp(),
            )
          : reel.randomPal())
    if (n.kind === 'love' && (!p || p.gone || ![reel.g.lover, reel.g.spouse].includes(p.id)))
      return null
    let tag = n.kind.startsWith('job') ? 'career' : n.kind
    let who = n.kind === 'child' || n.kind === 'love' ? p?.name + ' · ' : ''
    let s = reel.E(n.t, who + prev + n.b, ...n.options.map((opt) => nodeChoice(opt, p, n)))
    Object.assign(s, {
      node: n.id,
      tag,
      pid: p?.id,
      major: !!(prev || n.after || tag === 'fortune' || tag === 'career'),
      rare: tag === 'fortune',
    })
    if (n.id === ticket) {
      if (reel.g.skills[3] >= 40)
        s.choices.push(
          reel.C('为老教室做一套离线课程', '计算机 · 作品收入', {
            learn: [3, 8],
            action: 'royalty',
            risk: 1,
            rep: 8,
            branch: 3,
          }),
        )
      if (reel.g.a >= 45 && reel.total() > 3000000 && !reel.g.retired)
        s.choices.push(
          reel.C('提前退休，回乡支教', '改变职业和城市', {
            retire: true,
            move: reel.homeTown(),
            style: '乡村教师',
            rep: 12,
            branch: 4,
          }),
        )
    }
    if (n.kind === 'career' && (reel.g.job < 0 || reel.g.retired) && n.id !== 73 && !prev)
      return null
    return s
  }
  function followNode(q) {
    const n = byId.get(q.node)
    if (
      reel.g.past.includes(key(n.id)) ||
      (n.kind === 'child' && (!reel.g.people[q.pid] || reel.g.people[q.pid].gone))
    )
      return
    let s = nodeStory(n, reel.g.people[q.pid], q.prev + '。')
    if (!s) return
    const p = reel.g.people[q.pid]
    if (q.failed) {
      s.b = q.prev + '。当年的失误让你更谨慎了。' + n.b
      for (const c of s.choices) c.e.eye = (c.e.eye || 0) + 3
    }
    if (q.origin === ticket) {
      let choices = [
        ['带着老同学回来做志愿者', { rep: 9, eq: 7 }],
        ['把捐出的机房接通县图书馆', { learn: [3, 9], rep: 14 }],
        ['把第一次回信读给孩子们听', { learn: [8, 8], joy: 8 }],
        ['请第一批学员维护系统', { royalty: 90, rep: 11 }],
        ['在镇上长期开一间公益课堂', { learn: [0, 12], style: '小镇先生' }],
      ]
      let [l, e] = choices[q.selected || 0]
      s.choices.push(reel.C(l, '还记得当年的决定', e, '当年的约定，今天有了下一段故事。'))
    } else if (
      q.selected === 1 &&
      p &&
      !p.gone &&
      p.at <= reel.g.a &&
      reel.close(p) > 57 &&
      n.kind !== 'love'
    )
      s.choices.push(
        reel.C(
          '把这段经历告诉' + p.name,
          '旧友 · 共同记忆',
          { who: p.id, n: 9, joy: 6 },
          p.name + '把当年的故事又讲了一遍，你听出了几个忘记的细节。',
        ),
      )
    return s
  }
  function selectNode() {
    let date = reel.stamp(),
      a = reel.g.a,
      taken = new Set(reel.g.past),
      partner = reel.g.spouse >= 0 || reel.g.lover >= 0
    if (a < 6) return null
    let all = nodes.filter((n) => !n.follow && !taken.has(key(n.id)) && n.min <= a && a <= n.max)
    if (reel.rnd('turn' + date) < 0.185 && (!reel.g.lastTurn || date - reel.g.lastTurn >= 13)) {
      const event = reel.pivot(reel.randomPal())
      if (event) {
        reel.g.lastTurn = date
        return event
      }
    }
    let cats = []
    if (a >= 18 && reel.rnd('rare' + date) < (reel.g.memory === 3 ? 0.12 : 0.075))
      cats.push('fortune')
    if (!reel.g.retired && reel.g.job >= 0 && reel.rnd('work' + date) < 0.46)
      cats.push('job' + reel.g.job)
    if (partner && reel.rnd('love' + date) < 0.34) cats.push('love')
    if (
      reel.children().some((p) => a + p.offset >= 6 && a + p.offset < 19) &&
      reel.rnd('kids' + date) < 0.36
    )
      cats.push('child')
    if (reel.g.job >= 0 && !reel.g.retired && reel.rnd('career' + date) < 0.28) cats.push('career')
    if (a >= 19 && reel.rnd('money' + date) < 0.21) cats.push('market')
    if (a < 18 || reel.enrolled()) cats.push('school')
    cats.push('life', 'market')
    if (reel.g.job >= 0 && !reel.g.retired) cats.push('job' + reel.g.job, 'career')
    if (partner) cats.push('love')
    for (let kind of cats) {
      let pool = all.filter(
        (n) =>
          n.kind === kind &&
          !(n.id === 192 && reel.g.spouse >= 0) &&
          !(n.id === 186 && reel.children().length) &&
          !(n.id === 187 && !reel.kin().some((p) => p.id < 2)) &&
          !(n.id === 251 && reel.g.cash < 400),
      )
      if (!pool.length) continue
      let fresh = pool.filter((n) => !reel.meta.seen.includes(key(n.id)))
      let n = reel.choose(fresh.length ? fresh : pool, 'live' + date)
      if (a >= 49 && a <= 57 && kind === 'life' && pool.some((n) => n.id === ticket))
        n = pool.find((n) => n.id === ticket)
      return nodeStory(n)
    }
    return null
  }
  function finishNode(s, c, i, r) {
    const n = byId.get(s.node)
    if (n.after && (i !== 2 || n.id === ticket)) {
      const later = 18 + reel.R(47 * reel.rnd('later' + n.id))
      const prev = '那年在「' + s.t + '」你选了“' + c.l + '”' + (r.fail ? '，却没能如愿' : '')
      reel.defer(later, {
        node: n.after,
        pid: s.pid,
        prev,
        failed: r.fail,
        selected: c.e.branch ?? i,
        origin: n.id,
      })
      r.why.push('这段经历将留在记忆里，日后可能再遇到相关的人和事。')
    }
    if (c.e.second) reel.learn(...c.e.second)
    if (n.kind === 'child') {
      const p = reel.g.people[s.pid]
      p.study = reel.clamp(p.study + (i ? 3 : 6))
      p.vital = reel.clamp(p.vital + (i ? -2 : 3))
    }
  }
  function nodeReply(s, c, e) {
    if (s.pivot && e.style)
      return (
        '从' +
        reel.idate() +
        '起，你的履历里多了一个新身份。' +
        e.style +
        '，是接下来这段日子的起点。'
      )
    const idx = e.branch ?? s.choices.findIndex((x) => x.l === c.l)
    if (outcomes[s.node]?.[idx])
      return reel.g.challenge === 2
        ? outcomes[s.node][idx].replaceAll('爸爸', '舅舅')
        : outcomes[s.node][idx]
    if (e.action === 'dismiss') return '工牌交回去了。往后的日程上，第一次留出了整周的空白。'
    if (e.action === 'royalty') return '署名落在合同上。从下个月起，作品会给你带来持续的版税。'
    if (e.cash > 0)
      return (
        '扣掉来回的开销，手里多了 ' +
        reel.yuan(e.cash) +
        '。' +
        (e.hp < 0 ? '好几天没睡整觉了。' : '')
      )
    if (e.who != null)
      return (
        reel.g.people[e.who].name +
        (e.n < 0
          ? '没有再接话。有些分歧，暂时还过不去。'
          : reel.choose(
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
      return reel.choose(
        [
          '今天遇见的难处，比书本上写的多一点。好在下次你知道从哪里开始了。',
          '把最后一处改好，你才发现天色已经暗了。',
          '这件事让你重新认识了' + reel.industry(e.learn[0]) + '，也添了点继续做下去的耐心。',
          '“' + c.l + '”。想了很久的事，今天终于动了手。',
        ],
        s.node ? key(s.node) + idx : s.t + c.l,
      )
    if (e.royalty) return '收到了第一份版税清单。'
    return e.stress < 0
      ? '回去的路上，脚步轻了些。'
      : e.happy
        ? '后来想起来，仍然觉得值得。'
        : e.rep
          ? '这件事渐渐传开，街坊们再见面时，愿意先听听你的想法。'
          : e.hp < 0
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
  const outcomes = {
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
  Object.assign(reel, {
    effectKeys,
    nodes,
    storyTitle,
    nodeChoice,
    nodeStory,
    followNode,
    selectNode,
    finishNode,
    nodeReply,
    outcomes,
  })
}
