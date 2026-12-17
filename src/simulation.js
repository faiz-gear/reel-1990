import data from './data.js'
import engine from './engine.js'
import childhood from './childhood.js'
import story from './story.js'
import growth from './growth.js'
import almanac from './almanac.js'
import crossroads from './crossroads.js'
import life from './life.js'
import capital from './capital.js'
import ties from './ties.js'
import destiny from './destiny.js'
import family from './family.js'
export function simulation(reel) {
  data(reel)
  engine(reel)
  childhood(reel)
  story(reel)
  growth(reel)
  almanac(reel)
  crossroads(reel)
  life(reel)
  capital(reel)
  ties(reel)
  destiny(reel)
  family(reel)
  return reel
}
