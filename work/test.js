const { chromium } = require('playwright-core'),
  { pathToFileURL } = require('url'),
  path = require('path')
async function init() {
  let browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args:
      process.env.SOFTWARE_GL || process.platform !== 'darwin'
        ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
        : ['--use-angle=metal'],
  })
  let p = await browser.newPage({ viewport: { width: 1440, height: 900 }, offline: true })
  p.setDefaultTimeout(12000)
  p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 300), e.stack?.slice(0, 500)))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 250))
  })
  p.on('request', (r) => {
    if (/^http/.test(r.url())) console.log('NETWORK!', r.url())
  })
  let click = async (t) => {
      await p.getByText(t, { exact: true }).first().click()
    },
    c = async (s) => p.locator(s).first().click(),
    shot = async (k) => {
      await p.waitForTimeout(490)
      await p.screenshot({ path: k + '.jpg', quality: 88 })
    },
    ev = async (f) => p.evaluate(f)
  await p.goto(pathToFileURL(path.resolve('../outputs/人生重映1990.html')).href)
  return { p, browser, click, c, shot, ev }
}
module.exports = init
if (require.main === module)
  (async () => {
    let { p, browser, click, c, shot, ev } = await init()
    try {
      await p.waitForTimeout(1300)
      await shot('menu')
      console.log(
        await ev(() => [
          document.querySelector('main').innerText,
          document.querySelector('canvas')?.width,
          !!document.querySelector('canvas')?.getContext('webgl2'),
        ]),
      )
      await c('.menu .ticket')
      await shot('cast')
      await c('.castfoot .ticket')
      await shot('play')
      console.log(await ev(() => document.querySelector('main').innerText))
      await c('.opts button')
      await c('.time .ticket')
      await shot('next')
      await c('.reviewContinue')
      await c('.navItem')
      await shot('self')
    } finally {
      await browser.close()
    }
  })()
