/** Tests for ErrorBoundary: catches a render crash, shows the fallback, reports it, and resets. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setErrorReporter } from '#/observability/report-error'
import { ErrorBoundary } from './error-boundary'

let shouldThrow = true

function Flaky() {
  if (shouldThrow) throw new Error('Chart library failed')
  return <p>Chart drawn</p>
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldThrow = true
    // React and the boundary both log the caught error; keep the test output readable.
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })
  afterEach(() => {
    setErrorReporter(null)
    vi.restoreAllMocks()
  })

  it('reports the crash with the section it happened in', () => {
    const reporter = vi.fn()
    setErrorReporter(reporter)
    render(
      <ErrorBoundary section="Revenue trend" fallback={() => <p>Crashed</p>}>
        <Flaky />
      </ErrorBoundary>,
    )
    expect(reporter).toHaveBeenCalledTimes(1)
    const [error, tags] = reporter.mock.calls[0] ?? []
    expect(error).toEqual(new Error('Chart library failed'))
    expect(tags).toMatchObject({ section: 'Revenue trend' })
  })

  it('renders its children when nothing throws', () => {
    shouldThrow = false
    render(
      <ErrorBoundary fallback={() => <p>Crashed</p>}>
        <Flaky />
      </ErrorBoundary>,
    )
    expect(screen.getByText('Chart drawn')).toBeInTheDocument()
  })

  it('shows the fallback with the error, and renders the children again on reset', async () => {
    const user = userEvent.setup()
    render(
      <ErrorBoundary
        fallback={({ error, reset }) => (
          <button type="button" onClick={reset}>
            {error.message}: retry
          </button>
        )}
      >
        <Flaky />
      </ErrorBoundary>,
    )

    const retry = screen.getByRole('button', { name: 'Chart library failed: retry' })
    shouldThrow = false
    await user.click(retry)
    expect(screen.getByText('Chart drawn')).toBeInTheDocument()
  })
})
