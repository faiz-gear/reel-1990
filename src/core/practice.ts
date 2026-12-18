import type { Simulation } from './model.ts'

export interface RewardEffect {
  art?: number
  joy?: number
  skill?: number
  will?: number
  cash?: number
  iq?: number
  eye?: number
  hp?: number
  eq?: number
  fit?: number
  happy?: number
  stress?: number
  score?: number
  rep?: number
  xp?: number
  who?: number
  flag?: string
  learn?: [number, number]
}
type Option = [label: string, effect: RewardEffect, fee?: number]
interface Practice {
  title: string
  skill?: number
  choices: Option[]
}

const creative: Record<string, [string, number]> = {
  sound: ['录一段歌', 1],
  capture: ['摄影采风', 9],
  draw: ['绘制海报', 13],
  science: ['研究实验', 3],
}

export function practice(engine: Simulation, activity: string): Practice | null {
  const g = engine.g!
  if (Object.hasOwn(creative, activity)) {
    const [title, skill] = creative[activity]
    const discounted =
      (skill === 1 && g.style.includes('录音室')) || (skill === 9 && g.style.includes('街角工作室'))
    const choices: Option[] = [[title, { learn: [skill, 6], joy: 3 }, discounted ? 10 : 20]]
    if (g.a >= 16)
      choices.push([
        title + '委托',
        { learn: [skill, 4], cash: Math.round(150 + g.skills[skill] * 11), stress: 5 },
        30,
      ])
    return { title, skill, choices }
  }
  const skill = g.focus
  const p = engine.randomPal()
  const menus: Record<string, [string, ...Option[]]> = {
    repair: ['工具箱', ['试试扳手', { learn: [4, 5], will: 2 }], ['跟师傅聊天', { eye: 4, eq: 3 }]],
    plant: [
      '麦田边',
      ['给田埂除草', { learn: [11, 6], fit: 2 }],
      ['记下麦子的变化', { eye: 3, iq: 3 }],
    ],
    help: [
      '柜台后面',
      ['和面', { learn: [5, 6], fit: 2 }],
      ['帮人记账', { learn: [12, 5], cash: g.a < 16 ? 5 : 320 }],
    ],
    tv: ['电视机前', ['看一集动画片', { joy: 7, art: 2 }], ['看看今天的新闻', { eye: 4, iq: 2 }]],
    study:
      g.a < 3
        ? [
            '够到书桌',
            ['抓一支铅笔', { art: 2, joy: 2 }],
            g.people[0].gone
              ? ['听妈妈读故事', { who: 1, iq: 2 }]
              : ['听爸爸读故事', { who: 0, iq: 2 }],
          ]
        : [
            '窗边的书桌',
            [
              g.a < 6 ? '翻看小人书' : g.a < 18 ? '整理错题本' : '读一本专业书',
              g.a < 18 ? { score: 4, iq: 2, stress: 2 } : { xp: 9, skill: 4 },
            ],
            ['练习' + engine.industry(skill), { skill: 5, will: 1 }],
          ],
    photo:
      g.a < 3
        ? ['看老照片', ['认认照片里的人', { eq: 2, joy: 4 }], ['和妈妈一起翻', { who: 1, joy: 5 }]]
        : [
            '那本厚相册',
            ['翻照片背后的铅笔字', { eye: 4, happy: 3, flag: 'album' }],
            ['给照片写上日期', { learn: [8, 4], joy: 5 }],
          ],
    sleep: [
      '沙发上的午后',
      ['打个盹', { hp: 6, stress: -9 }],
      ['听一会儿窗外的声音', { learn: [1, 4], art: 3 }],
    ],
    meal: [
      '热腾腾的晚饭',
      [g.a < 8 ? '和家人一起包饺子' : '学一道家常菜', { learn: [5, 6], hp: 3 }],
      p
        ? ['约' + p.name + '吃饭', { cash: -55, who: p.id, joy: 8 }]
        : ['为自己做一碗长寿面', { joy: 6, learn: [5, 5] }],
    ],
    sport: [
      '动动筋骨',
      ['快走二十分钟', { fit: 3, hp: 4 }],
      ['追着风跑', { learn: [7, 5], joy: 5 }],
    ],
    library: [
      '书里的世界',
      ['借一本传记', { will: 3, learn: [8, 5] }],
      g.a < 18
        ? ['和同桌一起查资料', { who: 2, score: 5 }]
        : ['查阅地方史料', { eye: 5, learn: [8, 4] }],
    ],
    project: [
      '工位上的便签',
      ['处理积压的事', { xp: 20, stress: 4 }],
      ['接一份小活', { cash: 400 + Math.round(g.skills[skill] * 12), skill: 3 }],
    ],
  }
  if (!Object.hasOwn(menus, activity)) return null
  const [title, ...choices] = menus[activity]
  return { title, choices }
}
