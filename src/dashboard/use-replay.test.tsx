/** Tests for useReplay: stepping on a timer, finishing, pausing, and giving way to the user. */
import { act, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Period } from '#/contract/period'
import { REPLAY_STEP_MS, useReplay } from './use-replay'

const PERIODS: Array<Period> = ['2026-01', '2026-02', '2026-03', '2026-04']

/** A stand-in for the console: the month is state, as the URL would be. */
function Harness({ start }: { start: Period }) {
  const [period, setPeriod] = useState<Period>(start)
  const replay = useReplay({ periods: PERIODS, period, onStep: setPeriod })
  return (
    <div>
      <output aria-label="month">{period}</output>
      <output aria-label="outcome">{JSON.stringify(replay.outcome)}</output>
      <output aria-label="playing">{String(replay.playing)}</output>
      <button onClick={replay.play}>play</button>
      <button onClick={replay.pause}>pause</button>
      <button onClick={() => setPeriod('2026-01')}>pick January</button>
    </div>
  )
}

const month = () => screen.getByLabelText('month').textContent
const playing = () => screen.getByLabelText('playing').textContent
const outcome = () => JSON.parse(screen.getByLabelText('outcome').textContent) as unknown
const click = (name: string) => act(() => screen.getByRole('button', { name }).click())
const tick = () => act(() => vi.advanceTimersByTime(REPLAY_STEP_MS))

describe('useReplay', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('from the latest month, jumps back and plays each month forward until the latest', () => {
    render(<Harness start="2026-04" />)
    click('play')
    expect(month()).toBe('2026-01')
    expect(outcome()).toEqual({ kind: 'playing', from: '2026-01' })

    tick()
    expect(month()).toBe('2026-02')
    tick()
    expect(month()).toBe('2026-03')
    tick()
    expect(month()).toBe('2026-04')
    expect(playing()).toBe('false')
    expect(outcome()).toEqual({ kind: 'finished', at: '2026-04' })

    tick()
    expect(month()).toBe('2026-04')
  })

  it('from an earlier month, starts where the user is', () => {
    render(<Harness start="2026-03" />)
    click('play')
    expect(month()).toBe('2026-03')
    tick()
    expect(month()).toBe('2026-04')
    expect(outcome()).toEqual({ kind: 'finished', at: '2026-04' })
  })

  it('pause keeps the month on screen and stops the timer', () => {
    render(<Harness start="2026-04" />)
    click('play')
    tick()
    click('pause')
    expect(outcome()).toEqual({ kind: 'paused', at: '2026-02' })
    tick()
    tick()
    expect(month()).toBe('2026-02')
  })

  it('stops when the user picks another month themselves', () => {
    render(<Harness start="2026-04" />)
    click('play')
    tick()
    tick()
    expect(month()).toBe('2026-03')
    click('pick January')
    expect(playing()).toBe('false')
    expect(outcome()).toEqual({ kind: 'paused', at: '2026-01' })
    tick()
    expect(month()).toBe('2026-01')
  })
})
