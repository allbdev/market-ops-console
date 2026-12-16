/**
 * Stories for ChartFrame, the card around every chart: showing the chart, switched to its
 * table, loading, and recovering from a chart that crashes.
 */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ChartFrame } from './chart-frame'

function SampleChart() {
  return (
    <svg viewBox="0 0 300 80" role="img" aria-label="Sample bar chart: 40, 65 and 30" className="h-32 w-full">
      <rect x="20" y="40" width="60" height="40" className="fill-action" />
      <rect x="120" y="15" width="60" height="65" className="fill-action" />
      <rect x="220" y="50" width="60" height="30" className="fill-action" />
    </svg>
  )
}

function SampleTable() {
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">Sample values</caption>
      <thead>
        <tr>
          <th scope="col" className="text-left">
            Item
          </th>
          <th scope="col" className="text-right">
            Value
          </th>
        </tr>
      </thead>
      <tbody>
        {[
          ['First', 40],
          ['Second', 65],
          ['Third', 30],
        ].map(([item, value]) => (
          <tr key={item}>
            <th scope="row" className="text-left font-normal">
              {item}
            </th>
            <td className="text-right tabular">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function CrashingChart(): never {
  throw new Error('Chart failed to render')
}

const meta = preview.meta({
  component: ChartFrame,
  args: {
    title: 'Sample chart',
    table: <SampleTable />,
    footnote: 'A footnote explains how to use the chart.',
    children: <SampleChart />,
  },
  decorators: [
    (Story) => (
      <div className="w-[520px]">
        <Story />
      </div>
    ),
  ],
})

export const Chart = meta.story({})

export const Table = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'View as table' }))
    await expect(canvas.getByRole('table', { name: 'Sample values' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'View as chart' })).toBeInTheDocument()
  },
})

export const Loading = meta.story({ args: { loading: true } })

export const ErrorState = meta.story({
  name: 'Error',
  args: { children: <CrashingChart /> },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('This chart couldn’t be drawn.')
    await userEvent.click(canvas.getByRole('button', { name: 'Show the table' }))
    await expect(canvas.getByRole('table', { name: 'Sample values' })).toBeInTheDocument()
  },
})
