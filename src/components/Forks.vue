<script setup lang="ts">
import type { Life, Snapshot } from '../core/model'
import Icon from './Icon.vue'
defineProps<{ forks: Snapshot<Life[]> }>()
defineEmits<{ select: [index: number] }>()
</script>
<template>
  <p>从当时的人物关系、资产和技能重新开始。保存到新的胶卷，或在确认后覆盖一卷。</p>
  <div class="grid2">
    <button v-for="(v, i) in forks" :key="i" class="option" @click="$emit('select', i)">
      <div>
        <b>{{ v.a }} 岁　{{ v.story?.t || '这一年的开端' }}</b
        ><small>{{ v.city }} · {{ v.name }}</small>
      </div>
      <Icon name="rewind" />
    </button>
  </div>
</template>
