/**
 * The badge at the top of every AI answer: how sure the assistant is, or what state the answer
 * is in (writing, stopped, can't answer).
 *
 * Each state pairs an icon, a word and a colour, so it reads without colour (WCAG 1.4.1):
 * high is a check, medium a half circle, low a question mark, abstain a slashed circle,
 * stopped a square.
 */
import type { ReactNode } from 'react'
import type { Confidence } from '#/contract/chat'
import { cn } from '#/lib/utils'
import { CheckIcon, HalfCircleIcon, PenIcon, QuestionIcon, SlashCircleIcon, StopSquareIcon } from './icons'

export type AnswerStatusBadgeVariant = Confidence | 'writing' | 'abstain' | 'stopped'

const VARIANTS: Record<AnswerStatusBadgeVariant, { label: string; icon: ReactNode; className: string }> = {
  high: { label: 'High confidence', icon: <CheckIcon />, className: 'bg-status-on-soft text-status-on' },
  medium: { label: 'Medium confidence', icon: <HalfCircleIcon />, className: 'bg-action-soft text-action' },
  low: {
    label: 'Low confidence',
    icon: <QuestionIcon />,
    className: 'bg-status-risk-soft text-status-risk-ink',
  },
  abstain: {
    label: 'Can’t answer from this data',
    icon: <SlashCircleIcon />,
    className: 'bg-muted text-ink-secondary',
  },
  stopped: {
    label: 'Stopped, partial answer',
    icon: <StopSquareIcon />,
    className: 'bg-muted text-ink-secondary',
  },
  writing: { label: 'Writing answer', icon: <PenIcon />, className: 'bg-muted text-ink-secondary' },
}

/** Human-readable label for a variant; also used in screen-reader announcements. */
export function answerStatusLabel(variant: AnswerStatusBadgeVariant): string {
  return VARIANTS[variant].label
}

/** A pill with an icon and a word describing the answer's confidence or state. */
export function AnswerStatusBadge({ variant }: { variant: AnswerStatusBadgeVariant }) {
  const { label, icon, className } = VARIANTS[variant]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        className,
      )}
    >
      {icon}
      {label}
    </span>
  )
}
