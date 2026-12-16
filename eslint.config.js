// @ts-check
//
// Lint rules for the whole repo. The TanStack preset covers TypeScript, imports and style;
// on top of it we add React Hooks correctness, JSX accessibility checks, and the type-safety
// rules from CLAUDE.md (no `any`, no unexplained non-null assertions).

import storybook from 'eslint-plugin-storybook'
import reactHooks from 'eslint-plugin-react-hooks'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import { tanstackConfig } from '@tanstack/eslint-config'

export default [
  {
    ignores: [
      '.output/**',
      '.nitro/**',
      '.tanstack/**',
      '.vercel/**',
      '.private/**',
      'storybook-static/**',
      'playwright-report/**',
      'test-results/**',
      'coverage/**',
      'src/routeTree.gen.ts',
      'eslint.config.js',
      'prettier.config.js',
    ],
  },
  ...tanstackConfig,
  reactHooks.configs.flat.recommended,
  jsxA11y.flatConfigs.recommended,
  {
    rules: {
      // Off: formatting and import ordering are Prettier's job, not the linter's.
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',

      // Type safety, see CLAUDE.md section 4.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-expect-error': 'allow-with-description' }],
    },
  },
  ...storybook.configs['flat/recommended'],
]
