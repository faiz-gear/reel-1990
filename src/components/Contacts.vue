<script setup lang="ts">
import { computed, ref } from 'vue'
import Portrait from './Portrait.vue'
import type { Person, Snapshot } from '../core/model'
type Contact = Snapshot<Person> & { model: number; label: string; closeness: number }
const props = defineProps<{ people: Contact[]; spouse: number; tab: number; count: number }>()
const emit = defineEmits<{ profile: [id: number]; family: []; mail: []; tab: [index: number] }>()
const tab = ref(props.tab)
const search = ref('')
function switchTab(i: number) {
  tab.value = i
  emit('tab', i)
}
const groups = ['常联系', '家人', '朋友与同行', '全部相识']
const shown = computed(() =>
  props.people.filter((p) => {
    const family = p.id < 2 || p.id === props.spouse || p.kid || p.relative
    const include =
      tab.value === 0
        ? family || p.id < 10 || p.mem.length || p.star
        : tab.value === 1
          ? family
          : tab.value === 2
            ? p.id > 1 && p.id < 30
            : !p.gone
    return (
      include &&
      [p.name, p.role, p.town, p.career, p.label].some((t) =>
        t.toLowerCase().includes(search.value.trim().toLowerCase()),
      )
    )
  }),
)
</script>
<template>
  <div class="row spread familyTop">
    <button class="primary" @click="$emit('family')">家庭与传承</button>
    <button class="soft" @click="$emit('mail')">近况与来信 {{ count || '' }}</button>
  </div>
  <div class="tabs">
    <button
      v-for="(name, i) in groups"
      :key="name"
      :class="{ on: tab === i }"
      @click="switchTab(i)"
    >
      {{ name }}
    </button>
  </div>
  <div class="row spread contacts">
    <b
      >通讯录　<span class="matches">{{ shown.length }} 人</span></b
    >
    <div class="row">
      <input
        id="addressFind"
        v-model="search"
        type="search"
        aria-label="查找亲友"
        placeholder="姓名、关系、城市或职业"
      />
    </div>
  </div>
  <div v-if="!shown.length" class="noneYet">这里还没有符合条件的人。</div>
  <div class="grid2 address">
    <button v-for="p in shown" :key="p.id" class="option" @click="$emit('profile', p.id)">
      <Portrait :model="p.model" :size="57" />
      <div class="fill">
        <b>{{ p.star ? '★ ' : '' }}{{ p.name }}　{{ p.role }}</b
        ><small>{{ p.town }} · {{ p.career }}</small>
        <div class="bar"><i :style="{ width: p.closeness + '%' }"></i></div>
      </div>
      <span class="tag">{{ p.label }}</span>
    </button>
  </div>
</template>
