export default function installDestiny(reel) {
  // Hazard bands are game parameters. Targets are cumulative probabilities for a baseline life.
  function deathRisk(
    age,
    mode = 1,
    hp = 85,
    stress = 26,
    scars = 0,
    acute = false,
    hazard = false,
  ) {
    const rate =
      age < 18
        ? 0.00018
        : age < 40
          ? 0.000775
          : age < 60
            ? 0.00536
            : age < 80
              ? 0.0279
              : Math.min(0.75, 0.049 * 1.13 ** (age - 80))
    let extra =
      1 +
      Math.max(0, 70 - hp) / 55 +
      Math.max(0, stress - 62) / 80 +
      scars * 0.2 +
      (acute ? 0.57 : 0) +
      (hazard ? 0.125 : 0)
    if (hp > 90 && stress < 35) extra *= 0.92
    if (age >= 115) return 1
    return Math.min(0.97, rate * extra * [age < 65 ? 0.045 : 0.5, 1, 2.4][mode])
  }
  function mortality() {
    const risky = [4, 7, 11].includes(reel.g.job) && !reel.g.retired
    if (
      reel.toss('mortality' + reel.g.a) >=
      deathRisk(
        reel.g.a,
        reel.g.danger,
        reel.g.hp,
        reel.g.stress,
        reel.g.scars.length,
        reel.g.condition?.severe,
        risky,
      )
    )
      return false
    reel.g.cause = reel.g.condition?.severe
      ? reel.g.condition.name + '引发并发症'
      : reel.g.a >= 84
        ? '在睡梦中安然离世'
        : reel.g.a < 45 && reel.rnd('cause' + reel.g.a) < 0.56
          ? '一场突如其来的交通事故'
          : reel.g.scars.length
            ? '旧疾复发'
            : '突发疾病'
    reel.log(
      '最后一格底片',
      reel.g.cause + '。故事在' + reel.idate() + '停了下来。',
      'cinema',
      true,
    )
    reel.endLife()
    return true
  }
  const conditions = [
    ['换季流感', '夜里开始发冷，第二天连说话都费劲。', 160, 1, 6],
    ['崴伤脚踝', '台阶有点滑，你扶住了栏杆，脚踝却很快肿了起来。', 320, 2, 7],
    ['阑尾急症', '检查结束，医生建议尽早住院。', 7600, 2, 16],
    ['转弯处的急刹车', '路口一声闷响。醒来时，窗帘缝里透着白光。', 36000, 7, 26, '行动受限'],
    ['反复的偏头痛', '与其继续忍耐，你决定重新安排接下来的日程。', 1800, 3, 10, '慢性疼痛'],
    ['腰背劳损', '弯腰捡起钥匙的瞬间，背后像拉紧了一根弦。', 2400, 4, 11, '腰背旧伤'],
    ['腕部骨折', '熟悉的动作突然做不了了。你开始用另一只手握笔。', 9300, 4, 17, '腕部旧伤'],
    ['血糖异常', '体检中心来电，请你带上最近的报告。', 4200, 6, 12, '代谢慢病'],
    ['心脏骤然不适', '医生把影像推到面前，建议尽快调整工作与作息。', 37000, 6, 24, '心血管慢病'],
    ['髋部受伤', '原来每天散步的路，突然变得很长。', 28500, 8, 26, '行动受限'],
    ['视力衰退', '你看不清公交站牌上最小的那行字。', 8200, 3, 14, '低视力'],
    ['听力变化', '家人走近了些，才发现你没听见门铃。', 6800, 3, 9, '听力受损'],
    ['劳动中的意外', '设备临时停机。同事把你送到了急诊。', 24000, 5, 22, '行动受限'],
    ['一次洪水', '雨下了一整夜。转移途中你受了伤，还有些东西没能带走。', 15000, 4, 16],
  ]
  function incident() {
    if (
      reel.g.condition ||
      reel.g.story ||
      reel.g.a < 1 ||
      (reel.g.lastSick && reel.stamp() - reel.g.lastSick < 11)
    )
      return false
    let risk =
      (reel.g.flags.ramp ? 0.86 : 1) *
      (reel.g.a < 14 ? 0.085 : reel.g.a < 40 ? 0.055 : reel.g.a < 65 ? 0.103 : 0.19) *
      (1 + (reel.g.stress > 70 ? 0.55 : 0) + (reel.g.hp < 50 ? 0.8 : 0)) *
      [0.75, 1, 1.42][reel.g.danger]
    if (reel.toss('mishap' + reel.stamp()) >= risk / 12) return false
    const ids = [
      0,
      1,
      2,
      3,
      6,
      13,
      ...(reel.g.a >= 19 ? [4, 5] : []),
      ...(reel.g.a >= 37 ? [7, 8] : []),
      ...(reel.g.a >= 60 ? [9, 10, 11] : []),
      ...([4, 11].includes(reel.g.job) ? [12, 12] : []),
    ]
    let fresh = ids.filter((i) => !reel.g.past.includes(conditions[i][0]))
    let i = reel.choose(fresh.length ? fresh : ids, 'ill' + reel.stamp())
    return openIncident(i)
  }
  function openIncident(i) {
    const [name, b, fee, n, h, scar] = conditions[i],
      minor = reel.g.a < 18,
      price = minor
        ? 0
        : reel.R(
            fee * (reel.g.insurance ? 0.19 : 0.78) * (0.84 + reel.rnd('fee' + reel.stamp()) * 0.35),
          )
    reel.g.lastSick = reel.stamp()
    reel.g.view = 'clinic'
    reel.g.condition = {
      name,
      i,
      fee: 0,
      months: n,
      severe: h >= 16,
      scar: scar || '',
      leave: 0,
      base: price,
      loss: h,
      waiting: true,
      insured: !!reel.g.insurance,
    }
    reel.add('hp', -h)
    if (i === 13 && reel.g.a >= 18)
      reel.add(
        'cash',
        -Math.min(reel.g.cash, reel.R(3000 + reel.rnd('flood' + reel.stamp()) * 9000)),
      )
    const med = (l, hint, action, amount, e) => reel.C(l, hint, { action, bill: amount, ...e })
    let s = reel.E(
      name,
      b +
        (minor
          ? ' 家里会承担医疗费用。'
          : (reel.g.insurance ? '保险赔付后' : '基础保障后') +
            '，预计自付 ' +
            reel.yuan(price) +
            '。资金不足时可分期。'),
      med('住院治疗，暂缓工作', '恢复较快 · ' + reel.yuan(price), 'medLeave', price, {
        hp: 12,
        stress: -9,
      }),
      med(
        '安排门诊和复查',
        '持续照护 · ' + reel.yuan(reel.R(price * 0.65)),
        'medOut',
        reel.R(price * 0.65),
        {
          hp: 6,
          stress: 5,
        },
      ),
      med('亲友轮流照护', '可能留下后遗症', 'medKin', reel.R(price * 0.4), { hp: 3, joy: -5 }),
    )
    s.tag = 'health'
    if (reel.g.rules.care && h < 10) {
      reel.issue(s, true)
      reel.decide(1)
      return false
    }
    return reel.issue(s, true)
  }
  function treat(e, r) {
    let d = reel.g.condition
    if (!d) return
    if (e.action === 'medRehab') {
      reel.g.scars = reel.g.scars.filter((x) => x !== e.scar)
      return
    }
    d.waiting = false
    d.therapy = e.action
    d.leave = e.action === 'medLeave' ? Math.ceil(d.months / 2) : 0
    if (e.action === 'medKin') d.months += 3
    d.fee = reel.g.a >= 18 ? reel.R(d.base * 0.04) : 0
    let cost = e.bill || 0
    if (d.insured) reel.g.claims += reel.R(cost * 3)
    reel.g.debt += Math.max(0, cost - reel.g.cash)
    reel.g.cash = Math.max(0, reel.g.cash - cost)
    r.text =
      '疗程 ' +
      d.months +
      ' 个月。' +
      (d.leave ? '休养期间收入减少。' : '复查日已经记在手记里。') +
      ' 本次支出 ' +
      reel.yuan(cost) +
      '。'
    r.why.push(d.insured ? '已使用商业保险' : '适用基础保障', '后续每月 ' + reel.yuan(d.fee))
  }
  function careMonth() {
    const d = reel.g.condition
    if (reel.g.style.includes('康养公寓')) reel.add('hp', 0.28)
    if (reel.g.scars.length) reel.add('hp', -0.075 * reel.g.scars.length)
    if (!d || d.waiting) return
    d.leave = Math.max(0, d.leave - 1)
    reel.add('hp', reel.g.plan[5] > 15 ? 1.85 : 0.85)
    if (--d.months > 0) return
    let scar =
      d.scar &&
      reel.toss('chronic' + reel.stamp()) <
        reel.clamp(
          (d.therapy === 'medKin' ? 0.59 : d.therapy === 'medLeave' ? 0.14 : 0.34) +
            (reel.g.hp < 40 ? 0.22 : 0) -
            (reel.g.plan[5] >= 25 ? 0.08 : 0),
          0.05,
          0.92,
        )
    if (scar && !reel.g.scars.includes(d.scar)) {
      reel.g.scars.push(d.scar)
      reel.defer(2, {
        story: reel.E(
          '重新学习日常',
          d.scar + '改变了一些熟悉的动作。社区有一份新的培训名单。',
          reel.C('练习远程办公', '换一条谋生的路', { learn: [3, 10], eye: 5 }),
          reel.C('结识同伴，交流经验', '慢慢重建信心', { eq: 8, stress: -10 }),
          reel.C('开始新的康复计划', '重排生活', { plan: 3, hp: 10 }),
        ),
      })
    }
    let text = d.name + (scar ? '留下了' + d.scar + '，可在健康档案安排后续照护。' : '的疗程结束。')
    reel.log('复诊的结果', text, 'clinic', true)
    reel.g.letters.push(text)
    reel.g.records.push([reel.idate(), text])
    reel.g.condition = null
  }
  const tracks = [
    ['科研', 3, 65, 2, '申请课题', '实验方案', '同行评审', '技术转化'],
    ['金融投资', 12, 55, 1, '尽职调查', '建立组合', '投委会', '带领基金'],
    ['自媒体', 9, 24, 0, '拍摄短片', '回应观众', '制作长片', '建立团队'],
    ['独立游戏', 3, 35, 0, '写原型', '公开试玩', '发行作品', '独立制作人'],
    ['公益教育', 0, 24, 0, '募集图书', '联系学校', '组织志愿者', '长期资助'],
    ['自由写作', 8, 24, 0, '收集素材', '撰写初稿', '编辑修订', '签订出版合同'],
    ['乡村建设', 11, 18, 0, '改良土壤', '统一收购', '建立品牌', '建设合作社'],
    ['家庭照护', 0, 0, 0, '制定日程', '安排就医', '改善住房', '社区互助'],
    ['海外进修', 8, 32, 1, '申请资助', '语言考试', '交流学习', '返乡分享'],
    ['律师', 10, 76, 2, '资格研读', '执业考核', '实务助理', '独立办案'],
    ['建筑师', 13, 65, 2, '制图实习', '资格考核', '项目设计', '主持建造'],
    ['物流调度', 4, 15, 0, '熟悉线路', '排班调度', '管理仓库', '组建车队'],
  ]
  function undertake(t) {
    let [name, idx, min, edu, ...acts] = tracks[t]
    if (
      reel.g.a < 18 ||
      reel.g.energy < 15 ||
      reel.g.skills[idx] < min ||
      reel.g.edu < edu ||
      (edu && reel.enrolled())
    )
      return
    if (reel.g.track !== t) {
      reel.g.track = t
      reel.g.trackXP = reel.g.habits[t] || 0
    }
    const act = acts[reel.g.trackXP % 4]
    let good =
      reel.toss('career' + [t, reel.stamp(), reel.g.serial++]) <
      0.7 + Math.min(0.25, reel.g.skills[idx] / 600)
    reel.g.energy -= 15
    reel.learn(idx, good ? 4 : 2)
    let revenue = good
      ? reel.g.trackXP >= 3
        ? reel.R((400 + reel.g.trackXP * 72) * (0.7 + reel.rnd('pay' + reel.g.serial)))
        : 0
      : 0
    if (good) {
      reel.g.trackXP++
      reel.g.habits[t] = reel.g.trackXP
      if (t === 2) reel.g.fans += reel.R(reel.rnd(reel.g.serial + 'fan') * 4200)
      if (reel.g.trackXP === 4) {
        reel.mark(name)
        if (!reel.g.style.includes(name)) reel.g.style.push(name)
        reel.defer(2, { story: projectStory(t) })
        if ([2, 3, 5].includes(t)) reel.g.royalty += 210
        if (t === 7) reel.kin().forEach((p) => reel.remember(p, '陪伴左右', 9))
      }
    } else reel.add('stress', 6)
    reel.add('cash', revenue)
    let text =
      act +
      (good
        ? '顺利完成。' + (revenue ? '获得 ' + reel.yuan(revenue) : '')
        : '需要重来一次，积累了一些经验。')
    if (good && reel.g.trackXP === 4) text += ' 两个月后将迎来新的委托。'
    reel.log(name, text, reel.place(), good && reel.g.trackXP === 4)
    return text
  }
  // These follow-ups depend on mastery, and can arrive after a change of direction.
  const projectCases = [
    [
      '未通过的重复实验',
      '合作团队照着你公开的步骤做了三遍，结果都不一样，明早就是答辩。',
      '延期，邀请对方复核 m3 s12 r12',
      '公布异常数据并撤回申请 w14 r-6',
      '用最后的经费连夜复现 c-5300 h-7 ~2 #课题负责人',
    ],
    [
      '净值跌破警戒线',
      '合伙人提出暂停赎回，最早支持你的那位客户却突然急需用钱。',
      '按约清算手头仓位 m12 r14 s7',
      '拿出自己的钱垫付 c-32000 r22',
      '公开说明并争取时间 e7 r15 ~2',
    ],
    [
      '镜头外的人',
      '直播卖光了整村的橘子，山路却塌了，买家开始申请退款。',
      '包车走另一条山路 c-15000 r25 !fan',
      '逐单退款，把损失说清 m12 r9 s9',
      '改为预售果酱 m2 c36000 ~3',
    ],
    [
      '上线后的第一个夜晚',
      '有人用你游戏里的小屋给远方的家人留了一封信。新版会清掉这间屋。',
      '推迟更新，保留所有旧屋 m3 h-6 r20',
      '免费开放存档转换工具 m0 m3 r12',
      '让玩家合编一张新地图 !royalty ~2 #社区策划',
    ],
    [
      '最后一站校车',
      '最远的两户孩子每天要在山路上走两个小时。校车绕路得多花一笔钱。',
      '承担一年的油钱 c-18000 y18',
      '争取把闲置教室改成教学点 m0 r20 ~2',
      '跟司机走一次路线 m4 e8',
    ],
    [
      '故事里的人来信',
      '小说重印前，有人认出了自己的生活，请求把其中一章抽掉。',
      '重写那个结尾 m8 s9 !royalty',
      '停止重印，给对方回信 r13 j-6',
      '邀请对方一起写后记 m8 c16000 ~2',
    ],
    [
      '收成太好了',
      '大丰收赶上收购价跌到谷底，冷库只够放半村的收成。',
      '按户平均分配库位 m12 e8',
      '自费租用邻县冷库 c-46000 r22',
      '联络食堂按周供货 m2 c28000 ~2',
    ],
    [
      '照护者的假日',
      '志愿小组有了第一笔捐款，照护者们想把它用来换一个能睡整觉的晚上。',
      '建立夜间轮班表 m10 s-16',
      '请专业人员培训社工 m0 r16',
      '出资增设临时照护床位 c-65000 y22 #互助站发起人',
    ],
    [
      '两地的邀请函',
      '曾经进修的学院给你寄来聘书，同一天故乡的第一届学生要毕业。',
      '接受一年客座邀请 c29000 s14 #客座讲师',
      '在故乡开一间交流教室 m0 r15',
      '邀两地合作远程授课 m3 !royalty ~2',
    ],
    [
      '装满车票的纸袋',
      '一位退休工人把二十年的出差车票倒在桌上。他想证明自己在那家工厂干过。',
      '按年月整理证据 m10 r16 s9',
      '联系以前的工友 e8 r14 ~1',
      '把这类经历写进公益手册 m8 #法律志愿者',
    ],
    [
      '新楼图纸的一角',
      '一位坐轮椅的住户问，为什么要绕半栋楼才能从坡道回家。',
      '承担改图费重新设计 c-24000 m13 r22',
      '带甲方现场走一遍 e12 r14 ~2',
      '邀请住户参加评图 m0 i9',
    ],
    [
      '大雪封路的除夕',
      '最后一车年货还在中转站，司机们都想回家，电话响个不停。',
      '全员休整，支付违约金 c-28000 r-5 h7',
      '联系本地商户代送 m2 c18000 ~2',
      '逐户说明，年后补送 s12 e12',
    ],
  ]
  function projectStory(t) {
    const [title, body, ...options] = projectCases[t]
    const s = reel.E(
      title,
      tracks[t][0] + ' · ' + body,
      ...options.map((opt) => reel.nodeChoice(opt, null, { kind: 'career' })),
    )
    s.tag = 'career'
    s.project = t
    s.major = true
    return s
  }
  const careers = [
    '黑板上的春天',
    '余音不散',
    '柜台后的掌柜',
    '指尖上的时代',
    '机器轰鸣的年月',
    '人间有味',
    '灯下白衣',
    '跑道的尽头',
    '字里行间',
    '镜头之外',
    '小事里的担当',
    '一方水土',
    '账簿与尺度',
    '给生活上色',
  ]
  const honors = [
    ['未展开的纸飞机', () => reel.g.a < 15],
    ['年轻的底片', () => reel.g.a >= 15 && reel.g.a < 30],
    ['中途落下的帷幕', () => reel.g.a >= 30 && reel.g.a < 60],
    ['白发的约定', () => reel.g.a >= 90],
    ['跨越世纪的人', () => reel.g.a >= 100],
    [
      '清贫也自在',
      () => reel.total() >= 0 && reel.total() < 100000 && reel.g.happy > 65 && reel.g.a >= 55,
    ],
    ['背负未了的账单', () => reel.g.debt > reel.g.cash && reel.g.debt > 100000],
    ['身家千万', () => reel.total() > 1e7],
    ['一亿种选择', () => reel.total() > 1e8],
    ['股息支付生活', () => reel.g.yield > 100000],
    ['瓦片上的光', () => reel.g.house],
    ['有山有院', () => reel.g.flags.villa],
    ['在世界另一端', () => reel.g.style.includes('海外进修')],
    ['沿海公路', () => reel.g.flags.lux2],
    ['旧厂的新生', () => reel.g.flags.lux11],
    ['奖学金的回音', () => reel.g.flags.lux7],
    ['在家乡扎根', () => reel.g.a >= 60 && reel.g.city === reel.homeTown()],
    ['异乡成家', () => reel.g.spouse >= 0 && reel.g.city !== reel.homeTown()],
    ['两个人的晚餐', () => reel.g.spouse >= 0 && !reel.g.people.some((p) => p.kid)],
    ['兄弟姐妹的家', () => reel.g.people.filter((p) => p.kid).length >= 2],
    ['有人叫我爸妈', () => reel.g.people.some((p) => p.kid)],
    ['把路走给自己', () => reel.g.spouse < 0 && reel.g.a >= 50],
    ['交到下一双手', () => reel.g.generation > 1],
    ['重新学会生活', () => reel.g.scars.length],
    ['病历的最后一页', () => reel.g.records.length >= 4],
    ['离职后再出发', () => reel.g.flags.lost && reel.g.job >= 0],
    ['不止一门生意', () => reel.g.holdings.filter((b) => !b.type).length >= 2],
    ['敲钟的清晨', () => reel.g.medals.includes('敲钟那天')],
    ['自幼相知', () => reel.g.people[2].mem.length >= 6],
    ['跌倒十次以后', () => reel.g.losses >= 10],
    ['不甘平庸', () => reel.g.successes > 21],
    ['满堂的朋友', () => reel.g.people.filter((p) => p.mem.length >= 5).length >= 6],
    ['隔代的笑声', () => reel.g.people.some((p) => p.desc)],
    ['心愿有回音', () => reel.g.questDone],
    ['提前告别工位', () => reel.g.flags.earlyRetire],
    ['早早地看过海', () => reel.g.flags.sea && reel.g.a <= 50],
    ['不言放弃的人', () => reel.g.flags.relief && reel.g.debt === 0],
    ['迟来的回信', () => reel.g.memory === 6 && reel.g.people[2].mem.length >= 3],
    ...tracks.map(([n], t) => [n + '的人生', () => (reel.g.habits[t] || 0) >= 4]),
    ...careers.map((n, i) => [
      n,
      () => reel.g.skills[i] >= 100 || (reel.g.job === i && reel.g.level >= 2),
    ]),
  ]
  function themes(old) {
    const priority = (t) => {
      const career = careers.indexOf(t),
        side = tracks.findIndex(([n]) => t === n + '的人生')
      if (reel.g.a < 30 && ['未展开的纸飞机', '年轻的底片'].includes(t)) return 130
      if (side !== -1) return 74 + Math.min(40, reel.g.habits[side] * 4)
      if (career !== -1)
        return (
          30 + reel.g.skills[career] * 0.15 + (reel.g.job === career ? 18 + 5 * reel.g.level : 0)
        )
      if (
        [
          '敲钟的清晨',
          '一亿种选择',
          '隔代的笑声',
          '不止一门生意',
          '奖学金的回音',
          '跨越世纪的人',
          '不言放弃的人',
        ].includes(t)
      )
        return 95
      if (
        [
          '交到下一双手',
          '有人叫我爸妈',
          '兄弟姐妹的家',
          '自幼相知',
          '有山有院',
          '旧厂的新生',
          '股息支付生活',
          '提前告别工位',
          '两个人的晚餐',
        ].includes(t)
      )
        return 65
      return t === '走完这一程' ? 0 : 30
    }
    const score = (t) => priority(t) + reel.rnd('title' + t) * 9
    return [...honors.filter(([, fn]) => fn()).map(([t]) => t), ...old].sort(
      (a, b) => score(b) - score(a),
    )
  }
  function acrossYears(items, limit) {
    if (items.length <= limit) return items
    return Array.from(
      { length: limit },
      (_, i) => items[reel.R((i * (items.length - 1)) / (limit - 1))],
    )
  }
  function highlightReel() {
    const log = reel.g.log.filter((x) => x.major)
    return log.length ? acrossYears(log, 20) : reel.g.log.slice(-1)
  }
  function epilogue() {
    const people = reel.g.people
      .filter((p) => p.mem.length)
      .sort((a, b) => b.mem.length - a.mem.length)
      .slice(0, 3)
    return {
      people: people.map((p) => p.name + ' · ' + p.mem.at(-1)[1]),
      given: reel.g.people
        .filter((p) => p.guided || p.fulfilled || p.favors > 0)
        .map((p) => p.name),
      missed: reel.g.missed.slice(-5),
      choices: acrossYears(reel.g.decisions, 10),
      peak: Math.max(reel.g.cash, reel.g.high),
      losses: reel.g.losses,
      wins: reel.g.successes,
      styles: reel.g.style.slice(),
    }
  }
  function collectMemo(e) {
    const old = reel.meta.book || {}
    reel.meta.book = {}
    for (let [k, a] of Object.entries({
      身份: [reel.headline(), ...reel.g.medals, ...reel.g.style],
      故事: reel.g.past,
      足迹: [reel.g.city, ...reel.g.visits],
      人物: e.summary.given,
      结局: e.results,
    }))
      reel.meta.book[k] = [...new Set([...(old[k] || []), ...a])].slice(-800)
  }
  Object.assign(reel, {
    deathRisk,
    mortality,
    conditions,
    incident,
    openIncident,
    treat,
    careMonth,
    tracks,
    undertake,
    projectCases,
    projectStory,
    careers,
    honors,
    themes,
    acrossYears,
    highlightReel,
    epilogue,
    collectMemo,
  })
}
