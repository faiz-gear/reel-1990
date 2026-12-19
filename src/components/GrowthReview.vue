<script setup lang="ts">
import { useProjection } from './mount'
import { ART } from '../art.ts'
import type { Review, Snapshot, Change } from '../core/model'
import type { createApplication } from '../core/application'
import ChangeGrid from './ChangeGrid.vue'
import Icon from './Icon.vue'
import Portrait from './Portrait.vue'
const ui = useProjection()
const { t } = defineProps<{
  t: Snapshot<Review>
  name: string
  model: number
  art: string
  notes: string[]
  next: string
  colors: string[]
  plans: string[]
  labels: string[]
  view: ReturnType<typeof createApplication>['view']
}>()
defineEmits<{ next: []; expand: [] }>()
const primary = ['s' + t.focus, 'score', 'xp', 'cash', 'hp', 'stress', 'joy', 'energy']
const order = ([k]: Snapshot<Change>) => (primary.includes(k) ? primary.indexOf(k) : primary.length)
function summary(title: string, rows: Snapshot<Change[]>, count: number) {
  const money = rows.find(([k]) => k === 'cash')
  const list = rows
    .filter(([k, b, a]) => k !== 'net' || !money || a - b !== money[2] - money[1])
    .sort((a, b) => order(a) - order(b))
  return { title, main: list.slice(0, count), rest: list.slice(count) }
}
const sections = [
  summary('这段时间的变化', t.changes, t.changes.some((x) => x[0] === 'cash') ? 7 : 8),
  summary('主动选择与活动', t.activity, 4),
].filter((x) => x.main.length)
</script>
<template>
  <div class="periodHead">
    <Portrait :model="model" :size="65" />
    <div class="fill">
      <b>{{ t.from }}　→　{{ t.to }}</b
      ><small
        >{{ name }}　·　{{ t.age }} 岁{{
          t.endAge !== t.age ? ' → ' + t.endAge + ' 岁' : ''
        }}　/　过去 {{ t.months }} 个月</small
      >
    </div>
    <img class="obj" width="64" height="64" draggable="false" :src="ART['obj_' + art]" alt="" />
  </div>
  <div class="planSlip">
    <template v-if="t.age >= 3">
      <template v-for="({ parts, months }, j) in t.plan" :key="j">
        <div class="splitPlan">
          <b>{{ labels[j] }} · {{ months }} 个月</b>
          <span v-for="(n, i) in parts" :key="i" :style="{ '--shade': colors[i] }"
            >{{ i === 0 && t.age >= 18 && !t.study ? '工作' : plans[i] }} {{ n }}</span
          >
        </div>
        <div class="mixLine">
          <i
            v-for="(n, i) in parts"
            :key="i"
            :style="{ width: n + '%', background: colors[i] }"
          ></i>
        </div>
      </template>
    </template>
    <div class="planFacts">{{ notes.join('　·　') }}</div>
  </div>
  <template v-for="section in sections" :key="section.title">
    <h3>{{ section.title }}</h3>
    <ChangeGrid :v="view" :rows="section.main" />
    <details v-if="section.rest.length" @toggle="$emit('expand')">
      <summary>展开其余 {{ section.rest.length }} 项变化</summary>
      <ChangeGrid :v="view" :rows="section.rest" />
    </details>
  </template>
  <p v-if="!sections.length">日子过得安稳，属性保持不变。</p>
  <div v-if="t.unlocks.length" class="earned">
    <Icon name="medal" :size="19" />　{{ t.unlocks.join('　·　') }}
  </div>
  <div class="reviewFoot">
    <div class="fill">
      <small class="readTime" role="timer">{{ ui.readTime }}</small><b>{{ t.stop }}</b>
    </div>
    <button class="primary reviewContinue" @click="$emit('next')">
      {{ next }} <kbd>空格</kbd><Icon name="arrow-right" :size="17" />
    </button>
  </div>
</template>
