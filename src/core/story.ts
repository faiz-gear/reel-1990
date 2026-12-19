import type * as M from './model'
import type { Context } from './session'
export default function story(ctx: Context) {
  const C = (l: string, desc: string, e: M.Effect = {}, reply = '', need = ''): M.Choice => ({
    l,
    desc,
    e,
    reply,
    need,
  })
  const E = (t: string, b: string, ...choices: M.Offered[]): M.Story => ({
    t,
    b,
    choices: choices.filter((item): item is M.Choice => Boolean(item)),
  })
  function episode(): M.Story | undefined | null {
    const a = ctx.g.a,
      f = ctx.g.focus,
      pal = ctx.g.people[2],
      s = pal.name,
      h = ctx.g.people[3].name,
      A = ctx.g.flags,
      o = ctx.engine.origin(),
      u = ctx.data.industry(f),
      score = ctx.data.R(ctx.g.score),
      route = ctx.g.a >= 18 && ctx.g.job >= 0,
      tender = ctx.engine.kin()[0]
    const skill = (i: number, x = 6): M.Effect => ({ learn: [i, x], focus: i })
    const friend = (p: number, n = 10) => ({ who: p, n }),
      town = ctx.engine.homeTown()
    switch (a) {
      case 0:
        return E(
          '第一张全家福',
          o[4] + ' 照相馆师傅掀开黑布，等着你看镜头。',
          C(
            '攥住爸爸的手指',
            '留下亲密回忆',
            { ...friend(0), fit: 3, flag: 'hand' },
            '快门响起，他舍不得抽出手。',
          ),
          C(
            '盯着窗边的光',
            '唤醒对色彩的好奇',
            { eye: 4, art: 3, flag: 'light' },
            '照片上只有你看着窗外。',
          ),
          C(
            '朝妈妈咯咯笑',
            '和家人更亲近',
            { ...friend(1), eq: 3, joy: 6 },
            '她在照片背后写下了今天的日期。',
          ),
        )
      case 1:
        return E(
          '抓周的红布',
          '床单铺平，木尺、铅笔和一串叮当响的钥匙摆成一排。',
          C(
            '摸摸木尺',
            '制造 · 动手',
            { ...skill(4), will: 3 },
            '爸爸把木尺上第一道刻痕留给了你。',
          ),
          C('抓起铅笔', '写作 · 灵感', { ...skill(8), art: 3 }, '纸上多了一条弯弯曲曲的线。'),
          C('摇响钥匙串', '音乐 · 节拍', { ...skill(1), joy: 5 }, '一屋子人跟着你打拍子。'),
        )
      case 3:
        return E(
          '隔壁的小板凳',
          '楼下新搬来一家人。一个叫' + h + '的孩子搬着板凳，想够树上的纸飞机。',
          C(
            '一起想个办法',
            '交到第一个朋友',
            { ...friend(3, 18), eq: 3, flag: 'plane' },
            '那架飞机来回飞过两家的窗户。',
          ),
          C(
            '画一架新飞机',
            '发现设计兴趣',
            { ...skill(13), art: 3 },
            '他在机身上写了歪歪扭扭的两个名字。',
          ),
        )
      case 5:
        return E(
          '磁带的另一面',
          '磁带只剩一面。妈妈清了清嗓子，问你想录点什么。',
          C(
            '录下妈妈唱的歌',
            '收藏一段声音',
            { ...friend(1), learn: [1, 5], flag: 'tape' },
            '你还在歌中间打了个喷嚏。',
          ),
          C(
            '讲一个自己的故事',
            '练习表达',
            { cha: 4, learn: [8, 5] },
            '你讲的小狐狸一直没能回家，因为磁带到头了。',
          ),
        )
      case 6:
        return E(
          '同桌的半块橡皮',
          '开学第一天，' + s + '的橡皮滚进了地板缝。下一节是写字课。',
          C(
            '把自己的掰成两半',
            '友谊 · 分享',
            { ...friend(2, 17), eq: 3, flag: 'rubber' },
            '放学时，你翻到一本画着两只小兔子的练习本。',
          ),
          C(
            '课前一起撬出来',
            '动手 · 合作',
            { ...friend(2), learn: [4, 4], eye: 2 },
            '还找到了两颗弹珠。',
          ),
          C('先抄好黑板上的字', '功课 +6', { score: 6, will: 3 }, '你第一个交上了作业。'),
        )
      case 8:
        return E(
          o[0] === '厂区的汽笛' ? '汽笛停了' : '饭桌上的小账本',
          o[0] === '厂区的汽笛'
            ? '父亲的车间停了工。他有一箱工具，也有一个摆摊的念头。'
            : '家里最近手头紧，父母在台灯下算了很久的账。你看见一张招租的小广告。',
          C(
            '帮忙做块小招牌',
            '家庭副业 · 商贸',
            { ...friend(0), learn: [2, 7], flag: 'stall', family: 1 },
            '下一个周末，全家一起出了摊。',
          ),
          C(
            '把零花钱存进铁盒',
            '以后或许用得上',
            { will: 4, cash: 20, flag: 'tin' },
            '一角一角地数，足有二十块。',
          ),
          C(
            '给两人各倒一杯水',
            '亲情 · 减压',
            { ...friend(1), stress: -8, eq: 4 },
            '大人的声音慢慢轻了下来。',
          ),
        )
      case 10:
        return E(
          '世纪之交',
          '学校机房装了新电脑，操场也在选校队。报名表今天截止。',
          C(
            '报名电脑小组',
            '计算机兴趣',
            { ...skill(3, 9), flag: 'pc' },
            '第一次打出了自己的名字。',
          ),
          C('报名田径训练', '运动兴趣', { ...skill(7, 9), fit: 5 }, '跑完一圈，风吹得你睁不开眼。'),
          C('继续练' + u, '专长 +8', { skill: 8, will: 4 }, '一件事做久了，慢慢就有了样子。'),
        )
      case 12:
        return E(
          '没寄出的画册',
          s +
            '要搬到城的另一头了。临别那天，' +
            (A.rubber ? '那半块旧橡皮还在铅笔盒里。' : '书包里露出一本没有封面的漫画。'),
          C(
            '约定一起画完它',
            '约定 · 影响重逢',
            { ...friend(2, 17), learn: [13, 6], flag: 'comic' },
            '扉页上写着，等长大了要合印一百本。',
          ),
          C(
            '认真写下联系方式',
            '留下通信地址',
            { ...friend(2), flag: 'letter', learn: [8, 5] },
            '很快，第一张明信片到了。',
          ),
          C(
            '把时间留给新学校',
            '学业 · 新起点',
            { score: 8, will: 3 },
            '搬家的卡车转了个弯，再也没回来。',
          ),
        )
      case 13:
        return E(
          '隔窗相望',
          '非典那年，家里约好少出门。隔壁阳台传来几声口哨。',
          C(
            '和发小打手势聊天',
            '关系 · 轻松',
            { ...friend(3), joy: 9 },
            '两个人笑得差点从椅子上滑下来。',
          ),
          C('找来旧习题册', '功课 +8，压力上升', { score: 8, iq: 3, stress: 6 }),
          C('把小区画成一张地图', '设计 · 观察', { learn: [13, 6], eye: 5 }),
        )
      case 15:
        return E(
          '分流的路口',
          '中考后，' + town + '下了整整一周的雨。你有机会继续读书，也可以早点学一门手艺。',
          C(
            '去普通高中',
            '冲刺高考 · 功课 +10',
            { score: 10, plan: 1, stress: 7, flag: 'highschool' },
            '通知书夹在新课本里。',
          ),
          C(
            '去职校拜师',
            '主攻专长，提前积累经验',
            { skill: 18, plan: 4, flag: 'tech', cash: 320 },
            '学校发了一身新工装。你仍可以继续升学。',
          ),
          C(
            '走艺体特长路线',
            '积累作品集',
            { art: 6, learn: [13, 12], score: 4, flag: 'portfolio' },
            '第一次有了自己的作品夹。',
          ),
        )
      case 17:
        return E(
          '周日只剩半天',
          '同学把模拟试卷传下来，背面写着去排练的时间。明年就要毕业了。',
          C('把错题重写一遍', '功课 +12，压力 +8', { score: 12, stress: 8, will: 3 }),
          C('带上作品去排练', '积累特长', { skill: 10, flag: 'portfolio', joy: 8 }),
          C('到街上看看行情', '挣第一笔小钱', { cash: 600, learn: [2, 7], eye: 4 }),
        )
      case 18: {
        const n = score + (A.portfolio ? 10 : 0) + (A.tech ? 3 : 0)
        return E(
          '录取的夏天',
          '北京奥运会即将开幕。你的升学评价为 ' +
            n +
            '。班主任提醒你，录取后可以咨询资助，别只看眼下的学费。',
          C(
            '本科 · 选择专业',
            '四年后毕业',
            { edu: 2, iq: 5, cash: 1200 },
            '你和父母一起把通知书读了三遍。',
            n < 55 ? '评价需 55' : '',
          ),
          C(
            '报考医学方向',
            '五年后进入医疗行业',
            { edu: 3, ...skill(6, 15) },
            '一条漫长的学习之路开始了。',
            n < 77 ? '评价需 77' : '',
          ),
          C(
            '高职专科',
            '技能 +15 · 三年后毕业',
            { edu: 1, skill: 15, cash: 850 },
            '实训课在下周一。',
          ),
          C(
            '先去工作',
            '马上选择职业，积累现金',
            { cash: 900, work: true },
            '买好车票，第一份工作等着你挑。',
          ),
        )
      }
      case 20:
        return E(
          '口袋里的世界',
          h + '买了一部二手智能手机。“以后大家会用这个看报纸吗？”',
          C(
            '一起研究应用',
            '计算机 +12',
            { learn: [3, 12], ...friend(3), flag: 'app' },
            '你们把第一个想法写在餐巾纸上。',
          ),
          C('试着在网上卖东西', '商贸 · 小赚一笔', { learn: [2, 7], cash: 1300, flag: 'shop' }),
          C('给妈妈拍张照', '摄影与亲情', { ...friend(1), learn: [9, 5], joy: 5 }),
        )
      case 22:
        return E(
          '第一把钥匙',
          '你终于可以选择在哪里安顿下来。' +
            (ctx.engine.enrolled() ? '学业还剩最后一年。' : '床垫和写字台刚好塞进一间小屋。'),
          C('留在家乡 ' + town, '熟悉的街道与家人', {
            move: town,
            safe: 8,
            work: !ctx.engine.enrolled(),
            ...friend(0),
          }),
          C('南下深圳', '收入和生活成本都更高', {
            move: '深圳',
            eye: 5,
            work: !ctx.engine.enrolled(),
            flag: 'south',
          }),
          C('去北京闯闯', '新的人际圈', { move: '北京', cha: 6, work: !ctx.engine.enrolled() }),
        )
      case 23:
        return E(
          '夜里十一点的来电',
          h +
            '问你要不要一起做个小应用。' +
            (A.app ? '那张餐巾纸他还留着。' : '他有想法，缺一个合伙人。'),
          C('用周末做出样品', '技能 · 合作', {
            learn: [3, 10],
            stress: 8,
            ...friend(3, 15),
            flag: 'demo',
          }),
          C(
            '投一笔启动资金',
            '投入 ¥3,000，有成有败',
            { cash: -3000, flag: 'stake', ...friend(3) },
            '你们在收据上签了名。',
          ),
          C('先干好手上的事', '积累职业经验', { xp: 30, skill: 6, will: 4 }),
        )
      case 25:
        return E(
          '城里的一扇窗',
          '房东把钥匙递到你手上，楼下的中介贴出一排价目表。你的理想生活是什么样？',
          C('想有个自己的家', '储蓄习惯 · 查看房产', { safe: 5, flag: 'housewish', page: 'asset' }),
          C('开一家属于我的店', '商业启蒙 · 查看创业', { learn: [2, 8], page: 'biz' }),
          C('去远方看看', '用两千元换一次旅行', { cash: -2000, joy: 17, eye: 6, flag: 'trip' }),
        )
      case 28:
        return E(
          '镜头对准谁',
          '一段几十秒的小视频意外获得了许多转发。评论里有人问，还有后续吗？',
          C('拍一组家乡故事', '影像 +9，积累作品', { learn: [9, 9], royalty: 80, flag: 'film' }),
          C('介绍我的' + u + '经验', '口碑 · 职业成长', { skill: 7, xp: 18, rep: 6 }),
          C('把镜头留给家人', '幸福与记忆', { happy: 7, ...friend(1), flag: 'photo' }),
        )
      case 30:
        return E(
          '暂停的春天',
          '2020年，楼下的小店一排卷帘门紧闭。熟悉的生活忽然变了样。',
          C('试着在线工作', '技能与副业', { learn: [3, 8], cash: 1800, stress: 6, flag: 'online' }),
          C('参加邻里互助', '认识街坊，学会协调', { ...friend(12), eq: 6, learn: [10, 7] }),
          C('和父母学做一道菜', '烹饪 · 陪伴', {
            ...friend(0),
            learn: [5, 7],
            joy: 8,
            flag: 'recipe',
          }),
        )
      case 33:
        return E(
          '一位新助手',
          '生成式 AI 成了饭桌上的热词。有朋友带来一个试用账号，想和你一起试试。',
          C('用它搭一件小工具', '计算机与专长结合', { learn: [3, 8], skill: 6, flag: 'tool' }),
          C('研究它犯过的错误', '洞察 · 意志', { eye: 8, will: 4, rep: 5 }),
          C('关屏，去见一个人', '久别重逢', { ...friend(2), joy: 10 }),
        )
      case 35:
        return E(
          '三十五岁的路口',
          ctx.g.biz
            ? '你盯着店里的流水，算算上次休假已经过去多久。'
            : route
              ? '岗位表上有熟悉的名字，也有许多陌生的头衔。'
              : '旧同学问起近况，你想怎样重新介绍自己？',
          C('往擅长的方向再走一步', '专长 +12，经验 +35', { skill: 12, xp: 35, stress: 8 }),
          C('重新投一份简历', '可转行，也可继续原路线', { work: true, eye: 4 }),
          C('把每周的一天留给自己', '生活计划转向陪伴', { plan: 3, joy: 16, stress: -14 }),
        )
      case 40:
        return E(
          '给四十岁的一封信',
          '小时候的作文从旧课本里滑出来。纸上的你以为，大人什么都懂。',
          C('捡起最早的兴趣', '童年特长重新生长', { ...skill(o[6], 20), flag: 'again' }),
          C('给未来的自己回信', '写作 · 幸福', { learn: [8, 9], happy: 7, flag: 'future' }),
          C('换条职业赛道', '开启另一段事业', { work: true, will: 6 }),
        )
      case 45:
        return E(
          '翻出那张全家福',
          A.hand
            ? '照片里你抓着爸爸的手。如今那只手已生出许多斑点。'
            : '玻璃相框背后贴着一张已经泛黄的照相馆收据。',
          C('修好旧照片', '送给最亲的人', { learn: [9, 8], happy: 8, ...friend(tender?.id ?? 3) }),
          C('在背后写下这些年', '留下一段回忆', { learn: [8, 8], joy: 8, flag: 'album' }),
        )
      case 50:
        return E(
          '母亲的随身听',
          A.tape
            ? '那盘磁带居然还能响。唱到一半，有个孩子打了个喷嚏。'
            : '随身听的海绵耳套早已松了，里面还装着当年的歌。',
          C('把录音存下来', '留下家庭档案', { happy: 10, learn: [3, 6], flag: 'audio' }),
          C('跟着轻轻哼唱', '音乐 · 放松', { learn: [1, 10], stress: -15, joy: 8 }),
        )
      case 55:
        return E(
          '第二个春天',
          '走到今天，什么是你最想留给未来的东西？',
          C('整理一本手记', '持续获得少量版税', { royalty: 260, learn: [8, 10], flag: 'book' }),
          C('带一位年轻徒弟', '传授一门手艺', { eq: 6, rep: 12, skill: 10, flag: 'mentor' }),
          C('学着照顾自己', '恢复健康', { hp: 16, stress: -12, plan: 3 }),
        )
      case 60:
        return E(
          '闹钟还要响吗',
          '同龄人开始讨论退休后的生活。你还有权决定明天早上几点起床。',
          C('退休，安排自己的时间', '领取模拟退休金', { retire: true, joy: 10 }),
          C('暂时继续做手头的事', '往后可随时退休', { skill: 12, will: 5 }),
        )
      case 65:
        return E(
          '一张慢车票',
          '候车室换了新座椅，窗外的站台还像从前一样长。',
          C('带朋友去看海', '共同记忆', { ...friend(3), joy: 10, flag: 'sea' }),
          C('回家乡走一趟', '回到出生地', { move: town, happy: 12, flag: 'return' }),
        )
      case 70:
        return E(
          '人生的下半场',
          '社区借出一间闲置教室，问你愿不愿意每周来一次。',
          C('教大家' + ctx.data.industry(ctx.engine.best()), '传承经验', {
            skill: 9,
            cha: 5,
            rep: 8,
            flag: 'mentor',
          }),
          C('坐到最后一排听课', '做回学生', { iq: 6, joy: 9 }),
        )
      case 75:
        return E(
          '旧城新雨',
          '老街上还有一家照相馆。店主说，最后一卷胶片要留给熟客。',
          C('复刻第一张照片', '第一格与最后一格', { happy: 10, flag: 'loop' }),
          C('请店主也站进来', '记住记录者', { eq: 5, joy: 10 }),
        )
      case 79:
        return E(
          '灯亮以前',
          '电影院最后一排空着一个座位。如果可以留一句话给年轻时的自己，你会说什么？',
          C('大胆去爱', '留下寄语', { happy: 6, flag: 'loveEnd' }),
          C('试一试，走错也没关系', '留下寄语', { joy: 6, flag: 'tryEnd' }),
          C('这样的生活，我很喜欢', '留下寄语', { safe: 6, flag: 'calmEnd' }),
        )
    }
  }

  function optional(): M.Story | null {
    const a = ctx.g.a,
      p = ctx.engine.randomPal(),
      n = p?.name,
      F = ctx.g.flags,
      s = ctx.g.people[2].name,
      k = ctx.g.people[3].name,
      L = ctx.g.lover >= 0 ? ctx.g.lover : ctx.g.spouse,
      partner = ctx.g.people[L],
      pool: M.Story[] = []
    const put = (ok: unknown, t: string, b: string, ...c: M.Offered[]) => {
      if (ok && !ctx.g.past.includes(t)) pool.push(E(t, b, ...c))
    }
    put(
      F.comic && a >= 24 && a < 38,
      '约好的一百本',
      s + '在搬家时找到了那本漫画，扉页的签名还很清楚。',
      C('一起印出来', '排版 · 每月版税 +150', {
        flag: 'print',
        royalty: 150,
        who: 2,
        learn: [13, 14],
      }),
      C('只做两份手工本', '收藏与亲密', { who: 2, n: 22, joy: 13 }),
    )
    put(
      (F.stake || F.demo) && a >= 26 && !ctx.g.people[3].gone,
      '迟来的邮件',
      k +
        '发来项目的最后一张报表。' +
        (F.demo ? '周末做的样品有了第一批订户。' : '最早的一批客户退了订，要不要接手项目？'),
      C('继续跟进', '技术和收入', {
        cash: F.demo ? 8200 : 900,
        learn: [3, 8],
        who: 3,
        flag: 'team',
      }),
      C('转让手里的权益', '一次结清', { cash: F.demo ? 3500 : 1100, will: 5 }),
    )
    put(
      ctx.g.flags.fail && a > ctx.g.flags.fail,
      '再开一次门',
      '上一段生意已经收摊。老搭档递给你一把钥匙，愿意把闲置的铺面借你周转。',
      C('用旧货重新起步', '积累启动资金', { cash: 4200, learn: [2, 8], page: 'biz' }),
      C('把踩过的坑写下来', '重新出发', { xp: 35, learn: [8, 8], stress: -12 }),
    )
    put(
      F.stall && a >= 16 && !ctx.g.people[6].gone,
      '摊位交给你',
      '大人去进货，今天的摊位由你照看。隔壁铺子也有了相同的货。',
      C('推出搭配套餐', '商贸与收入', { learn: [2, 8], cash: 730 }),
      C('先和街坊聊聊', '人脉与洞察', { eye: 5, who: 6, n: 15 }),
    )
    put(
      ctx.g.flags.future && a >= 62 && !ctx.g.people[3].gone,
      '信封上的字',
      '四十岁的自己把信寄到了今天。字迹陌生，口气却一样。',
      C('给旧时的朋友念', '重温过去', { who: 3, joy: 8 }),
      C('把信装进相册', '收藏一段回忆', { happy: 8, flag: 'album' }),
    )
    put(
      a >= 6 && a <= 13 && F.plane,
      '纸飞机大赛',
      k + '还记得小时候卡在树上的纸飞机。现在校园里要比一比谁飞得远。',
      C('改装两片尾翼', '动手能力', { learn: [4, 7], who: 3 }),
      C('给机翼画上云朵', '创作兴趣', { learn: [13, 6], art: 3 }),
    )
    put(
      a >= 18 && a <= 42 && ctx.g.people[4].echo,
      '似曾相识的背影',
      ctx.g.people[4].name + '在车站捡起你掉下的票根。那一刻，站台好像又回到了上一场放映。',
      C('一起走一段', '旧相识 · 重逢', { who: 4, n: 26, flag: 'echo' }),
      C('交换地址', '以后联系', { who: 4, n: 12, eye: 4 }),
    )
    put(
      a >= 18 && a < 66 && p?.mem.length > 1,
      '夜半的电话',
      n + '问你还记不记得，' + p?.mem[0]?.[1] + '。电话那头沉默了一会儿。',
      C('慢慢听，说到天亮', '信任', { who: p?.id, n: 16, stress: 4 }),
      C('改天约着见一面', '兑现约定', { who: p?.id, joy: 6 }),
    )
    put(
      !!partner && a >= 23 && a < 56,
      '两座城市',
      partner?.name + '得到了一次去上海工作的机会。你们都舍不得现在的生活。',
      C('一起去上海', '搬家 · 共同承担', { move: '上海', who: L, n: 13, stress: 6 }),
      C('约定每周一次长谈', '支持对方的决定', { apart: L, who: L, n: 6, eq: 5 }),
      C('坦白自己的担心', '一次艰难的对话', { who: L, n: -4, will: 5 }),
    )
    put(
      ctx.g.biz,
      '橱窗外的队伍',
      '一笔急单送上门，现有人手需要连忙几夜。',
      C('接单并发奖金', '增加现金，压力升高', { cash: 3500, stress: 12, rep: 4 }),
      C('照常关门', '好好休息', { joy: 10, stress: -8 }),
    )
    put(
      ctx.g.debt > 0,
      '账本的红字',
      '又到了还款的日子。你把开支逐项圈出来，发现有几笔还能省。',
      C('接一份临时委托', '现金 +2600', { cash: 2600, stress: 9 }),
      C('重新安排生活', '改用副业计划', { plan: 2, learn: [12, 9] }),
    )
    if (ctx.g.job >= 0 && !ctx.g.retired)
      put(
        true,
        ctx.data.industry(ctx.g.job) + ' · 一件小事',
        '有人拜托你' + ctx.data.jobs[ctx.g.job][3] + '。',
        C('认真做完它', '专业经验与口碑', { learn: [ctx.g.job, 10], xp: 46, rep: 8, stress: 5 }),
        C('邀请同行协作', '技能与人脉', { who: 9, learn: [ctx.g.job, 6], cash: 900 }),
      )
    if (a >= 21 && a <= 59 && ctx.g.skills[3] >= 16 && ctx.g.skills[1] >= 6)
      put(
        true,
        '一间口袋琴房',
        '电子琴断了电。你想起写过的一小段代码。',
        C('做个练耳软件', '复合身份 · 持续收入', { royalty: 230, flag: 'sound', rep: 10 }),
        C('办一场不插电演出', '音乐 · 快乐', { learn: [1, 9], joy: 14 }),
      )
    if (ctx.g.hp < 45 && !ctx.g.past.includes('把闹钟拨慢')) {
      return E(
        '把闹钟拨慢',
        '你在回家路上的长椅坐了很久。刚坐下，就听见口袋里的闹钟又响了。',
        C('把晚上还给自己', '改为家庭优先 · 健康 +18', { plan: 3, hp: 18, stress: -28 }),
        p && C('请朋友一起散步', '友情 · 恢复状态', { hp: 10, who: p.id, stress: -10 }),
        C('请一段长假', '花费 ¥1,500 · 健康 +28', { cash: -1500, hp: 28, stress: -30 }),
      )
    }
    if (ctx.g.stress > 80 && !ctx.g.past.includes('一张折叠床')) {
      return E(
        '一张折叠床',
        '连着忙了几个星期，你发现自己和家人最近的聊天，都是从“等我忙完”开始的。',
        C('认真地休息一回', '重新安排生活', { plan: 3, hp: 10, stress: -36, joy: 12 }),
        C('学会拒绝额外任务', '按均衡计划生活', { plan: 0, stress: -26, will: 6 }),
      )
    }
    if (pool.length) {
      const fresh = pool.filter((x) => !ctx.meta.seen.includes(x.t))
      return ctx.engine.choose(fresh.length ? fresh : pool, 'plot' + a)
    }
    return null
  }
  function setupYear() {
    if (ctx.g.a >= 18 && ctx.g.a === ctx.g.grad && ctx.g.job < 0 && !ctx.g.biz) {
      ctx.g.letters.push('毕业了，进入「事业」投出第一份简历。')
    }
    if (ctx.g.a === 16 && ctx.g.flags.tin) {
      ctx.g.cash += 180
      ctx.g.flash.push('铁盒里多了父母添的 ¥180')
    }
    if (ctx.g.a === 9 && ctx.g.flags.stall) {
      ctx.g.people[0].career = '小店店主'
      ctx.g.letters.push('家里的小摊有了固定门面。')
    }
    if (ctx.g.a === 8 && ctx.g.o === 0) ctx.g.people[0].career = '待业'
    if (ctx.g.a === 12) ctx.g.people[2].town = '邻城'
    if (ctx.g.a === 60 && ctx.g.spouse >= 0)
      ctx.engine.remember(ctx.g.people[ctx.g.spouse], '一起商量以后的生活')
    const main =
      ctx.g.generation === 1
        ? ctx.g.a < 6
          ? ctx.childhood.childhood(episode())
          : episode() || chapter()
        : null
    const extra = ctx.g.a >= 6 && ctx.g.generation === 1 && !main ? optional() : null
    ctx.life.scheduleYear(main || extra)
    if (ctx.g.story && [6, 15, 18, 22, 35, 60].includes(ctx.g.a))
      ctx.forks.push(
        ctx.data.copy({ ...ctx.g, periodStart: ctx.growth.growthSnapshot(), review: undefined }),
      )
  }
  function apply(e: M.Effect, t: string) {
    for (const k of Object.keys(ctx.data.stats))
      if (ctx.data.isStatName(k) && k !== 'love' && k !== 'friend' && e[k] != null) {
        if (k === 'skill') ctx.engine.learn(ctx.g.focus, e[k])
        else ctx.engine.add(k, e[k])
      }
    if (e.who != null) ctx.engine.remember(ctx.g.people[e.who], t, e.n)
    if (e.learn) ctx.engine.learn(...e.learn)
    if (e.flag) ctx.g.flags[e.flag] = true
    if (e.family) ctx.g.family += e.family
    if (e.focus != null) ctx.g.focus = e.focus
    if (e.plan != null) ctx.g.plan = [...ctx.data.preset[e.plan]]
    if (e.edu) {
      ctx.g.edu = e.edu
      ctx.g.major = e.edu === 3 ? 6 : ctx.g.focus === 6 ? 4 : ctx.g.focus
      ctx.g.grad = [0, 21, 22, 23][e.edu]
      ctx.engine.mark(ctx.engine.headline())
      ctx.g.plan = [...ctx.data.preset[4]]
      ctx.g.view = 'school'
    }
    if (e.guided != null && ctx.g.focus !== 6) {
      ctx.g.people[e.guided].guided = true
      ctx.g.people[e.guided].trade = ctx.g.focus
    }
    if (e.royalty) {
      ctx.g.royalty += e.royalty
      ctx.engine.mark('有作品的人')
    }
    if (e.move) {
      ctx.g.city = e.move
      ctx.g.view = 'street'
    }
    if (e.apart != null && e.apart >= 0) ctx.g.people[e.apart].town = '上海'
    if (e.retire) ctx.engine.retire()
    const trait =
      e.who != null
        ? '热心'
        : e.stress != null && e.stress > 0
          ? '敢闯'
          : e.will
            ? '坚韧'
            : e.eye
              ? '好奇'
              : e.cash != null && e.cash > 0
                ? '会打算'
                : e.joy
                  ? '乐天'
                  : '专注'
    ctx.g.traits[trait] = (ctx.g.traits[trait] || 0) + 1
    if (ctx.g.traits[trait] === 4) ctx.engine.mark('性格 · ' + trait)
  }
  function decide(i: number, field?: number) {
    const s = ctx.g.story
    let c = s?.choices[i]
    if (!s || !c || ctx.life.blocked(c)) return
    const before = ctx.growth.growthSnapshot(),
      r = ctx.life.resolveChoice(s, c, i)
    c = { ...c, e: r.e }
    ctx.g.periodStart ??= ctx.growth.growthSnapshot()
    const beforePal = c.e.who != null ? ctx.engine.close(ctx.g.people[c.e.who]) : 0
    if (
      field != null &&
      c.e.edu != null &&
      [1, 2].includes(c.e.edu) &&
      ctx.data.jobs[field] &&
      field !== 6
    )
      ctx.g.focus = field
    apply(c.e, s.t + ' · ' + c.l)
    ctx.life.commitChoice(s, c, i, r)
    const fx: string[] = []
    for (const [k, b, a] of ctx.growth.growthDiff(before, ctx.growth.growthSnapshot()))
      if (k !== 'net')
        fx.push(ctx.growth.growthLabel(k) + ' ' + ctx.growth.growthValue(k, a - b, true))
    if (c.e.who != null) {
      const p = ctx.g.people[c.e.who]
      if (!p.gone && !ctx.engine.kin().includes(p))
        fx.push(
          p.name +
            ' · ' +
            ctx.engine.bond(p) +
            ' ' +
            ctx.data.sign(ctx.engine.close(p) - beforePal),
        )
    }
    if (c.e.royalty) fx.push('月版税 +' + ctx.data.yuan(c.e.royalty))
    if (c.e.style && !r.fail) fx.push('新身份 · ' + c.e.style)
    if (c.e.edu) {
      ctx.g.view = 'school'
      fx.push(ctx.engine.degreeLabel())
    }
    ctx.g.result = { t: c.l, b: r.text, fx, story: s.t, why: r.why, grade: r.grade }
    ctx.engine.log(
      s.t,
      c.l +
        (c.e.edu ? '（' + ctx.engine.degreeLabel() + '）' : '') +
        '。' +
        r.text +
        ' ' +
        fx.join(' · '),
      ctx.engine.place(),
      s.core,
    )
    ctx.g.story = null
    if (c.e.work || c.e.page) ctx.g.result.next = c.e.page || 'job'
  }
  function next(n: number) {
    if (ctx.g.done || ctx.g.story) return
    const tally = ctx.growth.beginPeriod()
    ctx.g.result = null
    while (n-- > 0 && !ctx.g.done) {
      ctx.engine.month(false, tally)
      ctx.life.tickWorld()
      if (ctx.g.story || ctx.g.done || ctx.ties.urgentMail()) break
    }
    if (!ctx.g.done) check()
    ctx.growth.finishPeriod(tally)
  }
  function check() {
    if (!ctx.g.questDone && ctx.data.challenges[ctx.g.quest][2](ctx.g)) {
      ctx.g.questDone = true
      ctx.engine.mark('心愿 · ' + ctx.data.challenges[ctx.g.quest][0])
      ctx.g.cash += ctx.g.a < 18 ? 200 : 2500
      ctx.engine.log('心愿达成', ctx.data.challenges[ctx.g.quest][1], 'cinema', true)
    }
  }
  function endLife() {
    if (ctx.g.done) return
    check()
    ctx.g.done = true
    const tests: [string, unknown][] = [
      ['把灯留给家人', ctx.g.people.some((p) => p.mem.length >= 8) && ctx.g.happy >= 65],
      ['从一间小店开始', ctx.g.flags.profit],
      ['写给世间的作品', ctx.g.royalty > 0],
      ['做自己的远方', ctx.g.flags.trip || ctx.g.flags.sea],
      ['手艺里的年月', Math.max(...ctx.g.skills) >= 155],
      ['生活有了余裕', ctx.engine.total() >= 1500000],
      ['桃李与春风', ctx.g.flags.mentor],
      ['一生好朋友', ctx.g.people.filter((p) => p.mem.length >= 3).length >= 3],
      ['与自己和解', ctx.g.happy >= 78],
      ['走完这一程', true],
    ]
    const results = ctx.destiny.themes(tests.filter((x) => x[1]).map((x) => x[0])),
      earned = 3 + Math.min(3, results.length - 1) + (ctx.g.questDone ? 2 : 0),
      cast = ctx.g.people
        .filter((p) => p.id > 1 && p.id < 8)
        .map(({ name, f, trade, seed, mem, id }) => ({
          name,
          f,
          trade,
          seed,
          mem: mem[0]?.[1] || '',
          id,
        }))
    const entry = {
      born: ctx.g.born,
      age: ctx.g.a,
      year: ctx.life.year(),
      cause: ctx.g.cause,
      summary: ctx.destiny.epilogue(),
      mainTrade: ctx.g.job >= 0 ? ctx.g.job : ctx.engine.best(),
      id: ctx.g.runid,
      name: ctx.g.name,
      seed: ctx.g.seed,
      f: ctx.g.f,
      o: ctx.g.o,
      mode: ctx.g.mode,
      net: ctx.engine.total(),
      job: ctx.engine.headline(),
      best: ctx.data.industry(ctx.engine.best()),
      results,
      cast,
      earned,
      log: ctx.destiny.highlightReel(),
      q: ctx.g.questDone,
      quest: ctx.g.quest,
    }
    ctx.g.ending = entry
    if (!ctx.meta.runs.some((r) => r.id === entry.id)) {
      ctx.destiny.collectMemo(entry)
      ctx.meta.runs.unshift(entry)
      ctx.meta.xp += earned
      ctx.meta.runs = ctx.meta.runs.slice(0, 32)
      ctx.meta.seen = [...new Set([...ctx.meta.seen, ...ctx.g.past])]
      ctx.meta.forks = ctx.forks.slice()
    }
  }

  function chapter(): M.Story | undefined | null {
    const a = ctx.g.a,
      o = ctx.g.o,
      p = ctx.g.people[2],
      F = ctx.g.flags,
      k = ctx.g.people.find((x) => x.kid),
      partner = ctx.g.people[ctx.g.spouse >= 0 ? ctx.g.spouse : ctx.g.lover]
    const startScenes = [
      [
        '车间开放日',
        '爸爸带你进了厂，老师傅送了你一把磨光的游标卡尺。',
        '量量所有能量的东西',
        '问师傅怎么当上技术员',
      ],
      [
        '麦场的夜',
        '白天收过麦子，晚上大家躺在麦场上看星星。奶奶知道哪颗最先亮。',
        '留几粒麦子做试验',
        '跟奶奶认北斗',
      ],
      [
        '调换的价签',
        '街坊说买贵了。你蹲到柜台下一看，是风扇吹乱了两张价签。',
        '重新给货架编号',
        '把多收的钱送回去',
      ],
      [
        '父亲的备课本',
        '一百多个名字旁边画了小花和星星。你以为老师只记得前三名。',
        '试着给小伙伴讲一道题',
        '记下朋友们的生日',
      ],
      [
        '天亮前的码头',
        '妈妈端着面问你，第一锅汤为什么总留给来往的搬运工。',
        '跟她学吊汤',
        '去听码头的故事',
      ],
      [
        '弄堂里的琴声',
        '楼上的哥哥下周就要搬走。他说琴搬不走，可以请你看护。',
        '学一首小曲',
        '画一张告别卡',
      ],
      [
        '集装箱里的信',
        '爸爸从退回来的货箱里找到一封外文信，角上有一枚鲸鱼邮票。',
        '给每只箱子做一张表',
        '把邮票贴进收藏册',
      ],
      [
        '暗房里的红灯',
        '第一次看见影像从白纸中浮起，你屏住了呼吸。',
        '请妈妈教你冲洗',
        '把第一张照片送给邻居',
      ],
      [
        '天线的方向',
        '球赛就要开始，电视机却只有雪花。父亲拿出他的小工具箱。',
        '试着寻找信号',
        '给大家解说收音机里的比赛',
      ],
    ]
    if (a === 37 && ctx.g.memory && ctx.meta.runs.length) {
      const old = ctx.g.echo || ctx.g.from || ctx.meta.runs[0],
        r = old.name,
        x = ctx.g.from ? 2 : 4
      if (ctx.g.memory === 1)
        return E(
          '照片之外',
          '翻到一张旧合影。上一场放映里，站在镜头后面的人叫' + r + '。这次你能把那个人也请进画面。',
          C('喊住' + r, '补上一张两个人的合照', { who: x, n: 22, happy: 10, flag: 'echo' }),
          C('一起去洗一卷胶片', '职业灵感', { who: x, learn: [9, 18] }),
        )
      if (ctx.g.memory >= 4) {
        const [t, b, go, fx, stay, alt] = (
          [
            [
              '手表慢了七分钟',
              '父亲的手表还停在下班的点。',
              '找老师傅修好它',
              { learn: [4, 10], happy: 11 },
              '留住原来的时间',
              { joy: 8, will: 6 },
            ],
            [
              '第一份工钱',
              '工资条背面记着第一笔开销，给家里买了个电饭锅。',
              '教新人做预算',
              { learn: [12, 12], rep: 8 },
              '寄回一份家礼',
              { cash: -1200, happy: 15 },
            ],
            [
              '仍然有效的地址',
              '信被放进邮筒之前，你又读了一遍。',
              '重新联系那位旧友',
              { who: x, n: 20 },
              '把它写成小说',
              { learn: [8, 10], royalty: 120 },
            ],
            [
              '空着的最后一页',
              '旧故事里那个早早离乡的人终于回来了。',
              '出版这本小说',
              { royalty: 240, learn: [8, 11] },
              '送给故事原型',
              { who: x, n: 19 },
            ],
          ] satisfies [string, string, string, M.Effect, string, M.Effect][]
        )[ctx.g.memory - 4]
        return E(t, b, C(go, '回应过去', fx), C(stay, '留下记忆', alt))
      }
      if (ctx.g.memory === 2)
        return E(
          '账本最后一行',
          '旧账本有一行被圈了起来。' + r + '在那年为你留过一笔周转的钱。',
          C('把人情记下来', '解锁互助', { who: x, rep: 9, learn: [12, 8] }),
          C('约出来聊聊生意', '新的合伙机会', { who: x, n: 24, page: 'biz' }),
        )
      return E(
        '一张坐过站的票',
        '你认出了票根上的车次。多坐一站，就能看到' + r + '长大的地方。',
        C('坐到终点', '见识与友谊', { who: x, n: 20, eye: 7 }),
        C('在原站下车', '生活按自己的意愿继续', { will: 6, joy: 7 }),
      )
    }
    if (a === 7) {
      const z = startScenes[o]
      return E(
        z[0],
        z[1],
        C(z[2], '家传兴趣 · ' + ctx.data.industry(ctx.engine.origin()[6]), {
          learn: [ctx.engine.origin()[6], 10],
          flag: 'root',
          who: o === 4 || o === 7 ? 1 : 0,
        }),
        C(z[3], '表达与洞察', { eq: 4, cha: 4, eye: 3, flag: 'gift' }),
      )
    }
    if (a === 9 && F.root)
      return E(
        '旧物的新用途',
        '学校的兴趣周，每个人都可以带一样家里的东西。你想起那次“' + startScenes[o][0] + '”。',
        C('上台讲给全班听', '临场表达', { cha: 6, rep: 5 }),
        C('邀请同桌一起展示', '友谊与专业', {
          who: 2,
          learn: [ctx.engine.origin()[6], 6],
          flag: 'duo',
        }),
      )
    if (a === 11 && ctx.g.items.includes(2))
      return E(
        '第一封电子邮件',
        '拨号的声音响过之后，屏幕上多了个小信封。',
        C('写回信', '第一次网络通信', { learn: [8, 4], who: 3 }),
        C('把信打印给全家看', '技术与家人', { learn: [3, 5], who: 0 }),
      )
    if (a === 14 && F.pc)
      return E(
        '机房钥匙',
        '老师想找人负责课后关机。你可以换来半小时的上机时间。',
        C('接过钥匙', '专心研究电脑', { learn: [3, 10], will: 4, flag: 'key' }),
        C('趁放学前在操场打一场', '球友与健康', { who: 5, hp: 7 }),
      )
    if (a === 16 && ctx.g.people[2].echo)
      return E(
        '这次换你坐窗边',
        '隔着一条走廊，你看见了' + p.name + '。在之前的那卷人生里，望向这边的人是你。',
        C('分享自己的秘密', '打开另一面故事', { who: 2, n: 18, flag: 'echo' }),
        C('写上一句鼓励', '投递一张纸条', { who: 2, learn: [8, 6] }),
      )
    if (a === 19)
      return ctx.g.edu
        ? E(
            '宿舍熄灯以后',
            '下铺压低声音问，大学里最想做的事情是什么。',
            C('拿到奖学金', '勤学 · 一次性补助', { iq: 4, cash: 1200, stress: 7 }),
            C('和室友成立一个社团', '社交与专长', { who: 7, n: 14, skill: 6, flag: 'club' }),
            C('周末去校门口摆摊', '商贸与收入', { cash: 750, learn: [2, 9] }),
          )
        : E(
            '一身新工装',
            '第一张工牌被汗浸湿，带你的师傅说，真正的本事要在工作里学。',
            C('留下来跟师傅练', '经验 · 师徒', { who: 8, xp: 40, skill: 6 }),
            C('下班去夜校', '争取专科学习机会', { edu: 1, will: 6 }),
          )
    if (a === 21 && F.club)
      return E(
        '最后一场演出',
        '早年办的社团还剩最后一笔经费。海报贴出去以后，有陌生同学主动找来。',
        C('让新人当主角', '托付 · 声望', { rep: 8, eq: 5, who: 7 }),
        C('把作品留下来', '第一次创作收入', { royalty: 45, flag: 'work' }),
      )
    if (a === 24 && F.letter)
      return E(
        '地址改了三次',
        '信封上写了三遍转寄地址。' + p.name + '寄来一张纸，上面画着你们小时候的样子。',
        C('打电话过去', '跨越十余年的友谊', { who: 2, n: 20, joy: 10 }),
        C('回寄一本手绘本', '合着完成一部漫画', { who: 2, learn: [13, 8], flag: 'comic' }),
      )
    if (a === 27 && F.root)
      return E(
        '来自' + ctx.engine.homeTown() + '的包裹',
        '纸箱里是一张旧照片，背面写着“' +
          startScenes[o][0] +
          '”。当年领你入门的人，还是想知道你学会了什么。',
        C('把家传本事做成一门副业', '专长与持续收入', {
          learn: [ctx.engine.origin()[6], 10],
          royalty: 135,
          flag: 'familyWork',
        }),
        C('把自己这一路讲给家人听', '分享与家庭回忆', { who: 1, n: 15, happy: 9 }),
      )
    if (a === 29 && ctx.g.biz)
      return E(
        '老主顾的长单',
        '一家老客户想按季度预订。定金不小，但意味着周末又要搭进去。',
        C('接下来，腾出时间', '收定金 · 增加投入', { plan: 2, cash: 5000, stress: 12 }),
        C('先把已有的事做好', '积累专业口碑', { rep: 13, skill: 8, stress: -4 }),
      )
    if (a === 31 && F.online)
      return E(
        '下线之后',
        '线上认识的客户在附近租了间小铺，想把你的名字也写上去。',
        C('谈一份长期授权', '每月收入 +150', { royalty: 150, rep: 4 }),
        C('坚持独立接单', '一次性收入', { cash: 3900, skill: 6 }),
      )
    if (a === 32 && ctx.g.skills[5] >= 16 && ctx.g.skills[9] >= 9)
      return E(
        '镜头里的灶台',
        '一锅热汤在镜头前冒着泡。视频下的评论说，这就是小时候的味道。',
        C('连载家庭食谱', '美食影像 · 版税', { royalty: 350, rep: 12, flag: 'foodie' }),
        C('教街坊做拿手菜', '本地口碑', { rep: 18, joy: 10 }),
      )
    if (k && a + k.offset >= 14 && a + k.offset < 19 && !F.teentalk)
      return E(
        '孩子的志愿表',
        k.name +
          '把志愿表递给你，手指按在“' +
          ctx.data.industry(k.trade) +
          '”那一行。你的第一反应是什么？',
        C('支持这份兴趣', '信任与亲密', { who: k.id, n: 19, flag: 'teentalk' }),
        C('让孩子跟我试一试' + ctx.data.industry(ctx.g.focus), '孩子也许会选择你的专长', {
          who: k.id,
          n: k.person === '倔强' ? -6 : 6,
          guided: k.person === '倔强' ? null : k.id,
          flag: 'teentalk',
        }),
      )
    if (partner && a === 42)
      return E(
        '两个人的年假',
        partner.name + '带回一张折得方方正正的假期表。你忽然发现已经很久没一起出门了。',
        C('这次由你来安排行程', '兑现承诺', { who: partner.id, n: 12, happy: 10, cash: -1200 }),
        C('在家放一次老电影', '平常的一天', { who: partner.id, n: 6, joy: 6 }),
      )
    if (a === 38 && F.tool)
      return E(
        '旧代码的来信',
        '五年前写的小工具，还有人在用。对方想接手维护。',
        C('一起维护', '一份稳定的回报', { royalty: 190, learn: [3, 12] }),
        C('把它留给后来者', '传承经验', { rep: 10, flag: 'mentor' }),
      )
    if (a === 44 && F.recipe)
      return E(
        '一勺是多少',
        '翻到那份 2020 年的手抄菜谱。调料写着“适量”，你突然知道该放多少了。',
        ctx.g.people[0].gone
          ? C('照着菜谱复刻家里的味道', '重温记忆', { happy: 9, learn: [5, 9] })
          : C('给父亲做一顿饭', '家传味道', { who: 0, n: 14, learn: [5, 9] }),
        C('把菜谱发给同学', '友谊与回忆', { who: 3, joy: 8 }),
      )
    if (a === 48 && ctx.g.spouse < 0)
      return E(
        '一个人的星期天',
        '你已经知道自己喜欢什么样的日子。今天，整座城都是你的。',
        C('在小剧院看一部旧片', '自由与满足', { happy: 10, art: 5, flag: 'alone' }),
        C('带着相机去陌生的小巷', '发现新鲜事', { eye: 6, learn: [9, 8] }),
      )
  }

  return { C, E, episode, optional, setupYear, apply, decide, next, check, endLife, chapter }
}
