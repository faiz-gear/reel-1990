<script setup lang="ts">
import { computed, ref } from 'vue'
import { ART } from 'virtual:reel-assets'
import { useProjection } from './mount'
import Icon from './Icon.vue'
import CareerTabs from './CareerTabs.vue'
import { yuan } from './money'
import type { Life, Snapshot } from '../core/model'
import type { careerView, CareerOperation } from '../core/career'
type Career = NonNullable<ReturnType<typeof careerView>>
const props = defineProps<{
  g: Snapshot<Life>
  career: Career
  view: string
  degree?: number
  tracks: [string, number, number, number, string, string, string, string][]
}>()
const emit = defineEmits<{
  action: [operation: CareerOperation, title?: string, details?: string]
  open: [view: string]
  exam: [index: number]
  major: [index: number]
  specialize: [index: number]
}>()
const { g, career: c, tracks } = props
const { preferences } = useProjection()
const focus = ref(g.focus === 6 && props.degree ? 4 : g.focus)
const selected = computed(() => c.offers[focus.value])
const p = c.promotion
const current = c.offers[g.job]
const priority = (o: Career['offers'][number]) =>
  o.current ? -1 : o.ok ? (o.index === g.focus ? 5 : o.points ? 4 : 2) : o.missing.length ? 0 : 1
