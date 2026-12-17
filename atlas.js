const fs = require('fs'),
  sharp = require('sharp')
const encode = (s, file) =>
  s.webp({ quality: 90, alphaQuality: 95, effort: 4 }).toFile('materials/' + file + '.webp')
async function pack() {
  fs.mkdirSync('materials', { recursive: true })
  for (let i = 0; i <= 24; i++) {
    let ids = [0, 3, 4, 5, 6, 7, ...(i ? Array.from({ length: 12 }, (_, n) => n + 8) : [])]
    let cells = await Promise.all(
      ids.map(async (p, n) => ({
        input: await sharp('frames/cast' + i + '_' + p + '.png')
          .resize(192, 256)
          .png()
          .toBuffer(),
        left: (n % 6) * 192,
        top: Math.floor(n / 6) * 256,
      })),
    )
    await encode(
      sharp({
        create: { width: 1152, height: i ? 768 : 256, channels: 4, background: '#0000' },
      }).composite(cells),
      'cast' + i,
    )
  }
  for (let f of fs.readdirSync('frames').filter((k) => k.startsWith('obj_') && k.endsWith('.png')))
    await encode(sharp('frames/' + f).resize(224), f.slice(0, -4))
}
pack()
