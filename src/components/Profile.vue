<script setup lang="ts">
import type { Person, Snapshot } from '../core/model'
import type { RelationshipAction, relationshipMenu } from '../core/relationships'
import Portrait from './Portrait.vue'

const props = defineProps<{
  p: Snapshot<Person>
  age: number
  born: number
  model: number
  label: string
  specialty: string
  energy: number
  shared: boolean
  married: boolean
  partner: boolean
  actions: ReturnType<typeof relationshipMenu>
  friend?: string
  money: (n: number) => string
  line: (s: string) => string
}>()
defineEmits<{ action: [action: RelationshipAction]; visit: [id: number]; family: [] }>()
const stats = [
  ['bond', '亲密'],
  ['trust', '信任'],
  ['respect', '尊重'],
] as const
const memories: { year: number; text: string; count: number }[] = []
for (const [age, story] of props.p.mem.slice().reverse()) {
  const text = props.line(story),
    year = props.born + age
  const old = memories.find((n) => n.text === text && n.year === year)
  if (old) old.count++
  else memories.push({ text, year, count: 1 })
}
const interactions = props.actions.menu.filter((m) => m.action !== 'star' && m.action !== 'budget')
</script>
<template>
  <div class="personal">
    <div class="portrait"><Portrait :model="model" :size="90" /></div>
    <div class="fill">
      <h3>{{ p.name }} · {{ p.role }}</h3>
      <small
        >{{ p.town }}　{{ p.career }}　{{ p.gone ? '享年 ' + p.end : age + ' 岁' }}　{{
          p.person
        }}</small
      >
    </div>
    <span class="tag">{{ label }}</span>
  </div>
  <div class="sentiments">
    <div v-for="[key, title] in stats" :key="key" class="row">
      {{ title }}
      <div class="bar"><i :style="{ width: p[key] + '%' }"></i></div>
      <b>{{ Math.round(p[key]) }}</b>
    </div>
  </div>
  <div class="row spread">
    <small
      >人情 {{ p.favors > 0 ? '+' : '' }}{{ p.favors || 0 }} · 分歧 {{ p.clash || 0 }} · 健康
      {{ Math.round(p.vital ?? 80) }} {{ p.loan ? ' · 待还 ' + money(p.loan) : '' }}</small
    >
    <button
      v-if="!p.gone"
      :aria-pressed="!!p.star"
      :class="p.star ? 'primary' : 'soft'"
      @click="$emit('action', 'star')"
    >
      {{ p.star ? '★ 星标' : '设为星标' }}
    </button>
  </div>
  <div v-if="p.link != null" class="item">
    <div class="fill">
      <b>共同认识 · {{ friend }}</b>
    </div>
    <button class="soft" @click="$emit('visit', p.link)">拜访</button>
  </div>
  <div v-if="p.kid" class="item">
    <div class="fill">
      <b>成长足迹</b
      ><small
        >兴趣 {{ specialty }} · 学习 {{ Math.round(p.study) }} · 储蓄 {{ money(p.savings)
        }}{{ p.desc ? ' · 已有孩子' : '' }}</small
      >
    </div>
  </div>
  <div v-if="married" class="item">
    <div class="fill">
      <b>家庭财务</b><small>{{ shared ? '离婚时分配婚后新增现金' : '各自管理现金' }}</small>
    </div>
    <button class="soft" @click="$emit('action', 'budget')">调整</button>
  </div>
  <div class="note">
    <b>{{ p.gone ? '生前的心愿' : '心里一直想' }} · {{ p.dream }}</b>
    <p v-if="p.echo">在上一场人生里，我们也有过交集。</p>
    <p v-else-if="p.kid">
      很喜欢{{ specialty }}，{{ p.guided ? '记得你当年的鼓励。' : '有自己想试的方向。' }}
    </p>
    <p v-else-if="p.gone">翻开旧时的记忆。</p>
    <p v-else-if="memories.length">“你还记得吗？那年，{{ memories[0].text }}。”</p>
    <p v-else>“有空就坐下来，陪我说说话吧。”</p>
  </div>
  <template v-if="!p.gone">
    <h3>一起做点什么　·　剩余精力 {{ energy }}</h3>
    <div class="wrap">
      <button
        v-for="entry in interactions"
        :key="entry.action"
        :class="
          entry.action === 'leave'
            ? 'link'
            : ['chat', 'walk', 'learn'].includes(entry.action)
              ? 'soft'
              : 'primary'
        "
        :disabled="energy < entry.energy"
        @click="$emit('action', entry.action)"
      >
        {{ entry.title }}
      </button>
      <button v-if="married" class="soft" @click="$emit('family')">共同抚育与传承</button>
    </div>
    <small
      >数字为精力消耗。{{
        actions.romance
          ? p.single || partner || married
            ? '感情需要共同回忆、信任和彼此合拍。'
            : '对方已有伴侣。'
          : ''
      }}</small
    >
  </template>
  <div class="hr"></div>
  <h3>共同记忆</h3>
  <div v-for="(entry, i) in memories" :key="i" class="mem">
    <b>{{ entry.year }}</b> {{ entry.text }}
    <span v-if="entry.count > 1" class="tag">{{ entry.count }} 次</span>
  </div>
  <p v-if="!memories.length">这页相册还是空的。</p>
</template>
