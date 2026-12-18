import type { RewardEffect } from './practice.ts'

export type Game = 'pairs' | 'circuit' | 'orders' | 'route' | 'flick' | 'memory' | 'change'

export function gameFor(marker: string, place: string, age: number): Game | null {
  if (marker === 'game') {
    if (place === 'shop') return 'change'
    if (place === 'yard' || place === 'farm' || (place === 'street' && age < 12)) return 'flick'
    return 'memory'
  }
  if (marker === 'pairs' || marker === 'circuit' || marker === 'orders' || marker === 'route')
    return marker
  return null
}

export function gameTitle(game: Game, age: number) {
  return {
    flick: '拍画片',
    pairs: '相册找对子',
    circuit: '机房接线',
    route: '末班车换乘',
    orders: '蒸笼拼单',
    change: '柜台找零',
    memory: age < 12 ? '黑板上的图案' : age < 18 ? '黑板上的符号' : '忙碌的一天',
  }[game]
}

export function gameOutcome(game: Game, age: number, won: boolean): [string, RewardEffect] {
  switch (game) {
    case 'flick':
      return won ? ['画片翻面了', { joy: 9, eye: 6, fit: 3, flag: 'card' }] : ['差一点', { fit: 2 }]
    case 'pairs':
      return won
        ? ['四对都找齐了', { learn: [9, 6], joy: 6, eye: 3 }]
        : ['没找齐全部照片', { eye: 2, joy: 2 }]
    case 'memory':
      return won
        ? ['全对', { iq: 4, joy: 6, score: age < 18 ? 5 : 0, xp: age >= 18 ? 18 : 0 }]
        : ['有几个记错了', { iq: 1 }]
    case 'circuit':
      return won
        ? ['指示灯亮了', { learn: [3, 8], iq: 3, will: 2 }]
        : ['还差几段线路', { learn: [3, 2], will: 1 }]
    case 'orders':
      return won
        ? ['刚好一屉', { learn: [5, 6], rep: 3, cash: age < 16 ? 10 : 180 }]
        : ['数量不对', { iq: 2 }]
    case 'change':
      return won
        ? ['算对啦', { learn: [2, 7], cash: age < 16 ? 10 : 220, joy: 5 }]
        : ['找零有误', { eye: 2 }]
    case 'route':
      return won ? ['准点赶到', { eye: 5, learn: [10, 6], joy: 5 }] : ['迟了一步', { will: 2 }]
  }
}
