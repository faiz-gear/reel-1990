<script setup lang="ts">
import { reactive, toRaw } from 'vue'
import Icon from './Icon.vue'
import type { Hero } from '../core/model'
import type { Rules } from './Rules.vue'
import { ART } from 'virtual:reel-assets'

type Draft = Hero & Rules & { choice: number; memory: number }
interface Origin {
  id: number
  title: string
  place: string
  work: string
  story: string
  family: number
  industry: string
  art: string
  surname: string
}
const props = defineProps<{
  initial: Draft
  xp: number
  families: Origin[]
  gifts: string[][]
  quests: string[][]
  times: number[]
  relics: string[]
  slots: string[]
  dangers: string[]
  edit: (settings: Rules, save: (rules: Rules) => void) => void
}>()
defineEmits<{ back: []; begin: [draft: Draft] }>()
const d = reactive({ ...props.initial })
const memories = [
  '',
  '旧照留住朋友',
  '旧账本提示市场',
  '旧车票解锁见闻',
  '家人更信任你',
  '求职准备更充分',
  '更亲近同桌',
  '写作基础提高',
]
function changeRules() {
  const { danger, free, approach, challenge } = d
  props.edit({ danger, free, approach, challenge }, (rules) => Object.assign(d, rules))
}
function choose(family: Origin) {
  d.o = family.id
  d.name = family.surname + d.name.slice(1)
}
function randomize() {
  const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
  const family = pick(props.families)
  choose(family)
  d.f = Math.round(Math.random())
  d.name = family.surname + pick(['言', '远', '晓梦', '川', '青', '小雨'])
  d.gift = Math.floor(Math.random() * props.gifts.length)
}
</script>
<template>
  <div class="castbox">
    <div class="row spread">
      <button class="link" @click="$emit('back')"><Icon name="arrow-left" />返回</button>
      <div class="eyebrow">选角室　/　第一代 · 1990</div>
      <button class="primary" @click="changeRules">
        {{ dangers[d.danger] }} · {{ d.free ? '自由人生' : '命运人生' }}　更改规则
      </button>
      <span class="tag">人生阅历　{{ xp }}</span>
    </div>
    <h2>{{ d.from ? '换个主角，重读旧事' : '这一回，在哪里出生？' }}</h2>
    <div class="row center subt">
      一九九〇年　 ·　
      {{
        d.from
          ? '沿着 ' + d.from.name + ' 身边人的足迹，重新开始'
          : '从三张底片里选一张，开始你的一生。'
      }}
    </div>
    <div class="families">
      <button
        v-for="family in families"
        :key="family.id"
        class="family"
        :class="{ chosen: d.o === family.id }"
        :aria-pressed="d.o === family.id"
        @click="choose(family)"
      >
        <div class="print" :style="{ backgroundImage: 'url(' + ART[family.art] + ')' }">
          <span><Icon name="map-pin" :size="16" />{{ family.place }}</span
          ><b v-if="d.o === family.id"><Icon name="check" /></b>
        </div>
        <section>
          <h3>{{ family.title }}</h3>
          <small>{{ family.work }}</small>
          <p>{{ family.story }}</p>
          <div class="row">
            <span class="tag"
              >家底 {{ '●'.repeat(family.family) + '○'.repeat(5 - family.family) }}</span
            ><span class="tag">{{ family.industry }}启蒙</span>
          </div>
        </section>
      </button>
    </div>
    <div class="castforms">
      <label>姓名<input id="nickname" v-model="d.name" maxlength="8" @keydown.enter.stop /></label>
      <label
        >角色<select id="f" v-model.number="d.f">
          <option value="0">男孩</option>
          <option value="1">女孩</option>
        </select></label
      >
      <label
        >天赋<select id="gift" v-model.number="d.gift">
          <option v-for="(g, i) in gifts" :key="i" :value="i">{{ g[0] }}</option>
        </select></label
      >
      <label
        >人生心愿<select id="quest" v-model.number="d.quest">
          <option v-for="(q, i) in quests" :key="i" :value="i">{{ q[0] }}</option>
        </select></label
      >
      <label
        >开局<select id="begin" v-model.number="d.begin">
          <option v-for="age in times" :key="age" :value="age">{{ age }} 岁</option>
        </select></label
      >
      <label v-if="xp"
        >记忆碎片<select id="memory" v-model.number="d.memory">
          <option v-for="(text, i) in relics" :key="i" :value="i">{{ text }}</option>
        </select></label
      >
      <label
        >存档<select id="choice" v-model.number="d.choice">
          <option v-for="(text, i) in slots" :key="i" :value="i + 1">{{ text }}</option>
        </select></label
      >
    </div>
    <div id="talent" class="hint">
      <Icon name="sparkles" :size="18" /> {{ gifts[d.gift][1] }}　·　<Icon name="flag" :size="17" />
      {{ quests[d.quest][1] }} {{ memories[d.memory] }}
    </div>
    <div class="row spread castfoot">
      <div>
        <div class="row">
          <button
            v-for="(label, i) in ['经典年代', '平行人生']"
            :key="label"
            :class="d.mode === i ? 'primary' : 'soft'"
            @click="d.mode = i"
          >
            {{ label }}
          </button>
          <button v-if="!d.from" class="link" @click="randomize">
            <Icon name="dices" :size="16" />随机出生
          </button>
        </div>
        <small
          >{{
            d.mode ? '产业与投资走势每一局都可能不同。' : '按年代设定发展机会，经济数值为模拟值。'
          }}{{ xp ? '' : '　可调整危险程度和生活节奏。' }}</small
        >
      </div>
      <button class="ticket" @click="$emit('begin', { ...toRaw(d) })">
        放映这一生 <Icon name="play" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.castforms:has(#memory) {
  grid-template-columns: 1.1fr 0.7fr 1fr 1.3fr 0.65fr 1fr 1fr;
}
.castforms label {
  min-width: 0;
}
</style>
