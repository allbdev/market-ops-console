/**
 * The design system on one page: colours by role, status, data scales, type and radius.
 * Values are read from the CSS variables in `src/styles.css`, so this page can't drift from
 * what the app actually uses.
 */
import preview from '../../.storybook/preview'
import { StatusBadge } from './status-badge'

interface Swatch {
  name: string
  cssVar: string
}

const ROLE_COLOURS: Array<Swatch> = [
  { name: 'Ground', cssVar: '--ground' },
  { name: 'Surface', cssVar: '--surface' },
  { name: 'Line', cssVar: '--line' },
  { name: 'Ink', cssVar: '--ink' },
  { name: 'Ink, secondary', cssVar: '--ink-secondary' },
  { name: 'Ink, muted', cssVar: '--ink-muted' },
  { name: 'Action', cssVar: '--action' },
  { name: 'Source data', cssVar: '--source' },
  { name: 'AI voice (AI only)', cssVar: '--ai' },
  { name: 'AI surface (AI only)', cssVar: '--ai-surface' },
]

const DIVERGING = [1, 2, 3, 4, 5, 6].map((step) => `--diverging-${step}`)
const SEQUENTIAL = [1, 2, 3, 4].map((step) => `--sequential-${step}`)

function SectionTitle({ children }: { children: string }) {
  return <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{children}</h2>
}

function ScaleRow({ label, vars }: { label: string; vars: Array<string> }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex">
        {vars.map((cssVar) => (
          <div key={cssVar} className="flex w-20 flex-col gap-1">
            <span className="h-7" style={{ background: `var(${cssVar})` }} />
            <code className="text-[11px] text-ink-muted">{cssVar}</code>
          </div>
        ))}
      </div>
    </div>
  )
}

function DesignTokens() {
  return (
    <div className="flex max-w-5xl flex-col gap-8 bg-surface p-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold">Ledger and voice</h1>
        <p className="max-w-3xl text-ink-muted">
          Data is set in Inter with tabular figures on white. Anything the AI wrote is set in Newsreader on a
          violet tint. Violet is reserved for AI.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <SectionTitle>Type</SectionTitle>
        <p className="font-display text-3xl font-semibold tabular">$22.9M</p>
        <p className="tabular">Revenue $1,676,586 · 92.0% · −9.7%</p>
        <p className="font-ai text-lg text-ai-ink">Germany is the clearest concern.</p>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Colours by role</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {ROLE_COLOURS.map((swatch) => (
            <div key={swatch.cssVar} className="flex items-center gap-2">
              <span
                className="size-7 shrink-0 rounded-sm border border-line"
                style={{ background: `var(${swatch.cssVar})` }}
              />
              <span className="flex flex-col text-xs leading-tight">
                <span className="font-semibold">{swatch.name}</span>
                <code className="text-ink-muted">{swatch.cssVar}</code>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Status: shape, word and colour</SectionTitle>
        <div className="flex gap-6">
          <StatusBadge status="on_track" />
          <StatusBadge status="at_risk" />
          <StatusBadge status="off_track" />
        </div>
      </section>

      <section className="flex flex-wrap gap-10">
        <ScaleRow label="Diverging, around plan" vars={DIVERGING} />
        <ScaleRow label="Sequential, market share" vars={SEQUENTIAL} />
      </section>
    </div>
  )
}

const meta = preview.meta({
  component: DesignTokens,
  parameters: { layout: 'fullscreen' },
})

export const Overview = meta.story({})
