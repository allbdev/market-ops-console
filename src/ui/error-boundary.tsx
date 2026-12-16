/**
 * Catches a rendering crash in one part of the page so the rest keeps working: the assistant
 * failing must not take the dashboard down with it, and one broken chart must not blank the
 * others.
 *
 * A class component because React only offers error boundaries as classes. The fallbacks used
 * with it are `SectionCrashed` (a page section) and `ChartCrashed` (inside `ChartFrame`).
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

/** Renders `children`, or `fallback` once they throw while rendering. */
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
