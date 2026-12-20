<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { useProjection } from './mount'
import { ART } from '../art.ts'
import Hud from './Hud.vue'
import Story from './Story.vue'
import Icon from './Icon.vue'
import type { Tools } from './Tools.vue'
import type { Life, Snapshot } from '../core/model'
import type { createApplication } from '../core/application'

const { g, night, mailCount, urgent } = defineProps<{
  g: Snapshot<Life>
  tools: Tools
  scene: string[][]
  location: NonNullable<ReturnType<ReturnType<typeof createApplication>['scene']>>
  weather: string
  night: boolean
  rain: boolean
  showLabels: boolean
  urgent: boolean
  auto: boolean
  mailCount: number
  mail?: string
  news: string
  phase: string
  headline: string
  cap: number
  cash: string
  model: number
  still: string
  choices?: { label: string; reason: string; hint: string }[]
  invite: string
}>()
const emit = defineEmits<{
  panel: [name: string]
  notebook: []
  menu: []
  map: []
  visit: [name: string]
  mailbox: []
  lens: [name: string]
  marker: [x: number, y: number, action: string]
  info: []
  choose: [index: number, ref: string]
  prepare: []
  fold: []
  auto: []
  jump: []
  year: []
  explore: [event: PointerEvent]
}>()
const ui = useProjection()
const { stage } = ui
const book = useTemplateRef('book')
const packed = ref(false)
const readMore = ref(false)
function measureStory() {
  const el = book.value
  if (!el) return
  packed.value ||= el.scrollHeight > el.clientHeight + 4
  readMore.value = el.scrollHeight > el.scrollTop + el.clientHeight + 4
}
onMounted(() => {
  measureStory()
  window.addEventListener('resize', measureStory)
})
onUnmounted(() => window.removeEventListener('resize', measureStory))
async function prompt() {
  stage.folded = false
  await nextTick()
  book.value?.querySelector<HTMLElement>('.opts button:enabled')?.focus()
}
const navigation = [
  ['我的', 'self', '属性与技能'],
  ['计划', 'plan', '分配时间'],
  ['关系', 'people', '拜访亲友'],
  ['事业', 'job', g.a < 18 ? '长大以后' : '求职与创业'],
  ['资产', 'asset', g.a < 18 ? '零花钱与购物' : '收支与购物'],
  ['手记', 'log', '回顾与回溯'],
  ['片库', 'library', '重映人生'],
]
const lenses = [
  ['camera', '镜头工具', 'adjustLens'],
  [night ? 'sun' : 'moon', night ? '切到日间' : '切到夜间', ''],
  ['zoom-out', '缩小', ''],
  ['zoom-in', '放大', ''],
  ['eye', '显示或隐藏标记', ''],
  ['rotate-ccw', '重置镜头', ''],
  ['expand', '沉浸模式', 'enlarge'],
]
const s = g.story
const autoText = urgent
  ? '有来信 · 等待处理'
  : g.result?.next
    ? '有待办 · 等待处理'
    : '自动已暂停 · N 继续'
