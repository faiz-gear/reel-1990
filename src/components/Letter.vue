<script setup lang="ts">
import type { Person, Result, Snapshot } from '../core/model'
import Portrait from './Portrait.vue'
import Icon from './Icon.vue'
defineProps<{
  person: Snapshot<Person>
  model: number
  bond: string
  letter?: { text: string; choices: { label: string; reason: string; hint: string }[] }
  result?: Snapshot<Result>
}>()
defineEmits<{ profile: []; reply: [index: number]; inbox: []; close: [] }>()
function tone(text: string) {
  return (/压力|负债/.test(text) ? text.includes('+') : text.includes('−')) ? 'minusTag' : 'green'
}
</script>
<template>
  <template v-if="letter">
    <div class="mailIntro">
      <Portrait :model="model" :size="70" />
      <section>
        <b>{{ person.name }} · {{ bond }}</b
        ><small
          >{{ person.person }}　信任 {{ Math.round(person.trust) }}　人情
          {{ person.favors > 0 ? '+' : '' }}{{ person.favors }}</small
        >
      </section>
      <button class="soft" @click="$emit('profile')">查看关系</button>
    </div>
    <p class="salute">“{{ letter.text }}”</p>
    <div class="opts">
      <button
        v-for="(choice, i) in letter.choices"
        :key="i"
        class="option gameKey"
        :disabled="!!choice.reason"
        @click="$emit('reply', i)"
      >
        <span class="index">{{ i + 1 }}</span>
        <div class="fill">
          <b>{{ choice.label }}</b><small>{{ choice.reason || choice.hint }}</small>
        </div>
        <Icon name="chevron-right" />
      </button>
    </div>
  </template>
  <template v-else-if="result">
    <div class="note">
      <b>{{ result.t }}</b>
      <p>{{ result.b }}</p>
    </div>
    <div class="wrap">
      <span v-for="(text, i) in result.fx" :key="i" class="tag" :class="tone(text)">{{
        text
      }}</span>
    </div>
    <details v-if="result.why?.length" class="why">
      <summary>{{ result.grade || '后续' }} · 查看原因与线索</summary>
      <p>{{ result.why.join('。') }}。</p>
    </details>
    <div class="hr"></div>
    <div class="row">
      <button class="primary" @click="$emit('close')">回到生活</button>
      <button class="soft" @click="$emit('inbox')">查看往来</button>
      <button class="soft" @click="$emit('profile')">人物小传</button>
    </div>
  </template>
</template>
