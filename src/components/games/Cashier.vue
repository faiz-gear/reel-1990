<script setup lang="ts">
import { shuffle } from './shuffle.ts'
defineEmits<{ finish: [won: boolean] }>()
const price = 2 + Math.floor(Math.random() * 7)
const porridge = 2 + Math.floor(Math.random() * 9)
const count = 2 + Math.floor(Math.random() * 3)
const change = 50 - price * count - porridge
const choices = shuffle([change, change - 2, change + 1, change + price])
</script>
<template>
  <p>一位客人买了 {{ count }} 笼包子和一碗粥，递给你 50 元。</p>
  <div class="note quote">包子 ¥{{ price }} / 笼　·　粥 ¥{{ porridge }} / 碗</div>
  <h3>应该找回多少钱？</h3>
  <div class="grid2">
    <button
      v-for="(amount, i) in choices"
      :key="i"
      class="soft gameKey"
      @click="$emit('finish', amount === change)"
    >
      <kbd>{{ i + 1 }}</kbd
      >¥{{ amount }}
    </button>
  </div>
  <p>本次消耗 20 精力。</p>
</template>
