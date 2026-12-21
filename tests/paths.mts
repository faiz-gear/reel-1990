import { join } from 'node:path'

export { gamePath } from '../release.mts'
export const chromePath =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
export const qaPath = (name: string) => join(process.env.REEL_QA_DIR || 'qa', name)
