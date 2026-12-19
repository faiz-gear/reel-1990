import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'

// Read only the hints a player sees. Drive the same keys as a desktop player.
export async function releaseThenPress(page: Page, key: string, digit: string) {
  await page.keyboard.down(key)
  // Hold through the old 300 ms guard, then queue both strokes without a render round trip.
  await page.waitForTimeout(400)
  await Promise.all([page.keyboard.up(key), page.keyboard.press(digit)])
}

export async function remember(page: Page) {
  const labels = ['圆', '三角', '加号', '方块']
  const sequence = await page.locator('.sheet .tag').allTextContents()
  assert.equal(sequence.length, 5)
  await page.keyboard.press('Enter')
  await page.locator('.gameKey').first().waitFor()
  const keys = sequence.map((symbol) => String(labels.indexOf(symbol) + 1))
  const last = keys.pop()!
  for (const k of keys) await page.keyboard.press(k)
  // All three story options can be selected. A fourth symbol has no fourth story option.
  await releaseThenPress(page, last, last === '4' ? '1' : last)
}

export async function change(page: Page) {
  const numbers = (s: string) => s.match(/\d+/g)!.map(Number)
  const [quantity] = numbers(await page.locator('.sheet article p').first().innerText())
  const [unit, porridge] = numbers(await page.locator('.sheet .quote').innerText())
  const answer = 50 - quantity * unit - porridge
  const amounts = await page.locator('.gameKey').allTextContents()
  const key = amounts.findIndex((v) => v.endsWith('¥' + answer)) + 1
  assert.ok(key)
  await page.keyboard.press(String(key))
}

export async function pairs(page: Page) {
  const cards = page.locator('.photoGrid button')
  const faces = new Map<string, number[]>()
  for (let i = 0; i < 8; i++) {
    if (!i) await cards.first().click()
    else await page.keyboard.press(String(i + 1))
    if (!(await cards.count())) return
    const face = (await cards.nth(i).getAttribute('title'))!.split(' · ')[1]
    assert.ok(face)
    faces.set(face, [...(faces.get(face) || []), i])
  }
  assert.equal(faces.size, 4)
  for (const [a, b] of faces.values()) {
    if (!(await cards.count())) break
    if (await cards.nth(a).isDisabled()) continue
    await page.keyboard.press(String(a + 1))
    await page.keyboard.press(String(b + 1))
  }
}

export async function wire(page: Page) {
  const ends = await page.locator('.wireGrid button').evaluateAll((buttons) =>
    buttons.map((b) =>
      b
        .getAttribute('title')!
        .split(' · ')[1]
        .split('接')
        .map((s) => '上右下左'.indexOf(s)),
    ),
  )
  const exit = await page.locator('.wireGrid').evaluate((grid) => {
    const lamp = grid.querySelector('.output')!.getBoundingClientRect()
    const y = lamp.top + lamp.height / 2
    return Array.from(grid.querySelectorAll('button')).findLastIndex((tile) => {
      const { top, bottom } = tile.getBoundingClientRect()
      return y >= top && y <= bottom
    })
  })
  assert.ok(exit === 2 || exit === 8, '灯泡应与右侧出口格对齐')
  function search(i: number, input: number, visited: number[] = []): number[] | null {
    if (i < 0 || i > 8 || visited.includes(i)) return null
    for (let steps = 0; steps < 4; steps++) {
      const pair = ends[i].map((x) => (x + steps) % 4)
      if (!pair.includes(input)) continue
      const out = pair.find((x) => x !== input)!
      const turn = Array<number>(steps).fill(i + 1)
      if (i === exit && out === 1 && visited.length === 8) return turn
      if ((out === 1 && i % 3 === 2) || (out === 3 && i % 3 === 0)) continue
      const rest = search(i + [-3, 1, 3, -1][out], (out + 2) % 4, [...visited, i])
      if (rest) return [...turn, ...rest]
    }
    return null
  }
  const plan = search(0, 3)
  assert.ok(plan?.length)
  for (const n of plan) await page.keyboard.press(String(n))
}

export async function steam(page: Page) {
  const choices = page.locator('.orderGrid button')
  const sizes = (await choices.allInnerTexts()).map((text) => Number(text.match(/(\d+) 个/)![1]))
  const target = Number((await page.locator('.gameStatus').innerText()).match(/\/ (\d+) 个/)![1])
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 5; j++)
      for (let k = j + 1; k < 6; k++) {
        if (sizes[i] + sizes[j] + sizes[k] !== target) continue
        await page.keyboard.press(String(i + 1))
        await page.keyboard.press(String(j + 1))
        await choices.nth(k).click()
        await page.keyboard.press('Enter')
        return
      }
  assert.fail('找不到三张合适的单子')
}

export async function transfer(page: Page) {
  const times = (await page.locator('.busGrid span,.busGrid button').allInnerTexts()).map((text) =>
    Number(text.match(/(\d+) 分/)![1]),
  )
  let best = Infinity,
    route: number[] = []
  function search(path: number[] = [], last = 1, total = 0) {
    if (path.length === 4) {
      if (total < best) {
        best = total
        route = path
      }
      return
    }
    for (let i = 0; i < 3; i++)
      if (Math.abs(i - last) <= 1) search([...path, i], i, total + times[3 * path.length + i])
  }
  search()
  for (const i of route) await page.keyboard.press(String(i + 1))
  await page.keyboard.down('Enter')
  await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
}
