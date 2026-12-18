<script setup lang="ts">
import type { Life, Mail, Snapshot } from '../core/model'
import { ART } from 'virtual:reel-assets'
import Portrait from './Portrait.vue'
const { g } = defineProps<{
  g: Snapshot<Life>
  info: Record<string, [string, string, number]>
  models: number[]
  stamp: number
}>()
defineEmits<{ profile: [id: number]; reply: [mail: Mail]; archive: [] }>()
const date = (at: number) => Math.floor(at / 12) + ' 年 ' + ((at % 12) + 1) + ' 月'
const tasks = g.agenda.flatMap((q) => {
  if ('returning' in q && q.returning && q.story)
    return [{ title: '暂缓决定 · ' + q.story.t, at: q.at }]
  if ('type' in q && q.type === 'repay' && q.id != null)
    return [{ title: '借款到期 · ' + g.people[q.id].name, at: q.at }]
  return []
})
const mail = g.mail.slice().sort((a, b) => a.due - b.due)
</script>
<template>
  <div class="mailIntro">
    <img class="obj" width="85" height="85" draggable="false" :src="ART.obj_letter" alt="" />
    <section>
      <b>{{ mail.length }} 封待回应</b
      ><small>关闭后保留。到期会提醒，继续推进到下个月可能错过。星标联系人优先提醒。</small>
    </section>
  </div>
  <div v-for="m in mail" :key="[m.at, m.type, m.id].join()" class="envelope">
    <Portrait :model="models[m.id]" :size="64" />
    <div class="fill">
      <small
        >{{ g.people[m.id].name }}　·　{{ g.people[m.id].role }}　/　{{
          m.due === stamp ? '本月到期' : date(m.due) + '底到期'
        }}</small
      >
      <b>{{ info[m.type][0] }}</b>
      <p>{{ info[m.type][1] }}</p>
    </div>
    <button class="primary" @click="$emit('reply', m)">回复</button>
  </div>
  <div v-for="(text, i) in g.letters" :key="i" class="item">
    <div class="fill">
      <b>{{ text }}</b><small>近况</small>
    </div>
  </div>
  <button v-if="g.letters.length" class="soft" @click="$emit('archive')">将普通近况归档</button>
  <div v-for="(task, i) in tasks" :key="i" class="item">
    <div class="fill">
      <b>{{ task.title }}</b><small>{{ date(task.at) }}</small>
    </div>
  </div>
  <h3 v-if="g.promises.length">待兑现的约定</h3>
  <div v-for="(promise, i) in g.promises" :key="i" class="item">
    <div class="fill">
      <b>{{ g.people[promise.id].name }}</b><small>约好 {{ date(promise.at) }}再见</small>
    </div>
  </div>
  <h3>往来记录</h3>
  <div v-for="(m, i) in g.archive" :key="i" class="item">
    <div class="fill">
      <b>{{ m.name }}　{{ m.title }}</b
      ><small>{{ m.date }}　{{ m.text }}</small>
    </div>
    <button v-if="m.id != null" class="soft" @click="$emit('profile', m.id)">小传</button>
  </div>
  <p v-if="!g.archive.length">这里会留下你的回应与错过的邀约。</p>
</template>
