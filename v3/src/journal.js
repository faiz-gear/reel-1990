const dangerNames = ['岁月静好', '真实人生', '命运无常']
function screenRules(d = cfg) {
  let picker = (name, k, items) =>
    '<h3>' +
    name +
    '</h3><div class="wrap">' +
    items
      .map((v, i) =>
        chip(
          v,
          () => {
            d[k] = i
            screenRules(d)
          },
          d[k] === i,
        ),
      )
      .join('') +
    '</div>'
  modal(
    '这一生的规则',
    picker('突发意外与寿命', 'danger', dangerNames) +
      '<small>' +
      [
        '降低突发死亡风险，适合专心经营。',
        '有疾病、事故，也可能提前离世。',
        '包括童年在内，各年龄段风险更高。',
      ][d.danger] +
      '</small>' +
      picker('人生选择的随机结果', 'free', ['命运人生', '自由人生']) +
      '<small>命运人生中，同一时点、条件和选择会得到相同结果。自由人生重新选择时会再抽取结果。</small>' +
      picker(
        '日常管理',
        'approach',
        presets3.map((v) => v.label),
      ) +
      '<p>开始后可在放映设置中逐项修改管理策略。</p>' +
      (meta.xp
        ? picker(
            '特殊开局',
            'challenge',
            scenarios.slice(0, Math.min(8, 2 + Math.floor(meta.xp / 2))),
          )
        : '') +
      hr +
      chip('保存规则', castView, true),
    'dices',
    'small',
  )
}
function controls() {
  const fields = [
    ['autoRead', '自动归档普通近况'],
    ['decline', '婉拒非星标同学聚会'],
    ['care', '轻症自动门诊与极度疲劳休养'],
    ['sport', '低健康时年初锻炼（精力 10）'],
    ['friends', '维持亲友联系'],
    ['child', '每月为未成年子女投入额外教育费 ¥400'],
    ['firm', '新项目委托经营，亏损时收缩广告'],
    ['plan', '年初安排计划与空缺岗位'],
    ['detail', '显示风险选项的具体把握'],
  ]
  modal(
    '人生安排',
    '<div class="wrap">' +
      presets3
        .map((p, i) =>
          chip(
            p.label,
            () =>
              reform(() => {
                g.approach = i
                g.rules = { ...p, rebalance: g.rules.rebalance }
              }, controls),
            g.approach === i,
          ),
        )
        .join('') +
      '</div><p>' +
      dangerNames[g.danger] +
      ' · ' +
      (g.free ? '自由人生' : '命运人生') +
      '　／　普通近况可在来信里回看。大额交易与重大决定保留给你。</p>' +
      fields
        .map(([k, l]) =>
          item(
            l,
            '',
            chip(
              g.rules[k] ? '已开' : '已关',
              () =>
                reform(() => {
                  g.rules[k] = !g.rules[k]
                  g.approach = -1
                }, controls),
              g.rules[k],
            ),
          ),
        )
        .join('') +
      item(
        '成长回顾',
        '自动快进时停留时间，手动模式按空格继续。',
        [2, 5, 10]
          .map((n) =>
            chip(
              n + ' 秒',
              () => reform(() => (g.rules.review = n), controls),
              g.rules.review === n,
            ),
          )
          .join(''),
      ) +
      chip(g.rules.hideReview ? '恢复推进后弹出回顾' : '自动略过成长回顾，手记仍可查看', () =>
        reform(() => (g.rules.hideReview = !g.rules.hideReview), controls),
      ),
    'sliders-horizontal',
    'small',
  )
}
function readMailbox() {
  processMail()
  let body =
    '<div class="mailIntro">' +
    propPic('letter', 85) +
    '<section><b>' +
    g.mail.length +
    ' 封待回应</b><small>关闭后保留。到期会提醒，继续推进到下个月可能错过。星标联系人优先提醒。</small></section></div>'
  body += g.mail
    .slice()
    .sort((a, b) => a.due - b.due)
    .map((m) => {
      let p = g.people[m.id]
      return (
        '<div class="envelope">' +
        avatar(p, 64) +
        '<div class="fill"><small>' +
        p.name +
        '　·　' +
        p.role +
        '　/　' +
        (m.due === stamp()
          ? '本月到期'
          : Math.floor(m.due / 12) + ' 年 ' + ((m.due % 12) + 1) + ' 月底到期') +
        '</small><b>' +
        mailInfo[m.type][0] +
        '</b><p>' +
        mailInfo[m.type][1] +
        '</p></div>' +
        chip('回复', () => readLetter(m), true) +
        '</div>'
      )
    })
    .join('')
  body +=
    g.letters.map((t) => item(t, '近况')).join('') +
    (g.letters.length
      ? chip('将普通近况归档', () =>
          reform(() => {
            for (let t of g.letters) g.archive.unshift({ title: '近况', date: idate(), text: t })
            g.letters = []
          }, readMailbox),
        )
      : '')
  for (let q of g.agenda.filter((q) => q.returning || q.type === 'repay')) {
    body += item(
      q.returning ? '暂缓决定 · ' + q.story.t : '借款到期 · ' + g.people[q.id].name,
      Math.floor(q.at / 12) + ' 年 ' + ((q.at % 12) + 1) + ' 月',
    )
  }
  if (g.promises.length)
    body +=
      '<h3>待兑现的约定</h3>' +
      g.promises
        .map((p) =>
          item(
            g.people[p.id].name,
            '约好 ' + Math.floor(p.at / 12) + ' 年 ' + ((p.at % 12) + 1) + ' 月再见',
          ),
        )
        .join('')
  body +=
    '<h3>往来记录</h3>' +
    (g.archive
      .map((m) =>
        item(
          (m.name || '') + '　' + m.title,
          m.date + '　' + m.text,
          m.id != null ? chip('小传', () => profile(m.id)) : '',
        ),
      )
      .join('') || '<p>这里会留下你的回应与错过的邀约。</p>')
  save()
  modal('近况与来信', body, 'mail', 'small')
}
function readLetter(m) {
  const p = g.people[m.id],
    s = letterStory(m)
  m.seen = true
  save()
  modal(
    s.t,
    '<div class="mailIntro">' +
      avatar(p, 70) +
      '<section><b>' +
      p.name +
      ' · ' +
      bond(p) +
      '</b><small>' +
      p.person +
      '　信任 ' +
      R(p.trust) +
      '　人情 ' +
      sign(p.favors) +
      '</small></section>' +
      chip('查看关系', () => profile(p.id)) +
      '</div><p class="salute">“' +
      s.b +
      '”</p><div class="opts">' +
      s.choices
        .map((c, i) =>
          B(
            '<span class="index">' +
              (i + 1) +
              '</span><div class="fill"><b>' +
              c.l +
              '</b><small>' +
              (blocked(c) || optionHint(s, c)) +
              '</small></div>' +
              I('chevron-right'),
            () => {
              if (!answerMail(m, i)) {
                readMailbox()
                toast('近况已变，请重新查看')
                return
              }
              const r = g.result
              paint()
              modal(
                '回信已寄出',
                '<div class="note"><b>' +
                  r.t +
                  '</b><p>' +
                  r.b +
                  '</p></div>' +
                  resultTags(r) +
                  reasonBlock(r) +
                  hr +
                  '<div class="row">' +
                  chip('回到生活', closePanel, true) +
                  chip('查看往来', readMailbox) +
                  chip('人物小传', () => profile(p.id)) +
                  '</div>',
                'mail',
                'small',
              )
            },
            'option gameKey',
            !!blocked(c),
          ),
        )
        .join('') +
      '</div>',
    'mail',
    'small',
    readMailbox,
  )
}
const resultTags = (r) =>
  '<div class="wrap">' +
  r.fx
    .map((t) =>
      L(t, (/压力|负债/.test(t) ? t.includes('+') : t.includes('−')) ? 'minusTag' : 'green'),
    )
    .join('') +
  '</div>'
