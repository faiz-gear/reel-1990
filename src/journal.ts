import Collections from './components/Collections.vue'
import type { Operation } from './core/application'
import type { Mail } from './core/model'
import type { Reel } from './screens'
import Family from './components/Family.vue'
import Inbox from './components/Inbox.vue'
import Letter from './components/Letter.vue'
import Clinic from './components/Clinic.vue'
import Arrangements from './components/Arrangements.vue'
export default function installJournal(reel: Reel) {
  const dangerNames = ['岁月静好', '真实人生', '命运无常']
  function commit(operation: Operation, view: () => void) {
    const result = reel.application.dispatch(operation)
    if (!result.applied) return reel.ui.toast(result.reason)
    view()
    if (result.alerts.length) reel.ui.toast(result.alerts.join(' · '))
  }
  function controls() {
    reel.ui.componentDialog(
      '人生安排',
      Arrangements,
      {
        danger: dangerNames[reel.g.danger],
        free: !!reel.g.free,
        presets: reel.presets3.map((p) => p.label),
        approach: reel.g.approach,
        rules: reel.g.rules,
        onChange: (op: Operation) => commit(op, controls),
      },
      'sliders-horizontal',
      'small',
    )
  }
  function readMailbox() {
    const g = reel.g
    reel.ui.componentDialog(
      '近况与来信',
      Inbox,
      {
        g,
        info: reel.mailInfo,
        models: g.people.map((p) => reel.render.modelId(p)),
        stamp: reel.stamp(),
        onProfile: reel.end.profile,
        onReply: readLetter,
        onArchive: () => commit({ type: 'archive' }, readMailbox),
      },
      'mail',
      'small',
    )
  }
  function readLetter(mail: Mail) {
    const person = reel.g.people[mail.id]
    const story = reel.letterStory(mail)
    const props = {
      person,
      model: reel.render.modelId(person),
      bond: reel.bond(person),
      onProfile: () => reel.end.profile(mail.id),
      onInbox: readMailbox,
      onClose: reel.ui.closePanel,
    }
    reel.ui.componentDialog(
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
        onReply(index: number) {
          const result = reel.application.dispatch({ type: 'reply', mail, index })
          if (!result.applied) {
            readMailbox()
            return reel.ui.toast(result.reason)
          }
          reel.play.paint(result.alerts)
          reel.ui.componentDialog(
            '回信已寄出',
            Letter,
            { ...props, result: result.progress.g!.result },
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
    const pending = reel.g.mail.find((m) => m.due <= reel.stamp() + 1 && !m.warned)
    if (!pending) return false
    const p = reel.g.people[pending.id]
    reel.ui.actions(
      '还有一件约定',
      p.name +
        ' · ' +
        reel.mailInfo[pending.type][0] +
        '，' +
        (pending.due <= reel.stamp() ? '本月' : '下月') +
        '到期。继续快进可能错过。',
      [
        { label: '立即回复', primary: true, run: () => readLetter(pending) },
        {
          label: '稍后处理',
          run: () => commit({ type: 'postponeMail', mail: pending }, reel.ui.closePanel),
        },
      ],
      'mail',
      'row',
    )
    return true
  }
  function clinic() {
    reel.ui.componentDialog(
      '健康档案',
      Clinic,
      {
        g: reel.g,
        money: reel.yuan,
        onChange: (op: Operation) => commit(op, clinic),
        onClose: reel.ui.closePanel,
      },
      'heart-pulse',
      'small',
      () => reel.panels.panel('self'),
    )
  }
  function familyDesk() {
    const g = reel.g
    reel.ui.componentDialog(
      '家庭与传承',
      Family,
      {
        g,
        family: reel.application.family(),
        onAction(op: Operation, title?: string, description = '') {
          const run = () => commit(op, familyDesk)
          if (title) reel.ui.confirmIt(title, description, run, familyDesk)
          else run()
        },
        onInherit(id: number) {
          reel.ui.confirmIt(
            '跟随' + g.people[id].name + '继续？',
            '年份保持 ' + reel.year() + ' 年 ' + (g.m + 1) + ' 月，保留原人生并另选存档。',
            () => {
              reel.end.slotPicker((slot, overwrite) => {
                const result = reel.application.dispatch({ type: 'inherit', slot, id, overwrite })
                if (!result.applied) return reel.ui.toast(result.reason)
                reel.play.paint(result.alerts)
              }, true)
            },
            familyDesk,
          )
        },
      },
      'users',
      '',
      g.done ? reel.ui.closePanel : reel.end.people,
    )
  }
  function collections() {
    const { xp, book = {} } = reel.meta
    reel.ui.componentDialog(
      '命运收藏',
      Collections,
      {
        book: Object.entries(book).map(([k, v]) => [k, k === '故事' ? v.map(reel.storyTitle) : v]),
        relics: reel.relics.slice(1, xp ? Math.min(8, 4 + Math.floor(xp / 2)) : 1),
      },
      'library',
      'small',
      reel.end.library,
    )
  }
  function prepare() {
    const s = reel.g.story
    if (!s || s.back) return
    const coach = reel.application.coach()
    function stage(consult = false) {
      const result = reel.application.dispatch({ type: 'prepare', ref: s!.ref, consult })
      if (!result.applied) return reel.ui.toast(result.reason)
      reel.play.paint(result.alerts)
    }
    reel.ui.actions(
      '给自己一点时间',
      '本次决定只可以暂缓一次。原有选择将保留，返回时按当时的能力与资金判断。',
      [
        {
          title: '先筹钱或调整计划',
          hint: '三个月后重新考虑',
          label: '暂缓决定',
          primary: true,
          run: () => stage(),
        },
        ...(coach
          ? [
              {
                title: '请教' + coach.name,
                hint: '10 精力 · 朋友的建议会提高这次的把握',
                label: '约个时间',
                disabled: !coach.available,
                run: () => stage(true),
              },
            ]
          : []),
        ...(reel.g.a >= 18
          ? [
              {
                title: '先看看手里的钱',
                hint: '可立即卖出流动资产',
                label: '投资组合',
                run: reel.exchange.funds,
              },
            ]
          : []),
        {
          title: '我想现在决定',
          hint: '不改变日程',
          label: '回到当前事件',
          run: reel.ui.closePanel,
        },
      ],
      'calendar-days',
      '',
      'small',
    )
  }
  return {
    dangerNames,
    controls,
    readMailbox,
    readLetter,
    nextAlert,
    clinic,
    familyDesk,
    collections,
    prepare,
  }
}
