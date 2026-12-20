<script setup lang="ts">
import { ART } from '../art.ts'
import Icon from './Icon.vue'
interface Story {
  ref: string
  t: string
  b: string
  pivot?: boolean
  rare?: boolean
  tag?: string
  core?: boolean
  back?: boolean
  node?: number
}
interface Receipt {
  t: string
  b: string
  fx: readonly string[]
  why?: readonly string[]
  grade?: string
  next?: string
}
const { story, result } = defineProps<{
  age: number
  still: string
  story: Story | null
  result: Receipt | null
  choices?: { label: string; reason: string; hint: string }[]
}>()
defineEmits<{ choose: [index: number, ref: string]; prepare: []; panel: [name: string] }>()
const label = story?.pivot
  ? '人生转折'
  : story?.rare
    ? '偶然奇遇'
    : story?.tag === 'career'
      ? '职业岔路'
      : story?.tag === 'health'
        ? '健康事件'
        : story?.core
          ? '人生片段'
          : '街巷往事'
const next: Record<string, string> = { asset: '看看房产', job: '查看职业机会', biz: '筹备创业' }
</script>
<template>
  <section class="storyHead">
    <img
      class="obj still"
      width="92"
      height="92"
      draggable="false"
      :src="ART['obj_' + still]"
      alt=""
    />
    <div v-if="story" class="meta">
      <Icon name="clapperboard" :size="18" /> {{ label }}　/　{{ age }} 岁
    </div>
    <div v-else class="meta">
      <Icon name="circle-check" :size="19" /> {{ result ? '已收进手记' : '日子在继续' }}
    </div>
    <h2>{{ story?.t || result?.t || '自在时光' }}</h2>
  </section>
  <p>{{ story?.b || result?.b || '生活照着你的安排慢慢向前。要不要去见见老朋友？' }}</p>
  <template v-if="story">
    <div class="opts">
      <button
        v-for="(choice, i) in choices"
        :key="i"
        class="option"
        :disabled="!!choice.reason"
        @click="$emit('choose', i, story.ref)"
      >
        <span class="index">{{ i + 1 }}</span>
        <div class="fill">
          <b>{{ choice.label }}</b><small>{{ choice.reason || choice.hint }}</small>
        </div>
        <Icon :name="choice.reason ? 'lock' : 'chevron-right'" :size="17" />
      </button>
    </div>
    <button
      v-if="story.tag !== 'health' && !story.back && age >= 15 && (story.node || story.pivot)"
      class="prepare"
      @click="$emit('prepare')"
    >
      <Icon name="calendar-range" :size="17" />先作准备 · 限三个月
    </button>
  </template>
  <template v-else-if="result">
    <div class="wrap">
      <span
        v-for="(effect, i) in result.fx"
        :key="i"
        class="tag"
        :class="
          (/压力|负债/.test(effect) ? effect.includes('+') : effect.includes('−'))
            ? 'minusTag'
            : 'green'
        "
        >{{ effect }}</span
      >
    </div>
    <details v-if="result.why?.length" class="why">
      <summary>{{ result.grade || '后续' }} · 查看原因与线索</summary>
      <p>{{ result.why.join('。') }}。</p>
    </details>
    <button v-if="result.next" class="primary wide" @click="$emit('panel', result.next)">
      <Icon name="arrow-right" />{{ next[result.next] }}
    </button>
  </template>
</template>
