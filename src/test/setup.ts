/**
 * Runs before every unit/component test file: adds the DOM matchers (`toBeInTheDocument`,
 * `toHaveAttribute`, ...) and unmounts rendered components between tests.
 */
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
})
