/**
 * Storybook's global setup: loads the app's design tokens and fonts so every story renders
 * exactly as it does in the app, turns on the a11y addon for all stories, and starts MSW so
 * stories can mock the API.
 */
import { definePreview } from '@storybook/tanstack-react'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import addonMsw from 'msw-storybook-addon'
import '../src/styles.css'

export default definePreview({
  // MSW answers network requests inside stories, so a story never calls a real service.
  addons: [addonA11y(), addonDocs(), addonMsw()],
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
