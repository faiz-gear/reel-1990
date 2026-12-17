const fs = require('fs'),
  read = (f) => fs.readFileSync(f, 'utf8'),
  base = (f) => fs.readFileSync(f).toString('base64')
let src = [
  'data',
  'engine',
  'childhood',
  'story',
  'growth',
  'challenges',
  'score',
  'render',
  'ui',
  'studio',
  'panels',
  'play',
  'end',
]
  .map((x) => read('src/' + x + '.js'))
  .join('\n')
let icons = {},
  dir = 'node_modules/lucide-static/icons/'
for (let i of read('icons').trim().split(/\s+/)) {
  if (!fs.existsSync(dir + i + '.svg')) {
    console.log('missing icon', i)
    continue
  }
  icons[i] = read(dir + i + '.svg')
    .split('<svg')[1]
    .split('>\n')
    .slice(1)
    .join('>\n')
    .split('</svg')[0]
}
let fontDir = 'node_modules/@fontsource/ma-shan-zheng/',
  ff = read(fontDir + '400.css')
    .split('@font-face')
    .slice(1)
    .filter((t) =>
      [...'人生重映时光放厅我的家庭选择你想怎样度过这下一回梦再见岁月'].some((c) =>
        [...t.matchAll(/U\+([a-f0-9]+)(?:-([0-9a-f]+))?/gi)].some(
          ([m, x, y]) =>
            c.codePointAt(0) >= parseInt(x, 16) && c.codePointAt(0) <= parseInt(y || x, 16),
        ),
      ),
    )
    .map(
      (t) =>
        '@font-face' +
        t
          .slice(0, t.indexOf('}') + 1)
          .replace(/, url\(\.\/files\/[^)]+\.woff\) format\('woff'\)/g, '')
          .replace(
            /url\(\.\/(.+?woff2)\)/,
            (_, p) => 'url(data:font/woff2;base64,' + base(fontDir + p) + ')',
          ),
    )
    .join('')
let art = {}
for (let f of fs.readdirSync('art').filter((f) => f.endsWith('webp')))
  art[f.split('.')[0]] = 'data:image/webp;base64,' + base('art/' + f)
for (let f of fs.readdirSync('materials').filter((x) => x.endsWith('.webp')))
  art[f.split('.')[0]] = 'data:image/webp;base64,' + base('materials/' + f)
let licenses = ['pixi.js', 'lucide-static', '@fontsource/ma-shan-zheng']
  .map((n) => n + '\n' + read('node_modules/' + n + '/LICENSE'))
  .join('\n')
let vendor = read('node_modules/pixi.js/dist/pixi.min.js')
  .replace(/\/\/# sourceMappingURL=[^\n]+/g, '')
  .replace(/<\/script/gi, '<\\/script')
let html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#443021"><title>人生重映：1990</title><link rel="icon" href="data:,"><style>${ff}\n${read('src/design.css')}${read('src/studio.css')}${read('src/reel.css')}</style></head><body>
<div id="root"><div id="base"></div><main></main><div id="overlay"></div><div id="toast" role="status"></div></div><input type="file" id="file" accept=".json" hidden>
<script>${vendor}</script><script>(()=>{const ART=${JSON.stringify(art)},IC=${JSON.stringify(icons)};\n${src}\n})();</script><!--\n${licenses.replaceAll('--', '—')}\n--></body></html>`
fs.mkdirSync('../outputs', { recursive: true })
fs.writeFileSync('../outputs/人生重映1990.html', html)
