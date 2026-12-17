<script setup lang="ts">
import { SwitchRoot } from 'reka-ui'
import { useProjection } from './mount'
defineProps<{ strategy?: string }>()
defineEmits<{ controls: []; sound: []; help: []; finish: [] }>()
const ui = useProjection()
const prefs = ui.preferences
const rows = [
  ['large', '阅读字号', '调整故事、选项及窗口说明的字号。', '大号', '标准'],
  ['contrast', '增强对比', '加深说明文字，强化界面边界。', '已开启', '已关闭'],
  ['tags', '场景标记', '精简模式下，悬停或键盘选中可见名称。', '图文', '精简'],
  ['auto', '自动快进 · A', '做完选择 3 秒后到下一件事，N 可手动快进。', '自动', '手动'],
  ['motion', '动态效果', '关闭会减少飘尘、人物闲逛、按钮动效。', '已开启', '已关闭'],
] as const
</script>
<template>
  <div v-if="strategy" class="item">
    <div class="fill">
      <b>人生安排</b><small>{{ strategy }}</small>
    </div>
    <button class="primary" @click="$emit('controls')">更改策略</button>
  </div>
  <div v-for="[key, name, hint, on, off] of rows" :key="key" class="item">
    <div class="fill">
      <b>{{ name }}</b
      ><small>{{ hint }}</small>
    </div>
    <SwitchRoot v-model="prefs[key]" :class="prefs[key] ? 'primary' : 'soft'" :aria-label="name">{{
      prefs[key] ? on : off
    }}</SwitchRoot>
  </div>
  <div class="item">
    <button class="soft" @click="$emit('sound')">{{ ui.sound ? '暂停音乐' : '播放音乐' }}</button>
    <div class="fill"></div>
    音量<input id="vol" v-model.number="prefs.volume" type="range" aria-label="音量" max="100" /><b
      id="volume"
      >{{ prefs.volume }}%</b
    >
  </div>
  <div class="hr"></div>
  <div class="row spread">
    <button class="link" @click="$emit('help')">游玩指南</button
    ><button class="primary" @click="$emit('finish')">完成</button>
  </div>
</template>
<style scoped>
[role='switch'] {
  min-width: 6em;
}
#volume {
  color: var(--green);
  min-width: 3em;
  text-align: right;
}
</style>
