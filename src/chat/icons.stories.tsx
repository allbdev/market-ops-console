/** Stories for the chat icons: every icon with its name, for a visual check. */
import preview from '../../.storybook/preview'
import * as icons from './icons'
import { SparkIcon } from './icons'

const meta = preview.meta({ component: SparkIcon })

export const AllIcons = meta.story({
  render: () => (
    <ul className="grid grid-cols-3 gap-4 bg-surface p-5 text-ink">
      {Object.entries(icons).map(([name, Icon]) => (
        <li key={name} className="flex items-center gap-2 text-xs">
          <Icon />
          {name}
        </li>
      ))}
    </ul>
  ),
})
