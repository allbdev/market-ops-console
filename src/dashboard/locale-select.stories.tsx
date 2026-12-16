/** Stories for LocaleSelect: US English and German chosen. */
import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { LocaleSelect } from './locale-select'

const meta = preview.meta({
  component: LocaleSelect,
  args: { locale: 'en-US', currency: 'USD', onLocaleChange: fn() },
})

export const English = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Format' }), 'de-DE')
    await expect(args.onLocaleChange).toHaveBeenCalledWith('de-DE')
  },
})

export const German = meta.story({ args: { locale: 'de-DE' } })
