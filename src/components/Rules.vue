<script lang="ts">
export interface Rules {
  danger: number
  free: number
  approach: number
  challenge: number
}
</script>
<script setup lang="ts">
import { reactive } from 'vue'
const props = defineProps<{
  initial: Rules
  dangers: string[]
  approaches: string[]
  scenarios: string[]
}>()
defineEmits<{ save: [settings: Rules] }>()
const draft = reactive({ ...props.initial })
const groups = [
  ['danger', '突发意外与寿命', props.dangers],
  ['free', '人生选择的随机结果', ['命运人生', '自由人生']],
  ['approach', '日常管理', props.approaches],
  ['challenge', '特殊开局', props.scenarios],
] as const
const risks = [
  '降低突发死亡风险，适合专心经营。',
  '有疾病、事故，也可能提前离世。',
  '包括童年在内，各年龄段风险更高。',
]
</script>
<template>
  <template v-for="[key, title, options] in groups" :key="key">
    <template v-if="options.length">
      <h3>{{ title }}</h3>
      <div class="wrap">
        <button
          v-for="(item, i) in options"
          :key="item"
          :aria-pressed="draft[key] === i"
          :class="draft[key] === i ? 'primary' : 'soft'"
          @click="draft[key] = i"
        >
          {{ item }}
        </button>
      </div>
      <small v-if="key === 'danger'">{{ risks[draft.danger] }}</small>
      <small v-if="key === 'free'"
        >命运人生中，同一时点、条件和选择会得到相同结果。自由人生重新选择时会再抽取结果。</small
      >
      <p v-if="key === 'approach'">开始后可在放映设置中逐项修改管理策略。</p>
    </template>
  </template>
  <div class="hr"></div>
  <button class="primary" @click="$emit('save', { ...draft })">保存规则</button>
</template>
