/**
 * StatusShape: a market status drawn as a shape, so status is never told by colour alone
 * (WCAG 1.4.1). On track is a circle, at risk a triangle, off track a square.
 *
 * `STATUS_STYLES` is the single source for each status's word, shape and colours, so badges,
 * legends and map markers all match.
 */
import type { MarketStatus } from '#/contract/market-status'

interface StatusStyle {
  label: string
  /** SVG path drawn in a 12x12 box centred on 0,0. */
  shapePath: string
  textClass: string
  fillClass: string
}

/** One entry per status: its word, its shape and its colour classes. */
export const STATUS_STYLES: Record<MarketStatus, StatusStyle> = {
  on_track: {
    label: 'On track',
    shapePath: 'M-4.5,0 a4.5,4.5 0 1,0 9,0 a4.5,4.5 0 1,0 -9,0',
    textClass: 'text-status-on',
    fillClass: 'fill-status-on',
  },
  at_risk: {
    label: 'At risk',
    shapePath: 'M0,-5 L5,4 L-5,4 Z',
    textClass: 'text-status-risk',
    fillClass: 'fill-status-risk',
  },
  off_track: {
    label: 'Off track',
    shapePath: 'M-4,-4 H4 V4 H-4 Z',
    textClass: 'text-status-off',
    fillClass: 'fill-status-off',
  },
}

export interface StatusShapeProps {
  status: MarketStatus
  /** Width and height in pixels. */
  size?: number
}

/**
 * The shape on its own, for legends, map markers and dense tables. Hidden from screen readers:
 * whatever shows it must also print or announce the status word.
 */
export function StatusShape({ status, size = 12 }: StatusShapeProps) {
  const style = STATUS_STYLES[status]
  return (
    <svg width={size} height={size} viewBox="-6 -6 12 12" aria-hidden="true" className="shrink-0">
      <path d={style.shapePath} className={style.fillClass} />
    </svg>
  )
}
