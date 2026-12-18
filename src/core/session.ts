import type * as M from './model'
import data from './data.ts'
import engine from './engine.ts'
import childhood from './childhood.ts'
import story from './story.ts'
import growth from './growth.ts'
import almanac from './almanac.ts'
import crossroads from './crossroads.ts'
import life from './life.ts'
import capital from './capital.ts'
import ties from './ties.ts'
import destiny from './destiny.ts'
import family from './family.ts'

interface Ports {
  catalog?: unknown
  content?: M.Snapshot<M.Plot[]>
  now(): number
  random(): number
}
export interface Context extends Ports {
  g: M.Life
  forks: M.Life[]
  meta: M.Library
  slot: number
  readonly data: ReturnType<typeof data>
  readonly engine: ReturnType<typeof engine>
  readonly childhood: ReturnType<typeof childhood>
  readonly story: ReturnType<typeof story>
  readonly growth: ReturnType<typeof growth>
  readonly almanac: ReturnType<typeof almanac>
  readonly crossroads: ReturnType<typeof crossroads>
  readonly life: ReturnType<typeof life>
  readonly capital: ReturnType<typeof capital>
  readonly ties: ReturnType<typeof ties>
  readonly destiny: ReturnType<typeof destiny>
  readonly family: ReturnType<typeof family>
}

export function simulation(state: M.Progress & Ports) {
  const ctx: Context = {
    now: state.now,
    random: state.random,
    catalog: state.catalog,
    content: state.content,
    get g() {
      if (!state.g) throw Error('No active life')
      return state.g
    },
    set g(g: M.Life) {
      state.g = g
    },
    get meta() {
      return state.meta
    },
    set meta(meta: M.Library) {
      state.meta = meta
    },
    get forks() {
      return state.forks
    },
    set forks(forks: M.Life[]) {
      state.forks = forks
    },
    get slot() {
      return state.slot
    },
    set slot(slot: number) {
      state.slot = slot
    },
    get data() {
      return m_data
    },
    get engine() {
      return m_engine
    },
    get childhood() {
      return m_childhood
    },
    get story() {
      return m_story
    },
    get growth() {
      return m_growth
    },
    get almanac() {
      return m_almanac
    },
    get crossroads() {
      return m_crossroads
    },
    get life() {
      return m_life
    },
    get capital() {
      return m_capital
    },
    get ties() {
      return m_ties
    },
    get destiny() {
      return m_destiny
    },
    get family() {
      return m_family
    },
  }
  const m_data = data(ctx)
  const m_engine = engine(ctx)
  const m_childhood = childhood(ctx)
  const m_story = story(ctx)
  const m_growth = growth(ctx)
  const m_almanac = almanac(ctx)
  const m_crossroads = crossroads(ctx)
  const m_life = life(ctx)
  const m_capital = capital(ctx)
  const m_ties = ties(ctx)
  const m_destiny = destiny(ctx)
  const m_family = family(ctx)

  return Object.assign(state, {
    ...m_data,
    ...m_engine,
    ...m_childhood,
    ...m_story,
    ...m_growth,
    ...m_almanac,
    ...m_crossroads,
    ...m_life,
    ...m_capital,
    ...m_ties,
    ...m_destiny,
    ...m_family,
  })
}
