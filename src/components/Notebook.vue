<script setup lang="ts">
import { ref, computed } from 'vue'
import { ART } from 'virtual:reel-assets'
import type { LogEntry } from '../core/model'
import Icon from './Icon.vue'
const props = defineProps<{
  age: number
  quest: string
  description: string
  completed: boolean
  canRewind: boolean
  review?: { from: string; to: string }
  entries: (LogEntry & { model: number })[]
}>()
defineEmits<{ rewind: []; review: [] }>()
const ranges = [
  [0, 115, '全部'],
  [0, 5, '童年'],
  [6, 17, '求学'],
  [18, 29, '初入社会'],
  [30, 44, '而立'],
  [45, 59, '中年'],
  [60, 115, '晚年'],
] as const
const eras = ranges.filter(([age]) => props.age >= age)
const tab = ref(0)
const entries = computed(() => {
  const [from, to] = eras[tab.value]
  return props.entries.filter((x) => x.a >= from && x.a <= to).reverse()
})
</script>
<template>
  <div class="tabs logTabs">
    <button v-for="([, , label], i) in eras" :key="i" :class="{ on: tab === i }" @click="tab = i">
      {{ label }}
    </button>
  </div>
  <div class="note mission">
    <img class="obj" width="67" height="67" draggable="false" :src="ART.obj_camera" alt="" />
    <div class="fill">
      <b>{{ quest }}　·　{{ completed ? '心愿已达成' : '进行中' }}</b>
      <p>{{ description }}</p>
    </div>
    <button class="soft" :disabled="!canRewind" @click="$emit('rewind')">
      <Icon name="rewind" :size="18" />回到人生岔路
    </button>
  </div>
  <button v-if="review" class="soft wide recentReview" @click="$emit('review')">
    <Icon name="calendar-days" :size="18" />最近一次成长回顾　{{ review.from }} → {{ review.to }}
  </button>
  <div class="stack timeline">
    <div v-for="(item, i) in entries" :key="i" class="lineLog">
      <div class="logPhoto" :style="{ backgroundImage: 'url(' + ART[item.pic] + ')' }">
        <i
          class="recollection"
          :style="{ backgroundImage: 'url(' + ART['cast' + item.model] + ')' }"
        ></i>
      </div>
      <div>
        <small>{{ item.d }}</small
        ><b>{{ item.t }}</b>
        <p>{{ item.b }}</p>
      </div>
    </div>
    <p v-if="!entries.length">这一页等着你写下第一件往事。</p>
  </div>
</template>
