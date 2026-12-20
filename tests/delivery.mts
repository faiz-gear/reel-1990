import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gamePath } from './paths.mts'

export function assertDelivery(code: string) {
  if (
    /\b(?:window|globalThis|self)\s*(?:\.\s*|\[\s*['"])(?:lab|__TEST__)\b|import\.meta\.hot\b/.test(
      code,
    ) ||
    /<script\b[^>]*\ssrc\s*=/i.test(code)
  )
    throw Error('离线成品含测试入口、热更新或外部脚本')
  assert.ok(/pixi\.js 8\./.test(code), '缺少 PixiJS 版本声明')
}

if (import.meta.main) assertDelivery(readFileSync(gamePath, 'utf8'))
