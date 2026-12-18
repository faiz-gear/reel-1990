<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Icon from './Icon.vue'
import { sites } from '../core/scenes.ts'
import { drawTown } from './town.ts'

const props = defineProps<{
  age: number
  view: string
  year: number
  date: string
  rand: (seed: number) => number
}>()
defineEmits<{ visit: [location: string]; move: [] }>()
const era = props.year < 2000 ? 0 : props.year < 2010 ? 1 : props.year < 2020 ? 2 : 3
const town = ref<HTMLCanvasElement>()
const plots = sites.map(([key, name, icon, min], i) => ({
  key,
  name,
  icon,
  min,
  x: 114 + (i % 5) * 202 + (Math.floor(i / 5) === 1 ? 48 : 0),
  y: 123 + Math.floor(i / 5) * 156,
}))
onMounted(() => {
  const ctx = town.value?.getContext('2d')
  if (ctx) drawTown(ctx, plots, era, props.rand)
})
</script>
<template>
  <div class="row spread">
    <b>{{ date }} · {{ ['梧桐老街', '新城初建', '地铁沿线', '滨河新区'][era] }}</b>
    <small>点击地标进入 · 随年龄解锁</small>
    <button class="soft" :disabled="age < 18" @click="$emit('move')">搬去别处</button>
  </div>
  <div class="townMap">
    <canvas ref="town" id="town" width="2200" height="1060"></canvas>
    <template v-for="plot in plots" :key="plot.key">
      <button
        v-if="age >= plot.min"
        :title="plot.name"
        :aria-label="plot.name"
        class="blockPin"
        :class="{ on: plot.key === view }"
        :style="{ left: plot.x / 11 + '%', top: plot.y / 5.3 + '%' }"
        @click="$emit('visit', plot.key)"
      >
        <Icon :name="plot.icon" :size="17" />{{ plot.name }}
      </button>
    </template>
  </div>
</template>
<style scoped>
.townMap {
  margin-top: 16px;
  position: relative;
  overflow: hidden;
  border-radius: 14px;
  border: 3px solid #67452b;
  box-shadow: 0 4px 0 #c99861;
}
.townMap canvas {
  display: block;
  width: 100%;
}
.blockPin {
  position: absolute;
  translate: -50% -50%;
  gap: 6px;
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 12px;
  border: 2px solid #ffe3aa;
  background: #412c1cf2;
  color: #fff9e3;
  font-weight: 700;
  box-shadow: 0 4px 8px #25120966;
  font-size: 16px;
}
.blockPin.on,
.blockPin:hover,
.blockPin:focus-visible {
  background: #197567;
  color: white;
}
</style>
