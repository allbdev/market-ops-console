/**
 * `/`: the console page.
 *
 * For now a placeholder that proves the stack end to end (routing, tokens, fonts, a real
 * component). The dashboard and the assistant replace it in the next milestones.
 */
import { createFileRoute } from '@tanstack/react-router'
import { StatusBadge } from '#/ui/status-badge'

export const Route = createFileRoute('/')({ component: ConsolePage })

function ConsolePage() {
  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-6 py-3">
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <rect width="26" height="26" rx="6" className="fill-ink" />
          <path d="M7 18V11M11 18V8M15 18v-5M19 18V9" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="font-display text-base font-semibold">Market Ops</span>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-12">
        <h1 className="font-display text-3xl font-semibold">Portfolio health</h1>
        <p className="text-ink-muted">
          The console is being built. The dashboard and the assistant arrive in the next milestones.
        </p>
        <div className="flex gap-6 rounded-lg border border-line bg-surface p-4">
          <StatusBadge status="on_track" />
          <StatusBadge status="at_risk" />
          <StatusBadge status="off_track" />
        </div>
      </main>
    </div>
  )
}
