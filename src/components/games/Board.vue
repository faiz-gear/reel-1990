<script setup lang="ts">
import { ART } from 'virtual:reel-assets'
defineProps<{ art: string; instructions: string }>()
</script>
<template>
  <div class="boardIntro">
    <img class="obj" width="70" height="70" draggable="false" :src="ART['obj_' + art]" alt="" />
    <p>{{ instructions }}</p>
  </div>
  <div id="puzzleBoard"><slot /></div>
  <small>本局结算消耗 20 精力，退出不扣精力。数字键可操作。</small>
</template>
