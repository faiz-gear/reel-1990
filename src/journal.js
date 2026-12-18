import Inbox from './components/Inbox.vue'
import Letter from './components/Letter.vue'
import Clinic from './components/Clinic.vue'
import Arrangements from './components/Arrangements.vue'
export default function installJournal(reel) {
  const dangerNames = ['岁月静好', '真实人生', '命运无常']
  function commit(operation, view) {
    const result = reel.application.dispatch(operation)
    if (!result.applied) return reel.toast(result.reason)
    view()
    if (result.alerts.length) reel.toast(result.alerts.join(' · '))
  }
  function controls() {
    reel.componentDialog(
      '人生安排',
      Arrangements,
      {
        danger: dangerNames[reel.g.danger],
        free: !!reel.g.free,
        presets: reel.presets3.map((p) => p.label),
        approach: reel.g.approach,
        rules: reel.g.rules,
        onChange: (op) => commit(op, controls),
      },
      'sliders-horizontal',
      'small',
    )
  }
  function readMailbox() {
    const { g } = reel.application.progress()
    reel.componentDialog(
      '近况与来信',
      Inbox,
      {
        g,
        info: reel.mailInfo,
        models: g.people.map((p) => reel.modelId(p)),
        stamp: reel.stamp(),
        onProfile: reel.profile,
        onReply: readLetter,
        onArchive: () => commit({ type: 'archive' }, readMailbox),
      },
      'mail',
      'small',
    )
  }
  function readLetter(mail) {
    const person = reel.application.progress().g.people[mail.id]
    const story = reel.letterStory(mail)
    const props = {
      person,
      model: reel.modelId(person),
      bond: reel.bond(person),
      onProfile: () => reel.profile(mail.id),
      onInbox: readMailbox,
      onClose: reel.closePanel,
    }
    reel.componentDialog(
      story.t,
      Letter,
      {
        ...props,
        letter: {
          text: story.b,
          choices: story.choices.map((c) => ({
            label: c.l,
            reason: reel.blocked(c),
            hint: reel.optionHint(story, c),
          })),
        },
        onReply(index) {
          const result = reel.application.dispatch({ type: 'reply', mail, index })
          if (!result.applied) {
            readMailbox()
            return reel.toast(result.reason)
          }
          reel.paint(result.alerts)
          reel.componentDialog(
            '回信已寄出',
            Letter,
            { ...props, result: result.progress.g.result },
            'mail',
            'small',
          )
        },
      },
      'mail',
      'small',
      readMailbox,
    )
  }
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
          commit({ type: 'postponeMail', mail: pending }, reel.closePanel)
        }) +
        '</div>',
      'mail',
      'tiny',
    )
    return true
  }
  function clinic() {
    reel.componentDialog(
      '健康档案',
      Clinic,
      {
        g: reel.application.progress().g,
        money: reel.yuan,
        onChange: (op) => commit(op, clinic),
        onClose: reel.closePanel,
      },
      'heart-pulse',
      'small',
      () => reel.panel('self'),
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
              v.map((x) => reel.L(k === '故事' ? reel.storyTitle(x) : x)).join('') +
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
    controls,
    readMailbox,
    readLetter,
    nextAlert,
    clinic,
    familyDesk,
    collections,
    bio,
    prepare,
  })
}
