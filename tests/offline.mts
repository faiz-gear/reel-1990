import { gamePath } from './delivery.mts'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium, type BrowserContext, type Page } from 'playwright-core'
import type { Backup } from '../src/core/saves.ts'
import type { Progress } from '../src/core/model.ts'

export const html = pathToFileURL(gamePath).href
const desktop = { width: 1280, height: 720 }

export async function launchOffline(backend = 'WebGL') {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: [backend === 'WebGL' ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
  })
  const errors: string[] = []
  const newContext = () => browser.newContext({ offline: true, viewport: desktop })
  async function newPage({
    context,
    viewport = desktop,
    timeout = 6000,
  }: {
    context?: BrowserContext
    viewport?: typeof desktop
    timeout?: number
  } = {}) {
    const page = context
      ? await context.newPage()
      : await browser.newPage({ offline: true, acceptDownloads: true, viewport })
    page.setDefaultTimeout(timeout)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    return page
  }
  return { browser, errors, newContext, newPage }
}

export async function downloadBackup(
  page: Page,
  dir: string,
  name: string,
  label = '导出全部',
): Promise<Backup> {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: label, exact: true }).click(),
  ])
  const path = join(dir, name + '.json')
  await file.saveAs(path)
  return JSON.parse(await readFile(path, 'utf8'))
}
export async function exportBackup(page: Page, dir: string, name: string) {
  await page.keyboard.press('s')
  const backup = await downloadBackup(page, dir, name)
  await page.keyboard.press('Escape')
  return backup
}
export async function exportProgress(page: Page, dir: string, name: string): Promise<Progress> {
  const { slot, slots, meta } = await exportBackup(page, dir, name)
  const { g, forks } = slots[slot - 1]!
  return { slot, meta, g, forks }
}
