import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
import assets from './assets.mjs'
import { gameFile } from './release.mts'

export default defineConfig({
  plugins: [vue(), assets, viteSingleFile({ outputFileName: gameFile })],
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
