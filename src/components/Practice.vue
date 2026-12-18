<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from './Icon.vue'

const props = defineProps<{
  energy: number
  options: { name: string; cost: number; fee: number }[]
  skill: string
  preview: (index: number, times: number) => string
  cash: number
}>()
defineEmits<{ commit: [index: number, times: number] }>()
const limit = Math.floor(props.energy / 20)
const times = ref(1)
const cost = computed(() => times.value * 20)
</script>
<template>
  <template v-if="skill">
    <div class="note">当前精力 {{ energy }} · {{ skill }}</div>
    <div v-for="(option, i) in options" :key="i" class="item">
      <div class="fill">
        <b>{{ i ? '接受委托' : '练一会儿' }}</b>
        <small>{{ i ? '技能越高，酬劳越多。' : skill.split(' ')[0] + '与兴趣成长' }}</small>
      </div>
      <button
        :class="i ? 'soft' : 'primary'"
        :disabled="energy < option.fee"
        @click="$emit('commit', i, 1)"
      >
        {{ option.fee }} 精力
      </button>
    </div>
  </template>
  <template v-else>
    <div class="row spread runCount">
      <b>连续活动</b>
      <button
        v-for="n in Math.max(limit, 1)"
        :key="n"
        :class="n === times ? 'primary' : 'soft'"
        :aria-pressed="n === times"
        :disabled="!limit"
        @click="times = n"
      >
        {{ n }} 次
      </button>
    </div>
    <div class="row spread effort">
      <Icon name="zap" :size="18" />
      <b class="fill">精力 {{ energy }} → {{ Math.max(0, energy - cost) }}</b>
      <small>{{ limit ? '本次消耗 ' + cost + ' · 每年恢复' : '精力不足，明年再来' }}</small>
    </div>
    <div class="opts">
      <button
        v-for="(option, i) in options"
        :key="i"
        class="option"
        :disabled="energy < cost || option.cost * times > cash"
        @click="$emit('commit', i, times)"
      >
        <div class="fill">
          <b>{{ option.name }}{{ times > 1 ? ' × ' + times : '' }}</b>
          <small>{{
            option.cost * times > cash
              ? '需 ¥' + option.cost * times + ' · 现金不足，请减少次数'
              : preview(i, times)
          }}</small>
        </div>
        <Icon name="chevron-right" />
      </button>
    </div>
    <small>选择次数后点击活动。天赋、物品、上限和每次练习的波动会影响实际收获。</small>
  </template>
</template>
