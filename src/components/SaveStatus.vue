<script setup lang="ts">
import { useProjection } from './mount'
import Icon from './Icon.vue'
defineEmits<{ retry: []; export: [] }>()
const ui = useProjection()
</script>
<template>
  <div class="save-indicator" role="status" :class="ui.saveStatus">
    <template v-if="ui.saveStatus === 'unreadable'">
      <b>存档读取失败</b><span>未获取完整进度，已暂停写入和导出</span>
      <button @click="$emit('retry')">重新读取</button>
    </template>
    <template v-else-if="ui.saveStatus === 'unsaved'">
      <b>未保存</b><span>关闭页面可能丢失进度</span>
      <button @click="$emit('retry')">重试保存</button>
      <button @click="$emit('export')">导出最新备份</button>
    </template>
    <template v-else>
      <Icon :name="ui.saveStatus === 'saved' ? 'check' : 'save'" :size="15" />
      <span>{{
        {
          reading: '读取中',
          memory: '仅本次放映',
          saved: '已保存',
          saving: '保存中',
          importing: '正在导入',
          importError: '导入失败，原档已保留',
        }[ui.saveStatus]
      }}</span>
    </template>
  </div>
</template>
<style scoped>
.save-indicator {
  position: absolute;
  z-index: 40;
  right: 35px;
  top: 85px;
  color: #ffe6b9;
  display: flex;
  gap: 5px;
  align-items: center;
  background: #342519db;
  border: 1px solid #f9c57080;
  border-radius: 6px;
  padding: 2px 9px;
  font-size: 14px;
  pointer-events: none;
}
.unsaved,
.unreadable,
.importError {
  pointer-events: auto;
  background: #782a1b;
  color: var(--paper);
  padding: 7px 13px;
  font-size: 16px;
  gap: 14px;
}
button {
  text-decoration: underline;
  text-underline-offset: 4px;
}
:global(#overlay:not(:empty) ~ #save-status .save-indicator) {
  top: 18px;
  right: 16px;
}
:global(#overlay:not(:empty) ~ #save-status .unsaved),
:global(#overlay:not(:empty) ~ #save-status .unreadable) {
  flex-direction: column;
  max-width: 142px;
  text-align: center;
}
</style>
