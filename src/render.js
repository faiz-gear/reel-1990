import { createStage, paintCanvas, selectModel } from './stage.ts'
export default function installRender(reel) {
  let sound = false,
    music = null,
    audio = null
  function beep(f = 523, d = 0.32, vol = 0.038, time = 0, type = 'sine', pan = 0) {
    if (!sound || !audio || !reel.prefs.volume) return
    let t = audio.currentTime + time,
      o = audio.createOscillator(),
      a = audio.createGain()
    o.type = type
    o.frequency.value = f
    o.connect(a)
    if (pan && audio.createStereoPanner) {
      let side = audio.createStereoPanner()
      side.pan.value = pan
      a.connect(side).connect(audio.destination)
    } else a.connect(audio.destination)
    a.gain.setValueAtTime(0.0001, t)
    a.gain.exponentialRampToValueAtTime((vol * reel.prefs.volume) / 65, t + 0.022)
    a.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.start(t)
    o.stop(t + d + 0.01)
  }
  function toggleSound() {
    sound = !sound
    reel.projection.sound = sound
    clearInterval(music)
    if (sound) {
      audio ??= new (window.AudioContext || window.webkitAudioContext)()
      audio.resume()
      let j = 0
      function notes() {
        if (document.hidden) return
        reel.motif(j++, (f, d, v, t, pan) => beep(f, d, v, t, 'sine', pan))
      }
      notes()
      music = setInterval(notes, reel.beatSeconds * 1000)
    }
  }

  const modelId = (p) => selectModel(p, reel.g?.a ?? 0)
  function avatar(p, size = 48) {
    let id = modelId(p)
    return (
      '<span class="avatar" style="width:' +
      size +
      'px;height:' +
      size +
      'px;--head:url(' +
      reel.ART['cast' + id] +
      ');--crop:' +
      (id === 0 ? 100 : id < 5 || id === 17 || id === 18 ? 118 : 129) +
      '%;--cut:' +
      (id === 0 ? 28 : id < 5 ? 12 : 13) +
      '%"></span>'
    )
  }

  const cast = ({ id, f, name, role, offset, kid }) => ({ id, f, name, role, offset, kid })
  const stage = createStage({
    get modal() {
      return !!reel.page
    },
    get motion() {
      return reel.prefs.motion
    },
    get folded() {
      return reel.folded
    },
    get ratio() {
      return reel.ratio
    },
    read() {
      if (reel.screenMode !== 'game') return null
      const g = reel.g
      return {
        hero: cast(g),
        relatives: reel
          .kin()
          .filter((p) => !p.away)
          .map(cast),
        neighbours: reel.awake().map(cast),
        a: g.a,
        seed: g.seed,
        items: [...g.items],
        style: [...g.style],
        child: g.people.some((p) => p.kid && p.offset + g.a < 12),
      }
    },
    inspect(id) {
      if (id != null) reel.profile(id)
      else reel.panel('self')
    },
  })
  Object.assign(reel, { stage, modelId, avatar, paintCanvas, beep, toggleSound })
}
