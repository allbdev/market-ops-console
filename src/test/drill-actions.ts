/**
 * Spy `DrillActions` for unit tests of dashboard components: real-looking links (see
 * `drill-href.ts`) and `vi.fn` spies for drilling and picking a month. Unit tests only: it
 * imports Vitest, so stories use `fn()` from `storybook/test` instead.
 */
import { vi } from 'vitest'
import type { Period } from '#/contract/period'
import type { DrillActions } from '#/dashboard/drill'
import type { Scope } from '#/domain/scope'
import { hrefForScope } from './drill-href'

/** A fresh set of drill actions whose calls a test can assert on. */
export function drillActionSpies() {
  return {
    hrefForScope,
    drillTo: vi.fn<(scope: Scope) => void>(),
    selectPeriod: vi.fn<(period: Period) => void>(),
    showScopeAt: vi.fn<(scope: Scope, period: Period) => void>(),
  } satisfies DrillActions
}
