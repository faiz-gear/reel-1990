<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../Icon.vue'
import Board from './Board.vue'
defineEmits<{ finish: [won: boolean] }>()
const roads = Array.from({ length: 4 }, () =>
  Array.from({ length: 3 }, () => 2 + Math.floor(Math.random() * 12)),
)
const valid = (x: number, y: number) => Math.abs(x - y) <= 1
function shortest(i: number, last: number): number {
  if (i === roads.length) return 0
  return Math.min(...roads[i].map((v, j) => (valid(j, last) ? v + shortest(i + 1, j) : Infinity)))
}
const goal = shortest(0, 1)
const route = ref<number[]>([])
const time = computed(() => route.value.reduce((total, j, i) => total + roads[i][j], 0))
</script>
<template>
  <Board
    art="bike"
    instructions="每排选一站，只能直行或斜走一格。格子里的数字是耗时。规划一条最快路线，赶上末班车。"
  >
    <div class="gameStatus">
      <b>预计 {{ time }} 分钟</b>末班车还有 {{ goal }} 分钟
    </div>
    <div class="busGrid">
      <template v-for="(cost, i) in roads" :key="i">
        <b>{{ ['街口', '路口', '天桥', '车站'][i] }}</b>
        <template v-for="(v, j) in cost" :key="j">
          <button
            v-if="i === route.length"
            class="soft gameKey"
            :disabled="!valid(j, route.at(-1) ?? 1)"
            :title="'第 ' + (j + 1) + ' 站，' + v + ' 分钟'"
            @click="route.push(j)"
          >
            <kbd>{{ j + 1 }}</kbd
            >{{ v }} 分
          </button>
          <span v-else :class="{ on: route[i] === j }">{{ v }} 分</span>
        </template>
      </template>
    </div>
    <div class="row spread">
      <button class="soft" :disabled="!route.length" @click="route.pop()">
        <Icon name="rewind" :size="17" />退一站
      </button>
      <button
        class="primary gameSubmit"
        :disabled="route.length !== roads.length"
        @click="$emit('finish', time === goal)"
      >
        出发　↵
      </button>
    </div>
  </Board>
</template>
