import { execFileSync as run } from 'node:child_process'
import fs from 'node:fs'
import { Resource, Data } from 'resedit'
import { NtExecutable, NtExecutableResource } from 'pe-library'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

const gameFile = '../outputs/人生重映1990.html',
  title = '人生重映：1990',
  release = 'dist',
  mac = process.platform === 'darwin'
const mkdir = (p) => fs.mkdirSync(p, { recursive: true })
const digest = (p) => createHash('sha256').update(fs.readFileSync(p)).digest('hex')
mkdir(release)
const skin =
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs><linearGradient id="g" x1=".2" x2=".8" y2="1"><stop stop-color="#fff4c6"/><stop offset=".58" stop-color="#e6993d"/><stop offset="1" stop-color="#98451d"/></linearGradient></defs>
<rect x="66" y="82" rx="215" width="892" height="875" fill="#4d240f"/><rect x="66" y="66" rx="215" width="892" height="875" fill="url(#g)"/>
<rect x="90" y="90" rx="198" width="844" height="825" stroke="#fff3c1" stroke-width="9" fill="none"/>
<g fill="#722c11" opacity=".6">${Array.from({ length: 9 }, (_, i) => [139, 836].map((y) => '<rect x="' + (205 + i * 70) + '" y="' + y + '" width="40" height="31" rx="7"/>').join('')).join('')}</g>
</svg>`)
const camera = await sharp('desktop/camera.png').resize(824).png().toBuffer()
const full = await sharp(skin)
  .composite([{ input: camera, left: 100, top: 95 }])
  .png()
  .toBuffer()
const png = (size) => sharp(full).resize(size).png().toBuffer()
fs.writeFileSync(release + '/icon.png', await png(512))
const sizes = [16, 24, 32, 48, 64, 128, 256]
const ico = Buffer.alloc(6 + 16 * sizes.length),
  buffers = [ico]
ico.writeUInt16LE(1, 2)
ico.writeUInt16LE(sizes.length, 4)
let off = ico.length
for (let i = 0; i < sizes.length; i++) {
  let side = sizes[i],
    start = 6 + 16 * i,
    buf = await png(side)
  ico[start] = ico[start + 1] = side & 255
  ico.writeUInt16LE(1, start + 4)
  ico.writeUInt16LE(32, start + 6)
  ico.writeUInt32LE(buf.length, start + 8)
  ico.writeUInt32LE(off, start + 12)
  buffers.push(buf)
  off += buf.length
}
fs.writeFileSync(release + '/game.ico', Buffer.concat(buffers))
function copyGame(root) {
  mkdir(root)
  for (let f of ['main.js', 'package.json']) fs.copyFileSync('desktop/' + f, root + '/' + f)
  fs.copyFileSync(release + '/icon.png', root + '/icon.png')
  fs.copyFileSync(gameFile, root + '/game.html')
  assert.equal(digest(gameFile), digest(root + '/game.html'))
}
if (fs.existsSync('runtime/win32-x64')) {
  const dir = release + '/Reel1990-Win64'
  mkdir(dir)
  fs.copyFileSync('desktop/使用说明.txt', dir + '/使用说明.txt')
  fs.cpSync('runtime/win32-x64', dir, {
    recursive: true,
    filter: (f) => !/(electron\.exe|default_app\.asar)$/.test(f),
  })
  copyGame(dir + '/resources/app')
  const exe = NtExecutable.from(fs.readFileSync('runtime/win32-x64/electron.exe'), { ignoreCert: true })
  const res = NtExecutableResource.from(exe)
  const icons = Data.IconFile.from(fs.readFileSync(release + '/game.ico')).icons.map((x) => x.data)
  for (const { id, lang } of Resource.IconGroupEntry.fromEntries(res.entries))
    Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, icons)
  for (let v of Resource.VersionInfo.fromEntries(res.entries)) {
    v.setFileVersion(2, 1, 0, 0, 1033)
    v.setProductVersion(2, 1, 0, 0, 1033)
    v.setStringValues(
      { lang: 1033, codepage: 1200 },
      {
        FileDescription: title,
        ProductName: title,
        InternalName: 'Reel1990',
        CompanyName: '',
        OriginalFilename: 'Reel1990.exe',
      },
    )
    v.outputToResourceEntries(res.entries)
  }
  res.outputResource(exe)
  fs.writeFileSync(dir + '/Reel1990.exe', Buffer.from(exe.generate()))
  const test = NtExecutable.from(fs.readFileSync(dir + '/Reel1990.exe'))
  const pe = fs.readFileSync(dir + '/Reel1990.exe')
  assert.equal(pe.readUInt16LE(pe.readUInt32LE(0x3c) + 4), 0x8664)
  assert(Resource.IconGroupEntry.fromEntries(NtExecutableResource.from(test).entries).length)
  console.log('Windows PE64', digest(dir + '/Reel1990.exe'))
}
if (mac && fs.existsSync('runtime/darwin-arm64')) {
  const dir = release + '/Reel1990-Mac',
    root = dir + '/人生重映1990.app',
    app = root + '/Contents',
    plist = app + '/Info.plist'
  mkdir(dir)
  fs.copyFileSync('desktop/使用说明.txt', dir + '/使用说明.txt')
  if (!fs.existsSync(app)) run('ditto', ['runtime/darwin-arm64/Electron.app', root])
  const icons = release + '/camera.iconset'
  mkdir(icons)
  for (let n of [16, 32, 128, 256, 512])
    for (let m of [1, 2])
      fs.writeFileSync(
        icons + '/icon_' + n + 'x' + n + (m === 2 ? '@2x' : '') + '.png',
        await png(n * m),
      )
  run('iconutil', ['-c', 'icns', icons, '-o', app + '/Resources/electron.icns'])
  fs.rmSync(app + '/Resources/default_app.asar', { force: true })
  for (let f of ['LICENSE', 'LICENSES.chromium.html'])
    fs.copyFileSync('runtime/darwin-arm64/' + f, dir + '/' + f)
  copyGame(app + '/Resources/app')
  for (let [k, v] of Object.entries({
    CFBundleName: '人生重映1990',
    CFBundleDisplayName: title,
    CFBundleIdentifier: 'com.reel1990.theatre',
    CFBundleShortVersionString: '2.1.0',
    CFBundleVersion: '2.1.0',
    CFBundleDevelopmentRegion: 'zh_CN',
  }))
    run('plutil', ['-replace', k, '-string', v, plist])
  run('codesign', ['--force', '--deep', '--sign', '-', '--timestamp=none', root])
  run('codesign', ['--verify', '--deep', '--strict', root])
  console.log('macOS arm64 ad-hoc signature verified')
}
console.log('Game', digest(gameFile))
