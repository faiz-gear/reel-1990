<script setup lang="ts">
import { ref } from 'vue'
const { age } = defineProps<{ age: number }>()
const emit = defineEmits<{ finish: [won: boolean] }>()
const kind = age < 12 ? 0 : age < 18 ? 1 : 2
const labels = [
  ['叶子', '星星', '花朵', '太阳'],
  ['圆', '三角', '加号', '方块'],
  ['会面', '邮件', '电话', '报表'],
][kind]
const sequence = Array.from({ length: kind + 4 }, () => Math.floor(Math.random() * 4))
const covered = ref(false)
const answer = ref<number[]>([])
function choose(index: number) {
  answer.value.push(index)
  if (answer.value.length === sequence.length)
    emit(
      'finish',
      sequence.every((v, i) => answer.value[i] === v),
    )
}
</script>
<template>
  <p>
    {{ covered ? '按刚才的顺序点选。' : '记住下面的顺序，准备好后盖住卡片。' }} 完成后消耗 20 精力。
  </p>
  <div class="row center">
    <span v-for="(item, i) in sequence" :key="i" class="tag">{{
      covered ? (labels[answer[i]] ?? '？') : labels[item]
    }}</span>
  </div>
  <div class="hr"></div>
  <div v-if="covered" class="grid2">
    <button v-for="(label, i) in labels" :key="i" class="soft gameKey" @click="choose(i)">
      <kbd>{{ i + 1 }}</kbd
      >{{ label }}
    </button>
  </div>
  <button v-else class="primary wide gameSubmit" @click="covered = true">记好了　↵</button>
</template>
