<script setup lang="ts">
import { ART } from 'virtual:reel-assets'
defineProps<{ model: number; size: number }>()
</script>
<template>
  <span
    class="avatar"
    :style="{
      width: size + 'px',
      height: size + 'px',
      '--head': 'url(' + ART['cast' + model] + ')',
      '--crop': (model === 0 ? 100 : model < 5 || model === 17 || model === 18 ? 118 : 129) + '%',
      '--cut': (model === 0 ? 28 : model < 5 ? 12 : 13) + '%',
    }"
  ></span>
</template>