const offers = computed(() =>
  c.offers
    .filter((o) => !preferences.jobReady || c.enrolled || o.ok)
    .sort((a, b) => priority(b) - priority(a) || g.skills[b.index] - g.skills[a.index]),
)
function reason(o: Career['offers'][number]) {
  if (o.current) return '当前职位 · ' + c.title
  if (o.ok)
    return o.points
      ? '技能匹配 · ' + Math.floor(g.skills[o.index]) + ' 点'
      : '基础岗位 · 可从零学起'
  return [...o.missing, ...(o.needsTest ? ['待通过' + o.test] : [])].join(' · ')
}
</script>
<template>
  <template v-if="degree">
    <p>
      你将就读{{
        degree === 2 ? '四年制本科' : '专科'
      }}。在校期间每月有专业课，毕业后转练别的专长也会保留学历。临床医学需单独报考。
    </p>
    <div class="majorList">
      <button
        v-for="j in c.offers.filter((x) => x.index !== 6)"
        :key="j.index"
        :class="focus === j.index ? 'primary' : 'soft'"
        @click="focus = j.index"
      >
        <img class="obj" :src="ART['obj_' + j.icon]" width="38" height="38" alt="" />{{ j.name }}
      </button>
    </div>
    <div class="row spread">
      <small>毕业方向　{{ selected.name }} · {{ selected.titles.split('|')[0] }}</small>
      <button class="primary confirmMajor" @click="emit('major', focus)">
        确认就读 · {{ selected.name }}
      </button>
    </div>
  </template>
  <template v-else-if="g.a < 18">
    <div class="ambition">
      <div class="fieldGrid">
        <button
          v-for="j in c.offers"
          :key="j.index"
          :class="{ active: focus === j.index }"
          @click="focus = j.index"
        >
          <img class="obj" :src="ART['obj_' + j.icon]" width="40" height="40" alt="" />{{ j.name }}
        </button>
      </div>
      <div class="wish">
        <div class="row spread">
          <span class="tag green">职业想象 · {{ selected.name }}</span
          ><span class="tag">{{
            ['从实践入行', '专科起步', '本科起步', '医学专业'][selected.degree]
          }}</span>
        </div>
        <img class="obj" :src="ART['obj_' + selected.icon]" width="104" height="104" alt="" />
        <h3>假如我成为{{ selected.titles.split('|').at(-1) }}</h3>
        <p>{{ selected.assignment }}。</p>
        <small
          >{{
            focus === 6
              ? '18 岁报考临床医学，学满五年。'
              : selected.test
                ? '须通过' + selected.test + '。'
                : ''
          }}{{
            selected.basePoints
              ? ' 对口入门需 ' + selected.basePoints + ' 点技能。'
              : ' 可从基础岗学起。'
          }}</small
        >
        <div class="ladder">
          <span v-for="(title, i) in selected.titles.split('|')" :key="title"
            ><b>0{{ i + 1 }}</b
            >{{ title }}</span
          >
        </div>
        <button
          :disabled="focus === g.focus"
          :class="focus === g.focus ? 'soft wide' : 'primary wide'"
          @click="emit('specialize', focus)"
        >
          {{ focus === g.focus ? '正在练习' : '选择专长' }} · {{ selected.name }}
        </button>
      </div>
    </div>
    <small>在生活计划里留时间练习专长。满 18 岁后，回到这里求职或创业。</small>
  </template>
  <template v-else>
    <CareerTabs :view @open="emit('open', $event)" />
    <template v-if="view === 'projects'">
      <div class="note">
        当前方向 · {{ tracks[g.track]?.[0] || '待选择' }}　／　关注者
        {{ g.fans.toLocaleString('en-US') }}
        <p>保留原职并开展专业项目。完成四个阶段获得新身份，往后可持续接单。每次尝试花 15 精力。</p>
      </div>
      <div v-for="([name, id, points, education, ...steps], i) in tracks" :key="name" class="item">
        <div class="fill">
          <b>{{ name }}　·　{{ g.habits[i] >= 4 ? '已掌握' : (g.habits[i] || 0) + '/4' }}</b>
          <small
            >{{ points ? c.offers[id].name + ' ' + points : '随时参与'
            }}{{ ['', ' · 专科起', ' · 本科起'][education] }}　{{ steps.join(' → ') }}</small
          >
        </div>
        <button
          class="primary"
          :disabled="
            g.skills[id] < points ||
            g.energy < 15 ||
            g.edu < education ||
            (!!education && c.enrolled)
          "
          @click="emit('action', { type: 'project', index: i })"
        >
          {{ steps[(g.habits[i] || 0) % 4] }}
        </button>
      </div>
    </template>
    <template v-else>
      <div v-if="current && !g.retired" class="note">
        <h3>{{ c.title }}　{{ yuan(c.wage) }} / 月</h3>
        <p v-if="p">
          下一级 {{ current.titles.split('|')[g.level + 1] }}　经验 {{ g.xp }}/{{ p.xp }} ·
          {{ current.name }} {{ Math.floor(g.skills[g.job]) }}/{{ p.skill }}
        </p>
        <p v-else>已达到最高职级</p>
        <div class="row">
          <button
            v-if="p"
            class="primary"
            :disabled="!p.ready"
            @click="emit('action', { type: 'promote' })"
          >
            申请晋升
          </button>
          <button class="soft" :disabled="g.energy < 25" @click="emit('action', { type: 'work' })">
            接受委托
          </button>
          <button
            class="link"
            @click="
              emit(
                'action',
                { type: 'job', index: -1 },
                '要离开现在的岗位吗？',
                '收入中断，换行业会从新岗位起步。',
              )
            "
          >
            离职
          </button>
        </div>
        <small>{{ current.assignment }} · 委托耗时 25 精力</small>
      </div>
      <button
        v-if="g.a >= 60 && !g.retired"
        class="soft"
        @click="emit('action', { type: 'retire' })"
      >
        选择退休
      </button>
      <p>
        {{
          c.enrolled
            ? '你正在深造，预计 ' + (g.born + g.grad) + ' 年毕业。'
            : g.retired
              ? '重返职场会中断退休收入。'
              : '转行后从第一职级起步，已掌握的技能保留。每月工作安排少于 25 份，工资按兼职计算。'
        }}
      </p>
      <div class="recordLine">
        <Icon name="book-open" :size="18" />　{{ c.degree
        }}{{ c.enrolled ? '（在读）' : '' }}　·　当前专长　{{ c.offers[g.focus].name }}
        {{ Math.floor(g.skills[g.focus]) }} 点
      </div>
      <div class="row spread jobintro">
        <b><Icon name="briefcase-business" :size="20" />　行业机会</b>
        <label v-if="!c.enrolled"
          ><input id="hirable" v-model="preferences.jobReady" type="checkbox" /> 只看可入职</label
        >
      </div>
      <div class="listing">
        <div
          v-for="o in offers"
          :key="o.index"
          class="item"
          :data-post="o.index"
          :data-ready="o.ok"
        >
          <img class="obj" :src="ART['obj_' + o.icon]" width="46" height="46" alt="" />
          <div class="fill">
            <b>{{ o.name }} · {{ o.titles.split('|')[0] }}</b
            ><small>{{ o.titles.split('|').slice(1).join(' → ') }}</small>
            <small :class="o.ok ? 'qualified' : 'requires'">{{ reason(o) }}</small>
          </div>
          <div v-if="o.ok || o.current" class="moneyLead">
            <small>{{ o.current ? '在职月薪' : '起薪 / 月' }}</small><b>{{ yuan(o.salary) }}</b>
          </div>
          <button
            v-if="o.ok"
            class="soft joinJob"
            @click="emit('action', { type: 'job', index: o.index })"
          >
            入职
          </button>
          <button
            v-else-if="!o.current && o.needsTest && !o.missing.length"
            class="soft examJob"
            :disabled="g.energy < 20"
            @click="emit('exam', o.index)"
          >
            参加考核
          </button>
          <button v-else class="soft" disabled>{{ o.current ? '在职' : '未达标' }}</button>
        </div>
      </div>
      <p v-if="!offers.length" id="emptyJobs">没有新的可入职岗位。取消勾选查看转行条件。</p>
      <small
        >专长可在计划中切换，毕业专业会保留。教育、财会可跨专业进修至 60 点再考核，临床岗位须走 18
        岁的医学路线。考核每次需要 20 精力，仅为游戏模拟。</small
      >
    </template></template
  >
</template>
