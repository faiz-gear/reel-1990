<script lang="ts">
export interface Tools {
  audio(): void
  fullscreen(): void
  saves(): void
  help(): void
  settings(): void
}
</script>
<script setup lang="ts">
import { useProjection } from './mount'
import Icon from './Icon.vue'
const { tools } = defineProps<{ tools: Tools }>()
const ui = useProjection()
const entries = [
  ['maximize', '全屏', tools.fullscreen],
  ['save', '存档', tools.saves],
  ['circle-help', '游玩指南', tools.help],
  ['settings', '放映设置', tools.settings],
] as const
</script>
<template>
  <div class="tools">
    <button
      class="icon sound"
      :title="ui.sound ? '关闭声音' : '打开声音'"
      :aria-label="ui.sound ? '关闭声音' : '打开声音'"
      @click="tools.audio"
    >
      <Icon :name="ui.sound ? 'volume-2' : 'volume-x'" />
    </button>
    <button
      v-for="[icon, label, run] of entries"
      :key="icon"
      class="icon"
      :title="label"
      :aria-label="label"
      @click="run()"
    >
      <Icon :name="icon" />
    </button>
  </div>
</template>
