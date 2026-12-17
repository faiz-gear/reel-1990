import reviews from './reviews.js'
import challenges from './challenges.js'
import score from './score.js'
import render from './render.js'
import ui from './ui.js'
import studio from './studio.js'
import panels from './panels.js'
import play from './play.js'
import journal from './journal.js'
import exchange from './exchange.js'
import district from './district.js'
import end from './end.js'
export function screens(reel) {
  reviews(reel)
  challenges(reel)
  score(reel)
  render(reel)
  ui(reel)
  studio(reel)
  panels(reel)
  play(reel)
  journal(reel)
  exchange(reel)
  district(reel)
  end(reel)
  return reel
}
