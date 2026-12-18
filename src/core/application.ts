import { createExploration, type ActivityOperation } from './activities.ts'
import { simulation } from '../simulation.js'
import type { Hero, Progress, Simulation, Snapshot } from './model'

export interface Options {
  initial?: Partial<Snapshot<Progress>>
  now?: () => number
  random?: () => number
  save?: (progress: Snapshot<Progress>) => boolean
}

export type Operation =
  | ActivityOperation
  | { type: 'start'; hero: Hero; slot?: number }
  | { type: 'choose'; ref: string; index: number; field?: number }

function freeze<T>(value: T): Snapshot<T> {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const item of Object.values(value)) freeze(item)
  }
  return value as Snapshot<T>
}

export function createApplication(options: Options = {}) {
  const engine: Simulation = simulation({
    g: null,
    forks: [],
    slot: 1,
    meta: { xp: 0, runs: [], seen: [], forks: [], unlock: [] },
    ...structuredClone(options.initial),
    now: options.now ?? Date.now,
    random: options.random ?? Math.random,
  })

  const { dispatch, progress, scene, practiceMenu } = attachApplication(engine, options)
  return { dispatch, progress, scene, practiceMenu }
}

// Existing panels share this session during migration. Only a confirmed action commits.
export function attachApplication(engine: Simulation, options: Options) {
  const exploration = createExploration(engine)
  let saveStatus: 'memory' | 'saved' | 'unsaved' = 'memory'

  function progress() {
    const { g, forks, slot, meta } = engine
    return freeze(structuredClone({ g, forks, slot, meta }))
  }

  function execute(operation: Operation) {
    if (
      operation.type === 'finishGame' ||
      operation.type === 'practice' ||
      operation.type === 'visit' ||
      operation.type === 'beachTrip'
    )
      return exploration.perform(operation)
    if (operation.type === 'start') {
      const { hero, slot = 1 } = operation
      if (!/^[\u3400-\u9fffA-Za-z0-9·]{1,8}$/.test(hero.name))
        return '先为主角取一个中文、字母或数字名字'
      if (![1, 2, 3].includes(slot)) return '请选择存档位置'
      if (
        !hero.seed ||
        !engine.times.includes(hero.begin) ||
        !engine.origins[hero.o] ||
        !engine.gifts[hero.gift] ||
        !engine.challenges[hero.quest]
      )
        return '请检查主角与开局条件'
      engine.slot = slot
      const selected = structuredClone(hero)
      const past = engine.meta.runs[0]
      if (past && !selected.from) {
        selected.echo = {
          name: past.name,
          seed: past.seed,
          f: past.f,
          trade: past.mainTrade ?? past.cast?.[0]?.trade,
        }
      }
      engine.start(selected)
    } else {
      const story = engine.g?.story
      if (!story) return '这次选择已经处理'
      if (engine.g?.done || story.ref !== operation.ref) return '这个选择已失效'
      const choice = story.choices[operation.index]
      if (!choice || !Number.isInteger(operation.index)) return '没有这个选项'
      const reason = engine.blocked(choice)
      if (reason) return reason
      engine.decide(operation.index, operation.field)
    }
    return null
  }

  function commit() {
    if (options.save) {
      try {
        saveStatus = options.save(progress()) ? 'saved' : 'unsaved'
      } catch {
        saveStatus = 'unsaved'
      }
    }
    return saveStatus
  }

  function settle() {
    exploration.invalidate()
    engine.processMail()
    engine.check()
    const life = engine.g!
    if (!life.visits.includes(life.city)) life.visits.push(life.city)
    const alerts = life.flash.splice(0)
    commit()
    return alerts
  }

  function dispatch(operation: Operation) {
    const reason = execute(operation)
    const alerts = reason || operation.type === 'visit' ? [] : settle()
    return { applied: !reason, reason, progress: progress(), saveStatus, alerts }
  }
  return {
    dispatch,
    progress,
    commit,
    settle,
    scene: () => freeze(exploration.scene()),
    practiceMenu: (id: string) => freeze(exploration.practiceMenu(id)),
  }
}
