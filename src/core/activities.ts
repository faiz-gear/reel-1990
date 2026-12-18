import { type Game, gameFor, gameOutcome, gameTitle } from './minigames.ts'
import { markers, sites } from './scenes.ts'
import type { Simulation } from './model.ts'

import { practice } from './practice.ts'
import { reward } from './reward.ts'

export type ActivityOperation =
  | { type: 'finishGame'; ref: number; game: Game; won: boolean }
  | { type: 'beachTrip'; ref: number }
  | { type: 'visit'; to: string }
  | { type: 'practice'; ref: number; activity: string; index: number; times: number }

export function createExploration(engine: Simulation) {
  let ref = 0
  let observed = engine.g
  let selected: string | undefined
  function invalidate() {
    observed = engine.g
    selected = undefined
    ref++
  }
  function scene() {
    if (!engine.g || engine.g.done) return null
    if (observed !== engine.g) invalidate()
    const view = selected ?? engine.g.view
    const place = engine.place(view)
    return { ref, view, place, markers: markers(engine.g, place) }
  }
  function perform(action: ActivityOperation) {
    const current = scene()
    const life = engine.g
    if (!current || !life) return '当前无法参加活动'
    if (action.type === 'visit') {
      const accessible = sites.some(([key, , , min]) => key === action.to && life.a >= min)
      const owned =
        life.a >= 18 &&
        ((action.to === 'modern' && life.style.includes('改善型住宅')) ||
          (action.to === 'city' && life.style.includes('商务车')))
      if (!accessible && !owned) return '此处尚未开放'
      if (action.to === 'villa' && !life.flags.villa) return '还未置办山景别墅'
      if (action.to === 'beach' && !life.flags.sea) return '首次旅程需确认车费 ¥1,200'
      selected = action.to
      ref++
      return null
    }
    if (action.ref !== current.ref) return '这次活动已经失效'
    if (action.type === 'beachTrip') {
      if (life.a < 18 || life.flags.sea) return '这次旅程已经失效'
      if (life.cash < 1200) return '首次旅程需 ¥1,200，或通过故事抵达'
      life.cash -= 1200
      life.flags.sea = 1
      life.view = 'beach'
      return null
    }
    if (action.type === 'finishGame') {
      if (
        typeof action.won !== 'boolean' ||
        !action.game ||
        !current.markers.some(([, , , , id]) => gameFor(id, current.place, life.a) === action.game)
      )
        return '这里无法完成这项挑战'
      const [verdict, effect] = gameOutcome(action.game, life.a, action.won)
      return reward(engine, current.view, gameTitle(action.game, life.a), effect, 1, 20, verdict)
    }
    const menu = practiceMenu(action.activity)
    const choice = menu?.choices[action.index]
    if (!menu || !choice || !Number.isInteger(action.index)) return '这里没有这项活动'
    if (menu.skill != null && action.times !== 1) return '本次只能参加一次活动'
    const [name, effect, fee] = choice
    return reward(engine, current.view, name, effect, action.times, fee)
  }
  function practiceMenu(activity: string) {
    if (!scene()?.markers.some(([, , , , id]) => id === activity)) return null
    return practice(engine, activity)
  }
  return { scene, perform, invalidate, practiceMenu }
}
