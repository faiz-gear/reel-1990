import type { Person, Simulation } from './model'
import { reward } from './reward.ts'

export type RelationshipAction =
  'star' | 'budget' | 'chat' | 'walk' | 'learn' | 'wish' | 'support' | 'date' | 'marry' | 'leave'
export type RelationshipOperation = { type: 'relationship'; id: number; action: RelationshipAction }

function romance(engine: Simulation, p: Person) {
  const g = engine.g!
  return (
    p.id >= 2 &&
    !p.kid &&
    (g.spouse === p.id || !p.relative) &&
    p.role !== '远亲' &&
    p.role !== '师傅' &&
    g.a >= 18 &&
    p.offset + g.a >= 18 &&
    !p.gone
  )
}

export function relationshipMenu(engine: Simulation, p: Person) {
  const g = engine.g!,
    id = p.id
  const menu: { action: RelationshipAction; title: string; energy: number }[] = []
  const offer = (action: RelationshipAction, title: string, energy = 0) =>
    menu.push({ action, title, energy })
  if (!p.gone) {
    offer('star', p.star ? '★ 星标' : '设为星标')
    if (g.spouse === id) offer('budget', '调整')
    offer('chat', '聊聊近况 · 15', 15)
    offer('walk', '一起散步 · 20', 20)
    if (g.a >= 10) offer('learn', '请教' + engine.industry(p.trade) + ' · 25', 25)
    if (g.a >= 18 && !p.fulfilled) offer('wish', '陪伴圆梦 · 35', 35)
    if (p.kid && p.offset + g.a >= 6 && p.offset + g.a < 18)
      offer('support', '支持孩子的志向 · 20', 20)
    if (romance(engine, p)) {
      if (g.lover < 0 && g.spouse < 0 && p.single) offer('date', '表达心意 · 20', 20)
      if (g.lover === id && engine.close(p) >= 76) offer('marry', '商量结婚 · 20', 20)
      if (g.lover === id || g.spouse === id)
        offer('leave', g.spouse === id ? '商量离婚' : '好好告别')
    }
  }
  return { menu, romance: romance(engine, p) }
}

export function relationship(engine: Simulation, { id, action }: RelationshipOperation) {
  const g = engine.g!
  const p = g.people[id]
  if (!p || p.at > g.a) return '还不认识这位朋友'
  const offered = relationshipMenu(engine, p).menu.find((entry) => entry.action === action)
  if (!offered) return '现在无法进行这项互动'
  const { title, energy } = offered
  if (g.energy < energy) return '精力不足'
  if (action === 'star') {
    p.star = !p.star
    return null
  }
  if (action === 'budget') {
    g.flags.shared = !g.flags.shared
    g.premarital = g.cash
    return null
  }
  if (action === 'leave') {
    engine.separate(p)
    g.flags.remarried = true
    engine.remember(p, '告别', -30)
    engine.add('joy', -12)
    engine.log('生活的岔路', '和' + p.name + '告别')
    g.flash.push('从今天开始各自生活')
    return null
  }
  if (action === 'chat')
    return reward(engine, g.view, title, { who: id, n: 9, eq: 1, joy: 2 }, 1, energy)
  if (action === 'walk')
    return reward(engine, g.view, title, { who: id, n: 11, fit: 2, stress: -5 }, 1, energy)
  if (action === 'learn')
    return reward(engine, g.view, title, { who: id, learn: [p.trade, 4], n: 6 }, 1, energy)
  g.energy -= energy
  let response
  if (action === 'wish') {
    p.fulfilled = true
    engine.remember(p, '陪' + p.name + p.dream, 24)
    engine.add('happy', 10)
    response = p.name + '把心愿从清单上划掉了。'
  } else if (action === 'support') {
    p.guided = true
    engine.remember(p, '支持了孩子的选择')
    response = '孩子决定继续学' + engine.industry(p.trade)
  } else if (action === 'date') {
    const like = engine.close(p)
    if (like >= 63 && p.mem.length > 1 && p.match + g.eq / 3 + like > 137) {
      g.lover = id
      engine.remember(p, '决定一起走下去', 16)
      response = '彼此喜欢，恋爱开始了。'
    } else {
      engine.remember(p, '认真表白过', 2)
      response = '“谢谢你告诉我，我想我们更适合做朋友。”'
    }
  } else {
    engine.engage(p)
    engine.remember(p, '领证那天一起吃了碗面', 15)
    response = '有了共同的家。'
  }
  engine.log(title, response, engine.place(), true)
  g.flash.push(response)
  return null
}
