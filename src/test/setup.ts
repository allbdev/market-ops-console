/**
 * Runs before every unit/component test file: adds the DOM matchers (`toBeInTheDocument`,
 * `toHaveAttribute`, ...), fills in browser APIs jsdom lacks, and unmounts rendered components
 * between tests.
 */
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom doesn't implement layout, so scrolling is a no-op there. Real browsers have it.
Element.prototype.scrollIntoView = () => {}

afterEach(() => {
  cleanup()
})
