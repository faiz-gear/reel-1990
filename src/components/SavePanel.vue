<script setup lang="ts">
import type { Backup } from '../core/saves'
import type { Snapshot } from '../core/model'
import Icon from './Icon.vue'
import { ART } from 'virtual:reel-assets'
defineProps<{ data: Snapshot<Backup> | null; playing: boolean; models: number[] }>()
defineEmits<{
  load: [slot: number]
  copy: [slot: number]
  export: []
  import: []
  title: []
  forks: []
}>()
</script>
<template>
  <template v-if="data">
    <p>每次行动后自动保存。移动文件、换浏览器或设备前，请导出三个档位和人生片库。</p>
    <div v-for="(item, i) in data.slots" :key="i" class="item">
      <span
        v-if="item"
        class="avatar"
        :style="{
          '--head': 'url(' + ART['cast' + models[i]] + ')',
          '--cut': (models[i] === 0 ? 28 : 13) + '%',
          '--crop': (models[i] === 0 ? 100 : models[i] < 5 ? 118 : 129) + '%',
        }"
      ></span>
      <img v-else class="obj" :src="ART.obj_library" alt="" width="53" height="53" />
      <b class="num">0{{ i + 1 }}</b>
      <div class="fill">
        <b>{{
          item
            ? item.g.name +
              ' · ' +
              (item.g.born + item.g.a) +
              ' 年 · ' +
              (item.g.done ? '已落幕' : item.g.a + ' 岁')
            : '空白胶卷'
        }}</b>
        <small>{{ item ? new Date(item.stamp).toLocaleString() : '尚未使用' }}</small>
      </div>
      <span v-if="playing && data.slot === i + 1" class="tag">当前</span>
      <template v-else>
        <button v-if="item" class="soft" @click="$emit('load', i + 1)">载入</button>
        <button v-if="playing" class="primary" @click="$emit('copy', i + 1)">存入</button>
      </template>
    </div>
    <div class="hr"></div>
    <div class="row">
      <button class="primary" @click="$emit('export')"><Icon name="download" />导出全部</button>
      <button class="soft" @click="$emit('import')"><Icon name="upload" />导入备份</button>
    </div>
    <template v-if="playing">
      <div class="hr"></div>
      <div class="row">
        <button class="soft" @click="$emit('title')">回到标题</button>
        <button v-if="data.slots[data.slot - 1]?.forks.length" class="soft" @click="$emit('forks')">
          回到岔路
        </button>
      </div>
    </template>
  </template>
  <p v-else>无法确认本地存档是否完整。请检查浏览器是否允许保存本地资料，重新读取后再操作。</p>
</template>

<style scoped>
.avatar {
  width: 53px;
  height: 53px;
}
</style>
