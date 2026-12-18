<script lang="ts">
export interface Action {
  label: string
  run: () => void
  primary?: boolean
  disabled?: boolean
  title?: string
  hint?: string
}
</script>
<script setup lang="ts">
defineProps<{ message?: string; actions: Action[]; layout?: string }>()
</script>
<template>
  <p v-if="message">{{ message }}</p>
  <div :class="layout">
    <div
      v-for="a in actions"
      :key="a.title || a.label"
      :class="a.title ? 'item' : null"
      :style="a.title ? {} : { display: 'contents' }"
    >
      <div v-if="a.title" class="fill">
        <b>{{ a.title }}</b><small>{{ a.hint }}</small>
      </div>
      <button :class="a.primary ? 'primary' : 'soft'" :disabled="a.disabled" @click="a.run()">
        {{ a.label }}
      </button>
    </div>
  </div>
</template>
