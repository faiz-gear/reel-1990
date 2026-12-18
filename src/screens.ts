import score from './score.ts'
import reviews from './reviews.ts'
import render from './render.ts'
import ui from './ui.ts'
import studio from './studio.ts'
import panels from './panels.ts'
import play from './play.ts'
import journal from './journal.ts'
import exchange from './exchange.ts'
import district from './district.ts'
import end from './end.ts'

import type { createApplication } from './core/application'
import { createViews } from './components/mount'
type Application = ReturnType<typeof createApplication>

function base(application: Application) {
  return { ...application.view, ...createViews(), application, saveOk: true }
}
export interface Reel extends ReturnType<typeof base> {
  readonly g: NonNullable<ReturnType<Application['progress']>['g']>
  readonly meta: ReturnType<Application['progress']>['meta']
  readonly slot: number
  readonly forks: ReturnType<Application['progress']>['forks']
  readonly score: ReturnType<typeof score>
  readonly reviews: ReturnType<typeof reviews>
  readonly render: ReturnType<typeof render>
  readonly ui: ReturnType<typeof ui>
  readonly studio: ReturnType<typeof studio>
  readonly panels: ReturnType<typeof panels>
  readonly play: ReturnType<typeof play>
  readonly journal: ReturnType<typeof journal>
  readonly exchange: ReturnType<typeof exchange>
  readonly district: ReturnType<typeof district>
  readonly end: ReturnType<typeof end>
}
export function screens(application: Application) {
  const reel: Reel = {
    ...base(application),
    get g() {
      const life = application.progress().g
      if (!life) throw Error('尚未开始人生')
      return life
    },
    get meta() {
      return application.progress().meta
    },
    get slot() {
      return application.progress().slot
    },
    get forks() {
      return application.progress().forks
    },
    get score() {
      return scoreView
    },
    get reviews() {
      return reviewsView
    },
    get render() {
      return renderView
    },
    get ui() {
      return uiView
    },
    get studio() {
      return studioView
    },
    get panels() {
      return panelsView
    },
    get play() {
      return playView
    },
    get journal() {
      return journalView
    },
    get exchange() {
      return exchangeView
    },
    get district() {
      return districtView
    },
    get end() {
      return endView
    },
  }
  const scoreView = score()
  const reviewsView = reviews(reel)
  const renderView = render(reel)
  const uiView = ui(reel)
  const studioView = studio(reel)
  const panelsView = panels(reel)
  const playView = play(reel)
  const journalView = journal(reel)
  const exchangeView = exchange(reel)
  const districtView = district(reel)
  const endView = end(reel)

  return reel
}
