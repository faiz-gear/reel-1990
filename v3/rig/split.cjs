// Texture atlas import. One-pixel bleed guard around each panel.
const sharp = require('sharp')
const keys = ['clinic', 'studio', 'villa', 'mill', 'hall', 'lab', 'park', 'bank', 'beach']
;(async () => {
  let { width, height } = await sharp('art/venues.png').metadata()
  for (let [i, k] of keys.entries()) {
    await sharp('art/venues.png')
      .extract({
        left: Math.round(((i % 3) * width) / 3) + 2,
        top: Math.round((Math.floor(i / 3) * height) / 3) + 2,
        width: Math.floor(width / 3) - 4,
        height: Math.floor(height / 3) - 4,
      })
      .webp({ quality: 96 })
      .toFile('art/' + k + '.webp')
  }
})()
