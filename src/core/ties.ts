import type * as M from './model'
import type { Context } from './session'
export default function ties(ctx: Context) {
  const mailInfo: Record<M.MailKind, [string, string, number]> = {
    wedding: ['婚礼请柬', '选在下月，席间给你留了个靠窗的位置。', 3],
    loan: ['周转一阵', '店里的账差两万元，能不能借我一年？借条我已经写好了。', 2],
    union: ['一起开张', '我看中了旧电影院旁的铺子。出资三万，还是帮着打听客流？', 4],
    visit: ['留一把椅子', '老同学约在周六聚一聚，还记得咱们当年的暗号吗？', 3],
    refer: ['内推名额', '这边有个空缺，我可以把你的简历递过去。', 2],
    home: ['做个决定', '外地的机会和身边的人，你想怎样安排？我们得谈谈。', 3],
    care: ['一张复诊单', '挂号单夹在相册里。下周那趟医院，能陪我去吗？', 1],
    proposal: ['两枚戒指', '你有没有想过，往后这把钥匙，也给你配一把？', 3],
    like: ['两张电影票', '约你出来，是因为我不只想当朋友了。', 2],
    conflict: ['同一个星期六', '婚礼、答辩和家里的复查撞了期。你只能亲自赶到一个地方。', 1],
    child: ['选科之前', '爸妈，我有自己的打算。今晚能听我说说吗？', 3],
    rescue: ['空着的房间', '听说你最近过得紧。先住我的空房子吧，别一个人硬扛。', 4],
    part: ['最后一次争吵', '我收拾好了行李。我们还要继续这样过下去吗？', 2],
    promise: ['约好的事', '上次你说下回一定来。你还记得吗？', 2],
    network: ['共同的朋友', '你介绍我们认识之后，一起试了个小项目，现在想听听你的意见。', 3],
  }
  function sendMail(type: M.MailKind, p: M.Person, extra: Pick<M.Mail, 'seen'> = {}) {
    if (!p || p.gone || ctx.g.warming || ctx.g.mail.some((x) => x.type === type && x.id === p.id))
      return
    if (ctx.g.rules.decline && type === 'visit' && !p.star) return
    ctx.g.mail.push({
      id: p.id,
      type,
      at: ctx.life.stamp(),
      due: ctx.life.stamp() + mailInfo[type][2],
      ...extra,
    })
  }
  const urgentMail = () =>
      ctx.g.mail.some(
        (x) => x.due <= ctx.life.stamp() + 1 || (ctx.g.people[x.id]?.star && !x.seen),
      ),
    mailCount = () => ctx.g.mail.length + ctx.g.letters.length
  function processMail() {
    for (const m of [...ctx.g.mail]) {
      const p = ctx.g.people[m.id]
      if (
        (m.type === 'network' && ctx.g.people[p.link ?? -1]?.gone) ||
        (m.type === 'like' && (!p.single || ctx.g.spouse >= 0 || ctx.g.lover >= 0)) ||
        (m.type === 'proposal' && ctx.g.lover !== p.id) ||
        (['part', 'home'].includes(m.type) && ![ctx.g.spouse, ctx.g.lover].includes(m.id))
      ) {
        ctx.g.mail.splice(ctx.g.mail.indexOf(m), 1)
        archiveMail(m, '近况已变')
        continue
      }
      if (p.gone || ctx.life.stamp() > m.due) {
        ctx.g.mail.splice(ctx.g.mail.indexOf(m), 1)
        if (!p.gone) {
          ctx.g.missed.push(mailInfo[m.type][0])
          if (m.type === 'promise') {
            ctx.engine.remember(p, '没有赴约', -13)
            p.clash += 2
          }
          if (m.type === 'wedding') ctx.engine.remember(p, '婚礼上空着的座位', -4)
          if (m.type === 'part' && [ctx.g.spouse, ctx.g.lover].includes(p.id)) separate(p)
        }
        archiveMail(m, p.gone ? '已封存' : '已过期')
      }
    }
    if (ctx.g.rules.autoRead && ctx.g.letters.length) {
      for (const t of ctx.g.letters)
        ctx.g.archive.unshift({ title: '近况', name: '', date: ctx.engine.idate(), text: t })
      ctx.g.letters = []
    }
    ctx.g.archive = ctx.g.archive.slice(0, 32)
  }
  function archiveMail(m: M.Mail, reply: string) {
    const p = ctx.g.people[m.id]
    ctx.g.archive.unshift({
      title: mailInfo[m.type][0],
      name: p.name,
      date: ctx.engine.idate(),
      text: reply,
      id: p.id,
    })
  }
  function marryNPC(p: M.Person) {
    p.single = false
    const q = ctx.engine.choose(
      ctx.engine
        .awake()
        .filter(
          (x) =>
            x.single &&
            x.id > 1 &&
            x !== p &&
            !x.kid &&
            !x.relative &&
            x.id !== ctx.g.lover &&
            x.id !== ctx.g.spouse &&
            ctx.g.a + x.offset >= 22 &&
            Math.abs(x.offset - p.offset) < 10,
        ),
      'couple' + p.id,
    )
    if (q) {
      p.partner = q.id
      q.partner = p.id
      q.single = false
    }
    if (p.mem.length >= 2 || p.kid || p.star) sendMail('wedding', p)
    else if (q && (q.mem.length >= 2 || q.star)) sendMail('wedding', q)
  }
  function socialYear(skip: boolean) {
    const a = ctx.g.a
    for (const p of ctx.g.people) {
      const age = a + p.offset
      if (p.gone || age < 0 || p.at > a) continue
      const roll = ctx.engine.rnd('npc' + [p.id, a])
      p.vital = ctx.data.clamp((p.vital ?? 89) + (roll - 0.53) * 8 - (age > 55 ? 1 : 0), 10, 100)
      if (age >= 20)
        p.savings = Math.max(
          0,
          ctx.data.R((p.savings || 0) * 1.02 + (roll - 0.23) * 27000 * (1 + p.stage)),
        )
      if (p.kid) {
        p.study = ctx.data.clamp(
          (p.study || 0) + (p.guided || ctx.g.rules.child ? 4 : 2) + roll * 2,
        )
        p.path = (p.path || 0) + (age > 16 ? 3 + ctx.data.R(roll * 4) : 1)
        if (age === 18) p.edu = p.study >= 68 ? 2 : 1
        if (age === 15) sendMail('child', p)
        if (age > 6 && age < 18 && ctx.g.rules.child) p.guided = true
        if (!p.single && age >= 28 && !p.desc && roll < 0.21) p.desc = ctx.life.year()
      }
    }
    if (skip) return
    if (ctx.g.rules.friends)
      for (const p of ctx.engine
        .awake()
        .filter((p) => p.star || (p.id >= 2 && p.mem.length >= 2))
        .slice(0, 4))
        p.bond = ctx.data.clamp(p.bond + 1.5)
    if (ctx.g.rules.sport && ctx.g.hp < 72 && ctx.g.energy >= 10) {
      ctx.g.energy -= 10
      ctx.engine.add('hp', 6)
      ctx.engine.add('stress', -7)
    }
    if (ctx.g.rules.plan) {
      ctx.g.plan = [
        ...ctx.data.preset[ctx.g.hp < 55 ? 3 : ctx.g.a < 18 ? 0 : ctx.g.job < 0 ? 4 : 2],
      ]
      if (a >= 18 && !ctx.engine.enrolled() && !ctx.g.retired && ctx.g.job < 0 && !ctx.g.biz) {
        const job = [ctx.g.focus, ctx.engine.best(), 4, 2].find((i) => ctx.engine.entryRule(i).ok)
        if (job != null) {
          ctx.engine.changeJob(job)
          ctx.engine.log('新的工牌', '按照故事人生的安排，入职' + ctx.engine.title())
        }
      }
    }
    if (a < 15) return
    for (const p of ctx.g.people) {
      if (
        p.gone ||
        p.at > a ||
        p.id < 2 ||
        p.kid ||
        p.relative ||
        p.partner >= 0 ||
        p.id === ctx.g.lover ||
        p.id === ctx.g.spouse ||
        p.offset + a < 18
      )
        continue
      if (p.link != null) {
        const q = ctx.g.people[p.link ?? -1]
        if (
          q &&
          !q.gone &&
          q.single &&
          p.single &&
          q.offset + a >= 18 &&
          q.id !== ctx.g.lover &&
          q.id !== ctx.g.spouse &&
          ctx.engine.rnd('linked' + p.id + '-' + a) < 0.09
        ) {
          p.partner = q.id
          q.partner = p.id
          p.single = q.single = false
          sendMail('wedding', p)
          ctx.g.letters.push(p.name + '和' + q.name + '决定组建家庭。')
        }
      }
    }
    const live = ctx.engine
      .awake()
      .filter(
        (p) =>
          p.id >= 2 &&
          !p.kid &&
          !p.relative &&
          p.id !== ctx.g.spouse &&
          p.id !== ctx.g.lover &&
          p.offset + a >= 16,
      )
    live.sort(
      (x, y) => Number(!!y.star) - Number(!!x.star) || ctx.engine.close(y) - ctx.engine.close(x),
    )
    const p = ctx.engine.choose(live.slice(0, 9), 'note' + a)
    const mate = ctx.g.people[ctx.g.spouse] || ctx.g.people[ctx.g.lover]
    if (mate) {
      if (ctx.engine.close(mate) < 42 || mate.clash >= 4) sendMail('part', mate)
      else if (ctx.g.lover >= 0 && ctx.engine.close(mate) >= 75) sendMail('proposal', mate)
      else if (a % 5 === 2) sendMail('home', mate)
    }
    if (a > 21 && a % 5 === 0)
      sendMail(
        'care',
        ctx.engine.choose(
          ctx.engine.kin().filter((x) => x.offset > 10),
          'care' + a,
        ),
      )
    if (!p) return
    if (
      a >= 18 &&
      ctx.g.spouse < 0 &&
      ctx.g.lover < 0 &&
      p.single &&
      p.role !== '远亲' &&
      p.role !== '师傅' &&
      ctx.engine.close(p) >= 51 &&
      a + p.offset >= 18 &&
      ctx.engine.rnd('love' + a) < 0.5
    )
      sendMail('like', p)
    else if (ctx.g.debt > 18000 && ctx.engine.close(p) > 39 && a % 3 === 1) sendMail('rescue', p)
    else if (
      a >= 24 &&
      a < 60 &&
      a % 11 === 6 &&
      ctx.g.job >= 0 &&
      ctx.engine.kin().some((p) => p.id < 2)
    )
      sendMail('conflict', p)
    else if (ctx.engine.rnd('write' + a) < 0.66) {
      let type: M.MailKind =
        a < 21
          ? 'visit'
          : ctx.engine.choose(
              a > 65
                ? ['care', 'visit', 'network']
                : ['loan', 'union', 'visit', 'refer', 'network'],
              'invite' + a,
            )
      if (type === 'network' && !p.link) type = 'visit'
      if (type === 'loan' && p.savings > 160000) type = 'union'
      if (type === 'refer' && ctx.g.retired) type = 'visit'
      if (
        !ctx.g.archive.slice(0, 6).some((x) => x.title === mailInfo[type][0] && x.name === p.name)
      )
        sendMail(type, p)
    }
    if (ctx.engine.rnd('join' + a) < 0.28 && live.length >= 2) {
      const b = live.find((x) => x !== p)
      if (!b) return
      p.link = b.id
      b.link = p.id
      if (p.star || b.star) ctx.g.letters.push(p.name + '和' + b.name + '在' + p.town + '认识了。')
    }
  }
  function letterStory(m: M.Mail): M.IssuedStory {
    const p = ctx.g.people[m.id],
      name = p.name
    const opt = (
      l: string,
      desc: string,
      n: number,
      act: string,
      extra: M.Effect = {},
      need = '',
    ) =>
      ctx.story.C(
        l,
        desc,
        { who: p.id, n, action: act, person: p.id, fixed: true, ...extra },
        '',
        need,
      )
    const wait = opt('改约下个月，郑重道歉', '欠下一次约定', 1, 'later')
    const pool = {
      wedding: [
        opt('去婚礼，替新人拍照', '到现场 · 结识宾客', 13, 'feast', {
          energy: -15,
          cash: -680,
          learn: [9, 3],
          favor: 1,
        }),
        opt('寄一封信，随礼 500 元', '人情往来', 7, 'gift', { cash: -500, favor: 1 }),
        opt('打电话说声恭喜', '送上祝福', 3, 'call'),
        wait,
      ],
      loan: [
        opt('签借条，借出两万元', '一年后到期 · 有违约风险', 12, 'lend', {
          cash: -20000,
          favor: 3,
          safe: -6,
        }),
        opt('把账本拿来，一起找问题', '借出时间', 5, 'audit', {
          energy: -12,
          learn: [12, 4],
          risk: 1,
        }),
        opt('说清我的难处', '守住备用金', -2, 'no'),
      ],
      union: [
        opt('出资入股', '经营有亏损风险', 10, 'joint', { cash: -30000, favor: 2 }),
        opt('先去数几天客流', '实地考察', 4, 'inspect', { eye: 4, energy: -15 }),
        opt('介绍一位同行', '牵线', 6, 'match', { eq: 3 }),
        opt('保留自己的计划', '婉拒', 0, 'no'),
      ],
      visit: [
        opt('带着老照片赴约', '认识新朋友', 8, 'match', { energy: -10, joy: 6 }),
        opt('录一段语音寄过去', '回忆旧时', 4, 'call', { art: 2 }),
        wait,
      ],
      network: [
        opt('让两位朋友合伙试试', '分享收益，也可能失和', 7, 'partner', {
          risk: 2,
          cash: 2600,
          rep: 4,
          fixed: false,
        }),
        opt('先把分账规则写在纸上', '减少分歧', 5, 'audit', { learn: [12, 4] }),
        opt('不参与这件事', '保持距离', 0, 'no'),
      ],
      refer: [
        opt('去见负责人', '获得行业经验和面试准备', 7, 'refer', {
          learn: [p.trade, 7],
          xp: 14,
          page: 'job',
        }),
        opt('推荐另一个朋友', '人情', 4, 'match', { rep: 3 }),
        opt('暂时不考虑跳槽', '留在原地', 0, 'no'),
      ],
      home: [
        opt('一起迁往杭州', '重新安家', 8, 'moveTogether', { move: '杭州', cash: -1800 }),
        opt('先分开住一年', '异地生活', -6, 'apart', { xp: 18 }),
        opt('一起重新分配家务', '调整生活计划', 9, 'balance', { plan: 3, stress: -9 }),
      ],
      care: [
        opt('请一天假去陪诊', '亲自陪伴', 12, 'care', { energy: -15, xp: -4 }),
        opt('安排接送与陪诊', '让家人安心', 8, 'care', { cash: -850 }),
        opt('拜托另一位家人陪同', '需要商量', 2, 'call', { eq: 3 }),
      ],
      like: [
        opt('牵住对方的手', '开始恋爱', 14, 'date'),
        opt('我们还是做朋友吧', '坦白心意', -3, 'no'),
      ],
      proposal: [
        opt('把钥匙配成一对', '共同生活', 16, 'marry'),
        opt('等我们再了解彼此', '继续相处', -2, 'no'),
      ],
      conflict: [
        opt('去医院，提前录好答辩', '交给同事，可能失分', -4, 'careParent', { xp: 12, risk: 2 }),
        opt('去婚礼，委托陪诊', '失去答辩机会', 14, 'feast', { cash: -1200, xp: -10 }),
        opt('亲自答辩，请家人帮忙', '事业优先', -7, 'advance', { xp: 22, stress: 8 }),
        opt(
          '请人协调错开时段',
          '需要人脉',
          8,
          'negotiate',
          { xp: 12, energy: -20 },
          ctx.g.rep < 35 ? '口碑需 35' : '',
        ),
      ],
      child: [
        opt('支持学' + ctx.data.industry(p.trade), '尊重自己的志向', 12, 'support', { favor: 1 }),
        opt('争取去学' + ctx.data.industry(ctx.g.focus), '孩子会自己决定', 3, 'guide'),
        opt('陪着旁听一周', '探索兴趣', 8, 'support', { energy: -15 }),
      ],
      rescue: [
        opt('接受帮助，约好以后回报', '免去一部分生活开销', 9, 'helped', { cash: 4500, favor: -2 }),
        opt('暂时不搬，接一份兼工', '赚一笔应急钱', 4, 'call', {
          cash: 1800,
          stress: 6,
          fixed: false,
        }),
      ],
      promise: [
        opt('按约定见面', '兑现承诺', 14, 'kept', { energy: -10 }),
        opt('说明情况，请对方谅解', '保持联系', -3, 'call'),
        opt('我还是去不了', '失约', -15, 'break'),
      ],
      part: [
        opt('一起试着改变', '调整计划，重新磨合', 15, 'balance', { plan: 3 }),
        opt('和平分开', '结束关系', -8, 'split', { joy: -12 }),
      ],
    }
    const s = ctx.story.E(name + ' · ' + mailInfo[m.type][0], mailInfo[m.type][1], ...pool[m.type])
    s.tag = 'love'
    s.ref = 'mail' + [m.at, m.type, m.id]
    s.core = true
    return Object.assign(s, { ref: s.ref })
  }
  function answerMail(m: M.Mail, i: number) {
    if (!ctx.g.mail.includes(m)) return false
    const p = ctx.g.people[m.id],
      s = letterStory(m),
      c = s.choices[i]
    if (!c || ctx.life.blocked(c) || p.gone) return false
    if (
      ['like', 'proposal'].includes(m.type) &&
      (ctx.g.spouse >= 0 ||
        (m.type === 'like' && (ctx.g.lover >= 0 || !p.single)) ||
        (m.type === 'proposal' && ctx.g.lover !== p.id))
    )
      return false
    ctx.g.mail.splice(ctx.g.mail.indexOf(m), 1)
    const story = ctx.g.story
    ctx.g.story = s
    ctx.story.decide(i)
    ctx.g.story = story
    if (!ctx.g.result) throw Error('Missing mail result')
    archiveMail(m, c.l + '。' + ctx.g.result.b + ' ' + ctx.g.result.fx.join(' · '))
    return true
  }
  function separate(p: M.Person) {
    p.single = true
    if (p.role === '伴侣') p.role = '旧相识'
    ctx.g.spouse = -1
    ctx.g.lover = -1
    ctx.g.familyFund = 0
    if (ctx.g.flags.shared) {
      const split = ctx.data.R(Math.max(0, ctx.g.cash - (ctx.g.premarital || 0)) * 0.5)
      ctx.g.cash -= split
      p.savings += split
      ctx.g.flags.shared = false
    }
  }
  function engage(p: M.Person) {
    ctx.g.spouse = p.id
    ctx.g.lover = -1
    p.single = false
    p.town = ctx.g.city
    ctx.g.premarital = ctx.g.cash
    ctx.g.flags.shared = true
    ctx.g.view = 'hall'
  }
  function applyAct(e: M.Effect, s: M.Story, r: M.Resolution) {
    const p = ctx.g.people[e.person ?? e.who ?? -1],
      q = ctx.engine.choose(
        ctx.engine.awake().filter((y) => y.id > 1 && !y.kid && !y.relative && y !== p),
        'friend' + ctx.life.stamp(),
      ),
      a = e.action
    const reply = (t: string) => {
      r.text = t
    }
    if (a?.startsWith('med')) return ctx.destiny.treat(e, r)
    if (a === 'feast') {
      ctx.g.view = 'hall'
      ctx.engine.add('joy', 6)
      ctx.life.defer(15, { type: 'album', id: p.id })
      if (q) ctx.engine.remember(q, '婚礼上坐在同桌', 10)
      reply('你替新人拍下了合影。' + (q ? '旁边的' + q.name + '和你交换了联系方式。' : ''))
    }
    if (a === 'gift') {
      reply('红包夹在信纸里。对方回了一张手写的喜帖。')
      ctx.life.defer(20, { type: 'return', id: p.id })
    }
    if (a === 'later') {
      ctx.g.promises.push({ id: p.id, at: ctx.life.stamp() + 1 })
      ctx.life.defer(1, { type: 'promise', id: p.id })
      reply('你把重逢写进了下个月的日历。')
    }
    if (a === 'lend') {
      p.savings += 20000
      p.loan = (p.loan || 0) + 20000
      ctx.life.defer(12, { type: 'repay', id: p.id })
      reply('你收好借条。明年这个时候，才知道这笔钱能否回来。')
    }
    if (a === 'inspect') {
      ctx.life.defer(3, { type: 'shop', id: p.id })
      reply('开学季的客流是平常的两倍。你约好淡季再来。')
    }
    if (a === 'joint') {
      ctx.g.holdings.push({
        name: p.name + '的店',
        kind: 5,
        stage: 1,
        value: e.cash != null && e.cash < 0 ? 60000 : 32000,
        partnerShare: 0.5,
        auto: true,
        rate: 0.006,
      })
      ctx.life.defer(18, { type: 'partner', id: p.id })
      reply('名字并排写在合同上。分红从下月起计入经营。')
    }
    if (a === 'match' && q) {
      q.link = p.id
      p.link = q.id
      ctx.engine.remember(q, '经我介绍认识' + p.name, 5)
      ctx.life.defer(19, { type: 'network', id: p.id })
      reply(p.name + '和' + q.name + '互留了联系方式。')
    }
    if (a === 'partner' && q) {
      const other = ctx.g.people[p.link ?? -1] || q
      ctx.engine.remember(other, '试着一起做事', r.fail ? -9 : 7)
      if (r.fail) {
        p.link = null
        other.link = null
        p.clash++
        other.clash++
        reply('两人没谈拢，散伙时都来找你评理。')
      } else {
        p.savings += 3000
        other.savings += 3000
        reply('第一笔小订单成了，两个人坚持分给你一份。')
      }
    }
    if (a === 'refer') ctx.g.flags.interview = 1
    if (a === 'moveTogether' && p) p.town = ctx.g.city
    if (a === 'apart') {
      p.town = ctx.g.city === '上海' ? '成都' : '上海'
      ctx.life.defer(12, { type: 'home', id: p.id })
    }
    if (a === 'date') {
      ctx.g.lover = p.id
      reply('电影早已散场，你们还在沿着路灯慢慢走。')
    }
    if (a === 'call') reply('电话里传来' + p.name + '的笑声。这份心意，对方收到了。')
    if (a === 'kept') reply('这次你先到了。桌上留着一杯对方爱喝的茶。')
    if (a === 'no') reply('你说了自己的打算。' + p.name + '点点头，把这件事暂且搁下。')
    if (a === 'marry') engage(p)
    if (a === 'balance') {
      p.clash = 0
      p.town = ctx.g.city
    }
    if (a === 'split') {
      ctx.g.flags.remarried = true
      separate(p)
    }
    if (a === 'break') p.clash += 2
    if (a === 'care') p.vital = ctx.data.clamp(p.vital + 15)
    if (a === 'careParent') {
      const f = ctx.engine.kin().find((x) => x.id < 2)
      if (f) ctx.engine.remember(f, '在医院守了一天', 15)
    }
    if (a === 'support' || a === 'guide') {
      p.guided = true
      p.study = ctx.data.clamp(p.study + 9)
      if (a === 'guide' && p.person !== '倔强' && p.trust > 60 && ctx.g.focus !== 6)
        p.trade = ctx.g.focus
      reply('孩子决定先试试' + ctx.data.industry(p.trade) + '，你把这件事记在心里。')
    }
    if (a === 'dismiss') {
      ctx.g.job = -1
      ctx.g.level = 0
      ctx.g.xp = 0
      ctx.g.flags.lost = true
    }
    if (a === 'royalty' && !r.fail) ctx.g.royalty += 260
    if (a === 'move') ctx.g.city = ctx.engine.homeTown()
    if (a === 'share') {
      ctx.g.flags.shared = true
      ctx.g.premarital = ctx.g.cash
    }
    if (a === 'separateCash') ctx.g.flags.shared = false
    if (a === 'freeze') ctx.g.legacyDebt = ctx.g.debt
    if (a === 'settle') ctx.g.debt = Math.max(0, ctx.g.debt - 20000)
    if (a === 'rehire' && !r.fail) ctx.g.flags.interview = true
    if (a === 'chance' && !r.fail) ctx.g.flags.second = true
    if (a === 'settleLoan') p.loan = 0
    if (a === 'fan' && !r.fail)
      ctx.g.fans += ctx.data.R(1500 + 10000 * ctx.engine.rnd('fans' + ctx.life.stamp()))
    if (a === 'partnerDebt') p.loan = 0
  }
  function settleDeadlines() {
    const current = ctx.life.stamp()
    if (!ctx.g.agenda.some((q) => q.at <= current)) return
    const due: M.Agenda[] = []
    for (const q of ctx.g.agenda) {
      if (
        !('type' in q) ||
        q.at > current ||
        !['promise', 'network', 'home', 'repay'].includes(q.type)
      ) {
        due.push(q)
        continue
      }
      const story = followSocial(q)
      if (story) due.push({ at: q.at, story })
    }
    ctx.g.agenda = due
  }
  function followSocial(q: M.Social & { at: number }) {
    const p = ctx.g.people[q.id ?? -1],
      n = p?.name,
      who = { who: q.id }
    if (p?.gone) {
      if (q.type === 'promise') ctx.g.promises = ctx.g.promises.filter((x) => x.id !== p.id)
      if (q.type === 'repay') {
        p.loan = 0
        ctx.engine.log('未能归还的借款', n + '的借条留在抽屉里。', 'home', true)
      }
      return null
    }
    if (q.type === 'firm' && !ctx.g.holdings.some((b) => b.name === q.name && b.crisis)) return null
    if (q.type === 'promise' || q.type === 'network' || q.type === 'home') {
      if (q.type === 'promise') ctx.g.promises = ctx.g.promises.filter((x) => x.id !== p.id)
      if (q.type !== 'home' || p.id === ctx.g.spouse || p.id === ctx.g.lover) sendMail(q.type, p)
      return null
    }
    if (q.type === 'repay') {
      const honest = ['细心', '热心', '务实'].includes(p.person),
        ok =
          ctx.engine.rnd('lend' + q.at) <
          ctx.data.clamp(0.25 + p.trust / 180 + (honest ? 0.2 : 0), 0.2, 0.95)
      p.loan = Math.max(0, (p.loan ?? 0) - 20000)
      if (ok) {
        ctx.g.cash += 20000
        p.savings = Math.max(0, p.savings - 20000)
        ctx.g.letters.push(n + '如约还了两万元。')
        ctx.engine.remember(p, '按时归还借款', 8)
        ctx.engine.log('借条上的日期', n + '还清了两万元。')
        return null
      }
      return ctx.story.E(
        '没能兑现的借条',
        n + '低声说，去年借的两万元，眼下只凑出了四千。',
        ctx.story.C('先收回这四千', '剩下的当作教训', { ...who, n: -8, cash: 4000, fixed: true }),
        ctx.story.C('让对方多喘一口气', '用未来的小店份额抵偿', {
          ...who,
          n: 7,
          action: 'joint',
          person: q.id,
        }),
        ctx.story.C('请第三方协调', '可能追加费用', { ...who, n: -12, risk: 2, cash: 13500 }),
      )
    }
    return {
      album: () =>
        ctx.story.E(
          '那张合影的底片',
          n + '寄来婚宴上拍的照片。和你同桌的客人想找人记录整条老街。',
          ctx.story.C('周末拿起相机', '尝试接单', { learn: [9, 8], risk: 2, cash: 4300, ...who }),
          ctx.story.C('把照片捐给地方志', '留下故事', { ...who, rep: 9, joy: 6 }),
        ),
      return: () =>
        ctx.story.E(
          '随礼的回声',
          n + '还记得当年你送的结婚礼物，给你捎来一个机会。',
          ctx.story.C('合作办一桌家宴', '学一门手艺', { ...who, learn: [5, 9] }),
          ctx.story.C('把名额留给刚毕业的学生', '结一段善缘', { ...who, rep: 8 }),
        ),
      shop: () =>
        ctx.story.E(
          '空铺子的淡季',
          n + '递来手写账单，实际日均客流只有预计的一半。',
          ctx.story.C('缩减规模仍然投资', '经营分红', {
            ...who,
            cash: -30000,
            fixed: true,
            action: 'joint',
          }),
          ctx.story.C('趁还没签约叫停', '保留现金', { ...who, n: -3, eye: 7 }),
        ),
      partner: () =>
        ctx.story.E(
          '分红前夜',
          n + '想把分红重新投进后厨。你们第一次在钱上有了分歧。',
          ctx.story.C('重新谈分成', '有争执风险', { ...who, risk: 2, cash: 8200 }),
          ctx.story.C('这次按原约定来', '划清界限', { ...who, n: -4, will: 5, cash: 2300 }),
        ),
      scholar: () =>
        ctx.story.E(
          '第一封录取通知',
          '两年前的奖学金帮一位学生去了远方。她说将来也想接力。',
          ctx.story.C('请她做下一期评委', '新一代同行', { rep: 20, happy: 12 }),
          ctx.story.C('给她一笔路费', '资助旅途', { cash: -5000, fixed: true, joy: 13 }),
        ),
      firm: () =>
        ctx.story.E(
          '停摆的生产线',
          q.name + '遭遇经营危机，每月出现亏损。资产页可以整顿或转让。',
          ctx.story.C('召集全员商议', '减少信心损失', { learn: [2, 8], stress: 7 }),
          ctx.story.C('联系新的买家', '准备转让', { eye: 5, rep: -4 }),
        ),
      relief: () =>
        ctx.story.E(
          '把债务摊开来',
          '你在纸上列出了每一笔欠款。朋友说，先把日子安顿好。',
          ctx.story.C('回老家重新开始', '换座城市', { action: 'move', plan: 0, stress: -12 }),
          ctx.story.C('与债主协商停息', '减轻未来负担', { action: 'freeze', rep: -8 }),
          ctx.story.C('找份额外的活', '赚取应急金', { cash: 5600, hp: -6, stress: 12 }),
        ),
    }[q.type]?.()
  }

  return {
    mailInfo,
    sendMail,
    urgentMail,
    mailCount,
    processMail,
    archiveMail,
    marryNPC,
    socialYear,
    letterStory,
    answerMail,
    separate,
    engage,
    applyAct,
    settleDeadlines,
    followSocial,
  }
}
