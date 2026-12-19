type Actor = Parameters<typeof selectModel>[0]
import type { Reel } from './screens'
import { createStage, paintCanvas, selectModel } from './stage.ts'
export default function installRender(reel: Reel) {
  let sound = false,
    music: number | undefined,
    audio: AudioContext | null = null
  function beep(f = 523, d = 0.32, vol = 0.038, time = 0, type: OscillatorType = 'sine', pan = 0) {
    if (!sound || !audio || !reel.studio.prefs.volume) return
    const t = audio.currentTime + time,
      o = audio.createOscillator(),
      a = audio.createGain()
    o.type = type
    o.frequency.value = f
    o.connect(a)
    if (pan && audio.createStereoPanner) {
      const side = audio.createStereoPanner()
      side.pan.value = pan
      a.connect(side).connect(audio.destination)
    } else a.connect(audio.destination)
    a.gain.setValueAtTime(0.0001, t)
    a.gain.exponentialRampToValueAtTime((vol * reel.studio.prefs.volume) / 65, t + 0.022)
    a.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.start(t)
    o.stop(t + d + 0.01)
  }
  function toggleSound() {
    sound = !sound
    reel.projection.sound = sound
    clearInterval(music)
    if (sound) {
      audio ??= new AudioContext()
      audio.resume()
      let j = 0
      function notes() {
        if (document.hidden) return
        reel.score.motif(j++, (f, d, v, t, pan) => beep(f, d, v, t, 'sine', pan))
      }
      notes()
      music = window.setInterval(notes, reel.score.beatSeconds * 1000)
    }
  }

  const modelId = (p: Omit<Actor, 'name'>) =>
    selectModel({ name: '', ...p }, reel.application.progress().g?.a ?? 0)
  const cast = ({ id, f, name, role, offset, kid }: Actor) => ({ id, f, name, role, offset, kid })
  const stage = createStage({
    get modal() {
      return !!reel.ui.page
    },
    get motion() {
      return reel.studio.prefs.motion
    },
    get folded() {
      return reel.studio.folded
    },
    get ratio() {
      return reel.ui.ratio
    },
    read() {
      if (reel.ui.screenMode !== 'game') return null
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
      if (id != null) reel.end.profile(id)
      else reel.panels.panel('self')
    },
  })
  return { stage, modelId, paintCanvas, beep, toggleSound }
}
