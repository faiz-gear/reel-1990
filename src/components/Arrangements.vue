<script setup lang="ts">
import type { Rules } from '../core/model'
import type { MonthOperation } from '../core/months'
defineProps<{ danger: string; free: boolean; presets: string[]; approach: number; rules: Rules }>()
defineEmits<{ change: [operation: MonthOperation] }>()
const fields = [
  ['autoRead', '自动归档普通近况'],
  ['decline', '婉拒非星标同学聚会'],
  ['care', '轻症自动门诊与极度疲劳休养'],
  ['sport', '低健康时年初锻炼（精力 10）'],
  ['friends', '维持亲友联系'],
  ['child', '每月为未成年子女投入额外教育费 ¥400'],
  ['firm', '新项目委托经营，亏损时收缩广告'],
  ['plan', '年初安排计划与空缺岗位'],
  ['detail', '显示风险选项的具体把握'],
] as const
const durations = [0, 2, 5, 10] as const
</script>
<template>
  <div class="wrap">
    <button
      v-for="(title, index) in presets"
      :key="title"
      :class="index === approach ? 'primary' : 'soft'"
      @click="$emit('change', { type: 'approach', index })"
    >
      {{ title }}
    </button>
  </div>
  <p>
    {{ danger }} ·
    {{ free ? '自由人生' : '命运人生' }}　／　普通近况可在来信里回看。大额交易与重大决定保留给你。
  </p>
  <div v-for="[key, label] in fields" :key="key" class="item">
    <div class="fill">
      <b>{{ label }}</b>
    </div>
    <button
      :aria-pressed="!!rules[key]"
      :aria-label="label"
      :class="rules[key] ? 'primary' : 'soft'"
      @click="$emit('change', { type: 'rule', key, enabled: !rules[key] })"
    >
      {{ rules[key] ? '已开' : '已关' }}
    </button>
  </div>
  <div class="item">
    <div class="fill"><b>成长回顾</b><small>快进后按空格继续，或设置自动停留时间。</small></div>
    <button
      v-for="seconds in durations"
      :key="seconds"
      :class="(rules.autoReview ? rules.review : 0) === seconds ? 'primary' : 'soft'"
      @click="$emit('change', { type: 'review', seconds })"
    >
      {{ seconds ? seconds + ' 秒' : '手动' }}
    </button>
  </div>
  <button
    class="soft"
    @click="$emit('change', { type: 'rule', key: 'hideReview', enabled: !rules.hideReview })"
  >
    {{ rules.hideReview ? '恢复推进后弹出回顾' : '自动略过成长回顾，手记仍可查看' }}
  </button>
</template>
