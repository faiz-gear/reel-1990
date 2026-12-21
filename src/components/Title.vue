<script setup lang="ts">
import { version } from '../../package.json'
import Icon from './Icon.vue'
import Tools, { type Tools as Toolbar } from './Tools.vue'
defineProps<{ tools: Toolbar; runs: number; resume?: string }>()
defineEmits<{ start: []; resume: []; library: [] }>()
</script>
<template>
  <div class="shade"></div>
  <div class="menuhead">
    <div class="mark">
      <Icon name="projector" :size="26" />时光放映厅 <i></i> 命运的变量　{{ version }}
    </div>
    <Tools :tools="tools" />
  </div>
  <div class="front">
    <div class="kicker"><i></i> 放 映 第 {{ String(runs + 1).padStart(3, '0') }} 场</div>
    <h1>人生重映</h1>
    <div class="year"><i></i>1990<i></i></div>
    <p>这一回，你想怎样度过一生？</p>
    <div class="menu">
      <template v-if="resume">
        <button class="ticket" @click="$emit('resume')">
          <Icon name="play" />继续放映 <small>{{ resume }}</small>
        </button>
        <button class="mainlink" @click="$emit('start')"><Icon name="ticket" />开启新人生</button>
      </template>
      <button v-else class="ticket" @click="$emit('start')">
        <Icon name="play" :size="26" />开始人生 <Icon name="arrow-right" />
      </button>
      <button class="mainlink" @click="$emit('library')">
        <Icon name="film" />人生片库 <span>{{ String(runs).padStart(2, '0') }}</span>
      </button>
      <button class="mainlink" @click="tools.saves()"><Icon name="archive" />我的存档</button>
    </div>
  </div>
  <div class="footnote">
    <span>一九九〇　/　中国大陆</span
    ><span><Icon name="film" :size="17" /> 35 mm　 ·　彩色　　有声</span>
  </div>
</template>
