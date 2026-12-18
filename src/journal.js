import Family from './components/Family.vue'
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
    const { g } = reel.application.progress()
    reel.componentDialog(
      '家庭与传承',
      Family,
      {
        g,
        family: reel.application.family(),
        onAction(op, title, description) {
          const run = () => commit(op, familyDesk)
          if (title) reel.confirmIt(title, description, run, familyDesk)
          else run()
        },
        onInherit(id) {
          reel.confirmIt(
            '跟随' + g.people[id].name + '继续？',
            '年份保持 ' + reel.year() + ' 年 ' + (g.m + 1) + ' 月，保留原人生并另选存档。',
            () => {
              reel.slotPicker((slot, overwrite) => {
                const result = reel.application.dispatch({ type: 'inherit', slot, id, overwrite })
                if (!result.applied) return reel.toast(result.reason)
                reel.paint(result.alerts)
              }, true)
            },
            familyDesk,
          )
        },
      },
      'users',
      '',
      g.done ? reel.closePanel : reel.people,
    )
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
    prepare,
  })
}
