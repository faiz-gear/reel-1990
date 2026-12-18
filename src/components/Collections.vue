<script setup lang="ts">
defineProps<{ book: [string, string[]][]; relics: string[] }>()
</script>
<template>
  <p>这些是你真正走过的故事。重新开始时可以带走一件有纪念意义的东西。</p>
  <details v-for="[title, items] in book" :key="title" class="why">
    <summary>{{ title }} · {{ items.length }}</summary>
    <div class="wrap">
      <span v-for="(item, i) in items" :key="i" class="tag">{{ item }}</span>
    </div>
  </details>
  <h3>记忆碎片</h3>
  <div class="wrap">
    <span v-for="item in relics" :key="item" class="tag">{{ item }}</span>
  </div>
</template>
