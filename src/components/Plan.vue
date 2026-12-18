<script setup lang="ts">
import { computed, ref, onBeforeUnmount } from 'vue'
import Icon from './Icon.vue'

const props = defineProps<{
  initial: number[]
  focus: number
  labels: string[]
  colors: string[]
  age: number
  stress: number
  specialties: string[]
  presets: { title: string; parts: number[] }[]
}>()
const emit = defineEmits<{ save: [parts: number[], focus: number]; cancel: []; discard: [] }>()
const parts = ref(props.initial.slice())
const focus = ref(props.focus)
const total = computed(() => parts.value.reduce((sum, v) => sum + v, 0))
const chart = computed(() => {
  let offset = 0
  const arcs = parts.value.map((n, i) => {
    const start = offset
    offset += n
    return props.colors[i] + ' ' + start + '% ' + offset + '%'
  })
  return 'conic-gradient(' + arcs.join(',') + ')'
})
const projection = computed(() => {
  const [study, , side, rel, sport, rest] = parts.value
  return {
    stress: Math.round((study + side - 2 * rest - sport - 1) / 2),
    joy: Math.round(((rest + rel - 25) * 12) / 27 - (props.stress > 72 ? 9.6 : 0)),
  }
})
const sign = (n: number) => (n > 0 ? '+' + n : String(n))
function assign(index: number, value: number) {
  const draft = parts.value
  let delta = Math.min(100, Math.max(0, value)) - draft[index]
  for (const donor of [5, 3, 0, 1, 4, 2]) {
    if (donor === index) continue
    const shift = Math.max(draft[donor] - 100, Math.min(draft[donor], delta))
    draft[donor] -= shift
    draft[index] += shift
    delta -= shift
    if (!delta) break
  }
}
function restore() {
  parts.value = props.initial.slice()
  focus.value = props.focus
}
let saved = false
function save() {
  saved = true
  emit('save', parts.value.slice(), focus.value)
}
onBeforeUnmount(() => {
  if (!saved && (parts.value.join() !== props.initial.join() || focus.value !== props.focus))
    emit('discard')
})
</script>
<template>
  <div class="row spread">
    <b>选择日常安排</b>
    <div class="row patterns">
      <button
        v-for="preset in presets"
        :key="preset.title"
        :class="parts.join() === preset.parts.join() ? 'primary' : 'soft'"
        :aria-pressed="parts.join() === preset.parts.join()"
        @click="parts = preset.parts.slice()"
      >
        {{ preset.title }}
      </button>
    </div>
  </div>
  <div class="planner">
    <div class="allocation" :style="{ background: chart }">
      <div>
        <small>每月时间</small><b>{{ total }}</b
        ><small>共六项</small>
      </div>
    </div>
    <div class="fill">
      <div
        v-for="(label, i) in labels"
        :key="label"
        class="quota"
        :style="{ '--shade': colors[i] }"
      >
        <i></i><b>{{ label }}</b>
        <input
          type="range"
          :aria-label="label + '时间'"
          min="0"
          max="100"
          step="5"
          :value="parts[i]"
          :style="{ '--progress': parts[i] + '%' }"
          @input="assign(i, ($event.target as HTMLInputElement).valueAsNumber)"
        />
        <button
          class="icon"
          :aria-label="'减少' + label"
          :aria-disabled="!parts[i]"
          @click="assign(i, parts[i] - 5)"
        >
          <Icon name="minus" />
        </button>
        <strong>{{ parts[i] }}</strong>
        <button
          class="icon"
          :aria-label="'增加' + label"
          :aria-disabled="parts[i] === 100"
          @click="assign(i, parts[i] + 5)"
        >
          <Icon name="plus" />
        </button>
      </div>
    </div>
  </div>
  <div class="projection" aria-live="polite">
    <template v-if="age < 3">满 3 岁起培养能力。现在先排好第一份日常计划。</template>
    <template v-else>
      按当前状态估算一年　
      <span class="tag" :class="projection.stress > 0 ? 'warn' : 'green'"
        >压力 {{ sign(projection.stress) }}</span
      >
      <span class="tag" :class="projection.joy < 0 ? 'warn' : 'green'"
        >快乐 {{ sign(projection.joy) }}</span
      >
      <span v-if="parts[2] > 0 && age < 16">　副业 16 岁起有收入</span>
    </template>
  </div>
  <small>拖动滑块或点加减，优先用休息时间补足差额。每月按计划执行，场景探索另计精力。</small>
  <div class="hr"></div>
  <div class="row spread">
    <label
      >练习专长　<select id="major" v-model.number="focus">
        <option v-for="(job, i) in specialties" :key="job" :value="i">{{ job }}</option>
      </select></label
    >
    <div class="row">
      <button class="link" @click="restore">还原</button>
      <button class="soft" @click="$emit('cancel')">取消</button>
      <button class="primary" @click="save"><Icon name="check" :size="18" />保存计划</button>
    </div>
  </div>
</template>
<style scoped>
button[aria-disabled='true'] {
  opacity: 0.45;
  cursor: default;
}
</style>
