<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ART } from 'virtual:reel-assets'
import Icon from '../Icon.vue'
import Board from './Board.vue'
import { shuffle } from './shuffle.ts'
const { age } = defineProps<{ age: number }>()
const emit = defineEmits<{ finish: [won: boolean]; match: [] }>()
const names: Record<string, string> = {
  radio: '收音机',
  camera: '相机',
  book: '书',
  bike: '单车',
  sprout: '绿植',
  guitar: '吉他',
  tv: '电视',
  gift: '礼物',
  hammer: '锤子',
  pc: '电脑',
}
const faces = shuffle(Object.keys(names)).slice(0, 4)
const cards = shuffle([...faces, ...faces])
const found = reactive(new Set<number>())
const open = ref<number[]>([])
const left = ref(age < 6 ? 10 : 8)
const revealed = (i: number) => found.has(i) || open.value.includes(i)
const label = (i: number) => '照片 ' + (i + 1) + (revealed(i) ? ' · ' + names[cards[i]] : '')
function flip(i: number) {
  if (open.value.length === 2) open.value = []
  if (revealed(i)) return
  open.value.push(i)
  if (open.value.length < 2) return
  left.value--
  if (cards[open.value[0]] === cards[i]) {
    open.value.forEach((n) => found.add(n))
    emit('match')
    open.value = []
  }
  if (found.size === 8 || !left.value) emit('finish', found.size === 8)
}
</script>
<template>
  <Board art="camera" instructions="每次翻两张，找齐四对旧物。没配对的照片会在你翻下一张时盖回去。">
    <div class="gameStatus">
      <b>已经配对　{{ found.size / 2 }} / 4</b>剩余 {{ left }} 次
    </div>
    <div class="photoGrid">
      <button
        v-for="(card, i) in cards"
        :key="i"
        :disabled="found.has(i)"
        class="gameKey"
        :class="found.has(i) ? 'matched' : revealed(i) ? 'turned' : 'backPhoto'"
        :title="label(i)"
        :aria-label="label(i)"
        @click="flip(i)"
      >
        <kbd>{{ i + 1 }}</kbd>
        <img
          v-if="revealed(i)"
          class="obj"
          :src="ART['obj_' + card]"
          width="69"
          height="69"
          draggable="false"
          alt=""
        />
        <Icon v-else name="camera" :size="29" />
      </button>
    </div>
  </Board>
</template>
