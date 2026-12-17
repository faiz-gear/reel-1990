<script setup lang="ts">
import { ART } from 'virtual:reel-assets'
import Tools, { type Tools as Toolbar } from './Tools.vue'
import Icon from './Icon.vue'
const props = defineProps<{
  hero: {
    name: string
    a: number
    m: number
    city: string
    energy: number
    hp: number
    joy: number
  }
  tools: Toolbar
  year: number
  weather: string
  phase: string
  title: string
  model: number
  cap: number
  cash: string
}>()
defineEmits<{ panel: [name: string]; notebook: []; menu: [] }>()
const metrics = [
  [
    'zap',
    '精力',
    props.hero.energy,
    'gold',
    'plan',
    '探索物品和拜访亲友会消耗精力，每年恢复至 ' + props.cap,
  ],
  ['heart', '健康', props.hero.hp, 'red', 'self', '健康过低会影响状态，安排运动和休息有助恢复'],
  ['smile', '快乐', props.hero.joy, 'jade', 'self', '多陪伴家人、探索和放松，会让生活更快乐'],
  ['wallet', '现金', 0, 'gold', 'asset', '打开资产，查看每月收支和家庭财务'],
] as const
const head = {
  width: '55px',
  height: '55px',
  '--head': 'url(' + ART['cast' + props.model] + ')',
  '--crop':
    (props.model === 0 ? 100 : props.model < 5 || [17, 18].includes(props.model) ? 118 : 129) + '%',
  '--cut': (props.model === 0 ? 28 : props.model < 5 ? 12 : 13) + '%',
}
</script>
<template>
  <button class="who" @click="$emit('panel', 'self')">
    <span class="avatar" :style="head"></span>
    <div>
      <b>{{ hero.name }}</b
      ><small>{{ title }} · {{ hero.a }} 岁</small>
    </div>
  </button>
  <button class="date" title="浏览人生手记" aria-label="浏览人生手记" @click="$emit('notebook')">
    <Icon :name="weather" :size="29" />
    <div>
      <strong>{{ year }}</strong> 年 {{ String(hero.m + 1).padStart(2, '0') }} 月
      <small>{{ hero.city }}　·　{{ phase }}{{ year > 2026 ? '　未来推演' : '' }}</small>
    </div>
  </button>
  <div class="metrics">
    <button
      v-for="[icon, label, value, tone, action, tip] in metrics"
      :key="icon"
      class="metric"
      :class="tone"
      :title="tip"
      :aria-label="tip"
      @click="$emit('panel', action)"
    >
      <img class="obj" width="45" height="45" draggable="false" :src="ART['obj_' + icon]" alt="" />
      <div>
        <div class="row spread">
          <small>{{ label }}</small
          ><b>{{ icon === 'wallet' ? '¥' + cash : Math.round(value) }}</b>
        </div>
        <div v-if="icon !== 'wallet'" class="track">
          <i
            :style="{
              width: Math.min(100, (Math.round(value) / (icon === 'zap' ? cap : 100)) * 100) + '%',
            }"
          ></i>
        </div>
      </div>
    </button>
  </div>
  <Tools :tools="tools" />
  <button class="icon" title="菜单" aria-label="菜单" @click="$emit('menu')">
    <Icon name="menu" />
  </button>
</template>
