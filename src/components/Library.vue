<script setup lang="ts">
import Icon from './Icon.vue'
import { ART } from 'virtual:reel-assets'
import type { Film } from '../core/backup'
import type { Snapshot } from '../core/model'
const props = defineProps<{
  runs: Snapshot<Film[]>
  xp: number
  forks: boolean
  playing: boolean
}>()
defineEmits<{ collections: []; forks: []; film: [index: number]; back: [] }>()
const unlocked = Math.floor(props.xp / 2)
const facts = [
  ['已收藏', props.runs.length + ' 卷'],
  ['人生阅历', props.xp],
  ['出身池', Math.min(9, 3 + unlocked) + ' / 9'],
  ['天赋', Math.min(10, 6 + unlocked) + ' / 10'],
]
</script>
<template>
  <button class="primary" @click="$emit('collections')">查看命运收藏</button>
  <div class="facts">
    <div v-for="([title, value], i) in facts" :key="i" class="fact">
      <small>{{ title }}</small><strong>{{ value }}</strong>
    </div>
  </div>
  <p>
    每次完整放映获得 3 至 8 阅历。每 2
    点逐步扩展出身、天赋和心愿。首映后，可从指定年龄和熟人的视角开始。
  </p>
  <button v-if="forks" class="primary" @click="$emit('forks')">重映最近一卷的岔路</button>
  <div v-for="(run, i) in runs" :key="run.id" class="item">
    <Icon name="film" />
    <div class="fill">
      <b>{{ run.name }}　·　{{ run.results[0] }}</b>
      <small
        >{{ run.job }} / {{ run.best }}　{{ run.results.length }} 枚印记　·　阅历 +{{
          run.earned
        }}</small
      >
    </div>
    <button class="soft" @click="$emit('film', i)">回看</button>
  </div>
  <div v-if="!runs.length" class="empty">
    <img class="obj" :src="ART.obj_library" alt="" width="113" height="113" />
    <h3>第一卷，留给你的故事</h3>
    <p>在人生片尾，收藏一生的重要片段。</p>
    <button class="primary" @click="$emit('back')">{{ playing ? '回到放映' : '开始人生' }}</button>
  </div>
</template>
