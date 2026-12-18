<script setup lang="ts">
import type { Life, Snapshot } from '../core/model'
import { yuan } from './money'
const props = defineProps<{ g: Snapshot<Life>; view: string; total: number }>()
defineEmits<{ open: [view: string] }>()
const tabs = [
  ['asset', props.g.a < 18 ? '零花钱' : '收支与房产'],
  ['shop', '置办物件'],
]
if (props.g.a >= 18) tabs.push(['invest', '投资组合'], ['life', '品质生活'], ['group', '旗下资产'])
</script>
<template>
  <div class="tabs">
    <button
      v-for="[key, label] in tabs"
      :key="key"
      :class="{ on: key === view }"
      @click="$emit('open', key)"
    >
      {{ label }}
    </button>
  </div>
  <div v-if="g.a >= 18 || view !== 'asset'" class="facts">
    <div
      v-for="[label, value] in [
        ['现金', g.cash],
        ['负债', g.debt],
        ['净资产', total],
      ] as const"
      :key="label"
      class="fact"
    >
      <small>{{ label }}</small
      ><strong>{{ yuan(value) }}</strong>
    </div>
  </div>
</template>
