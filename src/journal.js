export default function installJournal(reel) {
  const dangerNames = ['岁月静好', '真实人生', '命运无常']
  function screenRules(d = reel.cfg) {
    let picker = (name, k, items) =>
      '<h3>' +
      name +
      '</h3><div class="wrap">' +
      items
        .map((v, i) =>
          reel.chip(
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
    reel.modal(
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
          reel.presets3.map((v) => v.label),
        ) +
        '<p>开始后可在放映设置中逐项修改管理策略。</p>' +
        (reel.meta.xp
          ? picker(
              '特殊开局',
              'challenge',
              reel.scenarios.slice(0, Math.min(8, 2 + Math.floor(reel.meta.xp / 2))),
            )
          : '') +
        reel.hr +
        reel.chip('保存规则', reel.castView, true),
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
    reel.modal(
      '人生安排',
      '<div class="wrap">' +
        reel.presets3
          .map((p, i) =>
            reel.chip(
              p.label,
              () =>
                reel.reform(() => {
                  reel.g.approach = i
                  reel.g.rules = { ...p, rebalance: reel.g.rules.rebalance }
                }, controls),
              reel.g.approach === i,
            ),
          )
          .join('') +
        '</div><p>' +
        dangerNames[reel.g.danger] +
        ' · ' +
        (reel.g.free ? '自由人生' : '命运人生') +
        '　／　普通近况可在来信里回看。大额交易与重大决定保留给你。</p>' +
        fields
          .map(([k, l]) =>
            reel.item(
              l,
              '',
              reel.chip(
                reel.g.rules[k] ? '已开' : '已关',
                () =>
                  reel.reform(() => {
                    reel.g.rules[k] = !reel.g.rules[k]
                    reel.g.approach = -1
                  }, controls),
                reel.g.rules[k],
              ),
            ),
          )
          .join('') +
        reel.item(
          '成长回顾',
          '自动快进时停留时间，手动模式按空格继续。',
          [2, 5, 10]
            .map((n) =>
              reel.chip(
                n + ' 秒',
                () => reel.reform(() => (reel.g.rules.review = n), controls),
                reel.g.rules.review === n,
              ),
            )
            .join(''),
        ) +
        reel.chip(
          reel.g.rules.hideReview ? '恢复推进后弹出回顾' : '自动略过成长回顾，手记仍可查看',
          () => reel.reform(() => (reel.g.rules.hideReview = !reel.g.rules.hideReview), controls),
        ),
      'sliders-horizontal',
      'small',
    )
  }
  function readMailbox() {
    let body =
      '<div class="mailIntro">' +
      reel.propPic('letter', 85) +
      '<section><b>' +
      reel.g.mail.length +
      ' 封待回应</b><small>关闭后保留。到期会提醒，继续推进到下个月可能错过。星标联系人优先提醒。</small></section></div>'
    body += reel.g.mail
      .slice()
      .sort((a, b) => a.due - b.due)
      .map((m) => {
        let p = reel.g.people[m.id]
        return (
          '<div class="envelope">' +
          reel.avatar(p, 64) +
          '<div class="fill"><small>' +
          p.name +
          '　·　' +
          p.role +
          '　/　' +
          (m.due === reel.stamp()
            ? '本月到期'
            : Math.floor(m.due / 12) + ' 年 ' + ((m.due % 12) + 1) + ' 月底到期') +
          '</small><b>' +
          reel.mailInfo[m.type][0] +
          '</b><p>' +
          reel.mailInfo[m.type][1] +
          '</p></div>' +
          reel.chip('回复', () => readLetter(m), true) +
          '</div>'
        )
      })
      .join('')
    body +=
      reel.g.letters.map((t) => reel.item(t, '近况')).join('') +
      (reel.g.letters.length
        ? reel.chip('将普通近况归档', () =>
            reel.reform(() => {
              for (let t of reel.g.letters)
                reel.g.archive.unshift({ title: '近况', date: reel.idate(), text: t })
              reel.g.letters = []
            }, readMailbox),
          )
        : '')
    for (let q of reel.g.agenda.filter((q) => q.returning || q.type === 'repay')) {
      body += reel.item(
        q.returning ? '暂缓决定 · ' + q.story.t : '借款到期 · ' + reel.g.people[q.id].name,
        Math.floor(q.at / 12) + ' 年 ' + ((q.at % 12) + 1) + ' 月',
      )
    }
    if (reel.g.promises.length)
      body +=
        '<h3>待兑现的约定</h3>' +
        reel.g.promises
          .map((p) =>
            reel.item(
              reel.g.people[p.id].name,
              '约好 ' + Math.floor(p.at / 12) + ' 年 ' + ((p.at % 12) + 1) + ' 月再见',
            ),
          )
          .join('')
    body +=
      '<h3>往来记录</h3>' +
      (reel.g.archive
        .map((m) =>
          reel.item(
            (m.name || '') + '　' + m.title,
            m.date + '　' + m.text,
            m.id != null ? reel.chip('小传', () => reel.profile(m.id)) : '',
          ),
        )
        .join('') || '<p>这里会留下你的回应与错过的邀约。</p>')
    reel.modal('近况与来信', body, 'mail', 'small')
  }
  function readLetter(m) {
    const p = reel.g.people[m.id],
      s = reel.letterStory(m)
    reel.modal(
      s.t,
      '<div class="mailIntro">' +
        reel.avatar(p, 70) +
        '<section><b>' +
        p.name +
        ' · ' +
        reel.bond(p) +
        '</b><small>' +
        p.person +
        '　信任 ' +
        reel.R(p.trust) +
        '　人情 ' +
        reel.sign(p.favors) +
        '</small></section>' +
        reel.chip('查看关系', () => reel.profile(p.id)) +
        '</div><p class="salute">“' +
        s.b +
        '”</p><div class="opts">' +
        s.choices
          .map((c, i) =>
            reel.B(
              '<span class="index">' +
                (i + 1) +
                '</span><div class="fill"><b>' +
                c.l +
                '</b><small>' +
                (reel.blocked(c) || reel.optionHint(s, c)) +
                '</small></div>' +
                reel.I('chevron-right'),
              () => {
                if (!reel.answerMail(m, i)) {
                  readMailbox()
                  reel.toast('近况已变，请重新查看')
                  return
                }
                const r = reel.g.result
                reel.paint(reel.application.settle())
                reel.modal(
                  '回信已寄出',
                  '<div class="note"><b>' +
                    r.t +
                    '</b><p>' +
                    r.b +
                    '</p></div>' +
                    resultTags(r) +
                    reasonBlock(r) +
                    reel.hr +
                    '<div class="row">' +
                    reel.chip('回到生活', reel.closePanel, true) +
                    reel.chip('查看往来', readMailbox) +
                    reel.chip('人物小传', () => reel.profile(p.id)) +
                    '</div>',
                  'mail',
                  'small',
                )
              },
              'option gameKey',
              !!reel.blocked(c),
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
        reel.L(t, (/压力|负债/.test(t) ? t.includes('+') : t.includes('−')) ? 'minusTag' : 'green'),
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
    let pending = reel.g.mail.find((m) => m.due <= reel.stamp() + 1 && !m.warned)
    if (!pending) return false
    let p = reel.g.people[pending.id]
    reel.modal(
      '还有一件约定',
      '<p>' +
        p.name +
        ' · ' +
        reel.mailInfo[pending.type][0] +
        '，' +
        (pending.due <= reel.stamp() ? '本月' : '下月') +
        '到期。继续快进可能错过。</p><div class="row">' +
        reel.chip('立即回复', () => readLetter(pending), true) +
        reel.chip('稍后处理', () => {
          pending.warned = true
          reel.save()
          reel.closePanel()
        }) +
        '</div>',
      'mail',
      'tiny',
    )
    return true
  }
  function clinic() {
    let d = reel.g.condition
    let s =
      '<div class="fundhead"><section><small>当前健康</small><b>' +
      reel.R(reel.g.hp) +
      ' / 100</b></section><section><small>压力</small><b>' +
      reel.R(reel.g.stress) +
      '</b></section><section><small>长期影响</small><b>' +
      reel.g.scars.length +
      ' 项</b></section></div>'
    s += d
      ? reel.item(
          d.name,
          d.waiting
            ? '请在主画面选择治疗方案'
            : '疗程还剩 ' +
                d.months +
                ' 个月 · 每月 ' +
                reel.yuan(d.fee) +
                (d.leave ? ' · 休养 ' + d.leave + ' 个月' : ''),
          reel.chip('查看日程', reel.closePanel),
        )
      : '<p>目前没有治疗安排。锻炼、劳逸平衡和尽早就医能降低部分风险。</p>'
    if (reel.g.a >= 18)
      s += reel.item(
        '补充医疗保障',
        '每月 ¥180 · 累计分担 ' + reel.yuan(reel.g.claims) + '。只对新发病情生效。',
        reel.chip(
          reel.g.insurance ? '停止续保' : '加入保障',
          () =>
            reel.reform(() => {
              reel.g.insurance = 1 - reel.g.insurance
              reel.g.coverage = 180 * reel.g.insurance
            }, clinic),
          !reel.g.insurance,
        ),
      )
    s += reel.g.scars
      .map((scar) =>
        reel.item(
          scar,
          '持续照护。适配设备能改善工作和生活。',
          reel.chip(
            '康复训练',
            () => reel.act('康复训练', { hp: 8, stress: -8 }, '重建生活节奏', 15, clinic),
            false,
            reel.g.energy < 15,
          ),
        ),
      )
      .join('')
    s +=
      reel.item(
        '社区体检',
        '本年度健康筛查 · 精力 10',
        reel.chip(
          reel.g.screened === reel.year() ? '已完成' : '预约体检',
          () => {
            reel.g.screened = reel.year()
            reel.act('社区体检', { hp: 5, safe: 6 }, '安排规律休息', 10, clinic)
          },
          false,
          reel.g.screened === reel.year() || reel.g.energy < 10,
        ),
      ) +
      '<h3>诊疗记录</h3>' +
      reel.g.records
        .slice()
        .reverse()
        .map(([t, b]) => reel.item(t, b))
        .join('')
    reel.modal('健康档案', s, 'heart-pulse', 'small', () => reel.panel('self'))
  }
  function personalExtra(p) {
    return (
      '<div class="row spread"><small>人情 ' +
      reel.sign(p.favors || 0) +
      ' · 分歧 ' +
      (p.clash || 0) +
      ' · 健康 ' +
      reel.R(p.vital ?? 80) +
      (p.loan ? ' · 待还 ' + reel.yuan(p.loan) : '') +
      '</small>' +
      (!p.gone
        ? reel.chip(
            p.star ? '★ 星标' : '设为星标',
            () =>
              reel.reform(
                () => (p.star = !p.star),
                () => reel.profile(p.id),
              ),
            p.star,
          )
        : '') +
      '</div>' +
      (p.link != null
        ? reel.item(
            '共同认识 · ' + reel.g.people[p.link].name,
            '',
            reel.chip('拜访', () => reel.profile(p.link)),
          )
        : '') +
      (p.kid
        ? reel.item(
            '成长足迹',
            '兴趣 ' +
              reel.industry(p.trade) +
              ' · 学习 ' +
              reel.R(p.study) +
              ' · 储蓄 ' +
              reel.yuan(p.savings) +
              (p.desc ? ' · 已有孩子' : ''),
          )
        : '') +
      (p.id === reel.g.spouse
        ? reel.item(
            '家庭财务',
            reel.g.flags.shared ? '离婚时分配婚后新增现金' : '各自管理现金',
            reel.chip('调整', () =>
              reel.reform(
                () => {
                  reel.g.flags.shared = !reel.g.flags.shared
                  reel.g.premarital = reel.g.cash
                },
                () => reel.profile(p.id),
              ),
            ),
          )
        : '')
    )
  }
  function familyDesk() {
    let w = reel.g.willPlan,
      kids = reel.children(),
      p = reel.g.people[reel.g.spouse],
      able = reel.g.done || reel.g.retired
    const set = (field, x) => reel.reform(() => (w[field] = x), familyDesk)
    let s =
      '<div class="fundhead"><section><small>第 ' +
      reel.g.generation +
      ' 代 · ' +
      reel.g.born +
      ' 年出生</small><b>' +
      reel.g.name +
      '　' +
      reel.g.a +
      ' 岁</b></section><section><small>家庭净资产</small><b>' +
      reel.yuan(reel.total()) +
      '</b></section></div>'
    if (reel.g.ancestors.length)
      s +=
        '<h3>家族放映册</h3>' +
        reel.g.ancestors
          .map((x) =>
            reel.item(
              x.name + '　' + x.born + ' — ' + x.when,
              x.cause + ' · 留下 ' + reel.yuan(x.part),
            ),
          )
          .join('')
    if (!reel.g.done && reel.g.a >= 22 && kids.length < 3) {
      const offer = (t, k, off = false) =>
        reel.chip(
          t,
          () =>
            reel.confirmIt(
              t + '？',
              '需要 20 精力，抚育费用按月支付，孩子会做自己的决定。',
              () => reel.reform(() => reel.welcome(p, k), familyDesk),
              familyDesk,
            ),
          false,
          off || reel.g.energy < 20,
        )
      s +=
        '<div class="wrap">' +
        (p
          ? offer(
              '共同抚育',
              '出生',
              reel.g.a > 51 ||
                p.offset + reel.g.a < 22 ||
                p.offset + reel.g.a > 54 ||
                reel.close(p) < 68 ||
                kids.some((x) => x.offset + reel.g.a < 2) ||
                (reel.year() < 2016 && kids.length >= 1) ||
                (reel.year() < 2021 && kids.length >= 2),
            )
          : '') +
        offer('申请收养', '收养') +
        (p && reel.g.flags.remarried ? offer('接来继子女', '重组家庭') : '') +
        '</div><small>共同抚育需伴侣亲近度达到 68，双方满 22 岁，最小的孩子满 2 岁。家庭可照料三位子女。</small>'
    }
    if (!reel.g.done && reel.g.a >= 45 && !reel.g.retired && reel.total() >= 1500000)
      s += reel.item(
        '提前退休',
        '保留现有资产，退休后可提前交棒。',
        reel.chip('退休', () =>
          reel.confirmIt(
            '提前退休？',
            '工资结算将改为退休金。',
            () =>
              reel.reform(() => {
                reel.retire()
                reel.g.flags.earlyRetire = true
              }, familyDesk),
            familyDesk,
          ),
        ),
      )
    s +=
      '<h3>子女与传承</h3><p>退休后交棒可安排净资产的四分之一。离世后先扣负债，保留伴侣应得份额，再分配公益款与遗产。指定接班人优先以企业权益抵扣份额。采用简化游戏规则。</p>'
    if (!reel.g.done)
      s +=
        '<div class="wrap">' +
        reel.chip('平均分配', () => set('split', 'equal'), w.split === 'equal') +
        reel.chip('接班人优先', () => set('split', 'prefer'), w.split === 'prefer') +
        [0, 10, 50]
          .map((n) => reel.chip('公益 ' + n + '%', () => set('charity', n), w.charity === n))
          .join('') +
        '</div>'
    s +=
      kids
        .map((c) =>
          reel.item(
            c.name +
              ' · ' +
              (reel.g.a + c.offset) +
              ' 岁' +
              (c.id === w.heir ? ' · 指定接班人' : ''),
            c.career + '　可分配 ' + reel.yuan(reel.settlement(c).part),
            (!reel.g.done ? reel.chip('指定', () => set('heir', c.id)) : '') +
              reel.chip(
                '接班',
                () =>
                  reel.confirmIt(
                    '跟随' + c.name + '继续？',
                    '年份保持 ' + reel.year() + ' 年，保留原人生并另选存档。',
                    () =>
                      reel.slotPicker((j) => {
                        if (reel.inherit(c.id)) {
                          reel.slot = j
                          reel.paint(reel.application.settle())
                        }
                      }),
                    familyDesk,
                  ),
                true,
                !able || reel.g.a + c.offset < 18,
              ),
          ),
        )
        .join('') ||
      '<div class="note">目前没有可以接班的子女。单身与不育儿也有完整的人生结局。</div>'
    reel.modal('家庭与传承', s, 'users', '', reel.g.done ? reel.closePanel : reel.people)
  }
  function collections() {
    let book = reel.meta.book || {}
    reel.modal(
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
              v.map((x) => reel.L(x)).join('') +
              '</div></details>',
          )
          .join('') +
        '<h3>记忆碎片</h3><div class="wrap">' +
        reel.relics
          .slice(1, reel.meta.xp ? Math.min(8, 4 + Math.floor(reel.meta.xp / 2)) : 1)
          .map((x) => reel.L(x))
          .join('') +
        '</div>',
      'library',
      'small',
      reel.library,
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
      reel.yuan(s.peak) +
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
    if (!s || s.tag === 'health' || s.back || reel.g.a < 15 || (!s.node && !s.pivot)) return ''
    return reel.B(reel.I('calendar-range', 17) + ' 先作准备 · 限三个月', prepare, 'prepare')
  }
  function prepare() {
    let s = reel.g.story
    if (!s || s.back) return
    const useful = s.choices.find((x) => x.e.risk || x.e.cash < 0)
    const n = reel.g.people
      .filter(
        (p) => !p.gone && p.at <= reel.g.a && p.id >= 2 && p.offset + reel.g.a >= 18 && !p.kid,
      )
      .sort((a, b) => reel.close(b) - reel.close(a))[0]
    const stage = (type) => {
      s.back = true
      s.original = reel.stamp()
      if (type === 'consult' && n) {
        s.coach = n.id
        reel.remember(n, '为「' + s.t + '」出主意', 5)
        reel.g.energy -= 10
      }
      reel.defer(3, { story: s, returning: true })
      reel.g.story = null
      reel.g.result = {
        t: '留出三个月',
        story: s.t,
        b:
          '「' +
          s.t +
          '」将在 ' +
          Math.floor((reel.stamp() + 3) / 12) +
          ' 年 ' +
          (((reel.stamp() + 3) % 12) + 1) +
          ' 月回来。你可以先筹钱、练习或调整计划。',
        fx: [],
      }
      reel.log(s.t, '申请了三个月准备时间。')
      reel.paint(reel.application.settle())
    }
    reel.modal(
      '给自己一点时间',
      '<p>本次决定只可以暂缓一次。原有选择将保留，返回时按当时的能力与资金判断。</p>' +
        reel.item(
          '先筹钱或调整计划',
          '三个月后重新考虑',
          reel.chip('暂缓决定', () => stage('wait'), true),
        ) +
        (n && useful?.e.risk
          ? reel.item(
              '请教' + n.name,
              '10 精力 · 朋友的建议会提高这次的把握',
              reel.chip(
                '约个时间',
                () => stage('consult'),
                false,
                reel.g.energy < 10 || reel.close(n) < 28,
              ),
            )
          : '') +
        (reel.g.a >= 18
          ? reel.item('先看看手里的钱', '可立即卖出流动资产', reel.chip('投资组合', reel.funds))
          : '') +
        reel.item('我想现在决定', '不改变日程', reel.chip('回到当前事件', reel.closePanel)),
      'calendar-days',
      'small',
    )
  }
  Object.assign(reel, {
    dangerNames,
    screenRules,
    controls,
    readMailbox,
    readLetter,
    resultTags,
    reasonBlock,
    nextAlert,
    clinic,
    personalExtra,
    familyDesk,
    collections,
    bio,
    pendingOptions,
    prepare,
  })
}
