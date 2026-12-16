/** Stories for AbstainNotice: in English and in German. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { dataset } from '#/test/dataset'
import { AbstainNotice } from './abstain-notice'

const meta = preview.meta({ component: AbstainNotice, args: { dataset, locale: 'en-US' } })

export const English = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Data covers Jun 2024 to May 2026')).toBeInTheDocument()
  },
})

export const German = meta.story({ args: { locale: 'de-DE' } })
