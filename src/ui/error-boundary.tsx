/**
 * Catches a rendering crash in one part of the page so the rest keeps working: the assistant
 * failing must not take the dashboard down with it, and one broken chart must not blank the
 * others.
 *
 * A class component because React only offers error boundaries as classes.
 */
import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

export interface ErrorBoundaryProps {
  /** Rendered instead of `children` after a crash. `reset` renders the children again. */
  fallback: (props: { error: Error; reset: () => void }) => ReactNode
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    // Error tracking (Sentry) hooks in here in a later milestone; until then, keep it visible.
    console.error('Section crashed', error, info.componentStack)
  }

  reset = () => this.setState({ error: null })

  override render() {
    if (this.state.error) return this.props.fallback({ error: this.state.error, reset: this.reset })
    return this.props.children
  }
}

/** A plain fallback for a crashed section, with a retry. */
export function SectionCrashed({ name, reset }: { name: string; reset: () => void }) {
  return (
    <div
      role="alert"
      className="m-4 flex flex-col gap-2 rounded-lg border border-line bg-surface p-4 text-sm"
    >
      <p className="font-semibold">The {name} stopped working.</p>
      <p className="text-ink-secondary">The rest of the console is unaffected.</p>
      <button
        type="button"
        onClick={reset}
        className="self-start rounded-md bg-action px-3 py-1.5 font-semibold text-white hover:bg-action-hover"
      >
        Reload the {name}
      </button>
    </div>
  )
}
