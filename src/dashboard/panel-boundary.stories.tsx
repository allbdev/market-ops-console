/** Stories for PanelBoundary: a healthy panel, and one that throws while rendering. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { PanelBoundary } from './panel-boundary'

function HealthyPanel() {
  return <p className="text-sm">Needs attention: 6 markets.</p>
}

function CrashingPanel(): never {
  throw new Error('Story: this panel always fails')
}

const meta = preview.meta({
  component: PanelBoundary,
  args: { name: 'risk list', children: <HealthyPanel /> },
})

export const Healthy = meta.story({})

export const Crashed = meta.story({
  args: { children: <CrashingPanel /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('The risk list stopped working.')
    await expect(canvas.getByRole('button', { name: 'Reload the risk list' })).toBeVisible()
  },
})
