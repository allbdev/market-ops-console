/**
 * Test configuration, separate from the app's `vite.config.ts` so tests don't boot the app's
 * server plugins (Nitro, devtools). Two projects:
 *  - `unit`: domain logic and components in jsdom. Fast; part of the push gate (`pnpm test`).
 *  - `storybook`: every story rendered in a real Chromium, with accessibility violations
 *    failing the run (`pnpm test:storybook`).
 */
import path from 'node:path'
import { defineConfig } from 'vitest/config'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [viteReact()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['./src/test/setup.ts'],
        },
      },
      {
        extends: true,
        plugins: [tailwindcss(), storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') })],
        // The story tests need MSW's service worker too; the app's own build never serves it.
        publicDir: '.storybook/public',
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
