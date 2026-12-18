<script setup lang="ts">
defineProps<{ view: string }>()
defineEmits<{ open: [view: string] }>()
const tabs = [
  ['job', '职业'],
  ['biz', '经营'],
  ['projects', '第二身份'],
  ['group', '旗下资产'],
]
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
</template>
