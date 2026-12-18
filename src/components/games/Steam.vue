<script setup lang="ts">
import { computed, reactive } from 'vue'
import Board from './Board.vue'
import { shuffle } from './shuffle.ts'
defineEmits<{ finish: [won: boolean] }>()
const sizes = shuffle([2, 3, 4, 5, 6, 7])
const target = 9 + Math.floor(Math.random() * 7)
const selected = reactive(new Set<number>())
const quantity = computed(() => [...selected].reduce((n, i) => n + sizes[i], 0))
function choose(i: number) {
  if (selected.has(i)) selected.delete(i)
  else if (selected.size < 3) selected.add(i)
}
</script>
<template>
  <Board
    art="gift"
    instructions="一屉刚好放下订单里的包子。挑出三张单子，把蒸笼装满。再按一次可以撤下。"
  >
    <div class="gameStatus">
      <b>已选 {{ selected.size }} / 3 单</b>包子 {{ quantity }} / {{ target }} 个
    </div>
    <div class="bunTray"><i v-for="n in target" :key="n" :class="{ full: n <= quantity }"></i></div>
    <div class="orderGrid">
      <button
        v-for="(size, i) in sizes"
        :key="i"
        class="gameKey"
        :class="selected.has(i) ? 'primary' : 'soft'"
        :aria-pressed="selected.has(i)"
        :title="'第 ' + (i + 1) + ' 单，' + size + ' 个'"
        :disabled="!selected.has(i) && selected.size === 3"
        @click="choose(i)"
      >
        <kbd>{{ i + 1 }}</kbd
        >{{ size }} 个
      </button>
    </div>
    <button
      class="primary gameSubmit wide"
      :disabled="selected.size !== 3"
      @click="$emit('finish', quantity === target)"
    >
      上笼　↵
    </button>
  </Board>
</template>
