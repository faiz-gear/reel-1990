const { chromium } = require('playwright-core'),
  fs = require('fs'),
  { pathToFileURL } = require('url')
const url = pathToFileURL(require('path').resolve('../outputs/人生重映1990-v3.0.html')).href
async function open(fn, expose = false, software = false) {
  fs.mkdirSync('qa', { recursive: true })
  const b = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: software ? ['--disable-webgl'] : ['--enable-unsafe-swiftshader'],
  })
  const p = await b.newPage({
    viewport: { width: 1440, height: 900 },
    offline: true,
    acceptDownloads: true,
  })
  let errors = []
  try {
    p.setDefaultTimeout(3500)
    p.on('pageerror', (e) => {
      console.log('ERROR', e.message, e.stack?.slice(0, 240))
      errors.push(e.message)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 160))
    })
    if (expose)
      await p.route(url, (r) =>
        r.fulfill({
          contentType: 'text/html',
          body: fs
            .readFileSync('../outputs/人生重映1990-v3.0.html', 'utf8')
            .replace(
              "meta = read('meta', meta)",
              "window.lab=(text)=>eval(text);meta=read('meta',meta)",
            ),
        }),
      )
    await p.goto(url)
    await p.waitForSelector('.front')
    let shot = async (n) => {
        await p.waitForTimeout(350)
        await p.screenshot({ path: 'qa/' + n + '.jpg', quality: 84 })
      },
      click = async (text) =>
        p.getByText(text, { exact: false }).filter({ visible: true }).last().click(),
      run = (t) => p.evaluate((t) => window.lab(t), t)
    await fn({ p, shot, click, run, b, url })
    if (errors.length) throw new Error(JSON.stringify(errors))
  } catch (e) {
    console.error(e)
    await p.screenshot({ path: 'qa/error.jpg' })
    process.exitCode = 1
  } finally {
    await b.close()
  }
}
module.exports = open
