import type { Operation } from './core/application'
import Personal from './components/Personal.vue'
import type { Reel } from './screens'
import Assets from './components/Assets.vue'
import Career from './components/Career.vue'
import Assessment from './components/Assessment.vue'
export default function installPanels(reel: Reel) {
  function panel(n: string): void {
    if (n === 'clinic') return reel.journal.clinic()
    if (n === 'family') return reel.journal.familyDesk()
    if (n === 'map') return reel.district.cityMap()
    if (n === 'controls') return reel.journal.controls()
    if (n === 'letters') return reel.journal.readMailbox()
    if (n === 'library') return reel.end.library()
    const h = reel.g.a
    if (n === 'self' || n === 'skills')
      return reel.ui.componentDialog(
        '我的成长',
        Personal,
        {
          g: reel.g,
          model: reel.render.modelId(reel.g),
          tab: n,
          view: reel.application.view,
          onOpen: panel,
          onFocus(focus: number) {
            const result = reel.application.dispatch({ type: 'plan', parts: reel.g.plan, focus })
            if (!result.applied) return reel.ui.toast(result.reason)
            panel('skills')
            reel.ui.toast(['专长改为' + reel.industry(focus), ...result.alerts].join(' · '))
          },
        },
        'user-round',
      )
    if (n === 'plan') return reel.studio.planView()
    if (n === 'log') return reel.studio.notebook()
    if (n === 'people') return reel.end.people()
    if (n === 'invest') return reel.exchange.portfolio()
    if (n === 'job' || n === 'projects') return careerPanel(n)
    if (['biz', 'group'].includes(n)) return reel.exchange.businessPanel(n)
    if (['city', 'shop', 'asset', 'life'].includes(n)) {
      const child = n === 'asset' && h < 18
      const city = n === 'city'
      return reel.ui.componentDialog(
        city ? '换座城市' : child ? '我的存钱罐' : '家庭账本',
        Assets,
        {
          g: reel.g,
          accounts: reel.application.accounts(),
          view: n,
          items: reel.items,
          lifestyles: reel.lifestyles,
          onAction: confirmAction(n),
          onOpen: panel,
          onVisit: (scene: string) => reel.district.visitScene(scene),
        },
        city ? 'map-pin' : 'wallet',
        city || child ? 'small' : '',
      )
    }
  }
  function confirmAction(view: string) {
    return (op: Operation, title?: string, details = '') => {
      const run = () => {
        const result = reel.application.dispatch(op)
        if (!result.applied) return reel.ui.toast(result.reason)
        const back: Partial<Record<Operation['type'], string>> = {
          store: 'biz',
          manage: 'biz',
          holding: 'group',
          branch: 'group',
          housing: 'asset',
          repay: 'asset',
          work: 'job',
          promote: 'job',
          project: 'projects',
          exam: 'job',
        }
        if (op.type === 'job' && op.index === -1) panel('job')
        else if (back[op.type]) panel(back[op.type]!)
        else reel.play.paint()
        const msg: Partial<Record<Operation['type'], string>> = {
          job: op.type === 'job' && op.index === -1 ? '离开了原单位' : '入职成功',
          promote: '晋升成功',
          store: '开业 · 生活计划已为副业留出时间',
          manage: '经营安排已更改',
          branch: '已签约',
          sellStore: '已转让，经验保留',
          retire: '开始退休生活',
          plan: '已选专长',
          repay: '提前还款已入账',
        }
        const feedback = [msg[op.type], ...result.alerts].filter(Boolean)
        if (feedback.length) reel.ui.toast(feedback.join(' · '))
      }
      if (title) reel.ui.confirmIt(title, details, run, () => panel(view))
      else run()
    }
  }
  function careerPanel(view: string, choice = -1) {
    const g = reel.g,
      degree = g.story?.choices[choice]?.e.edu
    reel.ui.componentDialog(
      degree ? '填报专业' : g.a < 18 ? '长大以后' : '事业与经营',
      Career,
      {
        g,
        view,
        degree,
        career: reel.application.career(),
        tracks: reel.tracks,
        onAction: confirmAction(view),
        onOpen: panel,
        onExam: jobExam,
        onMajor: (field: number) => reel.play.pickStory(choice, field, g.story?.ref),
        onSpecialize: (focus: number) =>
          confirmAction(view)({ type: 'plan', parts: g.plan, focus }),
      },
      degree ? 'book-open' : 'briefcase-business',
      g.a < 18 ? 'big' : '',
    )
    if (degree) reel.ui.$('.confirmMajor')?.focus({ preventScroll: true })
  }
  function chooseMajor(index: number) {
    careerPanel('job', index)
  }
  function jobExam(i: number) {
    const rule = reel.entryRule(i)
    if (!rule.test || !rule.needsTest || rule.missing.length || rule.current) return panel('job')
    const qty = 10 + Math.floor(Math.random() * 20),
      price = 5 + Math.floor(Math.random() * 9)
    const questions = {
      试讲: [
        '孩子把 1/3 和 1/4 相加，写成了 2/7。怎样让他亲手发现问题？',
        ['拿等大的纸折出同样大小的小份，再合并', '再抄十遍答案', '换成分母更大的例题，照样相加'],
      ],
      招录笔试: [
        '老楼加装电梯，高低楼层的住户有分歧。第一次居民会上你会怎么做？',
        [
          '逐户记录顾虑，安排现场勘察和方案协商',
          '口头承诺费用一律免除',
          '只听出资最多的一家的意见',
        ],
      ],
      账务实操: [
        '仓库进货 ' + qty + ' 件，单价 ' + price + ' 元。已付 30 元定金抵货款，尾款还要付多少？',
        [reel.yuan(qty * price - 30), reel.yuan(qty * price), reel.yuan(qty * price + 30)],
      ],
    }
    const [question, answers] = questions[rule.test]
    reel.ui.componentDialog(
      reel.industry(i) + ' · ' + rule.test,
      Assessment,
      {
        question,
        answers,
        order: reel.shuffle([0, 1, 2], Math.random()),
        energy: reel.g.energy,
        onAnswer(answer: number) {
          confirmAction('job')({ type: 'exam', index: i, answer })
          if (answer !== 0) reel.ui.toast('参考答案 · ' + answers[0])
        },
      },
      'briefcase-business',
      'small',
      () => panel('job'),
    )
  }
  return { panel, confirmAction, chooseMajor }
}
