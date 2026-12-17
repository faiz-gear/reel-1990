const fs = require('fs'),
  vm = require('vm'),
  { spawn } = require('child_process'),
  { once } = require('events'),
  assert = require('assert')
const score = vm.runInNewContext(fs.readFileSync('src/score.js', 'utf8') + ';({motif,beatSeconds})')
const { motif, beatSeconds: beat } = score
let { actions, sections } = JSON.parse(fs.readFileSync('temp/record/edit.json'))
const tempos = [12, 16, 10, 16, 10, 14, 8, 8, 14, 10, 10]
assert.equal(sections.length, tempos.length)
const fps = 30,
  rate = 48000,
  seconds = 128 * beat + 1,
  total = Math.round(seconds * fps),
  count = Math.round((total * rate) / fps),
  wave = new Float32Array(count * 2)
function note(at, f, d, v, pan) {
  let start = Math.round(at * rate),
    len = Math.min(count - start, rate * d),
    dt = (2 * Math.PI * f) / rate
  let l = Math.sqrt((1 - pan) * 0.5),
    r = Math.sqrt((1 + pan) * 0.5)
  for (let i = 0; i < len; i++) {
    const amp = v * Math.min(1, i / (rate * 0.016)) * Math.exp((-6 * i) / (d * rate)),
      w = Math.sin(dt * i) * amp
    wave[(start + i) * 2] += w * l
    wave[(start + i) * 2 + 1] += w * r
  }
}
for (let j = 0; j < 128; j++) motif(j, (f, d, v, t, pan) => note(0.07 + beat * j + t, f, d, v, pan))
const ids = []
let until = 0
for (let i = 0; i < sections.length; i++) {
  const { frames, d, name } = sections[i],
    start = frames[0].time,
    dur = tempos[i] * beat
  console.log(name, (until * fps).toFixed(0), (dur * fps).toFixed(0))
  for (let [k, t] of actions)
    if (k === i && t >= start) note(until + ((t - start) * dur) / d, 622, 0.17, 0.048, 0.1)
  let j = 0
  for (let k = Math.round(until * fps); k < Math.round((until + dur) * fps); k++) {
    const target = start + ((k / fps - until) * d) / dur
    while (j < frames.length - 1 && frames[j + 1].time <= target) j++
    ids.push(frames[j].id)
  }
  until += dur
}
while (ids.length < total) ids.push(ids.at(-1))
let peak = 0
for (let x of wave) peak = Math.max(peak, Math.abs(x))
let buf = Buffer.alloc(wave.length * 2)
for (let i = 0; i < wave.length; i++)
  buf.writeInt16LE(
    Math.round(((wave[i] * 26000) / peak) * Math.min(1, (wave.length - i) / rate / 3)),
    i * 2,
  )
fs.writeFileSync('temp/motif.pcm', buf)
const ff = process.env.FFMPEG || 'temp/media/node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'
;(async () => {
  const enc = spawn(
    ff,
    [
      '-y',
      '-v',
      'error',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-f',
      's16le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      'temp/motif.pcm',
      '-vf',
      'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fade=t=in:d=0.19,fade=t=out:st=49.25:d=.9'.replace(
        'd=.9',
        'd=0.9',
      ),
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '16',
      '-c:a',
      'aac',
      '-b:a',
      '224k',
      '-movflags',
      '+faststart',
      '../outputs/人生重映1990-实机预告.mp4',
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(enc, 'exit')
  for (const id of ids)
    if (!enc.stdin.write(fs.readFileSync('temp/record/' + id + '.jpg'))) await once(enc.stdin, 'drain')
  enc.stdin.end()
  assert.equal((await done)[0], 0)
  console.log('master', ids.length, peak)
})()
