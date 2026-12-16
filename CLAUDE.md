# Market Operations Console: project rules

These rules apply to every change in this repo, whether a person or an AI agent wrote it.
Read `README.md` first for what the project is, the stack and the decisions behind it.

## 1. Nothing is pushed until every check passes

Before every `git push`, all of these must pass locally:

| Check                                  | Command                |
| -------------------------------------- | ---------------------- |
| Type check                             | `pnpm typecheck`       |
| Lint (ESLint)                          | `pnpm lint`            |
| Formatting (Prettier)                  | `pnpm format:check`    |
| Unit and component tests (Vitest)      | `pnpm test`            |
| Story tests with accessibility checks  | `pnpm test:storybook`  |
| End-to-end tests on a production build | `pnpm test:e2e`        |
| Storybook build                        | `pnpm build-storybook` |

`pnpm verify` runs all of them in that order and stops at the first failure (the end-to-end step
builds the app first, so the production build is checked too). A pre-push git hook
runs `pnpm verify`, and CI runs the same checks on every push.

- Never skip the hook (`--no-verify`) and never disable a check to get a push through.
- A failing check is fixed at the cause. Don't delete a test or loosen a lint rule to make it
  green, unless the test or rule is wrong, and then say why in the commit message.
- If a check can't run on your machine, say so plainly. Don't report it as passing.

## 2. Branching: pushing to `main` is allowed here

This is an MVP built by one person, so commits go straight to `main`. That is a deliberate
exception, not the standard: on a real project with a team, `main` would be protected and every
change would go through a feature branch and a reviewed pull request. See the decision log in
`README.md`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
`<type>(<scope>): <summary>`, imperative, lowercase, no trailing period, 72 characters or fewer.
Scopes: `chat`, `dashboard`, `alerts`, `domain`, `contract`, `ui`, `api`, `ci`, `docs`.
Keep commits small and logical, and leave the tree passing `pnpm verify` after each one.
Stage specific paths. Never `git add -A` or `git add .`.

## 3. Code must be readable by someone who has never seen it

This code will be reviewed closely by people reading it for the first time. Write for them.

- **Names say what things are.** `forecastAttainmentPct`, not `fa`. `resolveCitation`, not
  `handle`. No abbreviations that aren't in the domain (KPI, ISO and SSE are fine).
- **Every module starts with a short comment** saying what it is for and how it fits the
  architecture (for example: "Pure aggregation over the series fact table. No React, no I/O.").
- **Exported functions, hooks and components get a TSDoc comment** covering what they do, their
  inputs and outputs, and anything surprising (edge cases, units, why it's done this way).
- **Comments explain why, not what.** Don't narrate the code line by line. Do explain a
  non-obvious choice, a workaround, a business rule or a trade-off.
- **Small units.** A component does one job. A function that needs a comment to split it into
  parts should be split into functions instead.
- **No clever code.** Prefer the plain version over the short one.
- When a decision is worth defending in a review, add it to the decision log in `README.md`.

## 4. TypeScript and data

- `strict: true` and `noUncheckedIndexedAccess`. No `any` (ESLint error), no `@ts-ignore`, no
  non-null `!` without a comment explaining why it is safe.
- Zod is the contract at every boundary: `data.json`, the chat stream events, API responses and
  form input. Types are inferred from the schemas (`z.infer`), never written twice.
- Derived data is computed from the dataset and the view state, never stored separately.
- Domain logic (aggregation, KPIs, formatting, citation resolution) lives in pure functions with
  no React and no I/O, so it can be unit tested on its own.

## 5. State

- **Server state** (dataset, alert rules): TanStack Query.
- **View state** (drill path, selection, period, mode, filters): the URL, through TanStack Router
  search params validated with Zod. If it should survive a reload or a shared link, it goes in
  the URL.
- **Ephemeral UI state** (chat session, open dialogs, hover): local component state or a reducer.
- No global store (Redux, Zustand) unless a real need shows up, and then record why.

## 6. Tests come with the change

- New domain logic gets unit tests. New components get component tests for their states
  (loading, empty, error, and for the chat: streaming, stopped, abstain, low confidence).
- Bug fixes start with a failing test that reproduces the bug.
- Tests are deterministic: no real timers or network without control, no order dependence.
- Every component with visual states gets a Storybook story per state. Use the project's Storybook
  skills in `.claude/skills/` (`write-stories`, `test-stories`): they hold this Storybook version's
  rules for story files. Stories run as tests, and an accessibility violation fails the run.

## 7. Accessibility and safety are part of "done"

- WCAG 2.1 AA: keyboard reachable, visible focus, labelled controls, contrast checked, colour is
  never the only signal, `prefers-reduced-motion` respected.
- Every chart has an accessible alternative (a data table or equivalent).
- Model output is rendered as text. No `dangerouslySetInnerHTML`, ever.

## 8. Scope

- The AI backend is a mock by design. Don't wire a real LLM, a database or real auth.
- Don't add a dependency without a reason you could state in one sentence. Record the bigger ones
  in the decision log.
- Never commit secrets, `.env` files or anything under `.private/`.
