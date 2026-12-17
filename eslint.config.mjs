import js from '@eslint/js'
import ts from 'typescript-eslint'
import vue from 'eslint-plugin-vue'
export default [
  {
    files: ['**/*.js'],
    rules: { 'no-unreachable': 'error', 'no-duplicate-case': 'error', 'no-fallthrough': 'error' },
  },
  ...[js.configs.recommended, ...ts.configs.recommended].map((config) => ({
    ...config,
    files: ['**/*.ts', '**/*.vue'],
  })),
  ...vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: ts.parser } },
    rules: { 'vue/multi-word-component-names': 'off' },
  },
]
