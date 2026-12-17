export default function installPlay(reel) {
  let showLabels = true
  let night = false
  const features = {
    yard: [
      ['hammer', '小车间', 21, 44, 'repair'],
      ['bike', '学骑车', 63, 49, 'sport'],
      ['users', '找发小', 79, 38, 'meet'],
      ['gamepad-2', '拍画片', 40, 36, 'game'],
    ],
    farm: [
      ['sprout', '麦田', 77, 25, 'plant'],
      ['utensils', '家里厨房', 26, 36, 'meal'],
      ['bike', '村口转转', 69, 46, 'sport'],
      ['gamepad-2', '拍画片', 49, 40, 'game'],
    ],
    shop: [
      ['utensils', '学道菜', 21, 36, 'meal'],
      ['store', '柜台', 51, 36, 'biz'],
      ['coins', '柜台找零', 82, 42, 'game'],
      ['clipboard-list', '蒸笼拼单', 65, 55, 'orders'],
      ['coins', '帮忙', 33, 51, 'help'],
    ],
    dorm: [
      ['bed', '午睡', 23, 34, 'sleep'],
      ['users', '找室友', 55, 28, 'meet'],
      ['monitor', '练专长', 82, 43, 'study'],
      ['activity', '踢球', 66, 47, 'sport'],
      ['puzzle', '机房接线', 39, 51, 'circuit'],
    ],
    home: [
      ['tv', '看电视', 14, 40, 'tv'],
      ['book-open', '书桌', 51, 31, 'study'],
      ['images', '老相册', 84, 24, 'photo'],
      ['sofa', '歇一歇', 80, 50, 'sleep'],
      ['camera', '相册找对子', 34, 50, 'pairs'],
    ],
    modern: [
      ['coffee', '家常饭', 16, 44, 'meal'],
      ['sofa', '歇一歇', 40, 39, 'sleep'],
      ['tv', '看电视', 66, 30, 'tv'],
      ['monitor', '书桌', 88, 40, 'study'],
      ['camera', '相册找对子', 54, 53, 'pairs'],
    ],
    school: [
      ['book-open', '课桌', 30, 41, 'study'],
      ['library', '图书角', 52, 23, 'library'],
      ['puzzle', '黑板挑战', 74, 32, 'game'],
      ['monitor', '机房接线', 48, 53, 'circuit'],
      ['activity', '去运动', 85, 54, 'sport'],
    ],
    street: [
      ['shopping-bag', '小卖部', 24, 41, 'buy'],
      ['bike', '转一圈', 51, 49, 'sport'],
      ['users', '找朋友', 75, 30, 'meet'],
      ['gamepad-2', '街头挑战', 87, 49, 'game'],
    ],
    city: [
      ['building-2', '办公楼', 19, 27, 'job'],
      ['utensils', '餐馆', 71, 24, 'meal'],
      ['trees', '公园散步', 23, 70, 'sport'],
      ['map-pin', '去外地', 82, 60, 'travel'],
      ['bus', '末班车换乘', 43, 49, 'route'],
    ],
    office: [
      ['monitor', '做项目', 26, 40, 'project'],
      ['briefcase-business', '事业', 48, 35, 'job'],
      ['puzzle', '日程挑战', 75, 33, 'game'],
      ['monitor', '机房接线', 53, 55, 'circuit'],
      ['users', '同事', 85, 50, 'meet'],
    ],
  }
  const nav = [
    ['user-round', '我的', 'self'],
    ['calendar-days', '计划', 'plan'],
    ['users', '关系', 'people'],
    ['briefcase-business', '事业', 'job'],
    ['wallet', '资产', 'asset'],
    ['book-open', '手记', 'log'],
    ['film', '片库', 'library'],
  ]
  function goTime(n) {
    reel.cancelAuto()
    if (reel.g.story) {
      reel.folded = false
      reel.showStage()
      return reel.toast('请先决定眼前的事')
    }
    const run = () => {
      let prior = reel.measureLife()
      if (reel.nextAlert()) return
      reel.next(n)
      paint(reel.application.settle())
      reel.recentChanges(prior)
      if (!reel.g.rules.hideReview) reel.reviewPeriod()
      else if (!reel.g.done) reel.queueNext()
    }
    if (
      reel.g.a >= 18 &&
      !reel.enrolled() &&
      reel.g.job < 0 &&
      !reel.g.biz &&
      !reel.g.retired &&
      reel.finances().net < 0 &&
      reel.g.flags.gap !== reel.g.a
    )
      reel.modal(
        '下一笔生活费',
        '<p>目前没有固定工作，照现在的计划每个月会少 ' +
          reel.yuan(-reel.finances().net) +
          '。现金用完会记成负债。</p><div class="row">' +
          reel.B('看看招聘', () => reel.panel('job'), 'primary') +
          reel.B(
            '本年仍按计划继续',
            () => {
              reel.g.flags.gap = reel.g.a
              run()
            },
            'soft',
          ) +
          '</div>',
        'wallet',
        'tiny',
      )
    else run()
  }
  function jump() {
    reel.modal(
      '时间放映速度',
      '<p>计划按月运行。遇到要紧的决定、亲友来信或结局时，快进会停下。</p><div class="grid2">' +
        [
          [1, '过一个月'],
          [3, '过一季度'],
          [12 - reel.g.m, '到下一年'],
          [1200, '到下一件事'],
        ]
          .map(([n, s]) => reel.B(reel.I('fast-forward') + s, () => goTime(n), 'soft'))
          .join('') +
        '</div>' +
        reel.hr +
        reel.B(
          reel.I(reel.prefs.auto ? 'pause' : 'play') +
            (reel.prefs.auto ? '关闭' : '开启') +
            '自动快进　A',
          reel.toggleAuto,
          'soft wide',
        ) +
        '<small>按 N 跳到下一件事。开启自动后，做完选择 3 秒后推进。打开菜单或点击场景可暂停这一次。</small>',
      'clock-3',
      'tiny',
    )
  }
  function pickStory(index, field, ref = reel.g.story?.ref) {
    const choice = reel.g.story?.choices[index]
    if ([1, 2].includes(choice?.e.edu) && field == null && !reel.blocked(choice))
      return reel.chooseMajor(index)
    const prior = reel.measureLife()
    const result = reel.application.dispatch({ type: 'choose', ref, index, field })
    if (!result.applied) return reel.toast(result.reason)
    reel.beep(784, 0.35, 0.03, 0.08)
    paint(result.alerts)
    reel.recentChanges(prior)
    reel.queueNext()
  }
  const weather = () =>
    reel.choose(['sun', 'sun', 'cloud', 'cloud-rain', 'sunrise'], 'weather' + reel.g.a + reel.g.m)
  function paint(alerts = []) {
    if (reel.g.done) {
      reel.ending()
      return
    }
    let w = weather(),
      s = reel.g.story,
      r = reel.g.result,
      k = reel.place(),
      now =
        reel.news[reel.year() - 1990] ||
        (reel.year() > 2026
          ? '未来推演 · ' + reel.g.city + '，' + (reel.g.mode ? '平行年代' : '新的年月') + '。'
          : '')
    let scene = [
      ['home', 'house', '家里'],
      [
        'street',
        'map-pin',
        reel.g.a < 18 && reel.g.o === 1
          ? '老家'
          : reel.g.a < 18 && reel.g.o === 0
            ? '厂区'
            : reel.g.a < 20
              ? '老街'
              : '市区',
      ],
      ['school', 'school', reel.enrolled() ? '宿舍' : '校园'],
      ['office', 'building-2', reel.g.biz ? '店里' : '单位'],
      ['shop', 'store', '小馆'],
    ].filter(
      ([v]) =>
        v === 'home' ||
        (v === 'street' && reel.g.a >= 3) ||
        (v === 'school' && reel.g.a >= 6) ||
        (v === 'office' && reel.g.a >= 18) ||
        (v === 'shop' && reel.g.a >= 10 && (!reel.g.biz || ![0, 5].includes(reel.g.biz.kind))),
    )
    let hud = reel.meter
    const choices = s?.choices
      .map((c, i) => {
        let reason = reel.blocked(c)
        return reel.B(
          '<span class="index">' +
            (i + 1) +
            '</span><div class="fill"><b>' +
            c.l +
            '</b><small>' +
            (reason || reel.optionHint(s, c)) +
            '</small></div>' +
            reel.I(reason ? 'lock' : 'chevron-right', 17),
          () => pickStory(i),
          'option',
          !!reason,
        )
      })
      .join('')
    if (reel.reelStage !== reel.g.a + '-' + reel.g.m + '-' + reel.g.seed + '-' + s?.t) {
      reel.folded = !s && !r
      reel.reelStage = reel.g.a + '-' + reel.g.m + '-' + reel.g.seed + '-' + s?.t
    }
    let narrative = s
      ? '<div class="meta">' +
        reel.I('clapperboard', 18) +
        ' ' +
        (s.pivot
          ? '人生转折'
          : s.rare
            ? '偶然奇遇'
            : s.tag === 'career'
              ? '职业岔路'
              : s.tag === 'health'
                ? '健康事件'
                : s.core
                  ? '人生片段'
                  : '街巷往事') +
        '　/　' +
        reel.g.a +
        ' 岁</div><h2>' +
        s.t +
        '</h2><p>' +
        s.b +
        '</p><div class="opts">' +
        choices +
        '</div>' +
        reel.pendingOptions(s)
      : '<div class="meta">' +
        reel.I('circle-check', 19) +
        ' ' +
        (r ? '已收进手记' : '日子在继续') +
        '</div><h2>' +
        (r ? r.t : '自在时光') +
        '</h2><p>' +
        (r ? r.b : '生活照着你的安排慢慢向前。要不要去见见老朋友？') +
        '</p>' +
        (r ? reel.resultTags(r) + reel.reasonBlock(r) : '') +
        (r?.next
          ? reel.B(
              reel.I('arrow-right') +
                { asset: '看看房产', job: '查看职业机会', biz: '筹备创业' }[r.next],
              () => reel.panel(r.next),
              'primary wide',
            )
          : '') +
        ''
    let note = reel.mailCount()
      ? reel.B(
          reel.I('mail', 17) +
            (reel.g.mail.length
              ? reel.g.people[reel.g.mail[0].id].name +
                ' · ' +
                reel.mailInfo[reel.g.mail[0].type][0]
              : reel.g.letters[0]) +
            (reel.mailCount() > 1 ? ' 等' : '') +
            reel.I('chevron-right', 15),
          () => reel.panel('letters'),
          'news mail',
        )
      : now
        ? '<div class="news">' + reel.I('radio', 17) + now + '</div>'
        : ''
    reel.frame(
      `<header class="hud">${reel.B(reel.avatar(reel.g, 55) + '<div><b>' + reel.esc(reel.g.name) + '</b><small>' + reel.headline() + ' · ' + reel.g.a + ' 岁</small></div>', () => reel.panel('self'), 'who')}
 ${reel.B(reel.I(w, 29) + `<div><strong>${reel.year()}</strong> 年 ${reel.pad(reel.g.m + 1)} 月 <small>${reel.g.city}　·　${reel.ages(reel.g.a)}${reel.year() > 2026 ? '　未来推演' : ''}</small></div>`, () => reel.notebook(), 'date', false, '浏览人生手记')}
 <div class="metrics">${hud('zap', '精力', reel.R(reel.g.energy), 'gold') + hud('heart', '健康', reel.R(reel.g.hp), 'red') + hud('smile', '快乐', reel.R(reel.g.joy), 'jade') + hud('wallet', '现金', '¥' + reel.money(reel.g.cash), 'gold')}</div>${reel.toolsBar()}${reel.ib('menu', systemMenu, '菜单')}</header>
 <div class="playArea"><div class="world"><div class="lighting ${night ? 'night' : w === 'cloud-rain' ? 'overcast' : ''}"></div>${reel.drizzle(k, w)}<div class="worldbar"><div class="row">${reel.B(reel.I('map', 19) + ' 城市', reel.cityMap, 'sceneBtn cityGo', false, '城市地图')}${scene
   .map(([v, i, t]) =>
     reel.B(
       reel.I(i, 18) + t,
       () => {
         reel.g.view = v
         paint()
       },
       'sceneBtn ' + (v === reel.g.view ? 'active' : ''),
     ),
   )
   .join(
     '',
   )}${reel.B(reel.I('mail', 18) + ' 来信 ' + (reel.mailCount() || ''), reel.readMailbox, 'sceneBtn post ' + (reel.mailCount() ? 'unread' : ''), false, '近况与来信')}</div><div class="row lens">${
   reel.ib('camera', reel.toggleLens, '镜头工具', 'adjustLens') +
   reel.ib(
     night ? 'sun' : 'moon',
     () => {
       night = !night
       paint()
     },
     night ? '切到日间' : '切到夜间',
   ) +
   reel.ib(
     'zoom-out',
     () => {
       reel.zoom = reel.clamp(reel.zoom - 0.2, 1, 2)
       reel.transform()
     },
     '缩小',
   ) +
   reel.ib(
     'zoom-in',
     () => {
       reel.zoom = reel.clamp(reel.zoom + 0.2, 1, 2)
       reel.transform()
     },
     '放大',
   ) +
   reel.ib(
     'eye',
     () => {
       showLabels = !showLabels
       paint()
     },
     '显示或隐藏标记',
   ) +
   reel.ib('rotate-ccw', reel.resetPan, '重置镜头') +
   reel.ib('expand', reel.focusScene, '沉浸模式', 'enlarge')
 }</div></div>
 <div class="extent"><div id="land">${
   showLabels
     ? reel
         .featureList(k)
         .filter(
           (v) => !((v[4] === 'pairs' && reel.g.a < 3) || (v[4] === 'circuit' && reel.g.a < 10)),
         )
         .map((v) =>
           reel.pin(
             v[0],
             k === 'street' && v[4] === 'game' && reel.g.a < 12 ? '拍画片' : v[1],
             ...v.slice(2),
           ),
         )
         .join('')
     : ''
 }<div class="visitor" hidden></div></div></div>
 ${reel.invite()}${reel.g.a >= 3 ? reel.B(reel.I('activity', 16) + '压力 ' + reel.R(reel.g.stress), () => reel.panel('plan'), 'pressure ' + (reel.g.stress > 70 ? 'high' : '')) : ''}</div><aside class="${s ? 'decision' : 'receipt'}"><div class="cornerClip"></div><div class="perfs"></div><div class="story ${s ? 'pending' : 'settled'} ${s?.choices.length >= 4 ? 'tight' : ''}"><section class="storyHead">${reel.propPic(reel.still(s?.t || r?.t || '相册'), 92, 'still')}${narrative.replace('</h2>', '</h2></section>')}</div>${note}<div class="perfs"></div>${reel.ib('chevron-right', reel.toggleStory, '收起故事', 'foldStory')}</aside>${reel.openStory(s, r)}</div>
 <footer><div class="dock">${nav.map(([i, t, n]) => reel.sceneTip(t, n)).join('')}</div>
 <div class="time">${reel.timeCue(s)}</div></footer>`,
      k,
      'game',
    )
    reel.showStage()
    reel.markOpening()
    reel.initLand()
    if (alerts.length) reel.toast(alerts.slice(-4).join('　·　'))
  }
  function systemMenu() {
    reel.modal(
      '暂停放映',
      '<div class="stack">' +
        reel.B('返回人生', reel.closePanel, 'primary') +
        reel.B('存档与备份', reel.saves, 'soft') +
        reel.B('放映设置', reel.settings, 'soft') +
        reel.B('游玩指南', reel.help, 'soft') +
        reel.B('我的人生片库', reel.library, 'soft') +
        reel.B('回到标题', reel.main, 'soft') +
        '</div>',
      'pause',
      'tiny',
    )
  }
  function act(name, e, desc, cost = 20, back = null, times = 1) {
    if (!Number.isInteger(times) || times < 1) return
    cost *= times
    if (reel.g.energy < cost) return reel.toast('精力不足，进入下一年后恢复')
    if (e.cash * times < -reel.g.cash) return reel.toast('现金不足')
    let prior = reel.measureLife()
    reel.g.periodStart ??= reel.growthSnapshot()
    const before = reel.growthSnapshot()
    reel.g.energy -= cost
    for (let i = 0; i < times; i++) reel.apply(reel.actionOutcome(e, name), name)
    if (times >= 1) {
      const specific = desc
      if (times > 1) name += ' × ' + times
      const results = reel
        .growthDiff(before, reel.growthSnapshot())
        .filter(([k]) => !['net', 'energy'].includes(k))
      desc =
        name +
        '　' +
        (results
          .map(([k, b, a]) => reel.growthLabel(k) + ' ' + reel.growthValue(k, a - b, true))
          .join('，') || '属性已达上限')
      if (
        /四对|亮了|刚好|算对|准点|全对|过关|合格|通过|没|还差|正确|应该|失败|考核|答对|赢|找零|连对/.test(
          specific,
        )
      )
        desc = specific.split(/[，。！]/)[0] + '　' + desc
    }
    reel.log(name, desc)
    reel.g.flash.push(desc + '　精力 −' + cost)
    const alerts = reel.application.settle()
    if (back) {
      back()
      reel.toast(alerts.join(' · '))
    } else {
      paint(alerts)
      reel.recentChanges(prior)
    }
  }
  // Explore actions use flat effects plus optional learning and a social interaction.
  function activityPreview(e, count) {
    const gains = []
    const values = { ...e }
    const training = e.learn || (e.skill ? [reel.g.focus, e.skill] : null)
    if (training) {
      const [i, points] = training,
        attribute = reel.jobs[i][1]
      const extra = Math.min(250 - reel.g.skills[i], points * count * reel.skillFactor(i))
      values[attribute] = (values[attribute] || 0) + points * 0.24
      gains.push(reel.industry(i) + (extra > 0 ? ' +' + reel.growthNumber(extra) : ' 已满'))
    }
    for (const k of reel.growthKeys) {
      if (!values[k]) continue
      const delta = values[k] * count
      const net = ['cash', 'xp'].includes(k)
        ? delta
        : reel.clamp(reel.g[k] + delta, 0, k === 'score' ? 150 : 100) - reel.g[k]
      if (net) gains.push(reel.stats[k] + ' ' + reel.growthValue(k, net, true))
    }
    if (e.who != null) gains.push('与' + reel.g.people[e.who].name + '增进感情')
    return gains.length
      ? (count > 1 ? '预计合计 · ' : '预计 · ') + gains.join('，')
      : '相关属性已到上限'
  }
  function interact(f) {
    let p = reel.randomPal(),
      skill = reel.g.focus
    if (
      [
        'clinic',
        'family',
        'science',
        'city',
        'group',
        'asset',
        'invest',
        'draw',
        'sound',
        'capture',
      ].includes(f)
    )
      return reel.localAct(f)
    if (f === 'job') return reel.panel('job')
    if (f === 'biz') return reel.panel(reel.g.a < 18 ? 'shop' : 'biz')
    if (f === 'buy') return reel.panel('shop')
    if (f === 'meet') return reel.panel('people')
    if (f === 'travel') return reel.panel('city')
    if (['orders', 'route', 'circuit', 'pairs'].includes(f)) return reel.playBoard(f)
    if (f === 'game')
      return reel.place() === 'shop'
        ? changeGame()
        : ['yard', 'farm'].includes(reel.place()) || (reel.place() === 'street' && reel.g.a < 12)
          ? flickGame()
          : mini()
    let opts = {
      repair: [
        '工具箱',
        ['试试扳手', { learn: [4, 5], will: 2 }, '制造 +5，意志 +2'],
        ['跟师傅聊天', { eye: 4, eq: 3 }, '洞察 +4，情商 +3'],
      ],
      plant: [
        '麦田边',
        ['给田埂除草', { learn: [11, 6], fit: 2 }, '农业 +6，体魄 +2'],
        ['记下麦子的变化', { eye: 3, iq: 3 }, '洞察 +3，智力 +3'],
      ],
      help: [
        '柜台后面',
        ['和面', { learn: [5, 6], fit: 2 }, '烹饪 +6，体魄 +2'],
        [
          '帮人记账',
          { learn: [12, 5], cash: reel.g.a < 16 ? 5 : 320 },
          '财会 +5，收入 ' + reel.yuan(reel.g.a < 16 ? 5 : 320),
        ],
      ],
      tv: [
        '电视机前',
        ['看一集动画片', { joy: 7, art: 2 }, '快乐 +7，创造力 +2'],
        ['看看今天的新闻', { eye: 4, iq: 2 }, '洞察 +4，智力 +2'],
      ],
      study: [
        '窗边的书桌',
        [
          reel.g.a < 6 ? '翻看小人书' : reel.g.a < 18 ? '整理错题本' : '读一本专业书',
          reel.g.a < 18 ? { score: 4, iq: 2, stress: 2 } : { xp: 9, skill: 4 },
          reel.g.a < 18 ? '功课 +4，智力 +2' : '经验 +9，专长 +4',
        ],
        ['练习' + reel.industry(skill), { skill: 5, will: 1 }, '专长 +5，意志 +1'],
      ],
      photo: [
        '那本厚相册',
        ['翻照片背后的铅笔字', { eye: 4, happy: 3, flag: 'album' }, '洞察 +4，幸福 +3'],
        ['给照片写上日期', { learn: [8, 4], joy: 5 }, '写作 +4，快乐 +5'],
      ],
      sleep: [
        '沙发上的午后',
        ['打个盹', { hp: 6, stress: -9 }, '健康 +6，压力 −9'],
        ['听一会儿窗外的声音', { learn: [1, 4], art: 3 }, '音乐 +4，创造力 +3'],
      ],
      meal: [
        '热腾腾的晚饭',
        [
          reel.g.a < 8 ? '和家人一起包饺子' : '学一道家常菜',
          { learn: [5, 6], hp: 3 },
          '烹饪 +6，健康 +3',
        ],
        p
          ? ['约' + p.name + '吃饭', { cash: -55, who: p.id, joy: 8 }, '花费 ¥55，加深友谊']
          : ['为自己做一碗长寿面', { joy: 6, learn: [5, 5] }],
      ],
      sport: [
        '动动筋骨',
        ['快走二十分钟', { fit: 3, hp: 4 }, '体魄 +3，健康 +4'],
        ['追着风跑', { learn: [7, 5], joy: 5 }, '运动 +5，快乐 +5'],
      ],
      library: [
        '书里的世界',
        ['借一本传记', { will: 3, learn: [8, 5] }, '意志 +3，写作 +5'],
        reel.g.a < 18
          ? ['和同桌一起查资料', { who: 2, score: 5 }, '功课 +5，增进友情']
          : ['查阅地方史料', { eye: 5, learn: [8, 4] }],
      ],
      project: [
        '工位上的便签',
        ['处理积压的事', { xp: 20, stress: 4 }, '经验 +20，压力 +4'],
        [
          '接一份小活',
          { cash: 400 + reel.R(reel.g.skills[skill] * 12), skill: 3 },
          '收入 ' + reel.yuan(400 + reel.R(reel.g.skills[skill] * 12)) + '，专长 +3',
        ],
      ],
    }[f]
    if (reel.g.a < 3 && f === 'study')
      opts = [
        '够到书桌',
        ['抓一支铅笔', { art: 2, joy: 2 }, '创造力 +2，快乐 +2'],
        reel.g.people[0].gone
          ? ['听妈妈读故事', { who: 1, iq: 2 }]
          : ['听爸爸读故事', { who: 0, iq: 2 }, '和爸爸多一段记忆'],
      ]
    if (reel.g.a < 3 && f === 'photo')
      opts = [
        '看老照片',
        ['认认照片里的人', { eq: 2, joy: 4 }, '情商 +2，快乐 +4'],
        ['和妈妈一起翻', { who: 1, joy: 5 }, '和妈妈多一段记忆'],
      ]
    const limit = Math.floor(reel.g.energy / 20)
    function activities(times = 1) {
      const cost = 20 * times
      reel.modal(
        opts[0],
        '<div class="row spread runCount"><b>连续活动</b>' +
          Array.from({ length: Math.max(1, limit) }, (_, i) =>
            reel.B(
              i + 1 + ' 次',
              () => activities(i + 1),
              i + 1 === times ? 'primary' : 'soft',
              !limit,
            ),
          ).join('') +
          '</div><div class="row spread effort">' +
          reel.I('zap', 18) +
          '<b class="fill">精力 ' +
          reel.g.energy +
          ' → ' +
          Math.max(0, reel.g.energy - cost) +
          '</b>' +
          '<small>' +
          (limit ? '本次消耗 ' + cost + ' · 每年恢复' : '精力不足，明年再来') +
          '</small></div><div class="opts">' +
          opts
            .slice(1)
            .map(([t, e]) => {
              const short = (e.cash || 0) * times < -reel.g.cash
              const details = short
                ? '需 ' + reel.yuan(-e.cash * times) + ' · 现金不足，请减少次数'
                : activityPreview(e, times)
              return reel.B(
                '<div class="fill"><b>' +
                  t +
                  (times > 1 ? ' × ' + times : '') +
                  '</b><small>' +
                  details +
                  '</small></div>' +
                  reel.I('chevron-right'),
                () => {
                  act(t, e, activityPreview(e, 1), 20, null, times)
                  const a = reel.actors[0]
                  if (a) {
                    a.acting = performance.now() + 2750
                    a.action = ['study', 'library', 'photo', 'project'].includes(f)
                      ? 5
                      : f === 'sleep'
                        ? 6
                        : f === 'meal'
                          ? 7
                          : 4
                  }
                },
                'option',
                reel.g.energy < cost || short,
              )
            })
            .join('') +
          '</div><small>选择次数后点击活动。天赋、物品、上限和每次练习的波动会影响实际收获。</small>',
        'sparkles',
        'small activitySheet',
      )
    }
    activities()
  }
  function changeGame() {
    if (reel.g.energy < 20) return reel.toast('需 20 精力')
    let price = 2 + Math.floor(Math.random() * 7),
      b = 2 + Math.floor(Math.random() * 9),
      n = 2 + Math.floor(Math.random() * 3),
      paid = 50,
      ans = paid - price * n - b
    let choices = reel.shuffle([ans, ans - 2, ans + 1, ans + price], Date.now())
    reel.modal(
      '柜台找零',
      '<p>一位客人买了 ' +
        n +
        ' 笼包子和一碗粥，递给你 50 元。</p><div class="note quote">包子 ¥' +
        price +
        ' / 笼　·　粥 ¥' +
        b +
        ' / 碗</div><h3>应该找回多少钱？</h3><div class="grid2">' +
        choices
          .map((x, i) =>
            reel.B(
              '<kbd>' + (i + 1) + '</kbd>' + reel.yuan(x),
              () =>
                act(
                  '柜台找零',
                  x === ans
                    ? { learn: [2, 7], cash: reel.g.a < 16 ? 10 : 220, joy: 5 }
                    : { eye: 2 },
                  x === ans
                    ? '算对啦，商贸 +7，获得报酬'
                    : '应该找回 ' + reel.yuan(ans) + '。洞察 +2',
                ),
              'soft gameKey',
            ),
          )
          .join('') +
        '</div><p>本次消耗 20 精力。</p>',
      'coins',
      'tiny',
    )
  }
  function flickGame() {
    if (reel.g.energy < 20) return reel.toast('需 20 精力')
    let left = 18 + Math.floor(Math.random() * 47),
      v = 0,
      t = performance.now()
    reel.modal(
      '拍画片',
      '<p>游标进入绿色区域时，按空格或点击拍下。翻面的画片会收进手记。消耗 20 精力。</p><div class="gauge"><span class="win" style="left:' +
        left +
        '%;width:23%"></span><i id="needle"></i></div>' +
        reel.B(
          '拍下！ <kbd>空格</kbd>',
          () => {
            let ok = v >= left && v <= left + 23
            act(
              '拍画片',
              ok ? { joy: 9, eye: 6, fit: 3, flag: 'card' } : { fit: 2 },
              ok ? '画片翻面了！快乐 +9，洞察 +6，体魄 +3' : '差一点！体魄 +2',
            )
          },
          'primary wide strike',
        ),
      'gamepad-2',
      'tiny',
    )
    let el = reel.$('#needle')
    function tick(t2) {
      if (!el.isConnected) return
      v = 50 - 49 * Math.cos((t2 - t) * (reel.prefs.motion ? 0.0026 : 0.0018))
      el.style.left = v + '%'
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  function mini() {
    if (reel.g.energy < 20) return reel.toast('需 20 精力')
    const kind = reel.g.a < 12 ? 0 : reel.g.a < 18 ? 1 : 2
    let labels = [
        ['叶子', '星星', '花朵', '太阳'],
        ['圆', '三角', '加号', '方块'],
        ['会面', '邮件', '电话', '报表'],
      ][kind],
      seq = Array.from({ length: kind + 4 }, () => Math.floor(Math.random() * 4)),
      clicks = [],
      start = false
    const title = ['黑板上的图案', '黑板上的符号', '忙碌的一天'][kind]
    function round() {
      reel.modal(
        title,
        '<p>' +
          (start ? '按刚才的顺序点选。' : '记住下面的顺序，准备好后盖住卡片。') +
          ' 完成后消耗 20 精力。</p><div class="row center">' +
          seq
            .map((x, i) =>
              reel.L(start ? (clicks.length > i ? labels[clicks[i]] : '？') : labels[x]),
            )
            .join('') +
          '</div>' +
          reel.hr +
          (start
            ? '<div class="grid2">' +
              labels
                .map((s, i) =>
                  reel.B(
                    '<kbd>' + (i + 1) + '</kbd>' + s,
                    () => {
                      clicks.push(i)
                      if (clicks.length < seq.length) return round()
                      let ok = seq.every((x, i) => clicks[i] === x)
                      act(
                        title,
                        ok
                          ? {
                              iq: 4,
                              joy: 6,
                              score: reel.g.a < 18 ? 5 : 0,
                              xp: reel.g.a >= 18 ? 18 : 0,
                            }
                          : { iq: 1 },
                        ok
                          ? '全对！智力 +4，快乐 +6，' + (reel.g.a < 18 ? '功课 +5' : '经验 +18')
                          : '有几个记错了。智力 +1',
                      )
                    },
                    'soft gameKey',
                  ),
                )
                .join('') +
              '</div>'
            : reel.B(
                '记好了　↵',
                () => {
                  start = true
                  round()
                },
                'primary wide gameSubmit',
              )),
        'puzzle',
        'small',
      )
    }
    round()
  }
  document.addEventListener('keydown', (e) => {
    if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
    const space = e.code === 'Space' || e.key === ' '
    if (e.key !== 'Escape' && e.target.closest?.('input,select,textarea,summary,[contenteditable]'))
      return
    if (
      e.repeat &&
      (space ||
        e.code === 'KeyN' ||
        e.code === 'KeyA' ||
        e.key === 'Escape' ||
        e.key === 'Enter' ||
        /^[1-9]$/.test(e.key))
    ) {
      e.preventDefault()
      if (/^[1-9]$/.test(e.key)) reel.toast('请松开按键后再选择')
      return
    }
    if (e.key === 'Escape' && reel.page) return reel.closePanel()
    if (e.key === 'Escape' && reel.screenMode === 'game') return systemMenu()
    if (reel.page) {
      const play = reel.$('.sheet .strike')
      if (space && play) {
        e.preventDefault()
        play.click()
        return
      }
      if (reel.page === '成长回顾') {
        if (space || e.code === 'KeyN' || (e.key === 'Enter' && !e.target.closest?.('button'))) {
          e.preventDefault()
          reel.$('.reviewContinue').click()
        } else if (e.code === 'KeyA' && reel.screenMode === 'game') reel.toggleAuto()
        return
      }
      if (reel.page === '时间放映速度') {
        if (e.code === 'KeyN') goTime(1200)
        if (e.code === 'KeyA') reel.toggleAuto()
      }
      if (/^[1-9]$/.test(e.key)) reel.$$('.sheet .gameKey')[+e.key - 1]?.click()
      if (e.key === 'Enter' && !e.target.closest?.('button')) reel.$('.sheet .gameSubmit')?.click()
      return
    }
    if (reel.screenMode !== 'game' || e.repeat) return
    if (e.code === 'KeyL') reel.readMailbox()
    if (e.code === 'KeyM') reel.cityMap()
    if (/^[1-9]$/.test(e.key)) pickStory(+e.key - 1)
    if (space && !document.activeElement?.matches('button:focus-visible')) {
      e.preventDefault()
      goTime(12 - reel.g.m)
    }
    if (e.code === 'KeyN') goTime(1200)
    if (e.code === 'KeyA') reel.toggleAuto()
    if (e.code === 'KeyF') reel.focusScene()
    if (e.code === 'KeyP') reel.panel('plan')
    if (e.code === 'KeyR') reel.panel('people')
    if (e.code === 'KeyS') reel.saves()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reel.cancelAuto()
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (reel.autoTimer && !e.target.closest('.autoCount')) reel.cancelAuto()
    },
    true,
  )
  Object.assign(reel, {
    features,
    nav,
    goTime,
    jump,
    pickStory,
    weather,
    paint,
    systemMenu,
    act,
    activityPreview,
    interact,
    changeGame,
    flickGame,
    mini,
  })
  Object.defineProperties(reel, {
    showLabels: {
      get: () => showLabels,
      set: (value) => {
        showLabels = value
      },
    },
    night: {
      get: () => night,
      set: (value) => {
        night = value
      },
    },
  })
}
