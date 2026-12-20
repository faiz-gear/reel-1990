import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
import assets from './assets.mjs'

export default defineConfig({
  plugins: [vue(), assets, viteSingleFile({ outputFileName: '人生重映1990-v4.0.html' })],
  build: { outDir: 'outputs', emptyOutDir: false, modulePreload: false },
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/core/**/*.{ts,mts,js,mjs}'],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: { lines: 80, branches: 80 },
    },
  },
})
