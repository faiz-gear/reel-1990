import type * as M from './model'
import type { Context } from './session'
export default function crossroads(ctx: Context) {
  const forksText = `
school|最后一天的借读名额|城里学校空出一个名额，住宿费能减半，平时却要住校。|去住校|寄宿生|q16 b-6 s8|在家附近继续读|b10 y6
school|被划掉的校队名单|名单上缺一个替补。教练提醒你，集训会占掉整个假期。|把假期给赛场|校队选手|m7 f12 q-6 F7|继续补上最弱的两门课|q14 s5
school|少年宫的器材箱|老师把望远镜交给愿意每周来值班的孩子。|接手观测记录|少年观测员|v10 i10 m3|把名额让给同桌|b12 e5
school|离家最近的剧院|剧团选一名少年学员，排练要在天亮以前开始。|申请跟团学习|少年演员|a13 m1 F1 h-6 ~1|为剧团画布景|m13 v7
school|少年报的聘书|编辑问你能否每月写两篇校园报道。|签下第一份约定|校园记者|m8 F8 c35 s5|只留下一篇散文|a9 j5
student|实验室的折叠床|导师有个需要连续观察的课题，寒假得留在学校。|加入课题组|科研助理|m3 i12 h-5 T0|回乡做一份田野笔记|m11 v9
student|交换生的尾班车|合作学校腾出一学期的名额，需要自己解决路费。|赴外地交换|交换生|c-2200 @上海 i12 e9|申请本校交流搭档|e11 b7
student|辩论队换届|做领队要负责预算、赛程和所有人的车票。|接过领队的文件袋|辩论队长|m10 r12 s8|专心准备决赛|w10 q5 ~1
under|落榜后的校门|补习班老师给你留了最后一个座位。|边工作边读成人专科|夜校学员|c-900 !evening s9|进厂学一门手艺|m4 F4 c2200
under|师傅的收徒宴|老师傅要找一个肯跟着跑三年工地的人。|跟去外地|工程学徒|@深圳 F4 m4 c6800 h-7|在老家攒第一笔工具钱|m4 c1800
job|突然消失的部门|新组织图上找不到你的工位。桌上放着补偿协议。|签下协议，今天离开|离岗者|!dismiss c35000 j-12|申请内部转岗|x-45 s10
job|驻外的工牌|新办事处缺一个能独当一面的人。|去深圳接手|驻外负责人|@深圳 !promote s15 ~2|申请留守原团队|x12 w7
job|轮休的半年|公司推出半年无薪假，期满可以回到原岗位。|休整半年|间隔年|!pausework h20 s-24|接下临时管理工作|x38 c5200 h-6
job|第二份雇佣合同|猎头递来的合同要求你放弃现在的副业。|签独家协议|专职骨干|!exclusive r10 x35|继续保留两种收入|m2 j7
job|返聘的老师傅|改组后，公司想派你去外地培训一线员工。|转向内部培训|行业导师|m0 @武汉 x36 s8|接手技术手册|m8 k9
job|四天工作制试点|可以每周多休一天，收入也会跟着变。|参加弹性工时|兼职工作者|P3 h12 s-16|维持全职|P0 x24
job|职业倦怠期|你发现连续三年没有学到新的东西。|停下来转向自由接单|独立顾问|!dismiss P2 c12000|请老同事做导师|k15 b10
tech|桌面上那款小游戏|三年的业余作品收到第一封发行邀约，合同要求交出独家权利。|保留独家权，自己发行|游戏制作人|!royalty T3 r15 ~3|出售三年使用权|c38000 ~1
tech|从工位到讲台|县职校寻找能每周上两节实操课的工程师。|义务带实训班|实训导师|m0 T4 r18 s5|捐一套旧设备|c-2600 r8
creative|空房里的小展览|房东愿意让出一层做长期驻场展览，押金自理。|办个人展|驻场艺术家|c-8000 %studio r20 ~2|办一期流动展|m13 e9
creative|演出前的十分钟|有人临时退出，主办方问你是否愿意在镜头前主持。|第一次公开直播|直播主理人|!fan T2 m9 ~2|承担幕后统筹|x20 m2
creative|销往海外的译本|有人想把你的作品译成另外三种语言。|签分成合同|海外版权作者|!royalty m8 ~2|收试译费|c6900 w7
business|进驻新城|商场提出免六个月租金，前提是搬到新城区。|迁移门面|新城商户|!rebrand c-18000 m2|留在熟客身边|r10 b6
business|供应商倒闭|供应商昨晚贴出了清算公告。本月的定金恐怕很难追回。|赔钱换一条供货线|供应链合伙人|!rebrand c-6000 s12|停业转让|!closeStore c12000 j-9
business|老店的新掌柜|跟你最久的店员打算自立门户，问你肯不肯退居幕后。|把店交给团队|幕后股东|!delegate s-16|继续自己带新人|m0 h-4
business|从小店到品牌|街口另一家店想用你的招牌。|签品牌授权|品牌持有人|!royalty r12 ~2|只卖一批原料|c4400
debt|银行的第二次来电|催收单下面附着一份分期重整申请。|接受重整，暂缓计息|重整中的借款人|!freeze r-12 s-10|找一份夜间兼职|c7200 h-8
debt|返乡的硬座票|房东又来催租。老家的邻居说，旧屋还能住人。|结束租约回乡|返乡谋生者|!move P2 s-8|留城寻求转岗|k9 e7
poor|路口的招聘车|一个季节工班组正在招人，包住三个月。|跟班组去广州|流动劳动者|@广州 c12300 f5 h-8|留在原地学维修|m4 i6
poor|街道的职业券|技能培训班还有最后一张免学费的券。|领取免费课程|再就业学员|m3 F3 P4|转给更需要的人|r10 b7
wealth|提前到来的星期天|理财顾问替你重算了账，手里的钱可以覆盖很长一段生活。|离开全职工作|提前退休者|!retireNow y12 s-20|保留收入继续积累|x24 h-5
wealth|海边的民宿|旅居时遇见的房东想把海边小屋交给熟人。|入股民宿|海岸店主|c-500000 !inn %beach|订一个月的房间|c-9000 j15 %beach
wealth|让名字留在图书馆|县里建新馆，少了一笔购书资金。|承诺长期捐助|图书馆捐赠人|c-250000 !scholar r25|帮忙征集二手书|m8 r11
wealth|二十年前的团队|老朋友们想把闲置的厂房变成小企业孵化器。|成立种子基金|天使投资人|c-600000 !angel r14|每周听一次路演|m2 v8
wealth|老宅的最后一份报价|中介说隔壁院子今天挂牌了。|买下改造成康养小院|院落经营人|c-480000 !courtyard|把消息转给邻居|b9 e5
wealth|一台放映机|老电影院拆除前，老板想把设备交给下一位放映员。|接下社区影院|独立放映人|c-180000 !cinema m9|请街坊看最后一场|c-2600 y13
wealth|退市的风险|你持有的组合中有一部分传出坏消息，交易窗口只剩几天。|主动缩减风险|谨慎投资人|!reduce m12|长期观察财报|i8 s7
family|电话另一端的沉默|老人行动越来越慢，家里想找人长期照顾。|腾出半周时间照护|家庭照护者|P3 T7 y10|请人上门帮助|c-9000 e7
family|翻修老屋的预算|老人希望装一套带扶手的卫生间。|把家改成无障碍住宅|居家改造者|!safehome c-18000 r12|先做防滑处理|c-600 y6
family|最后一块自留地|老人不再种田，地里只剩几株辣椒。|回村学种植|返乡农人|!move F11 m11 T6|委托邻居打理|b8 s-5
mate|关于明年的车票|伴侣认为两人的工作都该往家人身边靠一靠。|一起回故乡|返乡家庭|!pairhome p14 P3|在现在的城市扎根|p6 w5
mate|空白的五年计划|对方想在未来五年重新读书。|留出共同积蓄支持|伴读家人|c-25000 p15 !learnMate|先交流家庭预算|p6 m12
mate|秋天的分居提议|两人因工作忙碌频频错过彼此的生日。|各自冷静一年|异地伴侣|!apart p-12 s-6|按约定调整工作时间|P3 p12
kid|孩子拿到外地录取书|火车跨越三座省会，假期也未必能回来。|支持他去远方|远方家长|!awayKid d14 c-6000|一起了解当地学校|d4 m0
kid|人生第一笔种子钱|孩子把自己的想法做成了一本计划书。|资助第一次试做|家庭投资者|!fundKid c-15000 d11|带去创业市集听反馈|d6 e9
late|一所没有围墙的大学|街道想让熟悉这座城的人带大家走读。|担任讲师|城市领读人|T4 m0 r14|跟着走第一趟|f6 v7
late|一列慢到春天的车|老年旅行团要招募一位能做路书的领队。|从此每年去一座城|旅行领队|!road c-3000 %beach f5|只参加家门口的行程|j8 e5
late|回乡修谱|大家想请你把几代人的散页重新编在一起。|留在故乡整理|家史编撰人|!move T5 m8|资助旧物扫描|c-1800 b9
late|邻居家的空房间|小区提出让年轻人和老人结伴居住。|加入互助养老|互助住户|!sharehome y13|先当周末志愿者|r9 e8
late|重回第一天|学校请退休的人给小学生讲第一天上班的故事。|做一本晚年的回忆录|口述史作者|!royalty T5 m8 ~1|在操场讲给孩子听|m0 j10
`
    .trim()
    .split('\n')
    .map((x) => x.split('|'))
  function pivot(owner: M.Person) {
    const a = ctx.g.a
    const keys = [
      a < 18 && a >= 10 ? 'school' : '',
      ctx.engine.enrolled() ? 'student' : '',
      a >= 19 && a <= 38 && !ctx.g.edu ? 'under' : '',
      ctx.g.job >= 0 && !ctx.g.retired ? 'job' : '',
      a >= 18 && (ctx.g.job === 3 || ctx.g.skills[3] >= 55) ? 'tech' : '',
      a >= 18 && ([1, 8, 9, 13].includes(ctx.g.job) || ctx.g.royalty) ? 'creative' : '',
      ctx.g.biz ? 'business' : '',
      ctx.g.debt > 30000 ? 'debt' : '',
      a >= 20 && ctx.g.cash < 6000 && a < 60 ? 'poor' : '',
      ctx.g.cash >= 1500000 ? 'wealth' : '',
      a >= 35 && ctx.engine.kin().some((p) => p.id < 2) ? 'family' : '',
      ctx.g.spouse >= 0 ? 'mate' : '',
      ctx.family.children().some((p) => p.offset + a >= 16) ? 'kid' : '',
      a >= 58 ? 'late' : '',
    ]
    const offers = forksText.filter(
      ([k, t]) =>
        keys.includes(k) &&
        !ctx.g.past.includes(t) &&
        !(k === 'wealth' && t === '退市的风险' && ctx.life.sum(ctx.g.port) < 50000) &&
        !(t === '提前到来的星期天' && (ctx.g.retired || a < 40)),
    )
    const v = ctx.engine.choose(offers, 'pivot' + ctx.life.stamp())
    if (!v) return null
    const [key, t, b, yes, style, fx, no, alt] = v,
      p =
        key === 'mate'
          ? ctx.g.people[ctx.g.spouse]
          : key === 'kid'
            ? ctx.family.children().find((p) => p.offset + a >= 16)
            : owner
    const s = ctx.story.E(
      t,
      b,
      ctx.almanac.nodeChoice(yes + ' ' + fx + ' #' + style, p),
      ctx.almanac.nodeChoice(no + ' ' + alt, p),
    )
    s.tag =
      key === 'mate'
        ? 'love'
        : key === 'business'
          ? 'hustle'
          : key === 'wealth'
            ? 'market'
            : key === 'school'
              ? 'school'
              : ['job', 'creative', 'tech'].includes(key)
                ? 'career'
                : 'life'
    s.major = true
    s.pivot = true
    s.pid = p?.id
    const e = s.choices[0].e
    s.choices[0].desc = style + ' · ' + s.choices[0].desc
    if (
      e.cash != null &&
      e.cash < 0 &&
      ctx.g.cash < -e.cash &&
      -e.cash < ctx.g.cash + 20000 &&
      p &&
      ctx.engine.close(p) >= 58 &&
      !p.gone
    ) {
      const x = -e.cash - ctx.g.cash
      s.choices.push(
        ctx.story.C(
          '请' + p.name + '帮忙垫付',
          '欠款 ' + ctx.data.yuan(x),
          { ...e, who: p.id, cash: -ctx.g.cash, debt: x, favor: -3, n: 4 },
          '你约好了还款时间，把这笔钱计入了负债。',
        ),
      )
    }
    if (
      ctx.g.eq > 65 &&
      p &&
      !p.gone &&
      p.id > 1 &&
      ['job', 'business', 'tech', 'creative'].includes(key)
    )
      s.choices.push(
        ctx.story.C(
          '请' + p.name + '出面协商',
          '以人脉争取缓冲期',
          { who: p.id, n: 4, stress: -9, rep: 3, risk: 1 },
          '三个人把各自的顾虑摊开来谈，最后决定这回先不改变安排。',
        ),
      )
    return s
  }
  function pivotAct(e: M.Effect, r: M.Resolution, p: M.Person) {
    if (r.fail) return
    switch (e.action) {
      case 'evening':
        ctx.g.edu = 1
        ctx.g.major = ctx.g.focus === 6 ? 4 : ctx.g.focus
        ctx.g.grad = ctx.g.a + 3
        break
      case 'promote':
        if (ctx.g.job >= 0) {
          ctx.g.level = Math.min(3, ctx.g.level + 1)
          ctx.engine.mark(ctx.engine.title())
        }
        break
      case 'pausework':
        ctx.g.flags.unpaid = ctx.life.stamp() + 6
        break
      case 'exclusive':
        ctx.g.flags.exclusive = ctx.life.stamp() + 36
        break
      case 'rebrand':
        if (ctx.g.biz) ctx.g.biz.reach = 100
        break
      case 'closeStore':
        ctx.g.biz = null
        break
      case 'delegate':
        if (ctx.g.biz) ctx.g.biz.mode = 3
        break
      case 'retireNow':
        ctx.g.flags.earlyRetire = 1
        ctx.engine.retire()
        break
      case 'scholar':
        ctx.life.defer(36, { type: 'scholar' })
        break
      case 'inn':
      case 'angel':
      case 'courtyard':
      case 'cinema':
        if (e.cash == null) throw Error('Missing business terms')
        ctx.g.holdings.push({
          name: e.style,
          kind: e.action === 'inn' ? 5 : e.action === 'angel' ? 3 : 7,
          stage: 2,
          value: -e.cash,
          rate: 0.0045,
          auto: true,
        })
        break
      case 'reduce':
        ctx.g.port.forEach((v, i) => {
          if (i !== 0 && i !== 6) ctx.capital.trade(i, ctx.data.R(v / 2), false)
        })
        break
      case 'safehome':
        ctx.g.flags.ramp = true
        break
      case 'pairhome':
        ctx.g.city = p.town = ctx.engine.homeTown()
        break
      case 'learnMate':
        p.guided = true
        p.study = ctx.data.clamp(p.study + 28)
        break
      case 'awayKid':
        p.town = ctx.g.city === '北京' ? '上海' : '北京'
        p.guided = true
        break
      case 'fundKid':
        p.savings += 15000
        p.path += 18
        break
      case 'road':
        ctx.g.flags.sea = true
        break
      case 'sharehome':
        ctx.g.flags.sharehome = true
        break
    }
  }

  return { forksText, pivot, pivotAct }
}
