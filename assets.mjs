import fs from 'node:fs'
const read = (f) => fs.readFileSync(f, 'utf8'),
  base = (f) => fs.readFileSync(f).toString('base64')
let icons = {},
  dir = 'node_modules/lucide-static/icons/'
for (let i of read('icons').trim().split(/\s+/)) {
  if (!fs.existsSync(dir + i + '.svg')) {
    throw new Error('缺少图标 ' + i)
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

const packages = JSON.parse(read('package-lock.json')).packages
const licenses = [read('LICENSES.txt')]
for (const [dir, info] of Object.entries(packages)) {
  if (!dir || info.dev || !fs.existsSync(dir)) continue
  const docs = fs.readdirSync(dir).filter((name) => /^(licen[cs]e|notice)(\..+)?$/i.test(name))
  licenses.push(dir.split('node_modules/').at(-1) + ' ' + info.version + ' (' + info.license + ')')
  for (const file of docs) licenses.push(read(dir + '/' + file))
}

export default {
  name: 'reel-assets',
  resolveId(id) {
    if (id === 'virtual:reel-assets') return '\0' + id
  },
  load(id) {
    if (id === '\0virtual:reel-assets')
      return (
        'export const ART=Object.freeze(' +
        JSON.stringify(art) +
        '), IC=Object.freeze(' +
        JSON.stringify(icons) +
        ')'
      )
  },
  transformIndexHtml(html) {
    return html
      .replace('</head>', () => '<style>' + ff + '</style></head>')
      .replace(
        '</body>',
        () => '<!--\n' + licenses.join('\n').replaceAll('--', '—') + '\n--></body>',
      )
  },
}
