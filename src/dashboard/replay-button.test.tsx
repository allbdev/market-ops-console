/** Tests for ReplayButton: its label per state, what it reports, and what it announces. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ReplayButton, replayAnnouncement } from './replay-button'

describe('ReplayButton', () => {
  it('offers Replay while idle, and reports a click', async () => {
    const user = userEvent.setup()
    const onPlay = vi.fn()
    render(
      <ReplayButton
        playing={false}
        outcome={{ kind: 'none' }}
        locale="en-US"
        onPlay={onPlay}
        onPause={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Replay months' }))
    expect(onPlay).toHaveBeenCalledOnce()
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('offers Pause while playing, and says where the replay started', async () => {
    const user = userEvent.setup()
    const onPause = vi.fn()
    render(
      <ReplayButton
        playing
        outcome={{ kind: 'playing', from: '2025-06' }}
        locale="en-US"
        onPlay={vi.fn()}
        onPause={onPause}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Pause replay' }))
    expect(onPause).toHaveBeenCalledOnce()
    expect(screen.getByRole('status')).toHaveTextContent('Replaying month by month from June 2025.')
  })
})

describe('replayAnnouncement', () => {
  it('says how a replay ended, in the chosen locale', () => {
    expect(replayAnnouncement({ kind: 'finished', at: '2026-05' }, 'en-US')).toBe(
      'Replay finished at May 2026.',
    )
    expect(replayAnnouncement({ kind: 'paused', at: '2026-03' }, 'en-US')).toBe(
      'Replay paused at March 2026.',
    )
    expect(replayAnnouncement({ kind: 'paused', at: '2026-03' }, 'de-DE')).toBe('Replay paused at März 2026.')
  })
})
