/**
 * SeverityBadge: how serious an alert rule is, as an icon and a word on a tinted pill.
 * Critical, warning and info each have their own icon, so the tone is never told by colour
 * alone.
 */
import { CircleAlert, Info, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { AlertSeverity } from '#/contract/alert-rule'
import { Badge } from '#/ui/badge'
import type { BadgeProps } from '#/ui/badge'

interface SeverityStyle {
  label: string
  icon: LucideIcon
  variant: NonNullable<BadgeProps['variant']>
}

/** One entry per severity: its word, icon and badge tone. */
export const SEVERITY_STYLES: Record<AlertSeverity, SeverityStyle> = {
  critical: { label: 'Critical', icon: CircleAlert, variant: 'negative' },
  warning: { label: 'Warning', icon: TriangleAlert, variant: 'caution' },
  info: { label: 'Info', icon: Info, variant: 'neutral' },
}

export interface SeverityBadgeProps {
  severity: AlertSeverity
}

/** The severity of a rule, e.g. "⚠ Warning". */
export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const { label, icon: Icon, variant } = SEVERITY_STYLES[severity]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
    </Badge>
  )
}
