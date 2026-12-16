/**
 * Small line icons used by the chat surfaces. All decorative (`aria-hidden`): every icon sits
 * next to a word that says the same thing, so screen readers get the word and nothing twice.
 */
import type { ReactNode } from 'react'

/** The shared 24x24 line-icon frame: stroke in the current text colour, hidden from screen readers. */
function Icon({
  children,
  size = 13,
  strokeWidth = 2.2,
}: {
  children: ReactNode
  size?: number
  strokeWidth?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  )
}

/** The AI mark. Used only on AI-generated content and the assistant itself. */
export const SparkIcon = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
  </Icon>
)
/** Icons below are named for what they draw. */
export const CheckIcon = () => (
  <Icon strokeWidth={2.4}>
    <path d="M5 12.5 10 17 19 7" />
  </Icon>
)
export const HalfCircleIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
  </Icon>
)
export const QuestionIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01" />
  </Icon>
)
export const SlashCircleIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="m5.6 5.6 12.8 12.8" />
  </Icon>
)
export const StopSquareIcon = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" />
  </Icon>
)
export const PenIcon = () => (
  <Icon>
    <path d="M4 20h4L19 9l-4-4L4 16Z" />
  </Icon>
)
export const AlertIcon = () => (
  <Icon size={16}>
    <path d="M12 3 2 20h20Z" />
    <path d="M12 10v4M12 17v.01" />
  </Icon>
)
export const DatabaseIcon = () => (
  <Icon>
    <ellipse cx="12" cy="5" rx="8" ry="3" />
    <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
  </Icon>
)
export const CalendarIcon = () => (
  <Icon>
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M9 3v4M15 3v4" />
  </Icon>
)
