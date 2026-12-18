export default function installScore() {
  // 《小满》四个乐段，每小节八个八分音符
  const phrases = [
    [
      [4, 7, 9, 12, 11, 7, 4, 2],
      [0, 4, 7, 9, 7, 4, 2, -1],
      [0, 2, 4, 7, 5, 4, 2, 0],
      [2, 4, 7, 2, 0, null, 0, null],
    ],
    [
      [7, 9, 12, null, 14, 12, 9, 7],
      [5, null, 4, 5, 9, 7, 5, 4],
      [2, 4, 5, 9, 7, 4, 2, 0],
      [-1, 2, 7, 4, 2, null, 4, 5],
    ],
    [
      [4, null, 2, 0, -3, 0, 4, 7],
      [5, 4, 2, null, 0, 2, 4, 5],
      [7, 11, 14, 16, 14, 12, 11, 9],
      [7, 4, 2, 4, 0, null, 2, null],
    ],
    [
      [9, 12, 9, 7, 4, 0, 2, 4],
      [5, 9, 12, 14, 12, null, 7, 5],
      [4, 7, 9, 7, 5, 4, 2, -1],
      [0, null, 4, 7, 12, null, null, null],
    ],
  ]
  const chords = [
    [0, 4, 7],
    [-5, -1, 2],
    [-3, 0, 4],
    [-7, -3, 0],
    [-7, -3, 0],
    [0, 4, 7],
    [-10, -7, -3],
    [-5, -1, 2],
  ]
  const beatSeconds = 0.385
  function motif(
    j: number,
    emit: (f: number, d: number, v: number, t: number, pan: number) => void,
  ) {
    const step = j % 32,
      section = Math.floor(j / 32) % 4,
      swing = j % 2 ? 0.018 : 0
    const n = phrases[section][Math.floor(step / 8)][step % 8]
    function key(k: number, t: number, d: number, g: number, pan: number) {
      const f = 329.63 * 2 ** (k / 12)
      emit(f, d, g, t + swing, pan)
      emit(f * 2.002, d * 0.68, g * 0.27, t + swing, pan)
      emit(f * 3.008, d * 0.31, g * 0.09, t + swing, pan)
    }
    if (n != null) {
      key(n, 0, 1.98, step % 4 === 0 ? 0.059 : 0.048, 0.19)
      if (j % 4 === 0) key(n, beatSeconds * 1.5, 1.46, 0.009, -0.53)
    }
    const c = chords[Math.floor(step / 4)],
      part = j % 4
    if (part === 0) key(c[0] - 12, 0, 3.7, 0.058, -0.24)
    if (part !== 0 && (section !== 0 || part === 2))
      key(c[part === 1 ? 2 : part === 2 ? 1 : 2] - 12, 0, 2.45, 0.025, -0.31)
    if (section === 3 && part === 0 && n != null) key(n + 12, 0.048, 1.7, 0.012, 0.42)
  }
  return { phrases, chords, beatSeconds, motif }
}
