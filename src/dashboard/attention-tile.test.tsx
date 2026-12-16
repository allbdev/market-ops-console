/** Tests for AttentionTile: the count above a market, a market's dated status and anomaly. */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Period } from '#/contract/period'
import type { Scope } from '#/domain/scope'
import { dataset } from '#/test/dataset'
import { AttentionTile } from './attention-tile'

function renderTile(scope: Scope, period: Period = '2026-05') {
  render(
    <dl aria-label="Tile">
      <AttentionTile dataset={dataset} scope={scope} period={period} locale="en-US" />
    </dl>,
  )
  return screen.getByLabelText('Tile')
}

describe('AttentionTile', () => {
  it('counts flagged markets at the portfolio', () => {
    const tile = renderTile({ level: 'portfolio' })
    expect(tile).toHaveTextContent('Markets needing attention')
    expect(tile).toHaveTextContent('6 of 13')
    expect(tile).toHaveTextContent('off track')
    expect(tile).toHaveTextContent('at risk')
  })

  it('shows a market’s status at the latest month', () => {
    const tile = renderTile({ level: 'market', marketId: 'de' })
    expect(tile).toHaveTextContent('Germany status')
    expect(tile).not.toHaveTextContent('as of')
    expect(tile).toHaveTextContent('Off track')
  })

  it('dates the status and the anomaly when looking at an earlier month', () => {
    const tile = renderTile({ level: 'market', marketId: 'de' }, '2026-04')
    expect(tile).toHaveTextContent('Germany status, as of May 2026')
    expect(tile).toHaveTextContent('Mar 2026: Revenue fell 27% versus the prior month.')
  })

  it('says there is no anomaly before the first one', () => {
    expect(renderTile({ level: 'market', marketId: 'de' }, '2025-01')).toHaveTextContent(
      'No anomalies reported.',
    )
  })
})
