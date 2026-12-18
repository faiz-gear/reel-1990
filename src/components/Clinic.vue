<script setup lang="ts">
import type { Life, Snapshot } from '../core/model'
import type { MonthOperation } from '../core/months'
const { g } = defineProps<{ g: Snapshot<Life>; money: (value: number) => string }>()
defineEmits<{ change: [operation: MonthOperation]; close: [] }>()
const screened = g.screened === g.born + g.a
const condition = g.condition
</script>
<template>
  <div class="fundhead">
    <section>
      <small>当前健康</small><b>{{ Math.round(g.hp) }} / 100</b>
    </section>
    <section>
      <small>压力</small><b>{{ Math.round(g.stress) }}</b>
    </section>
    <section>
      <small>长期影响</small><b>{{ g.scars.length }} 项</b>
    </section>
  </div>
  <div v-if="condition" class="item">
    <div class="fill">
      <b>{{ condition.name }}</b>
      <small v-if="condition.waiting">请在主画面选择治疗方案</small>
      <small v-else
        >疗程还剩 {{ condition.months }} 个月 · 每月 {{ money(condition.fee)
        }}{{ condition.leave ? ' · 休养 ' + condition.leave + ' 个月' : '' }}</small
      >
    </div>
    <button class="soft" @click="$emit('close')">查看日程</button>
  </div>
  <p v-else>目前没有治疗安排。锻炼、劳逸平衡和尽早就医能降低部分风险。</p>
  <div v-if="g.a >= 18" class="item">
    <div class="fill">
      <b>补充医疗保障</b
      ><small>每月 ¥180 · 累计分担 {{ money(g.claims) }}。只对新发病情生效。</small>
    </div>
    <button
      :class="g.insurance ? 'soft' : 'primary'"
      @click="$emit('change', { type: 'insurance', enabled: !g.insurance })"
    >
      {{ g.insurance ? '停止续保' : '加入保障' }}
    </button>
  </div>
  <div v-for="scar in g.scars" :key="scar" class="item">
    <div class="fill">
      <b>{{ scar }}</b><small>持续照护。适配设备能改善工作和生活。</small>
    </div>
    <button
      class="soft"
      :disabled="g.energy < 15"
      @click="$emit('change', { type: 'rehab', scar })"
    >
      康复训练
    </button>
  </div>
  <div class="item">
    <div class="fill"><b>社区体检</b><small>本年度健康筛查 · 精力 10</small></div>
    <button
      class="soft"
      :disabled="screened || g.energy < 10"
      @click="$emit('change', { type: 'screen' })"
    >
      {{ screened ? '已完成' : '预约体检' }}
    </button>
  </div>
  <h3>诊疗记录</h3>
  <div v-for="([date, body], i) in g.records.slice().reverse()" :key="i" class="item">
    <div class="fill">
      <b>{{ date }}</b><small>{{ body }}</small>
    </div>
  </div>
</template>
