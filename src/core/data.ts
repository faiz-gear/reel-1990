import { readCatalog, defaultCatalog } from './catalog.ts'
import type * as M from './model'
import type { Context } from './session'
export default function data(ctx: Context) {
  'use strict'
  function lookup(map: Record<string, string>, key: string) {
    return map[key] ?? key
  }
  function isStatName(key: string): key is keyof typeof stats {
    return Object.hasOwn(stats, key)
  }
  const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(v, b)),
    R = Math.round,
    fmt = (n: number) => R(n).toLocaleString('en-US'),
    yuan = (n: number) => '¥' + fmt(n),
    pad = (n: number) => String(n).padStart(2, '0'),
    sign = (n: number) => (n > 0 ? '+' : '') + n,
    esc = (s: unknown) =>
      String(s ?? '').replace(/[<>&"']/g, (c) =>
        lookup({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }, c),
      ),
    copy = <T>(x: T): T => structuredClone(x)
  function hash(s: string) {
    let h = 2166136261
    for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    return h >>> 0
  }
  function rand(s: string) {
    let t = hash(s) + 0x6d2b79f5
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const pick = <T>(a: readonly T[], s: string) => a[Math.floor(rand(s) * a.length)],
    shuffle = <T>(a: readonly T[], s: number | string) =>
      [...a].sort((x, y) => rand(s + JSON.stringify(x)) - rand(s + JSON.stringify(y)))
  const origins: [
    string,
    string,
    string,
    string,
    string,
    number,
    number,
    number,
    string,
    string,
  ][] = [
    [
      '厂区的汽笛',
      '辽宁 · 沈阳',
      '钳工',
      '护士',
      '厂门口有一排白杨。父亲说，等你够得着脚蹬，就教你骑车。',
      2,
      4,
      0,
      'yard',
      '陈',
    ],
    [
      '风吹过麦田',
      '河南 · 周口',
      '种粮人',
      '裁缝',
      '奶奶把你裹进新缝的花被里。院门外，去县城的班车一天只有两趟。',
      1,
      11,
      1,
      'farm',
      '许',
    ],
    [
      '骑楼下的小店',
      '广东 · 佛山',
      '五金店主',
      '会计',
      '算盘响到深夜。阁楼上，一只饼干铁盒装着全家做买卖的本钱。',
      3,
      2,
      3,
      'street',
      '林',
    ],
    [
      '书香满屋',
      '江苏 · 南京',
      '历史教师',
      '编辑',
      '阳台摆满旧杂志，扉页上是母亲小字写下的购书日期。',
      3,
      0,
      0,
      'home',
      '周',
    ],
    [
      '一江两岸',
      '湖北 · 武汉',
      '船厂焊工',
      '早点摊主',
      '每天清晨四点，热气顺着江风，从小摊飘到家里。',
      2,
      5,
      1,
      'shop',
      '吴',
    ],
    [
      '弄堂的钢琴',
      '上海 · 虹口',
      '舞美师',
      '钢琴教师',
      '楼下的电车叮当响，楼上有人弹着一首还没写完的曲子。',
      4,
      1,
      2,
      'home',
      '陆',
    ],
    [
      '海边的仓库',
      '浙江 · 宁波',
      '外贸厂长',
      '设计师',
      '仓库里码着等着上船的货。家里常有人来做客，爸妈却很少在家。',
      5,
      2,
      3,
      'city',
      '方',
    ],
    [
      '山城的底片',
      '重庆 · 渝中',
      '公交司机',
      '照相馆师傅',
      '一张张寸照在暗房里显影。妈妈的相机里，还剩一格留给你。',
      2,
      9,
      6,
      'street',
      '秦',
    ],
    [
      '北方的院子',
      '北京 · 海淀',
      '工程师',
      '医生',
      '半导体收音机里正在播天气。父亲刚从单位借来一本计算机教材。',
      4,
      3,
      0,
      'home',
      '沈',
    ],
  ]
  const gifts = [
    ['过目不忘', '学习和专业积累更快'],
    ['强健体魄', '体魄出众，忙碌时恢复更快'],
    ['灵光一现', '创作与设计熟练得更快'],
    ['生意头脑', '小店的收入提高 18%'],
    ['巧手', '动手类行动额外获得熟练度'],
    ['善解人意', '互动时更容易建立信任'],
    ['时代嗅觉', '可以提前看见下一年的市场倾向'],
    ['不服输', '遭遇事业挫折时获得更多经验'],
    ['好奇心', '每年多一次探索的精力'],
    ['老朋友', '开局更容易结识新朋友'],
  ]
  const stats = {
    iq: '智力',
    fit: '体魄',
    art: '创造力',
    eq: '情商',
    will: '意志',
    cha: '魅力',
    eye: '洞察',
    hp: '健康',
    joy: '快乐',
    stress: '压力',
    safe: '安全感',
    happy: '幸福感',
    energy: '精力',
    cash: '现金',
    debt: '负债',
    score: '功课',
    love: '亲情',
    friend: '友情',
    skill: '专长',
    rep: '口碑',
    xp: '经验',
  }
  const ab: M.Ability[] = ['iq', 'fit', 'art', 'eq', 'will', 'cha', 'eye']
  // 技能、优势、入门到资深职业、专属委托、薪资系数、入行门槛、技能层级
  const { jobs, items, requirements, stores } =
    ctx.catalog === undefined ? defaultCatalog : readCatalog(ctx.catalog)
  const ranks = [0, 6, 16, 32, 60, 98, 155],
    rank = (x: number) => ranks.filter((k) => x >= k).length,
    industry = (i: number) => jobs[i][0]
  const seasons = ['冬', '春', '夏', '秋'],
    tint = ['#d06a43', '#427d7c', '#d0a055', '#618591', '#9f6873', '#897351', '#627556', '#de8357']
  const challenges: [string, string, (g: M.Life) => unknown][] = [
    [
      '随心而活',
      '把一件爱好练到四级，留下三段共同记忆',
      (g) => Math.max(...g.skills) >= 32 && g.people.some((n) => n.mem.length >= 3),
    ],
    ['第一封录取信', '获得本科或医学方向的录取通知书', (g) => g.edu >= 2],
    ['巷口的招牌', '让自己的生意连续盈利十二个月', (g) => g.flags.profit],
    [
      '久别重逢',
      '维持四段知心关系，或与旧相识成为知己',
      (g) =>
        g.people.filter((n) => ctx.engine.close(n) >= 68).length >= 4 ||
        g.people.some((n) => n.echo && ctx.engine.close(n) >= 68),
    ],
    ['迟到的梦想', '四十岁后转行，并在新行业升到第二职级', (g) => g.flags.late && g.level >= 1],
    ['一身好手艺', '任意两项技能达到六级', (g) => g.skills.filter((x) => x >= 98).length >= 2],
    [
      '家书抵万金',
      '三十五岁之后，与一位父母有六段共同回忆',
      (g) => g.a >= 35 && g.people.slice(0, 2).some((n) => n.mem.length >= 6),
    ],
  ]
  const markets = [
    '定期储蓄',
    '消费基金',
    '科技股票',
    '黄金',
    '临街商铺',
    '数字资产',
    '国债',
    '宽基指数',
    '早期股权',
    '杠杆组合',
  ]
  const plans = ['学业', '专长', '副业', '陪伴', '运动', '休息'],
    preset = [
      [30, 20, 0, 20, 10, 20],
      [45, 25, 0, 10, 10, 10],
      [35, 15, 25, 5, 10, 10],
      [25, 15, 0, 30, 10, 20],
      [20, 45, 5, 10, 10, 10],
    ]
  const modes = ['全权经营', '战略经营', '委托店长', '只做股东']
  const times = [0, 6, 15, 18, 22, 35],
    ages = (a: number) =>
      a < 3
        ? '襁褓'
        : a < 6
          ? '幼年'
          : a < 12
            ? '童年'
            : a < 18
              ? '少年'
              : a < 26
                ? '青春'
                : a < 36
                  ? '而立'
                  : a < 51
                    ? '中年'
                    : a < 66
                      ? '成熟'
                      : '晚年'
  const news = {
    0: '家里添了一口人，照相馆橱窗多了一张满月照。',
    5: '磁带倒带要等好久，铅笔能替收音机省下两节电池。',
    7: '街坊守着彩电，看香港回归的直播。',
    9: '世纪末的最后一个夏天，街机厅里挤满了人。',
    11: '中国加入世贸组织，街上的货车渐渐多了。',
    13: '非典改变了日常，亲友隔着电话互道平安。',
    16: '街角的网吧改成了两层，生意红火。',
    18: '北京奥运会开幕，秋天外贸订单开始减少。',
    20: '智能手机渐渐进了柜台，几家小厂在招开发人员。',
    22: '手机应用和网店迅速成长，新的职业出现了。',
    25: '移动支付普及，巷口的小店也开始接线上订单。',
    28: '短视频让平凡的小店有了被看见的机会。',
    30: '疫情扰动日常，许多事都搬到了线上。',
    33: '生成式 AI 走进办公室，新工具带来新生意。',
    36: '第一次长出白发的时候，你正忙着修改下一份计划。',
  }

  return {
    isStatName,
    clamp,
    R,
    fmt,
    yuan,
    pad,
    sign,
    esc,
    copy,
    hash,
    rand,
    pick,
    shuffle,
    origins,
    gifts,
    stats,
    ab,
    jobs,
    ranks,
    rank,
    industry,
    seasons,
    tint,
    challenges,
    items,
    requirements,
    stores,
    markets,
    plans,
    preset,
    modes,
    times,
    ages,
    news,
  }
}
