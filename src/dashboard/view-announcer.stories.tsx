/** Stories for ViewAnnouncer. Visually hidden, so the stories check what the live region holds. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ViewAnnouncer } from './view-announcer'

const meta = preview.meta({ component: ViewAnnouncer, args: { view: 'Portfolio, May 2026' } })

/** First load: silent, because the page heading already says where the user is. */
export const FirstView = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement()
  },
})
