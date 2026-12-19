<script setup lang="ts">
import { computed, ref } from 'vue'
import Board from './Board.vue'
import Icon from '../Icon.vue'
const emit = defineEmits<{ finish: [won: boolean] }>()
const paths = [
  [0, 1, 2, 5, 4, 3, 6, 7, 8],
  [0, 3, 6, 7, 4, 1, 2, 5, 8],
  [0, 3, 6, 7, 8, 5, 4, 1, 2],
  [0, 1, 4, 3, 6, 7, 8, 5, 2],
]
const path = paths[Math.floor(Math.random() * paths.length)]
const turns = [-3, 1, 3, -1]
const coords = ['40 0', '80 40', '40 80', '0 40']
const cells = ref<number[][]>([])
const left = ref(27)
const exit = path.at(-1)
path.forEach((i, k) => {
  const spin = Math.floor(Math.random() * 4)
  const ends = [k ? turns.indexOf(path[k - 1] - i) : 3, k < 8 ? turns.indexOf(path[k + 1] - i) : 1]
  cells.value[i] = ends.map((d) => (d + spin) % 4)
})
function label(i: number) {
  const [a, b] = cells.value[i]
  return '线块 ' + (i + 1) + ' · ' + '上右下左'[a] + '接' + '上右下左'[b]
}
// A live wire must enter each tile through a connected end and leave at the lamp.
const circuit = computed(() => {
  const lit = new Set<number>()
  let i = 0,
    input = 3
  while (i >= 0 && i < 9 && !lit.has(i) && cells.value[i].includes(input)) {
    lit.add(i)
    const out = cells.value[i].find((n) => n !== input)!
    if (i === exit && out === 1 && lit.size === 9) return { lit, ok: true }
    if ((out === 1 && i % 3 === 2) || (out === 3 && i % 3 === 0)) break
    i += turns[out]
    input = (out + 2) % 4
  }
  return { lit, ok: false }
})
const rotate = (i: number) => (cells.value[i] = cells.value[i].map((d) => (d + 1) % 4))
if (circuit.value.ok) rotate(0)
function turn(i: number) {
  rotate(i)
  left.value--
  if (circuit.value.ok || !left.value) emit('finish', circuit.value.ok)
}
</script>
<template>
  <Board
    art="pc"
    instructions="点线块顺时针转 90°，让信号从左边穿过全部 9 格，接到右边的灯。亮起的线路已经接通。"
  >
    <div class="gameStatus">
      <b>已通电　{{ circuit.lit.size }} / 9</b>可旋转 {{ left }} 次
    </div>
    <div class="wireGrid">
      <span><Icon name="zap" :size="30" /></span>
      <button
        v-for="([a, b], i) in cells"
        :key="i"
        class="gameKey"
        :class="circuit.lit.has(i) ? 'lit' : 'wire'"
        :title="label(i)"
        :aria-label="label(i)"
        @click="turn(i)"
      >
        <kbd>{{ i + 1 }}</kbd>
        <svg viewBox="0 0 80 80" aria-hidden="true">
          <path :d="'M' + coords[a] + ' Q40 40 40 40 L' + coords[b]" />
          <circle cx="40" cy="40" r="7" />
        </svg>
      </button>
      <span class="output" :style="{ top: exit === 8 ? '83.3%' : '16.7%' }"
        ><Icon name="lightbulb" :size="30"
      /></span>
    </div>
  </Board>
</template>
