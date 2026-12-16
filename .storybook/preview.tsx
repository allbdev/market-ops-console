/**
 * Storybook's global setup: loads the app's design tokens and fonts so every story renders
 * exactly as it does in the app, and turns on the a11y addon for all stories.
 */
import { definePreview } from '@storybook/tanstack-react'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import '../src/styles.css'

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    // Fail the Storybook test run on accessibility violations instead of only listing them.
    a11y: { test: 'error' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
})
