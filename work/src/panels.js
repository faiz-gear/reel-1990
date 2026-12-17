const bar = (n, c = '') => '<div class="bar ' + c + '"><i style="width:' + clamp(n) + '%"></i></div>',
  fact = (t, v) => '<div class="fact"><small>' + t + '</small><strong>' + v + '</strong></div>'
function item(t, b, ctrl = '', icon = '') {
  return (
    '<div class="item">' +
    (icon ? (ART['obj_' + icon] ? propPic(icon, 48) : I(icon)) : '') +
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
    pairs.map(([p, t]) => B(t, () => panel(p), n === p ? 'on' : '')).join('') +
    '</div>'
  )
}
function update(t, page) {
  check()
  let a = g.flash.splice(0)
  save()
  if (page) panel(page)
  else paint()
  toast([t, ...a].filter(Boolean).join(' · '))
}
function panel(n) {
  if (n === 'library') return library()
  let s = '',
    h = g.a,
    k = g.focus,
    p = g.plan,
    lat = g.job
  if (n === 'self' || n === 'skills') {
    s = tabs(
      [
        ['self', '人物档案'],
        ['skills', '专业技能'],
      ],
      n,
    )
    if (n === 'self') {
      s +=
        profileStats() +
        '<h3>性格与身份</h3><div class="wrap">' +
        [
          headline(),
          ...(g.spouse >= 0 ? ['已婚'] : []),
          ...(g.people.some((p) => p.kid) ? ['为人父母'] : []),
          ...(g.biz ? [stores[g.biz.kind][0] + '主理人'] : []),
          ...g.medals,
        ]
          .map((x) => L(x))
          .join('') +
        '</div>'
    } else {
      s +=
        '<p>点击任意方向设为当前专长。专业经验越高，越有机会胜任高级职位。当前专长每月随计划练习。</p><div class="grid2">' +
        jobs
          .map((j, i) => {
            let x = g.skills[i],
              r = rank(x)
            return B(
              '<div class="row spread"><b>' +
                j[0] +
                ' Lv.' +
                r +
                '</b>' +
                L(i === k ? '主修' : j[6].split('|')[r - 1]) +
                '</div>' +
                bar(r === 7 ? 100 : ((x - ranks[r - 1]) / (ranks[r] - ranks[r - 1])) * 100) +
                '<small>' +
                R(x) +
                ' 点　' +
                (r === 7 ? '已经精通' : '下一级 ' + j[6].split('|')[r] + ' · 需 ' + ranks[r] + ' 点') +
                '</small>',
              () => {
                g.focus = i
                update('专长改为' + industry(i), 'skills')
              },
              'tile ' + (i === k ? 'selected' : ''),
            )
          })
          .join('') +
        '</div>'
    }
    return modal('我的成长', s, 'user-round')
  }
  if (n === 'plan') {
    studying = g.focus
    draft = p.slice()
    return planView()
  }
  if (n === 'log') return notebook()
  if (n === 'letters')
    return modal(
      '近况与来信',
      g.letters.map((t) => '<p class="note">' + t + '</p>').join('') +
        B(
          '已读，查看关系',
          () => {
            g.letters = []
            save()
            panel('people')
          },
          'primary',
        ),
      'mail',
      'small',
    )
  if (n === 'people') return people()
  if (n === 'city')
    return modal(
      '换座城市',
      '<p>搬家花费 1200 元和 20 精力，影响收入和生活成本。远方的朋友仍可以保持联系。</p>' +
        [...new Set([homeTown(), '深圳', '上海', '北京', '杭州', '广州', '成都', '武汉'])]
          .map((c) =>
            item(
              c,
              c === homeTown() ? '故乡' : '异乡',
              B(
                c === g.city ? '现居' : '搬去这里',
                () => act('新的住处', { cash: -1200, move: c }, '搬到了' + c),
                'soft',
                c === g.city || g.cash < 1200,
              ),
            ),
          )
          .join(''),
      'map-pin',
      'small',
    )
  if (n === 'job' && g.a < 18) return careerDream()
  if (['job', 'biz'].includes(n)) {
    s = tabs(
      [
        ['job', '职业'],
        ['biz', '经营'],
      ],
      n,
    )
    if (n === 'job') {
      if (lat >= 0 && !g.retired) {
        let req = [75, 180, 330][g.level],
          need = [12, 32, 68][g.level]
        s +=
          '<div class="note"><h3>' +
          title() +
          '　' +
          yuan(wage()) +
          ' / 月</h3><p>' +
          (req
            ? '下一级 ' +
              jobs[lat][2].split('|')[g.level + 1] +
              '　经验 ' +
              g.xp +
              '/' +
              req +
              ' · ' +
              industry(lat) +
              ' ' +
              R(g.skills[lat]) +
              '/' +
              need
            : '已达到最高职级') +
          '</p><div class="row">' +
          (req
            ? B(
                '申请晋升',
                () => {
                  g.level++
                  mark(title())
                  update('晋升成功', 'job')
                },
                'primary',
                g.xp < req || g.skills[lat] < need,
              )
            : '') +
          B(
            '接受委托',
            () =>
              act(
                jobs[lat][3],
                { xp: 20, learn: [lat, 5], stress: 5, cash: 500 },
                '经验 +20，收入 ¥500，压力 +5',
                25,
                () => panel('job'),
              ),
            'soft',
            g.energy < 25,
          ) +
          B(
            '离职',
            () =>
              confirmIt(
                '要离开现在的岗位吗？',
                '收入中断，换行业会从新岗位起步。',
                () => {
                  changeJob(-1)
                  update('离开了原单位', 'job')
                },
                () => panel('job'),
              ),
            'link',
          ) +
          '</div><small>' +
          jobs[lat][3] +
          ' · 委托耗时 25 精力</small></div>'
      }
      if (h >= 60 && !g.retired)
        s += B(
          '选择退休',
          () => {
            retire()
            update('开始退休生活')
          },
          'soft',
        )
      s +=
        '<p>' +
        (h < 18
          ? '18 岁可以开始工作。现在可以先培养兴趣。'
          : enrolled()
            ? '你正在深造，预计 ' + (1990 + g.grad) + ' 年毕业。'
            : g.retired
              ? '重返职场会中断退休收入。'
              : '转行后从第一职级起步，已掌握的技能保留。每月工作安排少于 25 份，工资按兼职计算。') +
        '</p>'
      s +=
        '<div class="recordLine">' +
        I('book-open', 18) +
        '　' +
        degreeLabel() +
        (enrolled() ? '（在读）' : '') +
        '　·　当前专长　' +
        industry(g.focus) +
        ' ' +
        Math.floor(g.skills[g.focus]) +
        ' 点</div>'
      const offers = jobs.map((j, i) => ({ j, i, ...entryRule(i) }))
      const priority = (x) =>
        x.current ? -1 : x.ok ? (x.i === g.focus ? 5 : x.points ? 4 : 2) : x.missing.length ? 0 : 1
      offers.sort((a, b) => priority(b) - priority(a) || g.skills[b.i] - g.skills[a.i])
      s +=
        '<div class="row spread jobintro"><b>' +
        I('briefcase-business', 20) +
        '　行业机会</b>' +
        (h >= 18 && !enrolled()
          ? '<label><input type="checkbox" id="hirable"> 只看可入职</label>'
          : '') +
        '</div><div class="listing">' +
        offers
          .map(({ j, i, ok, missing, needsTest, test, current, points }) => {
            let reason = [...missing, ...(needsTest ? ['待通过' + test] : [])].join('　·　')
            const description = current
              ? '当前职位 · ' + title()
              : ok
                ? points
                  ? '技能匹配 · ' + Math.floor(g.skills[i]) + ' 点'
                  : '基础岗位 · 可从零学起'
                : reason
            const action = ok
              ? B(
                  '入职',
                  () => {
                    if (!changeJob(i)) return toast('请重新查看岗位条件')
                    log('签下新合同', '从' + title() + '开始。', 'office', true)
                    g.view = 'office'
                    update('入职成功')
                  },
                  'soft joinJob',
                )
              : !current && needsTest && !missing.length
                ? B('参加考核', () => jobExam(i), 'soft examJob')
                : B(current ? '在职' : '未达标', null, 'soft', true)
            return (
              '<div class="item" data-post="' +
              i +
              '" data-ready="' +
              ok +
              '">' +
              propPic(vocationalArt[i], 46) +
              '<div class="fill"><b>' +
              j[0] +
              ' · ' +
              j[2].split('|')[0] +
              '</b><small>' +
              j[2].split('|').slice(1).join(' → ') +
              '</small><small class="' +
              (ok ? 'qualified' : 'requires') +
              '">' +
              description +
              '</small></div>' +
              (!ok && !current ? '' : applicantPay(i)) +
              action +
              '</div>'
            )
          })
          .join('') +
        '</div><p id="emptyJobs" hidden>没有新的可入职岗位。取消勾选查看转行条件。</p><small>专长可在计划中切换，毕业专业会保留。教育、财会可跨专业进修至 60 点再考核，临床岗位须走 18 岁的医学路线。考核仅为游戏模拟。</small>'
    } else s += business()
    modal('事业与经营', s, 'briefcase-business')
    if (n === 'job') recruiting()
    return
  }
  if (['asset', 'shop', 'invest'].includes(n)) {
    let f = finances(),
      hp = R((280000 + Math.min(20, h - 18) * 21000) * cityRate() ** 3),
      down = R(hp * 0.3)
    s =
      tabs(
        [
          ['asset', h < 18 ? '零花钱' : '收支与房产'],
          ['shop', '置办物件'],
          ...(h >= 18 ? [['invest', '投资组合']] : []),
        ],
        n,
      ) +
      (h < 18 && n === 'asset'
        ? ''
        : '<div class="facts">' +
          fact('现金', yuan(g.cash)) +
          fact('负债', yuan(g.debt)) +
          fact('净资产', yuan(total())) +
          '</div>')
    if (h < 18 && n === 'asset') return modal('我的存钱罐', s + allowance(f), 'wallet', 'small')
    if (n === 'asset') {
      s +=
        balanceChart(f) +
        '<small>资金不足会记为债务，每月按可支配收入偿还。房屋计入净资产，商号及物品按消费计。</small>'
      if (g.debt)
        s += B(
          '用可用现金提前还债',
          () => {
            let x = Math.min(g.debt, g.cash)
            g.cash -= x
            g.debt -= x
            update('还款 ' + yuan(x), 'asset')
          },
          'soft',
          !g.cash,
        )
      if (h >= 18)
        s += g.house
          ? item(
              g.house.city + ' · 自有住房',
              '估值 ' + yuan(g.house.value),
              B(
                '出售',
                () =>
                  confirmIt('出售房产？', '按估值结算，原有债务仍需偿还。', () => {
                    g.cash += g.house.value
                    g.house = null
                    update('住房已出售', 'asset')
                  }),
                'soft',
              ),
            )
          : item(
              g.city + ' · 买房',
              '总价 ' + yuan(hp) + '　首付 ' + yuan(down) + '，余额计入负债',
              B(
                '买下',
                () =>
                  confirmIt(
                    '购置住房',
                    '首付 ' + yuan(down) + '，将增加 ' + yuan(hp - down) + ' 债务。',
                    () => {
                      g.cash -= down
                      g.debt += hp - down
                      g.house = { city: g.city, value: hp }
                      add('safe', 15)
                      mark('安家')
                      log('终于有了家', '在' + g.city + '拿到了钥匙。', 'modern', true)
                      update('新家已经布置好')
                    },
                  ),
                'soft',
                g.cash < down,
              ),
            )
    } else if (n === 'shop')
      s += goods
        .map(([t, c, a, d], i) => {
          let r = g.items.includes(i) ? '已拥有' : a > h ? a + ' 岁解锁' : c > g.cash ? '现金不足' : ''
          return item(
            t + '　' + yuan(c),
            d,
            B(
              r || '购买',
              () => {
                g.cash -= c
                g.items.push(i)
                add('joy', 7)
                if (i === 6) add('happy', 9)
                log('添置了' + t, d)
                update('获得' + t)
              },
              'soft',
              !!r,
            ),
            ['radio', 'bike', 'pc', 'guitar', 'camera', 'car', 'house', 'hammer'][i],
          )
        })
        .join('')
    else
      s +=
        '<p>18 岁开放。按年结算的模拟市场，价格和涨跌均为游戏设定。储蓄收益稳定，其余资产可能亏损。</p>' +
        markets
          .map((t, i) => {
            let unit = [1000, 1000, 1000, 1000, 10000, 1000][i],
              v = g.port[i],
              block = h < (i === 5 ? 21 : 18)
            return item(
              t + '　' + yuan(v),
              '每份 ' +
                yuan(unit) +
                (g.gift === 6 || g.memory === 2
                  ? '　预感 ' + (market(i) > 0 ? '向上' : '向下')
                  : '　上年 ' + sign(R(market(i, h - 1) * 100)) + '%'),
              B(
                '买入',
                () => {
                  g.cash -= unit
                  g.port[i] += unit
                  update('投入 ' + yuan(unit), 'invest')
                },
                'soft',
                block || g.cash < unit,
              ) +
                B(
                  '卖出全部',
                  () => {
                    g.cash += v
                    g.port[i] = 0
                    update('收回 ' + yuan(v), 'invest')
                  },
                  'link',
                  !v,
                ),
            )
          })
          .join('')
    return modal('家庭账本', s, 'wallet')
  }
}
function business() {
  let b = g.biz
  if (!b)
    return (
      '<p>可支配现金 ' +
      yuan(g.cash) +
      '。开业后从下月开始结算。建议留出至少三个月生活费。</p>' +
      stores
        .map(([t, c, i, r, v, a], id) =>
          item(
            t + '　' + yuan(c),
            '专长 ' + industry(i) + ' · 每月固定费用 ' + yuan(r),
            B(
              g.a < a ? a + '岁开放' : g.cash < c ? '资金不足' : '筹备',
              () => launchStore(id),
              'soft',
              g.a < a || g.cash < c,
            ),
            'store',
          ),
        )
        .join('')
    )
  let t = trading(),
    st = stores[b.kind],
    share = b.partner < 0 ? '独资' : g.people[b.partner].name + ' 占股 30%'
  function tweak(k, v, fee = 0) {
    b[k] = v
    g.cash -= fee
    update('经营安排已更改', 'biz')
  }
  return (
    '<div class="note trading">' +
    propPic(['radio', 'book', 'pc', 'sprout', 'camera', 'gift'][b.kind] || 'job', 73) +
    '<h3>' +
    st[0] +
    '　·　' +
    modes[b.mode] +
    '</h3><small>' +
    share +
    ' · ' +
    b.staff +
    ' 名雇员 · 累计净收益 ' +
    yuan(b.total) +
    '</small></div><div class="facts">' +
    fact('本月营业额', yuan(t.earn)) +
    fact('预计开销', yuan(t.cost)) +
    fact('你的损益', yuan(t.net)) +
    '</div><div class="wrap">' +
    modes.map((s, i) => B(s, () => tweak('mode', i), b.mode === i ? 'primary' : 'soft')).join('') +
    '</div><p>' +
    [
      '亲自管理品质、营销、定价和员工。每月多消耗少量心力。',
      '店长维护品质，你负责定价、预算与招聘。',
      '店长维护品质与客源，收取管理费。你负责预算。',
      '留给团队三分之一利润。店长负责日常运营。',
    ][b.mode] +
    '</p>' +
    item(
      '<span class="company">品质 ' +
        R(b.quality) +
        bar(b.quality) +
        ' 知名度 ' +
        R(b.reach) +
        bar(b.reach) +
        '</span>',
      '每月副业时间不足 10 份时，亲自经营收入会减少。',
      B(
        '研发 ¥500',
        () => tweak('quality', clamp(b.quality + 8), 500),
        'soft',
        b.mode !== 0 || g.cash < 500 || b.quality >= 100,
      ),
    ) +
    item(
      '团队 · ' + b.staff + ' 人',
      '每人每月 ¥1,750 · 雇用成本 ¥800',
      B(
        '招人',
        () => tweak('staff', b.staff + 1, 800),
        'soft',
        b.mode >= 2 || b.staff >= 12 || g.cash < 800,
      ) + B('减员', () => tweak('staff', b.staff - 1), 'link', b.mode >= 2 || !b.staff),
    ) +
    item(
      '营销预算',
      '每月扣除',
      [0, 500, 1500]
        .map((v) => B(yuan(v), () => tweak('ad', v), b.ad === v ? 'primary' : 'soft', b.mode === 3))
        .join(''),
    ) +
    item(
      '定价策略',
      '价格和成本比例同步变化',
      ['薄利', '常规', '精品']
        .map((s, i) => B(s, () => tweak('price', i), b.price === i ? 'primary' : 'soft', b.mode >= 2))
        .join(''),
    ) +
    B(
      '转让生意',
      () =>
        confirmIt('结束经营？', '设备折价收回部分启动资金，保留人脉和经验。', () => {
          if (b.total < 0) {
            g.flags.fail = g.a
            learn(2, g.gift === 7 ? 22 : 12)
            mark('跌倒过的创业者')
          }
          g.cash += R(st[1] * 0.3 * (b.partner >= 0 ? 0.7 : 1))
          g.biz = null
          update('已转让，经验保留')
        }),
      'link',
    )
  )
}
function launchStore(i) {
  let [t, c, j] = stores[i],
    list = awake().filter((p) => p.id >= 2 && !p.kid && close(p) >= 45)
  function launchIt(p) {
    g.cash -= p ? R(c * 0.7) : c
    g.biz = {
      kind: i,
      staff: 0,
      ad: 0,
      mode: 0,
      price: 1,
      reach: 40,
      quality: 45,
      partner: p ? p.id : -1,
      run: 0,
      total: 0,
    }
    g.flags.warn = 0
    g.plan = preset[2].slice()
    if (p) remember(p, '一起挂出' + t + '的招牌')
    mark(t + '主理人')
    g.view = 'office'
    log('店门开了', t + '，第一天。', 'office', true)
    update('开业 · 生活计划已为副业留出时间', 'biz')
  }
  modal(
    '筹备' + t,
    '<p>熟悉的伙伴能承担 30% 资金，也分享 30% 的损益。' +
      industry(j) +
      '技能会影响收入。选择后立即开业，计划切换为「多赚一点」。</p>' +
      B('独资开店　' + yuan(c), () => launchIt(), 'primary') +
      hr +
      list
        .slice(0, 8)
        .map((p) =>
          item(
            p.name,
            p.career + ' · ' + p.person,
            B('合伙 ' + yuan(c * 0.7), () => launchIt(p), 'soft'),
          ),
        )
        .join('') +
      (!list.length ? '<p>和身边的人建立信任，寻找合伙人。</p>' : ''),
    'store',
    'small',
    () => panel('biz'),
  )
}

