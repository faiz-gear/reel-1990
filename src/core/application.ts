import { summary } from './summary.ts'
import { familyView, familyAction, type FamilyOperation } from './household.ts'
import { manageBusiness, type BusinessOperation } from './business.ts'
import { quote, type Order } from './trade.ts'
import { accountView, assetAction, type AssetOperation } from './accounts.ts'
import { careerView, careerAction, type CareerOperation } from './career.ts'
import { createExploration, type ActivityOperation } from './activities.ts'
import { simulation } from './session.ts'
import { adviser, manageMonth, type MonthOperation } from './months.ts'
import type { Hero, Plot, Progress, Simulation, Snapshot } from './model'

import {
  createSaves,
  freeze,
  type SaveOptions,
  type SaveOperation,
  isSaveOperation,
} from './saves.ts'
export interface Options extends SaveOptions {
  catalog?: unknown
  content?: Snapshot<Plot[]>
  initial?: Partial<Snapshot<Progress>>
  random?: () => number
}

export type Operation = SaveOperation | Gameplay
type Gameplay =
  | ActivityOperation
  | { type: 'start'; hero: Hero; slot?: number; overwrite?: boolean }
  | AssetOperation
  | BusinessOperation
  | FamilyOperation
  | CareerOperation
  | MonthOperation
  | { type: 'choose'; ref: string; index: number; field?: number }

export function createApplication(options: Options = {}) {
  const engine: Simulation = simulation({
    catalog: options.catalog,
    content: options.content,
    g: null,
    forks: [],
    slot: 1,
    meta: { xp: 0, runs: [], seen: [], forks: [], unlock: [] },
    ...(structuredClone(options.initial) as Partial<Progress>),
    now: options.now ?? Date.now,
    random: options.random ?? Math.random,
  })

  const {
    dispatch,
    progress,
    status,
    idle,
    ready,
    backup,
    career,
    family,
    accounts,
    quote: previewOrder,
    scene,
    practiceMenu,
    coach,
  } = attachApplication(engine, options)
  return {
    dispatch,
    progress,
    status,
    idle,
    ready,
    backup,
    career,
    family,
    accounts,
    quote: previewOrder,
    scene,
    practiceMenu,
    coach,
  }
}

// Existing panels share this session during migration. Only a confirmed action commits.
export function attachApplication(engine: Simulation, options: Options) {
  const saves = createSaves(engine, options)
  const exploration = createExploration(engine)

  function progress() {
    const { g, forks, slot, meta } = engine
    return freeze(structuredClone({ g, forks, slot, meta }))
  }

  function execute(operation: Gameplay) {
    if (
      operation.type === 'practice' ||
      operation.type === 'finishGame' ||
      operation.type === 'visit' ||
      operation.type === 'beachTrip'
    )
      return exploration.perform(operation)
    if (operation.type === 'start') {
      const { hero, slot = 1 } = operation
      if (!/^[\u3400-\u9fffA-Za-z0-9·]{1,8}$/.test(hero.name))
        return '先为主角取一个中文、字母或数字名字'
      const protectedReason = saves.replace(slot, operation.overwrite)
      if (protectedReason) return protectedReason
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
      engine.g!.runid = saves.uniqueId(engine.g!.runid)
    } else if (operation.type === 'choose') {
      const story = engine.g?.story
      if (!story) return '这次选择已经处理'
      if (engine.g?.done || story.ref !== operation.ref) return '这个选择已失效'
      const choice = story.choices[operation.index]
      if (!choice || !Number.isInteger(operation.index)) return '没有这个选项'
      const reason = engine.blocked(choice)
      if (reason) return reason
      const field = operation.field
      if (field !== undefined && (choice.e.edu === 1 || choice.e.edu === 2)) {
        if (field === 6) return '临床医学需要单独报考'
        if (!Number.isInteger(field) || !engine.jobs[field]) return '请选择有效专业'
      }
      engine.decide(operation.index, field)
      engine.drawDue()
    } else if (
      operation.type === 'exam' ||
      operation.type === 'job' ||
      operation.type === 'retire' ||
      operation.type === 'promote' ||
      operation.type === 'work' ||
      operation.type === 'project'
    )
      return careerAction(engine, operation)
    else if (
      operation.type === 'move' ||
      operation.type === 'housing' ||
      operation.type === 'repay' ||
      operation.type === 'strategy' ||
      operation.type === 'item' ||
      operation.type === 'trade'
    )
      return assetAction(engine, operation)
    else if (
      operation.type === 'holding' ||
      operation.type === 'lifestyle' ||
      operation.type === 'branch' ||
      operation.type === 'store' ||
      operation.type === 'manage' ||
      operation.type === 'sellStore'
    )
      return manageBusiness(engine, operation)
    else if (operation.type === 'inherit') {
      if (!engine.g || operation.slot === engine.slot) return '请选择其他档位，保留上一代'
      const reason = saves.replace(operation.slot, operation.overwrite)
      if (reason) return reason
      if (!engine.inherit(operation.id)) return '退休或离世后才能由成年子女接班'
      engine.g.runid = saves.uniqueId(engine.g.runid)
      engine.forks[0].runid = engine.g.runid
      engine.slot = operation.slot
    } else if (operation.type === 'welcome' || operation.type === 'will')
      return familyAction(engine, operation)
    else return manageMonth(engine, operation)
    return null
  }

  function settle(advanced = false) {
    exploration.invalidate()
    // next handles deadlines per month and checks wishes before recording growth.
    if (!advanced) {
      engine.processMail()
      engine.check()
    }
    const life = engine.g!
    if (!life.visits.includes(life.city)) life.visits.push(life.city)
    const alerts = life.flash.splice(0)
    saves.commit()
    return alerts
  }

  function apply(operation: Operation) {
    const storage = isSaveOperation(operation)
    const reason = storage ? saves.handle(operation) : (saves.blocked() ?? execute(operation))
    const alerts =
      reason || storage || operation.type === 'visit' ? [] : settle(operation.type === 'advance')
    return {
      applied: !reason,
      reason,
      saveStatus: saves.status(),
      alerts,
      preview: saves.preview(),
    }
  }
  type Outcome = ReturnType<typeof apply>
  function dispatch(
    operation: Operation,
    projection: 'summary',
  ): Outcome & { progress: ReturnType<typeof summary> }
  function dispatch(operation: Operation): Outcome & { progress: ReturnType<typeof progress> }
  function dispatch(operation: Operation, projection?: 'summary') {
    const result = apply(operation)
    return { ...result, progress: projection === 'summary' ? summary(engine) : progress() }
  }
  return {
    dispatch,
    progress,
    family: () => familyView(engine),
    accounts: () => accountView(engine),
    career: () => careerView(engine),
    quote: (order: Order) => quote(engine, order),
    coach: () => adviser(engine),
    ...saves,
    settle,
    scene: () => freeze(exploration.scene()),
    practiceMenu: (id: string) => freeze(exploration.practiceMenu(id)),
  }
}
