/** Stories for ErrorBoundary: healthy children, and a child that throws (with SectionCrashed). */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ErrorBoundary } from './error-boundary'
import { SectionCrashed } from './section-crashed'

function Healthy() {
  return <p className="text-sm">The section rendered normally.</p>
}

function AlwaysThrows(): never {
  throw new Error('Story: this section always fails')
}

const meta = preview.meta({
  component: ErrorBoundary,
  args: {
    fallback: ({ reset }) => <SectionCrashed name="assistant" onRetry={reset} />,
    children: <Healthy />,
  },
})

export const Renders = meta.story({})

export const Crashed = meta.story({
  args: { children: <AlwaysThrows /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('The assistant stopped working.')
  },
})