const reasonBlock = (r) =>
  r?.why?.length
    ? '<details class="why"><summary>' +
      (r.grade || '后续') +
      ' · 查看原因与线索</summary><p>' +
      r.why.join('。') +
      '。</p></details>'
    : ''
function nextAlert() {
  let pending = g.mail.find((m) => m.due <= stamp() + 1 && !m.warned)
  if (!pending) return false
  let p = g.people[pending.id]
  modal(
    '还有一件约定',
    '<p>' +
      p.name +
      ' · ' +
      mailInfo[pending.type][0] +
      '，' +
      (pending.due <= stamp() ? '本月' : '下月') +
      '到期。继续快进可能错过。</p><div class="row">' +
      chip('立即回复', () => readLetter(pending), true) +
      chip('稍后处理', () => {
        pending.warned = true
        save()
        closePanel()
      }) +
      '</div>',
    'mail',
    'tiny',
  )
  return true
}
function clinic() {
  let d = g.condition
  let s =
    '<div class="fundhead"><section><small>当前健康</small><b>' +
    R(g.hp) +
    ' / 100</b></section><section><small>压力</small><b>' +
    R(g.stress) +
    '</b></section><section><small>长期影响</small><b>' +
    g.scars.length +
    ' 项</b></section></div>'
  s += d
    ? item(
        d.name,
        d.waiting
          ? '请在主画面选择治疗方案'
          : '疗程还剩 ' +
              d.months +
              ' 个月 · 每月 ' +
              yuan(d.fee) +
              (d.leave ? ' · 休养 ' + d.leave + ' 个月' : ''),
        chip('查看日程', closePanel),
      )
    : '<p>目前没有治疗安排。锻炼、劳逸平衡和尽早就医能降低部分风险。</p>'
  if (g.a >= 18)
    s += item(
      '补充医疗保障',
      '每月 ¥180 · 累计分担 ' + yuan(g.claims) + '。只对新发病情生效。',
      chip(
        g.insurance ? '停止续保' : '加入保障',
        () =>
          reform(() => {
            g.insurance = 1 - g.insurance
            g.coverage = 180 * g.insurance
          }, clinic),
        !g.insurance,
      ),
    )
  s += g.scars
    .map((scar) =>
      item(
        scar,
        '持续照护。适配设备能改善工作和生活。',
        chip(
          '康复训练',
          () => act('康复训练', { hp: 8, stress: -8 }, '重建生活节奏', 15, clinic),
          false,
          g.energy < 15,
        ),
      ),
    )
    .join('')
  s +=
    item(
      '社区体检',
      '本年度健康筛查 · 精力 10',
      chip(
        g.screened === year() ? '已完成' : '预约体检',
        () => {
          g.screened = year()
          act('社区体检', { hp: 5, safe: 6 }, '安排规律休息', 10, clinic)
        },
        false,
        g.screened === year() || g.energy < 10,
      ),
    ) +
    '<h3>诊疗记录</h3>' +
    g.records
      .slice()
      .reverse()
      .map(([t, b]) => item(t, b))
      .join('')
  modal('健康档案', s, 'heart-pulse', 'small', () => panel('self'))
}
function personalExtra(p) {
  return (
    '<div class="row spread"><small>人情 ' +
    sign(p.favors || 0) +
    ' · 分歧 ' +
    (p.clash || 0) +
    ' · 健康 ' +
    R(p.vital ?? 80) +
    (p.loan ? ' · 待还 ' + yuan(p.loan) : '') +
    '</small>' +
    (!p.gone
      ? chip(
          p.star ? '★ 星标' : '设为星标',
          () =>
            reform(
              () => (p.star = !p.star),
              () => profile(p.id),
            ),
          p.star,
        )
      : '') +
    '</div>' +
    (p.link != null
      ? item(
          '共同认识 · ' + g.people[p.link].name,
          '',
          chip('拜访', () => profile(p.link)),
        )
      : '') +
    (p.kid
      ? item(
          '成长足迹',
          '兴趣 ' +
            industry(p.trade) +
            ' · 学习 ' +
            R(p.study) +
            ' · 储蓄 ' +
            yuan(p.savings) +
            (p.desc ? ' · 已有孩子' : ''),
        )
      : '') +
    (p.id === g.spouse
      ? item(
          '家庭财务',
          g.flags.shared ? '离婚时分配婚后新增现金' : '各自管理现金',
          chip('调整', () =>
            reform(
              () => {
                g.flags.shared = !g.flags.shared
                g.premarital = g.cash
              },
              () => profile(p.id),
            ),
          ),
        )
      : '')
  )
}
function familyDesk() {
  let w = g.willPlan,
    kids = children(),
    p = g.people[g.spouse],
    able = g.done || g.retired
  const set = (field, x) => reform(() => (w[field] = x), familyDesk)
  let s =
    '<div class="fundhead"><section><small>第 ' +
    g.generation +
    ' 代 · ' +
    g.born +
    ' 年出生</small><b>' +
    g.name +
    '　' +
    g.a +
    ' 岁</b></section><section><small>家庭净资产</small><b>' +
    yuan(total()) +
    '</b></section></div>'
  if (g.ancestors.length)
    s +=
      '<h3>家族放映册</h3>' +
      g.ancestors
        .map((x) =>
          item(x.name + '　' + x.born + ' — ' + x.when, x.cause + ' · 留下 ' + yuan(x.part)),
        )
        .join('')
  if (!g.done && g.a >= 22 && kids.length < 3) {
    const offer = (t, k, off = false) =>
      chip(
        t,
        () =>
          confirmIt(
            t + '？',
            '需要 20 精力，抚育费用按月支付，孩子会做自己的决定。',
            () => reform(() => welcome(p, k), familyDesk),
            familyDesk,
          ),
        false,
        off || g.energy < 20,
      )
    s +=
      '<div class="wrap">' +
      (p
        ? offer(
            '共同抚育',
            '出生',
            g.a > 51 ||
              p.offset + g.a < 22 ||
              p.offset + g.a > 54 ||
              close(p) < 68 ||
              kids.some((x) => x.offset + g.a < 2) ||
              (year() < 2016 && kids.length >= 1) ||
              (year() < 2021 && kids.length >= 2),
          )
        : '') +
      offer('申请收养', '收养') +
      (p && g.flags.remarried ? offer('接来继子女', '重组家庭') : '') +
      '</div><small>共同抚育需伴侣亲近度达到 68，双方满 22 岁，最小的孩子满 2 岁。家庭可照料三位子女。</small>'
  }
  if (!g.done && g.a >= 45 && !g.retired && total() >= 1500000)
    s += item(
      '提前退休',
      '保留现有资产，退休后可提前交棒。',
      chip('退休', () =>
        confirmIt(
          '提前退休？',
          '工资结算将改为退休金。',
          () =>
            reform(() => {
              retire()
              g.flags.earlyRetire = true
            }, familyDesk),
          familyDesk,
        ),
      ),
    )
  s +=
    '<h3>子女与传承</h3><p>退休后交棒可安排净资产的四分之一。离世后先扣负债，保留伴侣应得份额，再分配公益款与遗产。指定接班人优先以企业权益抵扣份额。采用简化游戏规则。</p>'
  if (!g.done)
    s +=
      '<div class="wrap">' +
      chip('平均分配', () => set('split', 'equal'), w.split === 'equal') +
      chip('接班人优先', () => set('split', 'prefer'), w.split === 'prefer') +
      [0, 10, 50]
        .map((n) => chip('公益 ' + n + '%', () => set('charity', n), w.charity === n))
        .join('') +
      '</div>'
  s +=
    kids
      .map((c) =>
        item(
          c.name + ' · ' + (g.a + c.offset) + ' 岁' + (c.id === w.heir ? ' · 指定接班人' : ''),
          c.career + '　可分配 ' + yuan(settlement(c).part),
          (!g.done ? chip('指定', () => set('heir', c.id)) : '') +
            chip(
              '接班',
              () =>
                confirmIt(
                  '跟随' + c.name + '继续？',
                  '年份保持 ' + year() + ' 年，保留原人生并另选存档。',
                  () =>
                    slotPicker((j) => {
                      if (inherit(c.id)) {
                        slot = j
                        paint()
                      }
                    }),
                  familyDesk,
                ),
              true,
              !able || g.a + c.offset < 18,
            ),
        ),
      )
      .join('') ||
    '<div class="note">目前没有可以接班的子女。单身与不育儿也有完整的人生结局。</div>'
  modal('家庭与传承', s, 'users', '', g.done ? closePanel : people)
}
function collections() {
  let book = meta.book || {}
  modal(
    '命运收藏',
    '<p>这些是你真正走过的故事。重新开始时可以带走一件有纪念意义的东西。</p>' +
      Object.entries(book)
        .map(
          ([k, v]) =>
            '<details class="why"><summary>' +
            k +
            ' · ' +
            v.length +
            '</summary><div class="wrap">' +
            v.map((x) => L(x)).join('') +
            '</div></details>',
        )
        .join('') +
      '<h3>记忆碎片</h3><div class="wrap">' +
      relics
        .slice(1, meta.xp ? Math.min(8, 4 + Math.floor(meta.xp / 2)) : 1)
        .map((x) => L(x))
        .join('') +
      '</div>',
    'library',
    'small',
    library,
  )
}
function bio(v) {
  let s = v.summary
  if (!s) return ''
  return (
    '<h3>' +
    v.born +
    ' — ' +
    v.year +
    ' · ' +
    v.age +
    ' 岁</h3><p>' +
    v.cause +
    '。这一生现金最多时有 ' +
    yuan(s.peak) +
    '。' +
    (s.people.length ? '你记得最深的，是和' + s.people[0].split(' · ')[0] + '的那些事。' : '') +
    (s.wins + s.losses
      ? '面对有风险的选择，你有 ' + s.wins + ' 次如愿，' + s.losses + ' 次受挫。'
      : '') +
    (s.styles?.length ? '一路上积累了「' + s.styles.slice(-3).join('」「') + '」等印记。' : '') +
    '</p>' +
    [
      ['重要的决定', s.choices.map((a) => a.filter(Boolean).join(' · '))],
      ['留下记忆的人', s.people],
      ['因你而改变的人', s.given],
      ['错过的约定', s.missed],
    ]
      .map(([n, a]) =>
        a.length
          ? '<details class="why"><summary>' +
            n +
            '</summary><p>' +
            a.join('<br>') +
            '</p></details>'
          : '',
      )
      .join('')
  )
}
function pendingOptions(s) {
  if (!s || s.tag === 'health' || s.back || g.a < 15 || (!s.node && !s.pivot)) return ''
  return B(I('calendar-range', 17) + ' 先作准备 · 限三个月', prepare, 'prepare')
}
function prepare() {
  let s = g.story
  if (!s || s.back) return
  const useful = s.choices.find((x) => x.e.risk || x.e.cash < 0)
  const n = g.people
    .filter((p) => !p.gone && p.at <= g.a && p.id >= 2 && p.offset + g.a >= 18 && !p.kid)
    .sort((a, b) => close(b) - close(a))[0]
  const stage = (type) => {
    s.back = true
    s.original = stamp()
    if (type === 'consult' && n) {
      s.coach = n.id
      remember(n, '为「' + s.t + '」出主意', 5)
      g.energy -= 10
    }
    defer(3, { story: s, returning: true })
    g.story = null
    g.result = {
      t: '留出三个月',
      story: s.t,
      b:
        '「' +
        s.t +
        '」将在 ' +
        Math.floor((stamp() + 3) / 12) +
        ' 年 ' +
        (((stamp() + 3) % 12) + 1) +
        ' 月回来。你可以先筹钱、练习或调整计划。',
      fx: [],
    }
    log(s.t, '申请了三个月准备时间。')
    paint()
  }
  modal(
    '给自己一点时间',
    '<p>本次决定只可以暂缓一次。原有选择将保留，返回时按当时的能力与资金判断。</p>' +
      item(
        '先筹钱或调整计划',
        '三个月后重新考虑',
        chip('暂缓决定', () => stage('wait'), true),
      ) +
      (n && useful?.e.risk
        ? item(
            '请教' + n.name,
            '10 精力 · 朋友的建议会提高这次的把握',
            chip('约个时间', () => stage('consult'), false, g.energy < 10 || close(n) < 28),
          )
        : '') +
      (g.a >= 18 ? item('先看看手里的钱', '可立即卖出流动资产', chip('投资组合', funds)) : '') +
      item('我想现在决定', '不改变日程', chip('回到当前事件', closePanel)),
    'calendar-days',
    'small',
  )
}
