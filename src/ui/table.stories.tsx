/** Stories for the Table parts: a typical data table, and one with a visible caption. */
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
} from './table'

const ROWS = [
  ['Germany', '$1,676,586', '92.2%'],
  ['United Kingdom', '$2,068,011', '94.6%'],
  ['France', '$1,607,657', '96.7%'],
]

function body() {
  return (
    <>
      <TableHeader>
        <TableRow>
          <TableHead>Market</TableHead>
          <TableHead align="end">Revenue</TableHead>
          <TableHead align="end">Attainment</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map(([market, revenue, attainment]) => (
          <TableRow key={market}>
            <TableRowHead>{market}</TableRowHead>
            <TableCell numeric>{revenue}</TableCell>
            <TableCell numeric>{attainment}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </>
  )
}

const meta = preview.meta({
  component: Table,
  decorators: [
    (Story) => (
      <div className="w-[520px] bg-surface p-4">
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({
  args: {
    children: (
      <>
        <TableCaption>Markets in Europe</TableCaption>
        {body()}
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Markets in Europe' })).toBeInTheDocument()
  },
})

export const VisibleCaption = meta.story({
  args: {
    children: (
      <>
        <TableCaption visible>Revenue and attainment, May 2026</TableCaption>
        {body()}
      </>
    ),
  },
})
