<script setup lang="ts">
import Icon from './Icon.vue'
const { month } = defineProps<{ month: number; auto: boolean }>()
defineEmits<{ advance: [months: number]; toggle: [] }>()
const speeds = [
  [1, '过一个月'],
  [3, '过一季度'],
  [12 - month, '到下一年'],
  [1200, '到下一件事'],
] as const
</script>
<template>
  <p>计划按月运行。遇到要紧的决定、亲友来信或结局时，快进会停下。</p>
  <div class="grid2">
    <button v-for="[n, label] in speeds" :key="label" class="soft" @click="$emit('advance', n)">
      <Icon name="fast-forward" />{{ label }}
    </button>
  </div>
  <div class="hr"></div>
  <button class="soft wide" @click="$emit('toggle')">
    <Icon :name="auto ? 'pause' : 'play'" />{{ auto ? '关闭' : '开启' }}自动快进　A
  </button>
  <small
    >按 N 跳到下一件事。开启自动后，做完选择 3 秒后推进。打开菜单或点击场景可暂停这一次。</small
  >
</template>
