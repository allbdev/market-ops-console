/**
 * Conversation: the list of turns in the assistant panel, each a question and its answer.
 * Presentational: the chat session itself lives in `useChatStream`, owned by the panel.
 */
import type { Ref } from 'react'
import type { Dataset } from '#/contract/dataset'
import type { SupportedLocale } from '#/domain/format'
import { AskedAbout } from './asked-about'
import { AssistantAnswer } from './assistant-answer'
import type { AssistantAnswerProps } from './assistant-answer'
import type { ChatTurn } from './chat-reducer'
import { UserQuestion } from './user-question'

export interface ConversationProps {
  turns: Array<ChatTurn>
  dataset: Dataset
  locale: SupportedLocale
  onSelectCitation: AssistantAnswerProps['onSelectCitation']
  /** Asks the question of turn `turnId` again, in place. */
  onRetry: (turnId: string) => void
  /** Attached to the newest question, so the panel can move focus to it. */
  latestQuestionRef?: Ref<HTMLParagraphElement>
}

/** An ordered list named "Conversation", oldest turn first. */
export function Conversation({
  turns,
  dataset,
  locale,
  onSelectCitation,
  onRetry,
  latestQuestionRef,
}: ConversationProps) {
  return (
    <ol aria-label="Conversation" className="flex flex-col gap-4">
      {turns.map((turn, index) => (
        <li key={turn.id} className="flex flex-col gap-3">
          <UserQuestion
            question={turn.question}
            ref={index === turns.length - 1 ? latestQuestionRef : undefined}
          />
          {turn.askedAbout ? <AskedAbout label={turn.askedAbout.label} /> : null}
          <AssistantAnswer
            answer={turn.answer}
            dataset={dataset}
            locale={locale}
            onSelectCitation={onSelectCitation}
            onRetry={() => onRetry(turn.id)}
          />
        </li>
      ))}
    </ol>
  )
}
