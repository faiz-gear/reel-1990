import type { SaveStatus } from '../core/saves'
import { createApp, type App, type Component } from 'vue'
import { createPinia, defineStore } from 'pinia'

export const useProjection = defineStore('projection', {
  state: () => ({
    preferences: {
      motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
      large: false,
      contrast: false,
      volume: 65,
      tags: false,
      auto: false,
      jobReady: true,
    },
    stage: { folded: false, lensOpen: false },
    autoCount: '',
    readTime: '下一幕',
    sound: false,
    saveStatus: 'reading' as SaveStatus,
  }),
})

// The frame, dialog and persistent save indicator have independent lifetimes.
export function createViews() {
  const pinia = createPinia()
  const projection = useProjection(pinia)
  const roots = new Map<Element, App>()
  function mount(selector: string, component: Component, props: Record<string, unknown>) {
    const host = document.querySelector(selector)
    if (!host) throw new Error('找不到组件容器 ' + selector)
    roots.get(host)?.unmount()
    const app = createApp(component, props).use(pinia)
    roots.set(host, app)
    app.mount(host)
  }
  function release(selector: string) {
    const parent = document.querySelector(selector)
    for (const [host, app] of roots)
      if (parent?.contains(host)) {
        app.unmount()
        roots.delete(host)
      }
  }
  return { mount, release, projection }
}
