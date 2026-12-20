<script setup lang="ts">
import { ART } from '../art.ts'
import type { Component } from 'vue'
import Icon from './Icon.vue'
defineProps<{
  title: string
  art: string
  size: string
  body: Component
  properties: Record<string, unknown>
  back?: (() => void) | null
}>()
defineEmits<{ close: []; interrupt: [] }>()
</script>
<template>
  <div class="scrim" @pointerdown.self="$emit('close')">
    <section role="dialog" aria-modal="true" :aria-label="title" class="sheet" :class="size">
      <header>
        <h2>
          <img
            class="obj"
            width="56"
            height="56"
            draggable="false"
            :src="ART['obj_' + art]"
            alt=""
          />{{ title }}
        </h2>
        <div class="row">
          <button v-if="back" class="link" @click="back()">
            <Icon name="arrow-left" :size="17" /> 返回
          </button>
          <button class="icon" aria-label="关闭" title="关闭" @click="$emit('close')">
            <Icon name="x" />
          </button>
        </div>
      </header>
      <article @wheel="$emit('interrupt')"><component :is="body" v-bind="properties" /></article>
    </section>
  </div>
</template>
