import { copyFileSync, mkdirSync } from 'node:fs'
import pkg from './package.json' with { type: 'json' }

export const gameFile = `人生重映1990-v${pkg.version}.html`
export const gamePath = `outputs/${gameFile}`

// Keep older offline builds in outputs/ out of the public site.
if (import.meta.main) {
  mkdirSync('dist', { recursive: true })
  copyFileSync(gamePath, 'dist/index.html')
}
