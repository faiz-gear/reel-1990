import globals from 'globals'
import js from '@eslint/js'
import ts from 'typescript-eslint'
import vue from 'eslint-plugin-vue'
// The domain uses structuredClone in both Node and the browser. Platform I/O stays in adapters.
const domain = ['src/{core,content}/**/*.{ts,mts,js,mjs}']
const platform = [
  ...Object.keys(globals.browser).filter((key) => key !== 'structuredClone'),
  'globalThis',
  'global',
  'process',
  'require',
]
export default [
  {
    files: ['**/*.js'],
    ...js.configs.recommended,
    languageOptions: { globals: globals.browser },
    rules: {
      ...js.configs.recommended.rules,
      'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true }],
    },
  },
  ...[js.configs.recommended, ...ts.configs.recommended].map((config) => ({
    ...config,
    files: ['**/*.ts', '**/*.mts', '**/*.vue'],
  })),
  ...vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: ts.parser } },
    rules: { 'vue/multi-word-component-names': 'off', 'no-irregular-whitespace': 'off' },
  },
  {
    files: domain,
    rules: {
      'no-restricted-globals': ['error', ...platform, 'Date'],
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: '请使用应用注入的随机来源。',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              // Local modules, sibling content/core and Zod only. Reject paths escaping to the UI.
              regex: '^(?!zod$|(?:\\./|\\.\\./(?:core|content)/)(?!.*(?:\\.\\./|\\.vue$)))',
              message: '核心和内容只依赖同层模块、彼此及 Zod。浏览器能力由应用注入。',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ImportExpression, TSImportType, TSImportEqualsDeclaration',
          message: '核心和内容使用可静态检查的 ES 模块导入。',
        },
      ],
    },
  },
  {
    files: ['src/core/application.ts'],
    rules: {
      // Only the composition root supplies time and randomness when the caller omitted them.
      'no-restricted-globals': ['error', ...platform],
      'no-restricted-properties': 'off',
    },
  },
]
