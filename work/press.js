const { chromium } = require('playwright-core'),
  fs = require('fs'),
  path = require('path'),
  assert = require('assert')
const out = 'press/art'
const src = fs.readFileSync('../outputs/人生重映1990.html', 'utf8'),
  css = src.split('<style>')[1].split('</style>')[0].split('* {')[0]
const data = 'data:image/webp;base64,' + fs.readFileSync('art/cover.webp').toString('base64')
;(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  })
  fs.mkdirSync(out, { recursive: true })
  try {
    const p = await browser.newPage({ offline: true })
    const cards = [
      ['store-header', 920, 430],
      ['store-small', 462, 174],
      ['store-main', 1232, 706],
      ['store-vertical', 748, 896],
      ['library-capsule', 600, 900],
      ['library-header', 920, 430],
      ['library-hero', 3840, 1240],
      ['library-logo', 1280, 650],
      ['store-background', 1438, 810],
    ]
    for (let [key, w, h] of cards) {
      let tiny = w === 462,
        v = w < h,
        logo = key === 'library-logo',
        hero = key === 'library-hero',
        bg = key === 'store-background'
      let size = logo ? w * 0.215 : v ? w * 0.186 : tiny ? w * 0.137 : w * 0.124,
        offset = v ? 0 : tiny ? -0.015 : 0.01
      await p.setViewportSize({ width: w, height: h })
      let grad = v
        ? 'linear-gradient(180deg,#120b09d9 0%,#30140873 23%,transparent 46%)'
        : 'linear-gradient(90deg,#160f0be0 2%,#2c160b87 34%,transparent 68%)'
      let img = v ? '79% center / cover' : tiny ? 'center 58% / cover' : 'center 52% / cover'
      await p.setContent(`<!DOCTYPE html><html lang="zh-CN"><meta charset="UTF-8"><style>${css}*{box-sizing:border-box}body{margin:0;background:transparent}main{width:100vw;height:100vh;position:relative;overflow:hidden}
 .back{position:absolute;inset:0;background:url(${data}) ${img} no-repeat}
 .glaze{position:absolute;inset:0;background:${grad}}
 .brand{font-family:"Ma Shan Zheng";width:${size * 4.54}px;font-size:${size}px;text-align:center;line-height:1.15;letter-spacing:-.02em;position:absolute;left:${logo || v ? '50%' : w * (0.302 + offset) + 'px'};top:${logo ? '48%' : v ? '20%' : '48%'};transform:translate(-50%,-50%);color:#fff2c6;text-shadow:0 .036em #692e13,0 .02em .08em #431503}
 .name{transform:rotate(-4deg);padding-bottom:.05em}
 .year{display:flex;align-items:center;justify-content:center;font:italic 700 .48em/1 Georgia,serif;color:#ffbf56;letter-spacing:.19em;text-shadow:0 .055em #692e13,0 .01em .1em #441e09;margin-top:.08em;gap:.25em}
 .year:before,.year:after{content:'';width:1.45em;height:.042em;background:linear-gradient(90deg,transparent,#ffd985)}
 .year:after{transform:rotate(180deg)}
 .hero .back{background-size:73% auto;background-position:0% 50%;mask-image:linear-gradient(to right,#000 0%,#000 61%,transparent 73%)}
 .hero{background:linear-gradient(90deg,#5f2a10,#f7a245)}
 .hero:before{content:'';position:absolute;inset:-6% -4% -5% 58%;background:url(${data}) right 50%/610% auto;filter:blur(15px) brightness(.85)}
 .hero:after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 106% 110%,#34190688,transparent 34%),radial-gradient(ellipse at 100% 2%,#22211196,transparent 28%)}
 .bg .back{inset:-4%;filter:blur(13px) brightness(.61)}
 </style><main class="${hero ? 'hero' : bg ? 'bg' : ''}">${!logo ? '<div class="back"></div>' : ''}${logo || hero || bg ? '' : '<div class="glaze"></div>'}${hero || bg ? '' : '<div class="brand"><div class="name">人生重映</div><div class="year">1990</div></div>'}</main></html>`)
      await p.evaluate(async () => {
        await document.fonts.load('120px "Ma Shan Zheng"', '人生重映')
        await document.fonts.ready
      })
      assert(await p.evaluate(() => document.fonts.check('120px "Ma Shan Zheng"', '人生重映')))
      const f = key + '_' + w + 'x' + h + '.png'
      await p.screenshot({ path: out + '/' + f, omitBackground: true })
      console.log(f)
    }
  } finally {
    await browser.close()
  }
})()
