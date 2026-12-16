/**
 * App build configuration: TanStack Start (SSR + server routes) on Vite, Tailwind v4, and
 * Nitro, which packages the server for Vercel. Tests have their own `vitest.config.ts`, so
 * they don't start the app's server plugins.
 */
import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [devtools(), nitro(), tailwindcss(), tanstackStart(), viteReact()],
})
