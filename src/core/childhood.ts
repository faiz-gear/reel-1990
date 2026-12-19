import type * as M from './model'
import type { Context } from './session'
export default function childhood(ctx: Context) {
  function drawOpening(seed: string, previous: number[] = []) {
    return Array.from({ length: 6 }, (_, age) =>
      ctx.data.pick(
        [0, 1, 2, 3].filter((i) => i !== previous?.[age]),
        seed + ':opening:' + age,
      ),
    )
  }
  function childhood(usual: M.Story | undefined | null) {
    const a = ctx.g.a,
      o = ctx.engine.origin(),
      f = o[6],
      friend = ctx.g.people[3].name,
      topic = [
        '一张车床图纸',
        '两颗饱满的麦粒',
        '一把小算盘',
        '一张识字卡',
        '一把小汤勺',
        '一页旧琴谱',
        '一张海运单',
        '一张底片',
        '一只旧鼠标',
      ][ctx.g.o],
      markSkill = (i: number): M.Effect => ({ learn: [i, 6], focus: i }),
      families = [
        '厂门口的汽笛',
        '麦浪的沙沙声',
        '卷闸门的哗啦声',
        '爸爸的读书声',
        '江上的汽笛',
        '楼上的钢琴声',
        '码头的船笛',
        '街上的车铃',
        '院里的广播声',
      ],
      variant = ctx.g.opening?.[a] ?? Math.floor(ctx.engine.rnd('opening' + a) * 4)
    const pool = [
      () => [
        usual,
        ctx.story.E(
          '百日那碗面',
          '一家人挤着吃面。爸爸用筷子在碗沿上轻轻敲了三下，你忽然不哭了。',
          ctx.story.C(
            '跟着拍桌面',
            '音乐 · 节奏',
            { learn: [1, 4], joy: 4, flag: 'beat' },
            '爸爸敲两下，你就拍两下。面坨了也没人动筷子。',
          ),
          ctx.story.C(
            '对着妈妈咧嘴笑',
            '亲情 · 快乐',
            { who: 1, eq: 3, joy: 4 },
            '她笑出声，面汤溅在了围兜上。',
          ),
        ),
        ctx.story.E(
          '窗外的第一声',
          families[ctx.g.o] + '把你从午睡中叫醒。爸爸正蹑手蹑脚地拉窗帘。',
          ctx.story.C(
            '扭头找声音',
            '洞察 · 好奇',
            { eye: 4, iq: 3, flag: 'listen' },
            '帘子留了一条缝。远处传来第二声。',
          ),
          ctx.story.C(
            '勾住爸爸的小指',
            '依恋 · 安心',
            { who: 0, safe: 5, flag: 'hand' },
            '他就这么坐着，一动不动，直到你又睡着。',
          ),
        ),
        ctx.story.E(
          '蒲扇摇啊摇',
          '停电的晚上，蜡烛照着墙。妈妈用两只手比了一只会动的小兔子。',
          ctx.story.C(
            '伸手去碰兔耳朵',
            '体魄 · 观察',
            { fit: 3, eye: 4 },
            '墙上多了一只胖乎乎的小手。',
          ),
          ctx.story.C(
            '学她张开五指',
            '模仿 · 创造力',
            { art: 4, who: 1, flag: 'shadow' },
            '她把两只兔子编进了睡前故事。',
          ),
        ),
      ],
      () => [
        usual,
        ctx.story.E(
          '一岁的小行李',
          '要坐车去走亲戚。爸爸拿出' + topic + '，让你挑一样东西带走。',
          ctx.story.C(
            '抱紧爸爸拿来的宝贝',
            '家里的手艺 · ' + ctx.data.industry(f),
            { ...markSkill(f), who: 0 },
            '回家后，它被收进了装你乳牙的小盒子。',
          ),
          ctx.story.C(
            '拖走那只空提包',
            '体魄 · 坚韧',
            { fit: 4, will: 3 },
            '你绕着桌子，歪歪扭扭走了好大一圈。',
          ),
        ),
        ctx.story.E(
          '饼干盒小乐队',
          ctx.g.flags.beat
            ? '还记得那只面碗。今天又找到了会响的新东西。'
            : '铁盒里只剩几粒饼干屑。摇一摇，像有一场小雨。',
          ctx.story.C(
            '把盒子当鼓敲',
            '音乐 · 节拍',
            { ...markSkill(1), joy: 4 },
            '厨房里响起锅铲的和声。',
          ),
          ctx.story.C(
            '把圆盖子滚出去',
            '运动 · 协调',
            { ...markSkill(7), fit: 3 },
            '盖子画了个圈，又滚回你脚边。',
          ),
          ctx.story.C(
            '把盒盖扣回去',
            '制造 · 动手',
            { ...markSkill(4), iq: 3 },
            '咔哒。你揭开又盖上，足足玩了半天。',
          ),
        ),
        ctx.story.E(
          '红印泥',
          '生日这天，妈妈铺开一张挂历纸。她想把你的小手印留在背面。',
          ctx.story.C(
            '画出一串小脚印',
            '设计 · 色彩',
            { ...markSkill(13), art: 3 },
            '地板也变成了一张画。',
          ),
          ctx.story.C(
            '把小手印叠在大手印里',
            '安全感 · 亲情',
            { safe: 4, who: 1, eq: 3 },
            '妈妈沿着两个轮廓绣了一只枕套。',
          ),
        ),
      ],
      () => [
        ctx.story.E(
          '下雨天的纸船',
          '水洼快漫过台阶了。爸爸用旧报纸折了艘船，它却一直在原地打转。',
          ctx.story.C(
            '用小树枝帮它转弯',
            '动手 · 观察',
            { learn: [4, 4], eye: 3, flag: 'boat' },
            '小船摇摇晃晃，绕过了第一块砖。',
          ),
          ctx.story.C(
            '给船上的人讲故事',
            '写作 · 想象',
            { learn: [8, 5], art: 3 },
            '船长是一只要去南极的猫。',
          ),
        ),
        ctx.story.E(
          '一盘大白兔',
          '妈妈让你把糖分给来串门的小朋友。糖比人头多了一颗。',
          ctx.story.C(
            '一人一颗，最后一颗给妈妈',
            '亲情 · 数数',
            { who: 1, iq: 3, eq: 2 },
            '她把糖揣进口袋，说要留到上班的时候。',
          ),
          ctx.story.C(
            '把糖排成一列火车',
            '设计 · 创造力',
            { learn: [13, 4], art: 3, flag: 'train' },
            '有人拿来一只鞋盒，做了个大车站。',
          ),
        ),
        ctx.story.E(
          '会说话的盒子',
          ctx.g.flags.listen
            ? '那天叫醒你的声音，又从收音机里传了出来。'
            : '收音机里有人报时。你把耳朵贴在背面，想知道他住在哪里。',
          ctx.story.C(
            '跟着念整点报时',
            '语言 · 魅力',
            { cha: 4, learn: [0, 4], flag: 'radioKid' },
            '从那以后，家里每天多报三次时。',
          ),
          ctx.story.C(
            '听两段不同的曲子',
            '音乐 · 洞察',
            { learn: [1, 5], eye: 3 },
            '第二天，妈妈听见你在哼第一段。',
          ),
        ),
        ctx.story.E(
          '葱根的小白须',
          '妈妈把半截葱根放进搪瓷杯，说过几天会长出新的叶子。',
          ctx.story.C(
            '每天起床都去看',
            '农业 · 耐心',
            { learn: [11, 5], will: 3, flag: 'onion' },
            '第三天，杯口露出了一点嫩绿。',
          ),
          ctx.story.C(
            '把空杯也装满水',
            '好奇 · 智力',
            { iq: 4, eye: 3 },
            '两只杯子并排放着。空杯子里什么也没长。',
          ),
        ),
      ],
      () => [
        usual,
        ctx.story.E(
          '粉笔画的房子',
          friend + '把一截粉笔掰给你，地上的大房子还差一扇门。',
          ctx.story.C(
            '画两扇挨着的门',
            '发小 · 亲近',
            { who: 3, n: 16, eq: 3 },
            '你们约好，推开门就能去对方家串门。',
          ),
          ctx.story.C(
            '用数字画出一条小路',
            '运动 · 创意',
            { learn: [7, 5], art: 3, flag: 'hop' },
            '后来，整条街的孩子都来跳房子。',
          ),
        ),
        ctx.story.E(
          '第一天午睡',
          '幼儿园里静悄悄的。隔壁小床的' + friend + '把脸埋进枕头，想家了。',
          ctx.story.C(
            '伸手给他一角小被子',
            '安慰 · 信任',
            { who: 3, n: 16, safe: 4 },
            '放学的时候，他在门口等了你好一会儿。',
          ),
          ctx.story.C(
            '给他讲小猫坐船的故事',
            '表达 · 写作',
            { who: 3, learn: [8, 5], cha: 2 },
            '老师蹲在床头，也在听。',
          ),
        ),
        ctx.story.E(
          '小小修理铺',
          friend + '的玩具车掉了一个轮子。你们把它抬到一张倒扣的板凳上。',
          ctx.story.C(
            '拿瓶盖比一比大小',
            '制造 · 一起动手',
            { learn: [4, 6], who: 3, flag: 'wheel' },
            '车子跑得有点歪，却能跑很远。',
          ),
          ctx.story.C(
            '给上门的玩具发号码牌',
            '商贸 · 条理',
            { learn: [2, 5], iq: 3 },
            '下午，洋娃娃也排到了三号。',
          ),
        ),
      ],
      () => [
        ctx.story.E(
          '路灯下的露天电影',
          ctx.g.flags.shadow
            ? '幕布亮了，你又想起妈妈比过的那只兔子。'
            : '白布在晚风里鼓起来。电影还没开场，后排的小孩子什么都看不见。',
          ctx.story.C(
            '在幕布旁演一出手影戏',
            '表演 · 影像',
            { learn: [9, 6], cha: 3 },
            '第一阵掌声是送给你的。',
          ),
          ctx.story.C(
            '和发小挪出一排小座位',
            '友谊 · 热心',
            { who: 3, eq: 4 },
            '散场后，你们把板凳一张张送回去。',
          ),
        ),
        ctx.story.E(
          '幼儿园的春游',
          ctx.g.flags.boat
            ? '公园小池塘里有艘木船，比当年的报纸船大多了。'
            : '老师发来一张小地图，上面画着池塘、假山和一座红亭子。',
          ctx.story.C(
            '带小组走到红亭子',
            '智力 · 带路',
            { iq: 4, learn: [10, 5] },
            '大家把剩下的橘子分给你。',
          ),
          ctx.story.C(
            '把新叶子夹进地图',
            '农业 · 观察',
            { eye: 4, learn: [11, 5] },
            '叶脉的形状，和地图上的路一样。',
          ),
        ),
        ctx.story.E(
          '跳蚤市场',
          ctx.g.flags.train
            ? '当年用来做车站的鞋盒又派上了用场。'
            : '幼儿园里，每人有一个鞋盒那么大的摊位。你带来一袋玻璃球。',
          ctx.story.C(
            '和隔壁换一本画册',
            '商贸 · 交换',
            { learn: [2, 5], art: 3 },
            '画册最末一页还有个没画完的故事。',
          ),
          ctx.story.C(
            '给每颗玻璃球画上价签',
            '财会 · 数字',
            { learn: [12, 5], eye: 3 },
            '蓝色的最贵，因为你舍不得卖。',
          ),
        ),
        ctx.story.E(
          '点歌台来信',
          ctx.g.flags.radioKid
            ? '你终于知道报时的叔叔在哪儿上班了。'
            : '电台邀请小朋友给家人点歌。爸爸在信纸上写好地址，等你开口。',
          ctx.story.C(
            '点给在忙的妈妈',
            '家人 · 音乐',
            { learn: [1, 4], who: 1 },
            '播到那天，全家围在一起，谁也没出声。',
          ),
          ctx.story.C(
            '自己编四句顺口溜',
            '写作 · 灵感',
            { learn: [8, 6], art: 3 },
            '爸爸在信封上贴了一张最好看的邮票。',
          ),
        ),
      ],
      () => [
        usual,
        ctx.story.E(
          '新书包的肩带',
          '妈妈把肩带收到最短。明年才用得上，你却已经背着它走到门口。',
          ctx.story.C(
            '把自己的名字写上去',
            '功课 · 写字',
            { score: 4, will: 3 },
            '三个格子挤在一起，最后一笔翘了出来。',
          ),
          ctx.story.C(
            '陪妈妈缝一只侧袋',
            '动手 · 亲情',
            { who: 1, learn: [13, 6] },
            '水壶终于有了自己的位置。',
          ),
        ),
        ctx.story.E(
          '门口的新邻居',
          ctx.g.flags.onion
            ? '送给新邻居的小葱，是你们家自己种的。'
            : '邻居刚搬来，一堆纸箱堵住了楼道。',
          ctx.story.C(
            '领他们认识附近的路',
            '交际 · 表达',
            { cha: 3, eq: 4 },
            '从这天起，多了一家能去串门的人家。',
          ),
          ctx.story.C(
            '用空箱子搭一座桥',
            '制造 · 智力',
            { learn: [4, 5], iq: 4 },
            '桥边的字是爸爸帮你写的。',
          ),
        ),
        ctx.story.E(
          '最后一次六一汇演',
          ctx.g.flags.hop
            ? '你画过的跳房子格子，被老师搬到了舞台上。'
            : '老师打开幕布一角，底下坐满了等着看演出的家长。',
          ctx.story.C(
            '跑到台前领舞',
            '体魄 · 表现力',
            { fit: 3, cha: 4 },
            '最后一个动作没站稳，反倒逗笑了全场。',
          ),
          ctx.story.C(
            '在幕后负责拉幕布',
            '专注 · 合作',
            { who: 3, will: 3, eye: 3 },
            '你和发小一人一头，把最后一场演出收好。',
          ),
        ),
      ],
    ]
    return pool[a]()[variant] || usual
  }

  return { drawOpening, childhood }
}
