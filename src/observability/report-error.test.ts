/** Tests for reportError: console until a reporter is set, then the reporter, with its tags. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { reportError, setErrorReporter } from './report-error'

describe('reportError', () => {
  afterEach(() => {
    setErrorReporter(null)
    vi.restoreAllMocks()
  })

  it('logs to the console while no reporter is set', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const error = new Error('Save failed')
    reportError(error, { feature: 'alerts' })
    expect(consoleError).toHaveBeenCalledWith('[reported error]', { feature: 'alerts' }, error)
  })

  it('sends the error and its tags to the reporter once one is set, and not to the console', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const reporter = vi.fn()
    setErrorReporter(reporter)
    const error = new Error('Stream cut off')
    reportError(error, { feature: 'chat', failure: 'cut-off' })
    expect(reporter).toHaveBeenCalledWith(error, { feature: 'chat', failure: 'cut-off' })
    expect(consoleError).not.toHaveBeenCalled()
  })
})
