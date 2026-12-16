/** Where Storybook finds stories and which addons it loads. */
import { defineMain } from '@storybook/tanstack-react/node'

export default defineMain({
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-vitest', '@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/tanstack-react',
})
