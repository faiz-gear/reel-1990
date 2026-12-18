import type * as M from './model'
import type { Context } from './session'
export default function destiny(ctx: Context) {
  function deathRisk(
    age: number,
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
    const risky = [4, 7, 11].includes(ctx.g.job) && !ctx.g.retired
    if (
      ctx.life.toss('mortality' + ctx.g.a) >=
      deathRisk(
        ctx.g.a,
        ctx.g.danger,
        ctx.g.hp,
        ctx.g.stress,
        ctx.g.scars.length,
        ctx.g.condition?.severe,
        risky,
      )
    )
      return false
    ctx.g.cause = ctx.g.condition?.severe
      ? ctx.g.condition.name + '引发并发症'
      : ctx.g.a >= 84
        ? '在睡梦中安然离世'
        : ctx.g.a < 45 && ctx.engine.rnd('cause' + ctx.g.a) < 0.56
          ? '一场突如其来的交通事故'
          : ctx.g.scars.length
            ? '旧疾复发'
            : '突发疾病'
    ctx.engine.log(
      '最后一格底片',
      ctx.g.cause + '。故事在' + ctx.engine.idate() + '停了下来。',
      'cinema',
      true,
    )
    ctx.story.endLife()
    return true
  }
  const conditions: [string, string, number, number, number, string?][] = [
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
      ctx.g.condition ||
      ctx.g.story ||
      ctx.g.a < 1 ||
      (ctx.g.lastSick && ctx.life.stamp() - ctx.g.lastSick < 11)
    )
      return false
    const risk =
      (ctx.g.flags.ramp ? 0.86 : 1) *
      (ctx.g.a < 14 ? 0.085 : ctx.g.a < 40 ? 0.055 : ctx.g.a < 65 ? 0.103 : 0.19) *
      (1 + (ctx.g.stress > 70 ? 0.55 : 0) + (ctx.g.hp < 50 ? 0.8 : 0)) *
      [0.75, 1, 1.42][ctx.g.danger]
    if (ctx.life.toss('mishap' + ctx.life.stamp()) >= risk / 12) return false
    const ids = [
      0,
      1,
      2,
      3,
      6,
      13,
      ...(ctx.g.a >= 19 ? [4, 5] : []),
      ...(ctx.g.a >= 37 ? [7, 8] : []),
      ...(ctx.g.a >= 60 ? [9, 10, 11] : []),
      ...([4, 11].includes(ctx.g.job) ? [12, 12] : []),
    ]
    const fresh = ids.filter((i) => !ctx.g.past.includes(conditions[i][0]))
    const i = ctx.engine.choose(fresh.length ? fresh : ids, 'ill' + ctx.life.stamp())
    return openIncident(i)
  }
  function openIncident(i: number) {
    const [name, b, fee, n, h, scar] = conditions[i],
      minor = ctx.g.a < 18,
      price = minor
        ? 0
        : ctx.data.R(
            fee *
              (ctx.g.insurance ? 0.19 : 0.78) *
              (0.84 + ctx.engine.rnd('fee' + ctx.life.stamp()) * 0.35),
          )
    ctx.g.lastSick = ctx.life.stamp()
    ctx.g.view = 'clinic'
    ctx.g.condition = {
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
      insured: !!ctx.g.insurance,
    }
    ctx.engine.add('hp', -h)
    if (i === 13 && ctx.g.a >= 18)
      ctx.engine.add(
        'cash',
        -Math.min(ctx.g.cash, ctx.data.R(3000 + ctx.engine.rnd('flood' + ctx.life.stamp()) * 9000)),
      )
    const med = (l: string, hint: string, action: string, amount: number, e: M.Effect) =>
      ctx.story.C(l, hint, { action, bill: amount, ...e })
    const s = ctx.story.E(
      name,
      b +
        (minor
          ? ' 家里会承担医疗费用。'
          : (ctx.g.insurance ? '保险赔付后' : '基础保障后') +
            '，预计自付 ' +
            ctx.data.yuan(price) +
            '。资金不足时可分期。'),
      med('住院治疗，暂缓工作', '恢复较快 · ' + ctx.data.yuan(price), 'medLeave', price, {
        hp: 12,
        stress: -9,
      }),
      med(
        '安排门诊和复查',
        '持续照护 · ' + ctx.data.yuan(ctx.data.R(price * 0.65)),
        'medOut',
        ctx.data.R(price * 0.65),
        {
          hp: 6,
          stress: 5,
        },
      ),
      med('亲友轮流照护', '可能留下后遗症', 'medKin', ctx.data.R(price * 0.4), { hp: 3, joy: -5 }),
    )
    s.tag = 'health'
    if (ctx.g.rules.care && h < 10) {
      ctx.life.issue(s, true)
      ctx.story.decide(1)
      return false
    }
    return ctx.life.issue(s, true)
  }
  function treat(e: M.Effect, r: M.Resolution) {
    const d = ctx.g.condition
    if (!d) return
    if (e.action === 'medRehab') {
      ctx.g.scars = ctx.g.scars.filter((x) => x !== e.scar)
      return
    }
    d.waiting = false
    d.therapy = e.action
    d.leave = e.action === 'medLeave' ? Math.ceil(d.months / 2) : 0
    if (e.action === 'medKin') d.months += 3
    d.fee = ctx.g.a >= 18 ? ctx.data.R(d.base * 0.04) : 0
    const cost = e.bill || 0
    if (d.insured) ctx.g.claims += ctx.data.R(cost * 3)
    ctx.g.debt += Math.max(0, cost - ctx.g.cash)
    ctx.g.cash = Math.max(0, ctx.g.cash - cost)
    r.text =
      '疗程 ' +
      d.months +
      ' 个月。' +
      (d.leave ? '休养期间收入减少。' : '复查日已经记在手记里。') +
      ' 本次支出 ' +
      ctx.data.yuan(cost) +
      '。'
    r.why.push(
      ctx.g.insurance ? '已使用商业保险' : '适用基础保障',
      '后续每月 ' + ctx.data.yuan(d.fee),
    )
  }
  function careMonth() {
    const d = ctx.g.condition
    if (ctx.g.style.includes('康养公寓')) ctx.engine.add('hp', 0.28)
    if (ctx.g.scars.length) ctx.engine.add('hp', -0.075 * ctx.g.scars.length)
    if (!d || d.waiting) return
    d.leave = Math.max(0, d.leave - 1)
    ctx.engine.add('hp', ctx.g.plan[5] > 15 ? 1.85 : 0.85)
    if (--d.months > 0) return
    const scar =
      d.scar &&
      ctx.life.toss('chronic' + ctx.life.stamp()) <
        ctx.data.clamp(
          (d.therapy === 'medKin' ? 0.59 : d.therapy === 'medLeave' ? 0.14 : 0.34) +
            (ctx.g.hp < 40 ? 0.22 : 0) -
            (ctx.g.plan[5] >= 25 ? 0.08 : 0),
          0.05,
          0.92,
        )
    if (scar && !ctx.g.scars.includes(d.scar)) {
      ctx.g.scars.push(d.scar)
      ctx.life.defer(2, {
        story: ctx.story.E(
          '重新学习日常',
          d.scar + '改变了一些熟悉的动作。社区有一份新的培训名单。',
          ctx.story.C('练习远程办公', '换一条谋生的路', { learn: [3, 10], eye: 5 }),
          ctx.story.C('结识同伴，交流经验', '慢慢重建信心', { eq: 8, stress: -10 }),
          ctx.story.C('开始新的康复计划', '重排生活', { plan: 3, hp: 10 }),
        ),
      })
    }
    const text =
      d.name + (scar ? '留下了' + d.scar + '，可在健康档案安排后续照护。' : '的疗程结束。')
    ctx.engine.log('复诊的结果', text, 'clinic', true)
    ctx.g.letters.push(text)
    ctx.g.records.push([ctx.engine.idate(), text])
    ctx.g.condition = null
  }
  const tracks: [string, number, number, number, ...string[]][] = [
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
  function undertake(t: number) {
    const [name, idx, min, edu, ...acts] = tracks[t]
    if (
      ctx.g.a < 18 ||
      ctx.g.energy < 15 ||
      ctx.g.skills[idx] < min ||
      ctx.g.edu < edu ||
      (edu && ctx.engine.enrolled())
    )
      return
    if (ctx.g.track !== t) {
      ctx.g.track = t
      ctx.g.trackXP = ctx.g.habits[t] || 0
    }
    ctx.g.trackXP ??= ctx.g.habits[t] || 0
    const act = acts[ctx.g.trackXP % 4]
    const good =
      ctx.life.toss('career' + [t, ctx.life.stamp(), ctx.g.serial++]) <
      0.7 + Math.min(0.25, ctx.g.skills[idx] / 600)
    ctx.g.energy -= 15
    ctx.engine.learn(idx, good ? 4 : 2)
    const revenue = good
      ? ctx.g.trackXP >= 3
        ? ctx.data.R((400 + ctx.g.trackXP * 72) * (0.7 + ctx.engine.rnd('pay' + ctx.g.serial)))
        : 0
      : 0
    if (good) {
      ctx.g.trackXP++
      ctx.g.habits[t] = ctx.g.trackXP
      if (t === 2) ctx.g.fans += ctx.data.R(ctx.engine.rnd(ctx.g.serial + 'fan') * 4200)
      if (ctx.g.trackXP === 4) {
        ctx.engine.mark(name)
        if (!ctx.g.style.includes(name)) ctx.g.style.push(name)
        ctx.life.defer(2, { story: projectStory(t) })
        if ([2, 3, 5].includes(t)) ctx.g.royalty += 210
        if (t === 7) ctx.engine.kin().forEach((p) => ctx.engine.remember(p, '陪伴左右', 9))
      }
    } else ctx.engine.add('stress', 6)
    ctx.engine.add('cash', revenue)
    let text =
      act +
      (good
        ? '顺利完成。' + (revenue ? '获得 ' + ctx.data.yuan(revenue) : '')
        : '需要重来一次，积累了一些经验。')
    if (good && ctx.g.trackXP === 4) text += ' 两个月后将迎来新的委托。'
    ctx.engine.log(name, text, ctx.engine.place(), good && ctx.g.trackXP === 4)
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
  function projectStory(t: number) {
    const [title, body, ...options] = projectCases[t]
    const s = ctx.story.E(
      title,
      tracks[t][0] + ' · ' + body,
      ...options.map((opt) => ctx.almanac.nodeChoice(opt, null)),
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
  const honors: [string, () => unknown][] = [
    ['未展开的纸飞机', () => ctx.g.a < 15],
    ['年轻的底片', () => ctx.g.a >= 15 && ctx.g.a < 30],
    ['中途落下的帷幕', () => ctx.g.a >= 30 && ctx.g.a < 60],
    ['白发的约定', () => ctx.g.a >= 90],
    ['跨越世纪的人', () => ctx.g.a >= 100],
    [
      '清贫也自在',
      () =>
        ctx.engine.total() >= 0 && ctx.engine.total() < 100000 && ctx.g.happy > 65 && ctx.g.a >= 55,
    ],
    ['背负未了的账单', () => ctx.g.debt > ctx.g.cash && ctx.g.debt > 100000],
    ['身家千万', () => ctx.engine.total() > 1e7],
    ['一亿种选择', () => ctx.engine.total() > 1e8],
    ['股息支付生活', () => (ctx.g.yield ?? 0) > 100000],
    ['瓦片上的光', () => ctx.g.house],
    ['有山有院', () => ctx.g.flags.villa],
    ['在世界另一端', () => ctx.g.style.includes('海外进修')],
    ['沿海公路', () => ctx.g.flags.lux2],
    ['旧厂的新生', () => ctx.g.flags.lux11],
    ['奖学金的回音', () => ctx.g.flags.lux7],
    ['在家乡扎根', () => ctx.g.a >= 60 && ctx.g.city === ctx.engine.homeTown()],
    ['异乡成家', () => ctx.g.spouse >= 0 && ctx.g.city !== ctx.engine.homeTown()],
    ['两个人的晚餐', () => ctx.g.spouse >= 0 && !ctx.g.people.some((p) => p.kid)],
    ['兄弟姐妹的家', () => ctx.g.people.filter((p) => p.kid).length >= 2],
    ['有人叫我爸妈', () => ctx.g.people.some((p) => p.kid)],
    ['把路走给自己', () => ctx.g.spouse < 0 && ctx.g.a >= 50],
    ['交到下一双手', () => ctx.g.generation > 1],
    ['重新学会生活', () => ctx.g.scars.length],
    ['病历的最后一页', () => ctx.g.records.length >= 4],
    ['离职后再出发', () => ctx.g.flags.lost && ctx.g.job >= 0],
    ['不止一门生意', () => ctx.g.holdings.filter((b) => !b.type).length >= 2],
    ['敲钟的清晨', () => ctx.g.medals.includes('敲钟那天')],
    ['自幼相知', () => ctx.g.people[2].mem.length >= 6],
    ['跌倒十次以后', () => ctx.g.losses >= 10],
    ['不甘平庸', () => ctx.g.successes > 21],
    ['满堂的朋友', () => ctx.g.people.filter((p) => p.mem.length >= 5).length >= 6],
    ['隔代的笑声', () => ctx.g.people.some((p) => p.desc)],
    ['心愿有回音', () => ctx.g.questDone],
    ['提前告别工位', () => ctx.g.flags.earlyRetire],
    ['早早地看过海', () => ctx.g.flags.sea && ctx.g.a <= 50],
    ['不言放弃的人', () => ctx.g.flags.relief && ctx.g.debt === 0],
    ['迟来的回信', () => ctx.g.memory === 6 && ctx.g.people[2].mem.length >= 3],
    ...tracks.map<[string, () => boolean]>(([n], t) => [
      n + '的人生',
      () => (ctx.g.habits[t] || 0) >= 4,
    ]),
    ...careers.map<[string, () => boolean]>((n, i) => [
      n,
      () => ctx.g.skills[i] >= 100 || (ctx.g.job === i && ctx.g.level >= 2),
    ]),
  ]
  function themes(old: string[]) {
    const priority = (t: string) => {
      const career = careers.indexOf(t),
        side = tracks.findIndex(([n]) => t === n + '的人生')
      if (ctx.g.a < 30 && ['未展开的纸飞机', '年轻的底片'].includes(t)) return 130
      if (side !== -1) return 74 + Math.min(40, ctx.g.habits[side] * 4)
      if (career !== -1)
        return 30 + ctx.g.skills[career] * 0.15 + (ctx.g.job === career ? 18 + 5 * ctx.g.level : 0)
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
    const score = (t: string) => priority(t) + ctx.engine.rnd('title' + t) * 9
    return [...honors.filter(([, fn]) => fn()).map(([t]) => t), ...old].sort(
      (a, b) => score(b) - score(a),
    )
  }
  function acrossYears<T>(items: T[], limit: number) {
    if (items.length <= limit) return items
    return Array.from(
      { length: limit },
      (_, i) => items[ctx.data.R((i * (items.length - 1)) / (limit - 1))],
    )
  }
  function highlightReel() {
    const log = ctx.g.log.filter((x) => x.major)
    return log.length ? acrossYears(log, 20) : ctx.g.log.slice(-1)
  }
  function epilogue() {
    const people = ctx.g.people
      .filter((p) => p.mem.length)
      .sort((a, b) => b.mem.length - a.mem.length)
      .slice(0, 3)
    return {
      people: people.map((p) => p.name + ' · ' + p.mem[p.mem.length - 1][1]),
      given: ctx.g.people.filter((p) => p.guided || p.fulfilled || p.favors > 0).map((p) => p.name),
      missed: ctx.g.missed.slice(-5),
      choices: acrossYears(ctx.g.decisions, 10),
      peak: Math.max(ctx.g.cash, ctx.g.high),
      losses: ctx.g.losses,
      wins: ctx.g.successes,
      styles: ctx.g.style.slice(),
    }
  }
  function collectMemo(e: M.Ending) {
    const old = ctx.meta.book || {}
    ctx.meta.book = {}
    for (const [k, a] of Object.entries({
      身份: [ctx.engine.headline(), ...ctx.g.medals, ...ctx.g.style],
      故事: ctx.g.past,
      足迹: [ctx.g.city, ...ctx.g.visits],
      人物: e.summary.given,
      结局: e.results,
    }))
      ctx.meta.book[k] = [...new Set([...(old[k] || []), ...a])].slice(-800)
  }

  return {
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
  }
}
