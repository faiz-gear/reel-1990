export default function installPanels(reel) {
  const bar = (n, c = '') =>
      '<div class="bar ' + c + '"><i style="width:' + reel.clamp(n) + '%"></i></div>',
    fact = (t, v) => '<div class="fact"><small>' + t + '</small><strong>' + v + '</strong></div>'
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
  function update(t, page) {
    let a = reel.application.settle()
    if (page) panel(page)
    else reel.paint()
    reel.toast([t, ...a].filter(Boolean).join(' · '))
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
      k = reel.g.focus,
      lat = reel.g.job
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
    if (n === 'city')
      return reel.modal(
        '换座城市',
        '<p>搬家花费 1200 元和 20 精力，影响收入和生活成本。远方的朋友仍可以保持联系。</p>' +
          [...new Set([reel.homeTown(), '深圳', '上海', '北京', '杭州', '广州', '成都', '武汉'])]
            .map((c) =>
              item(
                c,
                c === reel.homeTown() ? '故乡' : '异乡',
                reel.B(
                  c === reel.g.city ? '现居' : '搬去这里',
                  () => reel.act('新的住处', { cash: -1200, move: c }, '搬到了' + c),
                  'soft',
                  c === reel.g.city || reel.g.cash < 1200,
                ),
              ),
            )
            .join(''),
        'map-pin',
        'small',
      )
    if (n === 'invest') return reel.portfolio()
    if (n === 'job' && reel.g.a < 18) return reel.careerDream()
    if (['job', 'biz', 'projects', 'group'].includes(n)) {
      s = tabs(
        [
          ['job', '职业'],
          ['biz', '经营'],
          ['projects', '第二身份'],
          ['group', '旗下资产'],
        ],
        n,
      )
      if (n === 'job') {
        if (lat >= 0 && !reel.g.retired) {
          let req = [75, 180, 330][reel.g.level],
            need = [12, 32, 68][reel.g.level]
          s +=
            '<div class="note"><h3>' +
            reel.title() +
            '　' +
            reel.yuan(reel.wage()) +
            ' / 月</h3><p>' +
            (req
              ? '下一级 ' +
                reel.jobs[lat][2].split('|')[reel.g.level + 1] +
                '　经验 ' +
                reel.g.xp +
                '/' +
                req +
                ' · ' +
                reel.industry(lat) +
                ' ' +
                reel.R(reel.g.skills[lat]) +
                '/' +
                need
              : '已达到最高职级') +
            '</p><div class="row">' +
            (req
              ? reel.B(
                  '申请晋升',
                  () => {
                    reel.g.level++
                    reel.mark(reel.title())
                    update('晋升成功', 'job')
                  },
                  'primary',
                  reel.g.xp < req || reel.g.skills[lat] < need,
                )
              : '') +
            reel.B(
              '接受委托',
              () =>
                reel.act(
                  reel.jobs[lat][3],
                  { xp: 20, learn: [lat, 5], stress: 5, cash: 500 },
                  '经验 +20，收入 ¥500，压力 +5',
                  25,
                  () => panel('job'),
                ),
              'soft',
              reel.g.energy < 25,
            ) +
            reel.B(
              '离职',
              () =>
                reel.confirmIt(
                  '要离开现在的岗位吗？',
                  '收入中断，换行业会从新岗位起步。',
                  () => {
                    reel.changeJob(-1)
                    update('离开了原单位', 'job')
                  },
                  () => panel('job'),
                ),
              'link',
            ) +
            '</div><small>' +
            reel.jobs[lat][3] +
            ' · 委托耗时 25 精力</small></div>'
        }
        if (h >= 60 && !reel.g.retired)
          s += reel.B(
            '选择退休',
            () => {
              reel.retire()
              update('开始退休生活')
            },
            'soft',
          )
        s +=
          '<p>' +
          (h < 18
            ? '18 岁可以开始工作。现在可以先培养兴趣。'
            : reel.enrolled()
              ? '你正在深造，预计 ' + (reel.g.born + reel.g.grad) + ' 年毕业。'
              : reel.g.retired
                ? '重返职场会中断退休收入。'
                : '转行后从第一职级起步，已掌握的技能保留。每月工作安排少于 25 份，工资按兼职计算。') +
          '</p>'
        s +=
          '<div class="recordLine">' +
          reel.I('book-open', 18) +
          '　' +
          reel.degreeLabel() +
          (reel.enrolled() ? '（在读）' : '') +
          '　·　当前专长　' +
          reel.industry(reel.g.focus) +
          ' ' +
          Math.floor(reel.g.skills[reel.g.focus]) +
          ' 点</div>'
        const offers = reel.jobs.map((j, i) => ({ j, i, ...reel.entryRule(i) }))
        const priority = (x) =>
          x.current
            ? -1
            : x.ok
              ? x.i === reel.g.focus
                ? 5
                : x.points
                  ? 4
                  : 2
              : x.missing.length
                ? 0
                : 1
        offers.sort((a, b) => priority(b) - priority(a) || reel.g.skills[b.i] - reel.g.skills[a.i])
        s +=
          '<div class="row spread jobintro"><b>' +
          reel.I('briefcase-business', 20) +
          '　行业机会</b>' +
          (h >= 18 && !reel.enrolled()
            ? '<label><input type="checkbox" id="hirable"> 只看可入职</label>'
            : '') +
          '</div><div class="listing">' +
          offers
            .map(({ j, i, ok, missing, needsTest, test, current, points }) => {
              let reason = [...missing, ...(needsTest ? ['待通过' + test] : [])].join('　·　')
              const description = current
                ? '当前职位 · ' + reel.title()
                : ok
                  ? points
                    ? '技能匹配 · ' + Math.floor(reel.g.skills[i]) + ' 点'
                    : '基础岗位 · 可从零学起'
                  : reason
              const action = ok
                ? reel.B(
                    '入职',
                    () => {
                      if (!reel.changeJob(i)) return reel.toast('请重新查看岗位条件')
                      reel.log('签下新合同', '从' + reel.title() + '开始。', 'office', true)
                      reel.g.view = 'office'
                      update('入职成功')
                    },
                    'soft joinJob',
                  )
                : !current && needsTest && !missing.length
                  ? reel.B('参加考核', () => jobExam(i), 'soft examJob')
                  : reel.B(current ? '在职' : '未达标', null, 'soft', true)
              return (
                '<div class="item" data-post="' +
                i +
                '" data-ready="' +
                ok +
                '">' +
                reel.propPic(reel.vocationalArt[i], 46) +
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
                (!ok && !current ? '' : reel.applicantPay(i)) +
                action +
                '</div>'
              )
            })
            .join('') +
          '</div><p id="emptyJobs" hidden>没有新的可入职岗位。取消勾选查看转行条件。</p><small>专长可在计划中切换，毕业专业会保留。教育、财会可跨专业进修至 60 点再考核，临床岗位须走 18 岁的医学路线。考核仅为游戏模拟。</small>'
      } else
        s += n === 'projects' ? reel.careerPanel() : n === 'group' ? reel.groupPanel() : business()
      reel.modal('事业与经营', s, 'briefcase-business')
      if (n === 'job') reel.recruiting()
      return
    }
    if (['asset', 'shop', 'invest', 'life'].includes(n)) {
      let f = reel.finances(),
        hp = reel.R(
          reel.costIndex() * (280000 + Math.min(20, h - 18) * 21000) * reel.cityRate() ** 3,
        ),
        down = reel.R(hp * 0.3)
      s =
        tabs(
          [
            ['asset', h < 18 ? '零花钱' : '收支与房产'],
            ['shop', '置办物件'],
            ...(h >= 18
              ? [
                  ['invest', '投资组合'],
                  ['life', '品质生活'],
                  ['group', '旗下资产'],
                ]
              : []),
          ],
          n,
        ) +
        (h < 18 && n === 'asset'
          ? ''
          : '<div class="facts">' +
            fact('现金', reel.yuan(reel.g.cash)) +
            fact('负债', reel.yuan(reel.g.debt)) +
            fact('净资产', reel.yuan(reel.total())) +
            '</div>')
      if (h < 18 && n === 'asset')
        return reel.modal('我的存钱罐', s + reel.allowance(f), 'wallet', 'small')
      if (n === 'asset') {
        s +=
          reel.balanceChart(f) +
          '<small>新债按月计息 0.29%，旧债不追溯。收支含赡养、保险与生活维护费。自营首店按开办费计，旗下资产按权益估值。</small>'
        if (reel.g.debt)
          s += reel.B(
            '用可用现金提前还债',
            () => {
              let x = Math.min(reel.g.debt, reel.g.cash)
              reel.g.cash -= x
              reel.g.debt -= x
              reel.g.legacyDebt = Math.max(0, reel.g.legacyDebt - x)
              update('还款 ' + reel.yuan(x), 'asset')
            },
            'soft',
            !reel.g.cash,
          )
        if (h >= 18)
          s += reel.g.house
            ? item(
                reel.g.house.city + ' · 自有住房',
                '估值 ' + reel.yuan(reel.g.house.value),
                reel.B(
                  '出售',
                  () =>
                    reel.confirmIt('出售房产？', '按估值结算，原有债务仍需偿还。', () => {
                      reel.g.cash += reel.g.house.value
                      reel.g.house = null
                      update('住房已出售', 'asset')
                    }),
                  'soft',
                ),
              )
            : item(
                reel.g.city + ' · 买房',
                '总价 ' + reel.yuan(hp) + '　首付 ' + reel.yuan(down) + '，余额计入负债',
                reel.B(
                  '买下',
                  () =>
                    reel.confirmIt(
                      '购置住房',
                      '首付 ' + reel.yuan(down) + '，将增加 ' + reel.yuan(hp - down) + ' 债务。',
                      () => {
                        reel.g.cash -= down
                        reel.g.debt += hp - down
                        reel.g.house = { city: reel.g.city, value: hp }
                        reel.add('safe', 15)
                        reel.mark('安家')
                        reel.log('终于有了家', '在' + reel.g.city + '拿到了钥匙。', 'modern', true)
                        update('新家已经布置好')
                      },
                    ),
                  'soft',
                  reel.g.cash < down,
                ),
              )
      } else if (n === 'shop')
        s += reel.goods
          .map(([t, c, a, d], i) => {
            let r = reel.g.items.includes(i)
              ? '已拥有'
              : a > h
                ? a + ' 岁解锁'
                : c > reel.g.cash
                  ? '现金不足'
                  : ''
            return item(
              t + '　' + reel.yuan(c),
              d,
              reel.B(
                r || '购买',
                () => {
                  reel.g.cash -= c
                  reel.g.items.push(i)
                  reel.add('joy', 7)
                  if (i === 6) reel.add('happy', 9)
                  reel.log('添置了' + t, d)
                  update('获得' + t)
                },
                'soft',
                !!r,
              ),
              ['radio', 'bike', 'pc', 'guitar', 'camera', 'car', 'house', 'hammer'][i],
            )
          })
          .join('')
      else s += n === 'life' ? reel.luxPanel() : reel.portfolio()
      return reel.modal('家庭账本', s, 'wallet')
    }
  }
  function business() {
    let b = reel.g.biz
    if (!b)
      return (
        '<p>可支配现金 ' +
        reel.yuan(reel.g.cash) +
        '。开业后从下月开始结算。建议留出至少三个月生活费。</p>' +
        reel.stores
          .map(([t, c, i, r, , a], id) =>
            item(
              t + '　' + reel.yuan(c),
              '专长 ' + reel.industry(i) + ' · 每月固定费用 ' + reel.yuan(r),
              reel.B(
                reel.g.a < a ? a + '岁开放' : reel.g.cash < c ? '资金不足' : '筹备',
                () => launchStore(id),
                'soft',
                reel.g.a < a || reel.g.cash < c,
              ),
              'store',
            ),
          )
          .join('')
      )
    let t = reel.trading(),
      st = reel.stores[b.kind],
      share = b.partner < 0 ? '独资' : reel.g.people[b.partner].name + ' 占股 30%'
    function tweak(k, v, fee = 0) {
      b[k] = v
      reel.g.cash -= fee
      update('经营安排已更改', 'biz')
    }
    return (
      '<div class="note trading">' +
      reel.propPic(['radio', 'book', 'pc', 'sprout', 'camera', 'gift'][b.kind] || 'job', 73) +
      '<h3>' +
      st[0] +
      '　·　' +
      reel.modes[b.mode] +
      '</h3><small>' +
      share +
      ' · ' +
      b.staff +
      ' 名雇员 · 累计净收益 ' +
      reel.yuan(b.total) +
      '</small></div><div class="facts">' +
      fact('本月营业额', reel.yuan(t.earn)) +
      fact('预计开销', reel.yuan(t.cost)) +
      fact('你的损益', reel.yuan(t.net)) +
      '</div><div class="wrap">' +
      reel.modes
        .map((s, i) => reel.B(s, () => tweak('mode', i), b.mode === i ? 'primary' : 'soft'))
        .join('') +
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
          reel.R(b.quality) +
          bar(b.quality) +
          ' 知名度 ' +
          reel.R(b.reach) +
          bar(b.reach) +
          '</span>',
        '每月副业时间不足 10 份时，亲自经营收入会减少。',
        reel.B(
          '研发 ¥500',
          () => tweak('quality', reel.clamp(b.quality + 8), 500),
          'soft',
          b.mode !== 0 || reel.g.cash < 500 || b.quality >= 100,
        ),
      ) +
      item(
        '团队 · ' + b.staff + ' 人',
        '每人每月 ¥1,750 · 雇用成本 ¥800',
        reel.B(
          '招人',
          () => tweak('staff', b.staff + 1, 800),
          'soft',
          b.mode >= 2 || b.staff >= 12 || reel.g.cash < 800,
        ) + reel.B('减员', () => tweak('staff', b.staff - 1), 'link', b.mode >= 2 || !b.staff),
      ) +
      item(
        '营销预算',
        '每月扣除',
        [0, 500, 1500]
          .map((v) =>
            reel.B(
              reel.yuan(v),
              () => tweak('ad', v),
              b.ad === v ? 'primary' : 'soft',
              b.mode === 3,
            ),
          )
          .join(''),
      ) +
      item(
        '定价策略',
        '价格和成本比例同步变化',
        ['薄利', '常规', '精品']
          .map((s, i) =>
            reel.B(s, () => tweak('price', i), b.price === i ? 'primary' : 'soft', b.mode >= 2),
          )
          .join(''),
      ) +
      reel.B(
        '转让生意',
        () =>
          reel.confirmIt('结束经营？', '设备折价收回部分启动资金，保留人脉和经验。', () => {
            if (b.total < 0) {
              reel.g.flags.fail = reel.g.a
              reel.learn(2, reel.g.gift === 7 ? 22 : 12)
              reel.mark('跌倒过的创业者')
            }
            reel.g.cash += reel.R(st[1] * 0.3 * (b.partner >= 0 ? 0.7 : 1))
            reel.g.biz = null
            update('已转让，经验保留')
          }),
        'link',
      )
    )
  }
  function launchStore(i) {
    let [t, c, j] = reel.stores[i],
      list = reel.awake().filter((p) => p.id >= 2 && !p.kid && reel.close(p) >= 45)
    function launchIt(p) {
      reel.g.cash -= p ? reel.R(c * 0.7) : c
      reel.g.biz = {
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
      reel.g.flags.warn = 0
      reel.g.plan = reel.preset[2].slice()
      if (p) reel.remember(p, '一起挂出' + t + '的招牌')
      reel.mark(t + '主理人')
      reel.g.view = 'office'
      reel.log('店门开了', t + '，第一天。', 'office', true)
      update('开业 · 生活计划已为副业留出时间', 'biz')
    }
    reel.modal(
      '筹备' + t,
      '<p>熟悉的伙伴能承担 30% 资金，也分享 30% 的损益。' +
        reel.industry(j) +
        '技能会影响收入。选择后立即开业，计划切换为「多赚一点」。</p>' +
        reel.B('独资开店　' + reel.yuan(c), () => launchIt(), 'primary') +
        reel.hr +
        list
          .slice(0, 8)
          .map((p) =>
            item(
              p.name,
              p.career + ' · ' + p.person,
              reel.B('合伙 ' + reel.yuan(c * 0.7), () => launchIt(p), 'soft'),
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
    let field = reel.g.focus === 6 ? 4 : reel.g.focus
    const degree = reel.g.story.choices[index].e.edu
    const draw = () => {
      reel.modal(
        '填报专业',
        '<p>你将就读' +
          (degree === 2 ? '四年制本科' : '专科') +
          '。在校期间每月有专业课，毕业后转练别的专长也会保留学历。临床医学需单独报考。</p>' +
          '<div class="majorList">' +
          reel.jobs
            .map(([name], i) =>
              i === 6
                ? ''
                : reel.B(
                    reel.propPic(reel.vocationalArt[i], 38) + name,
                    () => {
                      field = i
                      draw()
                    },
                    field === i ? 'primary' : 'soft',
                  ),
            )
            .join('') +
          '</div><div class="row spread"><small>毕业方向　' +
          reel.industry(field) +
          ' · ' +
          reel.jobs[field][2].split('|')[0] +
          '</small>' +
          reel.B(
            '确认就读 · ' + reel.industry(field),
            () => reel.pickStory(index, field),
            'primary confirmMajor',
          ) +
          '</div>',
        'book-open',
        '',
      )
      reel.$('.confirmMajor').focus({ preventScroll: true })
    }
    draw()
  }

  function jobExam(i) {
    const rule = reel.entryRule(i)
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
        [
          '逐户记录顾虑，安排现场勘察和方案协商',
          '口头承诺费用一律免除',
          '只听出资最多的一家的意见',
        ],
      ],
      12: [
        '仓库进货 ' + qty + ' 件，单价 ' + price + ' 元。已付 30 元定金抵货款，尾款还要付多少？',
        [reel.yuan(qty * price - 30), reel.yuan(qty * price), reel.yuan(qty * price + 30)],
      ],
    }
    const [q, answers] = questions[i]
    reel.modal(
      reel.industry(i) + ' · ' + rule.test,
      '<p>' +
        q +
        '</p><div class="opts">' +
        reel
          .shuffle([0, 1, 2], Date.now())
          .map((x) =>
            reel.B(
              answers[x],
              () => {
                if (reel.g.energy < 20 || reel.g.flags['exam' + i]) return
                reel.act(
                  rule.test,
                  x === 0 ? { flag: 'exam' + i, rep: 2 } : { eye: 1 },
                  x === 0
                    ? '考核通过，可以应聘' + reel.industry(i) + '岗位'
                    : '参考答案 · ' + answers[0],
                  20,
                  () => panel('job'),
                )
              },
              'soft',
              reel.g.energy < 20,
            ),
          )
          .join('') +
        '</div><small>每次考核消耗 20 精力，当前剩余 ' +
        reel.g.energy +
        '。通过后长期有效。</small>',
      'briefcase-business',
      'small',
      () => panel('job'),
    )
  }
  Object.assign(reel, {
    bar,
    fact,
    item,
    tabs,
    update,
    panel,
    business,
    launchStore,
    chooseMajor,
    jobExam,
  })
}
