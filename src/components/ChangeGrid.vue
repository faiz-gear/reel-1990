<script setup lang="ts">
import type { Change, Snapshot } from '../core/model'
import type { createApplication } from '../core/application'
const { v, rows } = defineProps<{
  rows: Snapshot<Change[]>
  v: ReturnType<typeof createApplication>['view']
}>()
const changes = rows.map(([k, b, e]) => {
  const gain = e > b !== ['stress', 'debt'].includes(k)
  const lv = /^s\d+$/.test(k) && v.rank(e) > v.rank(b)
  return {
    k,
    gain,
    label: v.growthLabel(k),
    amount: v.growthValue(k, e - b, true),
    detail:
      (lv ? 'Lv.' + v.rank(b) + ' → Lv.' + v.rank(e) + '　' : '') +
      v.growthValue(k, b) +
      ' → ' +
      v.growthValue(k, e),
  }
})
</script>
<template>
  <div class="changeGrid">
    <div v-for="x in changes" :key="x.k" :data-change="x.k">
      <div class="row spread">
        <b>{{ x.label }}</b><strong :class="x.gain ? 'plus' : 'minus'">{{ x.amount }}</strong>
      </div>
      <small>{{ x.detail }}</small>
    </div>
  </div>
</template>
