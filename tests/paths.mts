import { join } from 'node:path'

export const gamePath = 'outputs/人生重映1990-v4.0.html'
export const chromePath =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
export const qaPath = (name: string) => join(process.env.REEL_QA_DIR || 'qa', name)
