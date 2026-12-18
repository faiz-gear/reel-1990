<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ART } from 'virtual:reel-assets'
import type { Film } from '../core/backup'
import type { Snapshot } from '../core/model'
import Icon from './Icon.vue'
import { useProjection } from './mount'
const props = defineProps<{
  film: Snapshot<Film>
  models: number[]
  count: number
  forks: boolean
  adults: boolean
  canPlay: () => boolean
}>()
defineEmits<{ film: []; forks: []; family: []; parallel: []; cast: []; title: []; saves: [] }>()
const cursor = ref(0)
const playing = ref(useProjection().preferences.motion)
const log = props.film.log
const slide = computed(() => log[cursor.value])
const pad = (i: number) => String(i).padStart(2, '0')
function shift(delta: number) {
  cursor.value = (cursor.value + log.length + delta) % log.length
}
let timer: number
onMounted(() => {
  timer = window.setInterval(() => {
    if (playing.value && !document.hidden && props.canPlay()) shift(1)
  }, 4200)
})
onUnmounted(() => window.clearInterval(timer))
</script>
<template>
  <div class="endBox">
    <div class="row center">
      <span class="tag"
        >人生第 {{ count }} 卷　·　{{ film.born }} — {{ film.year }}　{{
          film.cause || '岁月落幕'
        }}</span
      >
      <button class="tag" @click="$emit('saves')"><Icon name="save" :size="16" />我的存档</button>
    </div>
    <div class="movie">
      <img id="slide" :src="ART[slide.pic]" alt="" />
      <i
        class="recollection"
        :style="{ backgroundImage: 'url(' + ART['cast' + models[cursor]] + ')' }"
      ></i>
      <div>
        <small id="when">{{ slide.d }}</small>
        <h2 id="sceneTitle">{{ slide.t }}</h2>
        <p id="caption">{{ slide.b }}</p>
      </div>
    </div>
    <div class="row reelControls">
      <button class="icon" aria-label="上一个片段" @click="shift(-1)">
        <Icon name="chevron-left" />
      </button>
      <button
        class="icon playToggle"
        aria-label="暂停或播放"
        :aria-pressed="playing"
        @click="playing = !playing"
      >
        <Icon :name="playing ? 'pause' : 'play'" :size="20" />
      </button>
      <button class="icon" aria-label="下一个片段" @click="shift(1)">
        <Icon name="chevron-right" />
      </button>
      <input
        id="reelPos"
        v-model.number="cursor"
        type="range"
        aria-label="回放进度"
        min="0"
        :max="log.length - 1"
        @input="playing = false"
      />
      <small id="reelNo">{{ pad(cursor + 1) }} / {{ pad(log.length) }}</small>
    </div>
    <h2>{{ film.name }} · {{ film.results[0] }}</h2>
    <div class="row center">
      <span class="tag">阅历 +{{ film.earned }}</span>
      <span class="tag">年龄起点已开放</span>
      <span class="tag">{{ film.q ? '心愿实现' : '留下一个未竟的心愿' }}</span>
    </div>
    <div class="row center actions">
      <button class="soft" @click="$emit('film')"><Icon name="film" />回看与换主角</button>
      <button class="soft" :disabled="!forks" @click="$emit('forks')">回到岔路</button>
      <button v-if="adults" class="primary" @click="$emit('family')">家族传承</button>
      <button class="soft" @click="$emit('parallel')">平行人生</button>
      <button class="primary" @click="$emit('cast')">新的一生</button>
      <button class="soft" @click="$emit('title')">标题</button>
    </div>
  </div>
</template>
<style scoped>
.actions {
  flex-wrap: wrap;
}
.actions button {
  padding-inline: 13px;
}
</style>