</script>
<template>
  <div class="game" :class="{ storyFolded: stage.folded, toolsOpen: stage.lensOpen }">
    <header class="hud">
      <Hud
        :hero="g"
        :tools="tools"
        :year="g.a + g.born"
        :weather="weather"
        :phase="phase"
        :title="headline"
        :model="model"
        :cap="cap"
        :cash="cash"
        @panel="emit('panel', $event)"
        @notebook="emit('notebook')"
        @menu="emit('menu')"
      />
    </header>
    <div class="playArea">
      <div class="world">
        <div
          class="lighting"
          :class="night ? 'night' : weather === 'cloud-rain' ? 'overcast' : ''"
        ></div>
        <div v-if="rain" class="drizzle">
          <i
            v-for="(_, i) of 68"
            :key="i"
            :style="{
              left: ((i * 53) % 107) + '%',
              animationDuration: 0.71 + 0.069 * (i % 11) + 's',
              animationDelay: -i * 0.47 + 's',
            }"
          ></i>
        </div>
        <div class="worldbar">
          <div class="row">
            <button
              class="sceneBtn cityGo"
              aria-label="城市地图"
              title="城市地图"
              @click="emit('map')"
            >
              <Icon name="map" :size="19" /> 城市
            </button>
            <button
              v-for="[id, icon, label] of scene"
              :key="id"
              class="sceneBtn"
              :class="{ active: id === location.view }"
              @click="emit('visit', id)"
            >
              <Icon :name="icon" :size="18" />{{ label }}
            </button>
            <button
              class="sceneBtn post"
              :class="{ unread: mailCount }"
              title="近况与来信"
              aria-label="近况与来信"
              @click="emit('mailbox')"
            >
              <Icon name="mail" :size="18" /> 来信 {{ mailCount || '' }}
            </button>
          </div>
          <div class="row lens">
            <button
              v-for="[icon, label, extra] of lenses"
              :key="icon"
              class="icon"
              :class="extra"
              :aria-expanded="icon === 'camera' ? stage.lensOpen : undefined"
              :aria-label="label"
              :title="label"
              @click="emit('lens', icon)"
            >
              <Icon :name="icon" />
            </button>
          </div>
        </div>
        <div class="extent">
          <div id="land" @pointerdown="emit('explore', $event)">
            <template v-if="showLabels">
              <div
                v-for="([icon, label, x, y, action], i) in location.markers"
                :key="i"
                class="marker"
                :class="{ rightPin: x > 66 }"
                :style="{ left: x + '%', top: y + '%' }"
              >
                <button
                  class="hot"
                  :tabindex="x > 66 && !stage.folded ? -1 : 0"
                  :aria-label="label"
                  :title="label"
                  @click="emit('marker', x, y, action)"
                >
                  <Icon :name="icon" :size="18" /><span>{{ label }}</span>
                </button>
              </div>
            </template>
            <div class="visitor" hidden></div>
          </div>
        </div>
        <button class="sceneInfo" @click="emit('info')">
          <Icon name="sparkles" :size="16" />{{ invite }}
        </button>
        <button
          v-if="g.a >= 3"
          class="pressure"
          :class="{ high: g.stress > 70 }"
          @click="emit('panel', 'plan')"
        >
          <Icon name="activity" :size="16" />压力 {{ Math.round(g.stress) }}
        </button>
      </div>
      <aside
        id="story-page"
        :inert="stage.folded"
        :aria-hidden="stage.folded"
        :class="[s ? 'decision' : 'receipt', { readMore }]"
      >
        <div class="cornerClip"></div>
        <div class="perfs"></div>
        <div
          class="story"
          ref="book"
          @scroll="measureStory"
          :class="[s ? 'pending' : 'settled', { packed, tight: s && s.choices.length >= 4 }]"
        >
          <Story
            :age="g.a"
            :story="s"
            :result="g.result"
            :still="still"
            :choices="choices"
            @choose="(index, ref) => emit('choose', index, ref)"
            @prepare="emit('prepare')"
            @panel="emit('panel', $event)"
          />
        </div>
        <button v-if="mailCount" class="news mail" @click="emit('mailbox')">
          <Icon name="mail" :size="17" />{{ mail }}{{ mailCount > 1 ? ' 等' : ''
          }}<Icon name="chevron-right" :size="15" />
        </button>
        <div v-else-if="news" class="news"><Icon name="radio" :size="17" />{{ news }}</div>
        <div class="perfs"></div>
        <button class="icon foldStory" title="收起故事" aria-label="收起故事" @click="emit('fold')">
          <Icon name="chevron-right" />
        </button>
      </aside>
      <button
        class="unfold"
        :inert="!stage.folded"
        aria-controls="story-page"
        :aria-expanded="!stage.folded"
        @click="emit('fold')"
      >
        <img
          class="obj"
          width="65"
          height="65"
          draggable="false"
          :src="ART['obj_' + (s ? 'letter' : 'log')]"
          alt=""
        />
        <div>
          <small>{{ s ? '待选择' : mailCount ? '有新来信' : '本年手记' }}</small><b>{{
            s?.t || g.result?.t || '日子在继续'
          }}</b>
        </div>
        <Icon name="chevron-left" :size="19" />
      </button>
    </div>
    <footer>
      <div class="dock">
        <button
          v-for="[name, id, tip] of navigation"
          :key="id"
          class="navItem"
          :title="name"
          :aria-label="name"
          @click="emit('panel', id)"
        >
          <img
            class="obj"
            width="65"
            height="65"
            draggable="false"
            :src="ART['obj_' + id]"
            alt=""
          /><span>{{ name }}</span
          ><em>{{ tip }}</em>
        </button>
      </div>
      <div class="time">
        <button
          v-if="auto"
          :class="s ? 'autoBadge' : 'autoCount'"
          aria-label="关闭自动快进"
          title="关闭自动快进"
          @click="emit('auto')"
        >
          {{ s ? '自动 · A' : ui.autoCount || autoText }}
        </button>
        <button
          v-if="s"
          class="cue"
          aria-controls="story-page"
          :aria-expanded="!stage.folded"
          @click="prompt"
        >
          <Icon name="mouse-pointer-2" :size="19" /><span>{{
            stage.folded ? '查看故事' : '选择剧情'
          }}</span>
          <div class="keys">
            <kbd v-for="(_, i) in s.choices" :key="i">{{ i + 1 }}</kbd>
          </div>
        </button>
        <template v-else>
          <button
            class="speed"
            aria-label="快进 · N 到下一件事"
            title="快进 · N 到下一件事"
            @click="emit('jump')"
          >
            <Icon name="fast-forward" /> 快进
          </button>
          <button class="ticket" @click="emit('year')">下一年 <Icon name="play" /></button>
        </template>
      </div>
    </footer>
  </div>
</template>
<style scoped>
.game {
  position: absolute;
  inset: 0;
}
</style>
