<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { useProjection } from '../mount.ts'
defineEmits<{ finish: [won: boolean] }>()
const prefs = useProjection().preferences
const left = 18 + Math.floor(Math.random() * 47)
const needle = ref(0)
let frame = 0
onMounted(() => {
  const start = performance.now()
  function tick(time: number) {
    needle.value = 50 - 49 * Math.cos((time - start) * (prefs.motion ? 0.0026 : 0.0018))
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>
<template>
  <p>游标进入绿色区域时，按空格或点击拍下。翻面的画片会收进手记。消耗 20 精力。</p>
  <div class="gauge">
    <span class="win" :style="{ left: left + '%', width: '23%' }"></span
    ><i id="needle" :style="{ left: needle + '%' }"></i>
  </div>
  <button
    class="primary wide strike"
    @click="$emit('finish', needle >= left && needle <= left + 23)"
  >
    拍下！ <kbd>空格</kbd>
  </button>
</template>
