<script setup lang="ts">
import { ART } from '../art.ts'
import Portrait from './Portrait.vue'
import Icon from './Icon.vue'
import type { Snapshot, Life } from '../core/model'
import type { createApplication } from '../core/application'
const { g, view: v } = defineProps<{
  g: Snapshot<Life>
  view: ReturnType<typeof createApplication>['view']
  tab: string
  model: number
}>()
defineEmits<{ open: [name: string]; focus: [index: number] }>()
const tabs = [
  ['self', '人物档案'],
  ['skills', '专业技能'],
  ['clinic', '健康档案'],
  ['controls', '人生安排'],
]
const vitals = [
  ['hp', 'heart'],
  ['joy', 'smile'],
  ['stress', 'activity'],
  ['safe', 'house'],
  ['happy', 'sprout'],
] as const
const roles = [
  v.headline(),
  ...(g.spouse >= 0 ? ['已婚'] : []),
  ...(g.people.some((p) => p.kid) ? ['为人父母'] : []),
  ...(g.biz ? [v.stores[g.biz.kind][0] + '主理人'] : []),
  ...g.medals,
]
function point(i: number, r: number) {
  const angle = (i * Math.PI * 2) / 7
  return [180 + Math.sin(angle) * r, 143 - Math.cos(angle) * r]
}
const shape = (radius?: number) =>
  v.ab.map((x, i) => point(i, radius ?? g[x] * 1.02).join(',')).join(' ')
const skills = v.jobs.map((j, i) => {
  const x = g.skills[i],
    r = v.rank(x)
  return {
    label: j[0],
    rank: r,
    title: i === g.focus ? '主修' : j[6].split('|')[r - 1],
    percent: r === 7 ? 100 : v.clamp(((x - v.ranks[r - 1]) / (v.ranks[r] - v.ranks[r - 1])) * 100),
    note:
      v.R(x) +
      ' 点　' +
      (r === 7 ? '已经精通' : '下一级 ' + j[6].split('|')[r] + ' · 需 ' + v.ranks[r] + ' 点'),
  }
})
</script>
<template>
  <div class="tabs">
    <button
      v-for="[name, label] in tabs"
      :key="name"
      :class="{ on: name === tab }"
      @click="$emit('open', name)"
    >
      {{ label }}
    </button>
  </div>
  <template v-if="tab === 'self'">
    <div class="personal">
      <div class="portrait"><Portrait :model="model" :size="90" /></div>
      <div class="fill">
        <div class="row">
          <h3>{{ g.name }}</h3>
          <span class="tag green">{{ v.headline() }} · {{ g.a }} 岁</span
          ><span class="tag">{{ v.gifts[g.gift][0] }}</span>
        </div>
        <div>{{ v.gifts[g.gift][1] }}</div>
        <small
          >{{ v.origins[g.o][1] }} 出生　·　现居 {{ g.city }}　·　{{
            g.mode ? '平行人生' : '经典年代'
          }}{{ ['', '　·　旧照片', '　·　账本', '　·　车票'][g.memory ?? 0] }}</small
        >
      </div>
      <div class="seal">人生<br />档案</div>
    </div>
    <div class="attributes">
      <svg
        width="364"
        height="287"
        viewBox="0 0 360 280"
        role="img"
        :aria-label="v.ab.map((x) => v.stats[x] + v.R(g[x])).join('，')"
      >
        <polygon
          v-for="(r, i) in [102, 76.5, 51, 25.5]"
          :key="r"
          :points="shape(r)"
          :fill="i % 2 ? '#fff9e8' : '#f6eed7'"
          stroke="#d7c6a0"
        />
        <path
          v-for="(x, i) in v.ab"
          :key="x"
          :d="'M180 143L' + point(i, 102).join(' ')"
          stroke-dasharray="3 4"
          stroke="#b5a585"
        />
        <polygon
          :points="shape()"
          fill="#40a18555"
          stroke="#217969"
          stroke-width="2.5"
          stroke-linejoin="round"
        />
        <g v-for="(x, i) in v.ab" :key="i">
          <circle
            :cx="point(i, g[x] * 1.02)[0]"
            :cy="point(i, g[x] * 1.02)[1]"
            r="4.5"
            fill="#bd602d"
            stroke="#fff6da"
            stroke-width="1.5"
          />
          <text
            :x="point(i, 129)[0]"
            :y="point(i, 129)[1] + 6"
            font-size="16"
            fill="#243d33"
            text-anchor="middle"
            font-weight="600"
          >
            {{ v.stats[x] }}
            <tspan fill="#a74723">{{ v.R(g[x]) }}</tspan>
          </text>
        </g>
      </svg>
      <div class="fill">
        <div v-for="[x, icon] in vitals" :key="x" class="stat">
          <Icon :name="icon" :size="18" /><b>{{ v.stats[x] }}</b>
          <div class="bar" :class="{ bad: x === 'stress' }">
            <i :style="{ width: v.clamp(g[x]) + '%' }"></i>
          </div>
          <strong>{{ v.R(g[x]) }}</strong>
        </div>
        <div class="trio">
          <span
            >功课 <b>{{ v.R(g.score) }}</b></span
          ><span
            >口碑 <b>{{ g.rep }}</b></span
          ><span
            >专长 <b>{{ v.industry(g.focus) }}</b></span
          >
        </div>
      </div>
    </div>
    <div class="note mission">
      <img
        class="obj"
        width="60"
        height="60"
        :src="ART['obj_' + (g.questDone ? 'gift' : 'sprout')]"
        alt=""
      />
      <div>
        <b>心愿 · {{ v.challenges[g.quest][0] }}{{ g.questDone ? '　✓ 已完成' : '' }}</b>
        <p>{{ v.challenges[g.quest][1] }}</p>
      </div>
    </div>
    <h3>性格与身份</h3>
    <div class="wrap">
      <span v-for="(role, i) in roles" :key="i" class="tag">{{ role }}</span>
    </div>
  </template>
  <template v-else>
    <p>点击任意方向设为当前专长。专业经验越高，越有机会胜任高级职位。当前专长每月随计划练习。</p>
    <div class="grid2">
      <button
        v-for="(skill, i) in skills"
        :key="i"
        class="tile"
        :class="{ selected: i === g.focus }"
        @click="$emit('focus', i)"
      >
        <div class="row spread">
          <b>{{ skill.label }} Lv.{{ skill.rank }}</b
          ><span class="tag">{{ skill.title }}</span>
        </div>
        <div class="bar"><i :style="{ width: skill.percent + '%' }"></i></div>
        <small>{{ skill.note }}</small>
      </button>
    </div>
  </template>
</template>
