/**
 * Stories for AlertsPage: the seeded rules, an optimistic save in flight, and a failed save
 * rolled back with a Retry toast.
 *
 * `/api/alerts` is answered by MSW with the real server store (`test/alert-api-handlers.ts`),
 * which is reset before each story so they don't see each other's rules.
 */
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { readAlertRules, resetAlertRules } from '#/server/alert-store'
import { alertRulesQueryOptions } from '#/state/alert-rules'
import { alertsHandlers } from '#/test/alert-api-handlers'
import { dataset } from '#/test/dataset'
import { createTestQueryClient, WithQueryClient } from '#/test/query-client'
import { Toaster } from '#/ui/toaster'
import { AlertsPage } from './alerts-page'

const meta = preview.meta({
  component: AlertsPage,
  args: { dataset, locale: 'en-US' },
  beforeEach({ msw }) {
    resetAlertRules()
    msw.use(...alertsHandlers())
  },
  decorators: [
    (Story) => {
      const client = createTestQueryClient()
      client.setQueryData(alertRulesQueryOptions.queryKey, readAlertRules())
      return (
        <WithQueryClient client={client}>
          <main className="w-[1040px] bg-ground p-4">
            <Story />
          </main>
          <Toaster />
        </WithQueryClient>
      )
    },
  ],
})

export const Seeded = meta.story({})

export const SavingOptimistically = meta.story({
  beforeEach({ msw }) {
    // A slow server, so the new rule stays in its "Saving" state.
    msw.use(...alertsHandlers({ delayMs: 60_000 }))
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'Tight attainment')
    await userEvent.click(canvas.getByRole('button', { name: 'Create rule' }))
    const list = canvas.getByRole('list', { name: 'Alert rules' })
    await waitFor(() => expect(list).toHaveTextContent('Tight attainment'))
    await expect(list).toHaveTextContent('Saving')
  },
})

export const FailedAndRolledBack = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('switch', { name: 'Demo: make the next save fail' }))
    await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'Doomed rule')
    await userEvent.click(canvas.getByRole('button', { name: 'Create rule' }))

    // The toast is rendered outside the story root, so look in the whole document.
    const page = canvasElement.ownerDocument.body
    await waitFor(() => expect(page).toHaveTextContent('Couldn\'t save "Doomed rule".'))
    await expect(canvas.getByRole('list', { name: 'Alert rules' })).not.toHaveTextContent('Doomed rule')
  },
})
