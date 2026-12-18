<script setup lang="ts">
import { ART } from 'virtual:reel-assets'
import type { Film } from '../core/backup'
import type { Snapshot } from '../core/model'

const props = defineProps<{
  film: Snapshot<Film>
  net: string
  peak: string
  models: number[]
  cast: number[]
}>()
defineEmits<{ cast: [index: number] }>()
const summary = props.film.summary
const sections = [
  ['重要的决定', summary.choices.map((a) => a.filter(Boolean).join(' · '))],
  ['留下记忆的人', summary.people],
  ['因你而改变的人', summary.given],
  ['错过的约定', summary.missed],
] as const
</script>
<template>
  <h3>{{ film.born }} — {{ film.year }} · {{ film.age }} 岁</h3>
  <p>
    {{ film.cause || '岁月落幕' }}。这一生现金最多时有 {{ peak }}。
    <template v-if="summary.people.length"
      >你记得最深的，是和{{ summary.people[0].split(' · ')[0] }}的那些事。</template
    >
    <template v-if="summary.wins + summary.losses"
      >面对有风险的选择，你有 {{ summary.wins }} 次如愿，{{ summary.losses }} 次受挫。</template
    >
    <template v-if="summary.styles.length"
      >一路上积累了「{{ summary.styles.slice(-3).join('」「') }}」等印记。</template
    >
  </p>
  <template v-for="[title, lines] in sections" :key="title">
    <details v-if="lines.length" class="why">
      <summary>{{ title }}</summary>
      <p v-for="(line, j) in lines" :key="j">{{ line }}</p>
    </details>
  </template>
  <div class="wrap">
    <span v-for="result in film.results" :key="result" class="tag">{{ result }}</span>
  </div>
  <p>片尾净资产 {{ net }} · {{ film.job }} · {{ film.q ? '心愿实现' : '此生还有未竟之事' }}</p>
  <h3>从身边人的视角重映</h3>
  <div class="wrap">
    <button v-for="(p, i) in film.cast" :key="p.id" class="soft" @click="$emit('cast', i)">
      <span class="avatar" :style="{ '--head': 'url(' + ART['cast' + cast[i]] + ')' }"></span>
      {{ p.name }}
    </button>
  </div>
  <div class="hr"></div>
  <div v-for="(entry, i) in film.log" :key="i" class="lineLog">
    <div class="logPhoto" :style="{ backgroundImage: 'url(' + ART[entry.pic] + ')' }">
      <i
        class="recollection"
        :style="{ backgroundImage: 'url(' + ART['cast' + models[i]] + ')' }"
      ></i>
    </div>
    <div>
      <small>{{ entry.d }}</small><b>{{ entry.t }}</b>
      <p>{{ entry.b }}</p>
    </div>
  </div>
</template>
<style scoped>
.avatar {
  width: 40px;
  height: 40px;
  --crop: 129%;
  --cut: 13%;
}
</style>
