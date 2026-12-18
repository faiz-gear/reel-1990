<script setup lang="ts">
defineProps<{ question: string; answers: string[]; order: number[]; energy: number }>()
defineEmits<{ answer: [index: number] }>()
</script>
<template>
  <p>{{ question }}</p>
  <div class="opts">
    <button
      v-for="index in order"
      :key="index"
      class="soft"
      :disabled="energy < 20"
      @click="$emit('answer', index)"
    >
      {{ answers[index] }}
    </button>
  </div>
  <small>每次考核消耗 20 精力，当前剩余 {{ energy }}。通过后长期有效。</small>
</template>
