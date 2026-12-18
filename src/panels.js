import Assets from './components/Assets.vue'
import Career from './components/Career.vue'
import Assessment from './components/Assessment.vue'
export default function installPanels(reel) {
  const bar = (n, c = '') =>
    '<div class="bar ' + c + '"><i style="width:' + reel.clamp(n) + '%"></i></div>'
  function item(t, b, ctrl = '', icon = '') {
    return (
      '<div class="item">' +
      (icon ? (reel.ART['obj_' + icon] ? reel.propPic(icon, 48) : reel.I(icon)) : '') +
      '<div class="fill"><b>' +
      t +
      '</b><small>' +
      b +
      '</small></div>' +
      ctrl +
      '</div>'
    )
  }
  function tabs(pairs, n) {
    return (
      '<div class="tabs">' +
      pairs.map(([p, t]) => reel.B(t, () => panel(p), n === p ? 'on' : '')).join('') +
      '</div>'
    )
  }
  function panel(n) {
    if (n === 'clinic') return reel.clinic()
    if (n === 'family') return reel.familyDesk()
    if (n === 'map') return reel.cityMap()
    if (n === 'controls') return reel.controls()
    if (n === 'letters') return reel.readMailbox()
    if (n === 'library') return reel.library()
    let s,
      h = reel.g.a,
      k = reel.g.focus

    if (n === 'self' || n === 'skills') {
      s = tabs(
        [
          ['self', '人物档案'],
          ['skills', '专业技能'],
          ['clinic', '健康档案'],
          ['controls', '人生安排'],
        ],
        n,
      )
      if (n === 'self') {
        s +=
          reel.profileStats() +
          '<h3>性格与身份</h3><div class="wrap">' +
          [
            reel.headline(),
            ...(reel.g.spouse >= 0 ? ['已婚'] : []),
            ...(reel.g.people.some((p) => p.kid) ? ['为人父母'] : []),
            ...(reel.g.biz ? [reel.stores[reel.g.biz.kind][0] + '主理人'] : []),
            ...reel.g.medals,
          ]
            .map((x) => reel.L(x))
            .join('') +
          '</div>'
      } else {
        s +=
          '<p>点击任意方向设为当前专长。专业经验越高，越有机会胜任高级职位。当前专长每月随计划练习。</p><div class="grid2">' +
          reel.jobs
            .map((j, i) => {
              let x = reel.g.skills[i],
                r = reel.rank(x)
              return reel.B(
                '<div class="row spread"><b>' +
                  j[0] +
                  ' Lv.' +
                  r +
                  '</b>' +
                  reel.L(i === k ? '主修' : j[6].split('|')[r - 1]) +
                  '</div>' +
                  bar(
                    r === 7
                      ? 100
                      : ((x - reel.ranks[r - 1]) / (reel.ranks[r] - reel.ranks[r - 1])) * 100,
                  ) +
                  '<small>' +
                  reel.R(x) +
                  ' 点　' +
                  (r === 7
                    ? '已经精通'
                    : '下一级 ' + j[6].split('|')[r] + ' · 需 ' + reel.ranks[r] + ' 点') +
                  '</small>',
                () => {
                  const result = reel.application.dispatch({
                    type: 'plan',
                    parts: reel.g.plan,
                    focus: i,
                  })
                  if (!result.applied) return reel.toast(result.reason)
                  panel('skills')
                  reel.toast(['专长改为' + reel.industry(i), ...result.alerts].join(' · '))
                },
                'tile ' + (i === k ? 'selected' : ''),
              )
            })
            .join('') +
          '</div>'
      }
      return reel.modal('我的成长', s, 'user-round')
    }
    if (n === 'plan') return reel.planView()
    if (n === 'log') return reel.notebook()
    if (n === 'people') return reel.people()
    if (n === 'invest') return reel.portfolio()
    if (n === 'job' || n === 'projects') return careerPanel(n)
    if (['biz', 'group'].includes(n)) return reel.businessPanel(n)
    if (['city', 'shop', 'asset', 'life'].includes(n)) {
      const child = n === 'asset' && h < 18
      const city = n === 'city'
      return reel.componentDialog(
        city ? '换座城市' : child ? '我的存钱罐' : '家庭账本',
        Assets,
        {
          g: reel.application.progress().g,
          accounts: reel.application.accounts(),
          view: n,
          items: reel.items,
          lifestyles: reel.lifestyles,
          onAction: confirmAction(n),
          onOpen: panel,
          onVisit: (scene) => reel.visitScene(scene),
        },
        city ? 'map-pin' : 'wallet',
        city || child ? 'small' : '',
      )
    }
  }
  function confirmAction(view) {
    return (op, title, details) => {
      const run = () => {
        const result = reel.application.dispatch(op)
        if (!result.applied) return reel.toast(result.reason)
        const back = {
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
        }[op.type]
        if (op.type === 'job' && op.index === -1) panel('job')
        else if (back) panel(back)
        else reel.paint()
        const msg = {
          job: op.index === -1 ? '离开了原单位' : '入职成功',
          promote: '晋升成功',
          store: '开业 · 生活计划已为副业留出时间',
          manage: '经营安排已更改',
          branch: '已签约',
          sellStore: '已转让，经验保留',
          retire: '开始退休生活',
          plan: '已选专长',
          repay: '提前还款已入账',
        }[op.type]
        const feedback = [msg, ...result.alerts].filter(Boolean)
        if (feedback.length) reel.toast(feedback.join(' · '))
      }
      if (title) reel.confirmIt(title, details, run, () => panel(view))
      else run()
    }
  }
  function careerPanel(view, choice) {
    const { g } = reel.application.progress(),
      degree = g.story?.choices[choice]?.e.edu
    reel.componentDialog(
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
        onMajor: (field) => reel.pickStory(choice, field, g.story.ref),
        onSpecialize: (focus) => confirmAction(view)({ type: 'plan', parts: g.plan, focus }),
      },
      degree ? 'book-open' : 'briefcase-business',
      g.a < 18 ? 'big' : '',
    )
    if (degree) reel.$('.confirmMajor').focus({ preventScroll: true })
  }
  function chooseMajor(index) {
    careerPanel('job', index)
  }
  function jobExam(i) {
    const rule = reel.entryRule(i)
    if (!rule.needsTest || rule.missing.length || rule.current) return panel('job')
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
    reel.componentDialog(
      reel.industry(i) + ' · ' + rule.test,
      Assessment,
      {
        question,
        answers,
        order: reel.shuffle([0, 1, 2], Math.random()),
        energy: reel.g.energy,
        onAnswer(answer) {
          confirmAction('job')({ type: 'exam', index: i, answer })
          if (answer !== 0) reel.toast('参考答案 · ' + answers[0])
        },
      },
      'briefcase-business',
      'small',
      () => panel('job'),
    )
  }
  Object.assign(reel, { bar, item, panel, confirmAction, chooseMajor })
}
