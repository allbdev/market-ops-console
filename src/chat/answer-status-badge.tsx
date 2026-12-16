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
import { Badge } from '#/ui/badge'
import type { BadgeProps } from '#/ui/badge'
import { CheckIcon, HalfCircleIcon, PenIcon, QuestionIcon, SlashCircleIcon, StopSquareIcon } from './icons'

export type AnswerStatusBadgeVariant = Confidence | 'writing' | 'abstain' | 'stopped'

interface VariantStyle {
  label: string
  icon: ReactNode
  tone: BadgeProps['variant']
  /** Extra classes, for the medium tone, which uses the action colour rather than a status one. */
  className?: string
}

const VARIANTS: Record<AnswerStatusBadgeVariant, VariantStyle> = {
  high: { label: 'High confidence', icon: <CheckIcon />, tone: 'positive' },
  medium: {
    label: 'Medium confidence',
    icon: <HalfCircleIcon />,
    tone: 'quiet',
    className: 'bg-action-soft text-action',
  },
  low: {
    label: 'Low confidence',
    icon: <QuestionIcon />,
    tone: 'caution',
  },
  abstain: {
    label: 'Can’t answer from this data',
    icon: <SlashCircleIcon />,
    tone: 'quiet',
  },
  stopped: {
    label: 'Stopped, partial answer',
    icon: <StopSquareIcon />,
    tone: 'quiet',
  },
  writing: { label: 'Writing answer', icon: <PenIcon />, tone: 'quiet' },
}

/** Human-readable label for a variant; also used in screen-reader announcements. */
export function answerStatusLabel(variant: AnswerStatusBadgeVariant): string {
  return VARIANTS[variant].label
}

/** A pill with an icon and a word describing the answer's confidence or state. */
export function AnswerStatusBadge({ variant }: { variant: AnswerStatusBadgeVariant }) {
  const { label, icon, tone, className } = VARIANTS[variant]
  return (
    <Badge variant={tone} className={className}>
      {icon}
      {label}
    </Badge>
  )
}
