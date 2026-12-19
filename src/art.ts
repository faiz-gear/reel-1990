import { ART as embedded } from 'virtual:reel-assets'

// One immutable URL per image, shared by Pixi, Canvas and Vue for this page.
function image(data: string) {
  const source = atob(data.slice(data.indexOf(',') + 1))
  const bytes = new Uint8Array(source.length)
  for (let i = 0; i < source.length; i++) bytes[i] = source.charCodeAt(i)
  return URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
}
export const ART = Object.freeze(
  Object.fromEntries(Object.entries(embedded).map(([name, data]) => [name, image(data)])),
)
