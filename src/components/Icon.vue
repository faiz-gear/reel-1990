<script setup lang="ts">
import { IC } from 'virtual:reel-assets'
withDefaults(defineProps<{ name: string; size?: number }>(), { size: 22 })
</script>
<template>
  <!-- Paths are bundled from the icon package at build time. -->
  <svg
    aria-hidden="true"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.85"
    stroke-linecap="round"
    stroke-linejoin="round"
    v-html="IC[name] || IC.star"
  ></svg>
</template>