function chooseMajor(index) {
  let field = g.focus === 6 ? 4 : g.focus
  const degree = g.story.choices[index].e.edu
  const draw = () => {
    modal(
      '填报专业',
      '<p>你将就读' +
        (degree === 2 ? '四年制本科' : '专科') +
        '。在校期间每月有专业课，毕业后转练别的专长也会保留学历。临床医学需单独报考。</p>' +
        '<div class="majorList">' +
        jobs
          .map(([name], i) =>
            i === 6
              ? ''
              : B(
                  propPic(vocationalArt[i], 38) + name,
                  () => {
                    field = i
                    draw()
                  },
                  field === i ? 'primary' : 'soft',
                ),
          )
          .join('') +
        '</div><div class="row spread"><small>毕业方向　' +
        industry(field) +
        ' · ' +
        jobs[field][2].split('|')[0] +
        '</small>' +
        B('确认就读 · ' + industry(field), () => pickStory(index, field), 'primary confirmMajor') +
        '</div>',
      'book-open',
      '',
    )
    $('.confirmMajor').focus({ preventScroll: true })
  }
  draw()
}

function jobExam(i) {
  const rule = entryRule(i)
  if (!rule.needsTest || rule.missing.length || rule.current) return panel('job')
  const qty = 10 + Math.floor(Math.random() * 20),
    price = 5 + Math.floor(Math.random() * 9)
  const questions = {
    0: [
      '孩子把 1/3 和 1/4 相加，写成了 2/7。怎样让他亲手发现问题？',
      ['拿等大的纸折出同样大小的小份，再合并', '再抄十遍答案', '换成分母更大的例题，照样相加'],
    ],
    10: [
      '老楼加装电梯，高低楼层的住户有分歧。第一次居民会上你会怎么做？',
      ['逐户记录顾虑，安排现场勘察和方案协商', '口头承诺费用一律免除', '只听出资最多的一家的意见'],
    ],
    12: [
      '仓库进货 ' + qty + ' 件，单价 ' + price + ' 元。已付 30 元定金抵货款，尾款还要付多少？',
      [yuan(qty * price - 30), yuan(qty * price), yuan(qty * price + 30)],
    ],
  }
  const [q, answers] = questions[i]
  modal(
    industry(i) + ' · ' + rule.test,
    '<p>' +
      q +
      '</p><div class="opts">' +
      shuffle([0, 1, 2], Date.now())
        .map((x) =>
          B(
            answers[x],
            () => {
              if (g.energy < 20 || g.flags['exam' + i]) return
              act(
                rule.test,
                x === 0 ? { flag: 'exam' + i, rep: 2 } : { eye: 1 },
                x === 0 ? '考核通过，可以应聘' + industry(i) + '岗位' : '参考答案 · ' + answers[0],
                20,
                () => panel('job'),
              )
            },
            'soft',
            g.energy < 20,
          ),
        )
        .join('') +
      '</div><small>每次考核消耗 20 精力，当前剩余 ' +
      g.energy +
      '。通过后长期有效。</small>',
    'briefcase-business',
    'small',
    () => panel('job'),
  )
}
