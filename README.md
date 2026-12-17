# Market Operations Console

- **Video walkthrough:** https://www.loom.com/share/63c8282952c946788617feb7c25284bf
- **Live app:** https://market-ops-console-pearl.vercel.app (deploys from `main` on every push)
- **Storybook:** https://market-ops-storybook-xi.vercel.app (every component, in every state)
- **Design canvas:** [every screen, designed before the code](https://claude.ai/artifact/3mmZMErBP2LkhfKdqNisRd#page-dcb81aee8d83)

![Executive overview with the assistant](docs/screenshots/executive.png)

## What this is

A front-end for a commercial operations team. The team tracks a portfolio of products sold in
many country markets, compares performance against forecast, and decides where to focus.

The console has two connected surfaces over the same dataset:

1. **An AI assistant (streaming chat).** You ask questions in plain language ("Which markets are
   at risk this quarter, and why?") and the answer streams in token by token. Each answer cites
   the markets, products and periods it used, says how confident it is, and says so when the data
   can't answer the question instead of making something up. AI-generated text is always kept
   visually and structurally apart from the authoritative numbers.
2. **An analytical dashboard.** You drill down from portfolio to region, market and product. It
   has a choropleth map, a radar chart to compare markets, a time-series (actual vs forecast vs
   prior year) and a heat map of markets by month. An **Executive** mode shows health and top
   risks with few numbers, and an **Analyst** mode shows every metric and drill path. The views
   are linked: a click in one filters the others, and the whole view lives in the URL, so it can
   be shared and back/forward works.

There's also an **alert configurator**: a schema-validated form for threshold rules (for example
"growth below 0%"), saved with an optimistic update that rolls back if the save fails.

This is a take-home assignment for a Front-End Engineer role. The dataset (`data.json`), the
assistant's canned answers (`fixtures.json`) and the streaming event contract come from the
assignment's starter pack. **The assistant's intelligence is a mock on purpose:** it matches the
question to a canned answer and streams it. The work here is the interface: streaming, citations,
confidence, loading/empty/error states, data visualisation, accessibility and code quality.

The data has a story built in, and the UI should make it obvious: Germany is off track with a
sharp dip in March 2026, Italy and Brazil are at risk, and China, Japan and the United States are
on or ahead of plan.

## Screenshots

|                                                                                                    |                                                                                          |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| ![Analyst view: radar comparison and regions](docs/screenshots/analyst.png)                        | ![A cited answer about Germany's March dip](docs/screenshots/assistant-cited-answer.png) |
| Analyst view: the regions table and the market comparison                                          | A streamed answer with confidence, evidence chips and the source data card               |
| ![The assistant answering about the view on screen](docs/screenshots/assistant-context-answer.png) | ![The command palette](docs/screenshots/command-palette.png)                             |
| Asked "How is this market doing?" while looking at Germany                                         | Cmd+K jumps to any region, market or product                                             |
| ![The alert form after an empty submit](docs/screenshots/alerts-form-errors.png)                   | ![A failed save rolled back, with Retry](docs/screenshots/alerts-rollback.png)           |
| The alert form's error summary, linked to each field                                               | A save forced to fail: the rule is rolled back and the toast offers Retry                |

## Design

I designed every screen before writing code:
**[design canvas](https://claude.ai/artifact/3mmZMErBP2LkhfKdqNisRd#page-dcb81aee8d83)**.

It has the Executive overview, the Analyst deep-dive (drilled into Germany, March 2026), every
state of the assistant, the alert form, the accessible alternatives and keyboard behaviour, the
design tokens, and the map component. The numbers on it are the real ones from `data.json`, and
the map uses the same world-atlas shapes the code uses.

## Quick setup

Needs Node 22 or newer and pnpm 10 (`corepack enable` picks the pinned version).

```bash
pnpm install                          # also points git at .githooks/, so the push gate is on
pnpm exec playwright install chromium # browser for story and end-to-end tests
pnpm dev                              # http://localhost:3000
pnpm storybook                        # http://localhost:6006
pnpm verify                           # every check the pre-push hook and CI run
```

The assistant is a mock. Ask it about Germany, at-risk markets, the portfolio, or next year to
see the different answer types; "force error" makes it fail on purpose.

Locally, error tracking is off by default; the live deploy has it on. To send errors to Sentry, copy `.env.example` to `.env` and set
`VITE_SENTRY_DSN` (or set it in the Vercel project) before building. Without it, caught errors
go to the browser console and nothing extra is downloaded.

## Tech stack

| Area                    | Choice                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------- |
| Language                | TypeScript (strict, no `any`)                                                       |
| Framework               | React with [TanStack Start](https://tanstack.com/start) (Vite)                      |
| Routing and URL state   | TanStack Router, search params validated with Zod                                   |
| Server state            | TanStack Query                                                                      |
| Contract and validation | Zod (dataset, stream events, API responses, forms)                                  |
| Styling and components  | Tailwind CSS, shadcn/ui (Radix primitives), design tokens as CSS variables          |
| Charts                  | Recharts (time-series, radar), custom SVG with d3-geo (map), custom grid (heat map) |
| Tables                  | TanStack Table                                                                      |
| Command palette         | cmdk (through shadcn/ui's Command), in a Radix dialog                               |
| Forms and feedback      | React Hook Form + Zod resolver; sonner for toasts (announced, with an action)       |
| Streaming               | `fetch` + `ReadableStream` + `AbortController` over Server-Sent Events              |
| Component workbench     | Storybook with the a11y addon                                                       |
| Testing                 | Vitest, React Testing Library, Playwright                                           |
| Observability           | Sentry, `web-vitals`                                                                |
| Deploy and CI           | Vercel, GitHub Actions                                                              |

The reasons behind each choice are in [Decisions so far](#decisions-so-far).

## Architecture overview

The app is one TanStack Start project: React on the client, a small server (Nitro) for the API
routes and server rendering, deployed to Vercel as one unit.

```mermaid
flowchart LR
  subgraph Server["Server (Nitro on Vercel)"]
    data[("data.json<br/>validated with Zod")]
    chatApi["/api/chat<br/>SSE mock"]
    alertsApi["/api/alerts<br/>rules in memory"]
    vitalsApi["/api/vitals"]
  end
  subgraph Client["Browser"]
    query["TanStack Query<br/>server state"]
    url["URL search params<br/>view state (Zod)"]
    domain["domain/*<br/>pure functions"]
    ui["Dashboard + Assistant<br/>components"]
    chatState["useChatStream<br/>reducer"]
  end
  data --> query
  alertsApi <--> query
  chatApi -- "token, token, ..., done" --> chatState
  query --> domain
  url --> domain
  domain --> ui
  chatState --> ui
  ui -- "drill, period, mode" --> url
  ui -- "web vitals" --> vitalsApi
```

**The layers, from the bottom:**

- `contract/`: Zod schemas for everything that crosses a boundary (the dataset, chat events,
  alert rules, web vitals, the URL). Types come from the schemas, never written twice.
- `domain/`: pure functions over the dataset. Aggregation, KPIs, statuses, matching alert rules,
  resolving citations, formatting. No React, no I/O, so they're unit tested on their own. Every
  number on screen comes from here, from the monthly rows, which is why the map, the tiles, the
  assistant's evidence and the alert markers always agree.
- `state/`: where data comes from. TanStack Query for server state, the URL for view state.
- `ui/`: design-system primitives (shadcn/ui, restyled with our tokens).
- `dashboard/`, `chat/`, `alerts/`: feature components. One component per file, each with its
  own test and story.
- `routes/`: pages and API routes. Pages read the URL, compute what they need with the domain
  functions and pass it down as props.

**Server state vs client state.** The dataset and the alert rules are server state, owned by
TanStack Query: loaded in the route loader (server-rendered on the first visit, cached after),
and the alert rules are saved with an optimistic mutation. Everything the user is looking at
(the drill path, period, mode, map metric, compared markets) is in the URL, validated by a Zod
schema, so it survives a reload, works with Back and can be shared. What doesn't need to
survive (the chat session, an open dialog, a table's sort) is local component state; the chat
uses a reducer. There's no global store: nothing needed one.

**Data flow of a drill.** Clicking Germany on the map is a real link that changes the URL. The
router validates the search params, the page derives the scope, the domain functions compute
that scope's KPIs, series and children, and every panel re-renders from those props. The
assistant's citation chips use the same links, so "show me the evidence" is just navigation.

### Project structure

```
src/
  routes/
    __root.tsx           App shell and providers (QueryClient, toasts, error tracking)
    index.tsx            The console page; its search params are the view state
    alerts.tsx           The alert rules page
    api/data.ts          GET: the dataset, validated with Zod (stands in for a real API)
    api/chat.ts          POST: the mock assistant, streams Server-Sent Events
    api/alerts.ts        GET/PUT: alert rules, kept in memory (can be forced to fail)
    api/vitals.ts        POST: Web Vitals from real visits, validated and logged
  contract/              Zod schemas and the types inferred from them
  server/                Server-only logic behind the API routes (mock assistant, rule
                         store, vitals)
  observability/         Error reporting (Sentry, when configured) and Web Vitals
  domain/                Pure functions, no React and no I/O: aggregation, KPIs,
                         scope insights, alert matching, view summaries, comparisons,
                         number/date formatting, citation resolution
  state/                 View-state schema (URL), data hooks (TanStack Query)
  chat/                  Stream parser, chat reducer hook, chat components
  dashboard/             Header (command palette, month replay), breadcrumb, KPI tiles, risk
                         list, map, revenue trend, breakdown table, and in the analyst
                         view the radar comparison, growth heat map and markets table
  alerts/                The alert rules page: rule list, rule form, error summary,
                         live preview of matching markets
  ui/                    The design system: shadcn/ui primitives restyled with the tokens
                         (button, inputs, selects, radio, checkbox, switch, dialog,
                         command, card, table, badge, skeleton, toaster) and shared pieces
                         built on them (chart frame, error boundaries, skip link)
  data/                  data.json and fixtures.json from the starter pack
  test/                  Test helpers: fixtures, MSW handlers, a scripted chat stream
scripts/                 build-map-geometry.mjs: projects the map shapes once
tests/e2e/               Playwright tests (journeys, accessibility, keyboard)
.storybook/              Storybook config and decorators
```

Every component lives in its own file, with its own test (`*.test.tsx`) and its own story
(`*.stories.tsx`) next to it. Screens are composed from the primitives in `ui/`, so there are no
hand-built buttons, selects or toggles inside feature code.

The split follows one idea: **the further from the screen, the purer the code.** `contract/`
and `domain/` know nothing about React, so the numbers can be tested on their own. Components
read state and render; they don't calculate business rules.

## Productionising it

What's in the repo, and what I'd add for real users.

**Performance.**

- The map and the Recharts charts are lazy-loaded, so first paint doesn't wait for them. The
  dashboard route's own JavaScript went from 169 KB to 28 KB gzipped; Recharts (93 KB gzipped)
  arrives after. The table alternatives are never lazy.
- The first visit is server-rendered with the data already in it, so there's no loading flash.
- Streaming doesn't jank: tokens are appended through a reducer, the answer area is
  `aria-busy` while it streams, and a screen reader hears the answer once, at the end.
- Client JavaScript from `pnpm build` (raw / gzip), before and after splitting:

  | Chunk                                    | Before          | After           |
  | ---------------------------------------- | --------------- | --------------- |
  | Shared entry (React, router, Query, Zod) | 518 KB / 159 KB | 519 KB / 159 KB |
  | Dashboard route                          | 589 KB / 169 KB | 92 KB / 28 KB   |
  | Recharts (lazy)                          | in the route    | 320 KB / 93 KB  |
  | Revenue trend chart (lazy)               | in the route    | 96 KB / 25 KB   |
  | Map with world geometry (lazy)           | in the route    | 54 KB / 19 KB   |
  | Comparison radar (lazy)                  | in the route    | 33 KB / 9 KB    |

- Budgets I'd enforce in CI with more time: LCP under 2.5 s, INP under 200 ms, CLS under 0.1
  (the web-vitals "good" thresholds), and a size limit on the entry chunk.

**Observability.**

- Errors: Sentry, errors only (no tracing or replay), loaded on demand. Every handled error goes
  through one `reportError` function with tags (`section`, `feature: chat`, `feature: alerts`).
  The live deploy has it on.
- Real-user metrics: `web-vitals` sends LCP, INP, CLS, FCP and TTFB to `/api/vitals`, which
  validates and logs them. In production I'd send them to Sentry or an analytics store and
  alert on the 75th percentile.

**Resilience.**

- Error boundaries around every panel and the assistant: one broken chart shows a "couldn't be
  drawn" card with Retry and a link to its table, and the rest of the page keeps working.
- Both pages have loading and error states (with Try again, which reruns the loader).
- A malformed URL falls back to defaults instead of crashing. A citation that doesn't match the
  data is still listed, struck through with the reason, instead of being hidden.
- Model output is rendered as text only. There's no `dangerouslySetInnerHTML` anywhere.
- The chat handles a stream that stops without a final event (marked as cut off, with Retry),
  an error event, and the user pressing Stop or Esc (the request is aborted).

**Build, serve, cache.**

- `vite build` produces a Nitro server and hashed static assets. Vercel serves the assets with
  `Cache-Control: public, max-age=31536000, immutable` and Brotli; the HTML revalidates on every
  request; `/api/data` is cached for an hour at the edge; the chat stream and the alert rules
  are never cached.

**CI/CD.**

- A pre-push git hook runs `pnpm verify`: type check, lint, formatting, unit and component
  tests, story tests with accessibility checks, end-to-end tests on a production build, and the
  Storybook build. GitHub Actions runs the same gate on every push and pull request.
- Vercel deploys every push to `main`. Storybook is a second Vercel project.
- For a team: protected `main`, pull requests with preview deploys, and the same gate required
  before merge.

## Front-end approach and decisions

Each entry: what I picked, what I weighed against it, and why.

### Design first, on a canvas

The assignment grades taste and how trustworthy the AI feels, so I settled the look, the line
between AI text and real data, and every chat state before writing code. That way the code
translates a design instead of guessing at one. I weighed starting straight from shadcn defaults
(faster to begin, but the look gets decided by accident) and Figma (slower for me). The cost was
about an hour before the first line of code. Mobile layouts, a dark theme and the live mode aren't
designed yet.

The look is **"Ledger and voice"**: two registers that never mix.

- **Ledger:** the authoritative data, in Inter with tabular figures, on white.
- **Voice:** anything the AI wrote, in a serif (Newsreader), inside a dashed, violet-tinted box
  labelled "AI generated". Violet is used for AI and nothing else.
- Status is always a shape, a word and a colour, so it never depends on colour alone. Colour
  scales run blue to orange, never red to green, and text contrast is checked against WCAG AA.

Working with the real numbers changed some choices:

- **The heat map shows year-on-year growth, not forecast attainment.** Attainment barely moves
  month to month, because the forecast moved with the actuals. The Germany March 2026 dip only
  shows up as growth (−31%).
- **The map has a Europe inset.** Europe holds 6 of the 13 markets and is tiny on a world map.
- **Answers get checked against the data.** The canned answers don't always match the dataset:
  the "at risk" answer names 3 markets while the data flags 6, and the summary calls Spain "close
  to plan" while the data has it off track, and it names the United States the largest market
  while China is larger. So under each answer there's a "Check against the data" note that
  compares those claims with the real numbers. That's my addition, not something the
  assignment asks for, and it's the kind of thing I'd want as a user who has to act on the answer.

The first automated accessibility run changed one colour: the "at risk" amber from the canvas
(#B25E00) measured 4.3:1 on the page background, just under AA. The code uses #A35600, which
passes on every surface. The canvas keeps the original, so the code is the source of truth for
colours now.

### Framework: TanStack Start over Next.js

The assignment asks for React and TypeScript on Next.js (App Router) or an equivalent
meta-framework, naming Remix and TanStack Start. This app is an interactive dashboard that, in
real life, sits behind a login. It doesn't need SEO, and it gains little from server rendering.
For that kind of app I prefer a Vite-based setup: I moved the Path Trader dashboard from Next.js
to Vite for the same reason, and it got faster and simpler to reason about.

TanStack Start gives me Vite and still meets the requirement. Its router has typed search params
validated with Zod, which covers the URL-state requirement without another library. Server
routes can stream, so the mock chat endpoint runs in the same app, and it deploys on Vercel.

I weighed a plain Vite single-page app (the assignment asks for a meta-framework, and server
routes keep the mock API inside the project) and Next.js (zero risk, the reference route drops
straight in, but it brings server-rendering complexity this app doesn't need). What I gave up is
familiarity: I use TanStack Query and Table daily, but not the router or Start. My fallback was
to switch to Next.js if Start blocked me in the first hour.

### Storybook is part of the core, not a stretch goal

The assignment lists Storybook as optional. I'm including it from the start because it's how I
already build components: I used it daily at Bird, and Path Trader's shared UI package has its
own stories with the a11y addon. It's the most honest way to show the component architecture and
the design tokens, and it puts every awkward state of the trust surfaces (high, medium and low
confidence, abstain, error, unresolved citation, stopped stream) on one page without having to
trigger them through the chat. The cost is keeping stories in step with components.

The built Storybook is deployed on its own:
**[market-ops-storybook-xi.vercel.app](https://market-ops-storybook-xi.vercel.app)**. Each
story shows a component in one named state. Interactions (typing, clicking, choosing) are
separate stories, so a story called "Empty" or "Off" really shows that state.

### Styling: Tailwind and shadcn/ui, with tokens as CSS variables

Radix primitives give me accessible dialogs, tabs, toggles and tooltips without building them.
shadcn/ui puts the component source in the repo, so I can change it, and Tailwind reads the
tokens (colour, including status and the diverging scale, spacing, radius, type, motion) from
CSS variables. That makes it a design system, not ad-hoc CSS. I weighed a full component library
(MUI, Mantine); they're faster to start but harder to give a distinct look and heavier to ship.

The primitives sit in `src/ui/`, restyled to the design canvas, and every screen is built from
them. Two choices worth defending: the period and number-format pickers are styled native
`<select>`s rather than custom dropdowns, because the browser's own picker already works with
every screen reader, the keyboard and a phone's native wheel; and the view-mode and map-metric
switches are Radix toggle groups, which give one Tab stop per group, arrow keys between options
and the right radio semantics for free.

### Zod as the single contract

One set of schemas covers the dataset, the chat stream events, the API responses and the alert
form. Types are inferred from the schemas, so there's no `any` and nothing is typed twice, and
the data is checked at runtime where it enters the app.

### One source of truth for the numbers: the fact table

`data.json` carries the same metrics twice: a fact table (one row per market, product and month)
and a block of precomputed KPIs per market for the latest month. While checking the data I
noticed the two disagree. Revenue matches (off by $2 at most, rounding) and growth matches
exactly, but forecast attainment is off by up to 1.1 points: India is at 104.2% from the rows
and 103.1% in the precomputed block.

Showing both would put two different numbers for the same metric in front of the user, on a
console whose whole point is being trustworthy. So I rebuilt every number from one source of
truth, the fact table: revenue, growth, attainment and month-on-month change, for every level
(portfolio, region, market, product) and every month. The starter pack's contract allows this
("you're free to recompute anything from `series`"), and it's the only option that also covers
regions, products and past months, which the precomputed block doesn't.

From the precomputed block I keep only what the rows can't give: market share (external data),
the status flag and the anomaly notes (business judgements). Anyone comparing the dashboard with
`data.json` will see attainment differ by up to 1.1 points; this is why. Tests pin the results to
values computed separately from the raw rows: May 2026 portfolio revenue $22,850,419, Germany at
−31.0% year on year in March 2026.

### A bad link degrades instead of breaking

Every URL param is validated, and an invalid one falls back to its default (`mode=boss` becomes
the executive view). Ids are then checked against the dataset, and an unknown one is dropped, so
`?region=eu&market=atlantis` opens Europe. Someone clicking an old or hand-edited link gets the
closest valid view, not an error page.

### State: URL for the view, TanStack Query for the server, local state for the rest

- **Server state** (dataset, alert rules) lives in TanStack Query: caching, loading and error
  states, and optimistic updates with rollback for the alert form.
- **View state** (drill path, selected markets, period, mode, map KPI) lives in the URL. That is
  what makes a view shareable and back/forward work, and it means every panel reads from one
  place.
- **Ephemeral state** (the chat session, open dialogs) stays in components.

With the view in the URL there's nothing global left to hold, so I'm not adding Redux or
Zustand.

### Streaming: `fetch` with a stream reader, not `EventSource`

The chat endpoint takes the question in a POST body, and `EventSource` only does GET. A `fetch`
with a `ReadableStream` reader handles the Server-Sent Events, and an `AbortController` makes the
Stop button work.

The pieces are split so each can be tested on its own: a pure parser that turns arbitrary network
chunks into validated events (`sse-parser.ts`), a pure reducer for the session's states
(`chat-reducer.ts`), and a hook that connects them (`use-chat-stream.ts`). The hook receives the
network call as a parameter (a "transport"), so the component tests script exactly when each
event arrives, with no faked `fetch` and no timers. A few rules came out of testing:

- A late token after Stop is ignored, so a stopped answer never changes.
- A stream that ends without its final event is shown as cut off, not as a finished answer.
- Reading stops at the final event, which frees the connection and lets Retry start at once.
- The answer element stays the same through streaming and completion, so a screen reader keeps
  its place; the answer is announced once, when complete, never token by token.

### Charts: Recharts for the standard charts, custom SVG for the map and heat map

Recharts covers the time-series and the radar well and I've used it before. Its `responsive`
mode sizes the chart with plain CSS, so it renders on the server too. For the map I'm drawing my
own SVG, so every country is a real focusable link with a label; a map library would hide that.

The country shapes are projected once, at development time (`pnpm map:geometry` runs d3-geo
over the world-atlas outlines) and committed as SVG paths, about 50 KB. The browser gets no
geography library and does no projection work, and the map renders on the server like
everything else. The five European markets are a few pixels wide on a world map, so they also
get a zoomed inset; there they are the focusable, clickable shapes, and on the world map they
are drawn for context only, so a keyboard user meets each market once. For the extra advanced chart I picked the **heat map** (markets by
month) over the growth-vs-share scatter: a heat map is a table, so it's accessible by nature, and
it shows the Germany March dip at a glance.

The heat map is a real `<table>`: one Tab stop, arrow keys between cells, and Enter (or a click)
shows that market and month, as one step the back button undoes. Each cell's spoken label
carries the market, the month and the growth; the printed number drops the "%" so all 24 months
fit across the card. The radar compares markets only, not regions: market share is external
data that exists per market, and a region's share would be a number I made up. Its four scales
are fixed over every market and month, so a shape only moves when its own numbers move. The
markets table uses TanStack Table for sorting; the sort order is local state rather than URL
state, because it's a viewing preference, not what you're looking at. The table follows the
drill path like the other views: in a region it lists that region's markets, and in a market or
product it lists the market's region with the market in view marked, because one row on its own
can't be compared. I chose the heat map over the scatter, so there's no brushing; drilling is how
you narrow the table.

### Drilling in: real links, with history that follows the drill path

Every drill target (map country, risk row, breakdown row, breadcrumb step) is a real link to
the view's URL, so it can be opened in a new tab, copied or bookmarked, and a plain click is
handled in the app without a reload. Components don't know about the router: the page hands
them a small `DrillActions` object, which keeps them easy to test and story. Drilling and
picking a month add a history entry, so Back walks back up the path; display toggles (mode, map
metric, number format) replace the entry, so Back isn't filled with toggle clicks.

The command palette (Search in the top bar, or Cmd+K / Ctrl+K) is a shortcut into the same drill
path: picking a region, market or product calls the same `DrillActions`, so the period is kept
and Back works as usual. I replaced cmdk's fuzzy matching with plain word matching, because
fuzzy matching ranked "North America" first for "germ".

### Replay instead of a fake live feed

The brief suggests a live mode with data updating on a timer. The dataset is a fixed monthly
history, so making numbers tick up would mean inventing them, and the whole point of the
console is that every number traces back to a row. So "live" here is a replay: the play button
next to the period steps the real months forward, one every 1.5 seconds, from a year back (or
from the month you picked) up to the latest. Only the month changes; the drill path, mode and
compared markets stay put. Map colours ease between months, unless reduced motion is on.
Picking a month or following a citation takes over and stops it. Each step replaces the history
entry, so Back after a replay goes to where you were before it, not through twelve months. A
screen reader hears when it starts and where it stopped, not every month.

### Trust: AI text and source data side by side

Each answer sits in a container clearly labelled as AI-generated. Under it, a "Source data" card
shows the cited numbers straight from the dataset, styled like the rest of the dashboard's data.
Confidence is shown with an icon and a word, never colour alone, and an abstention ("I can't
answer that from this data") has its own neutral style. Clicking a citation drills the dashboard
to exactly that evidence.

The design placed citation numbers inline, next to each claim. The canned answers don't say which
sentence each citation supports, so inline markers would be invented. The code numbers the
evidence per answer instead, and the same numbers label the rows of the source data card. A
citation that points at nothing in the dataset is still listed (hiding it would overstate the
evidence), struck through, with the reason.

### The assistant knows what you're looking at

Every question is sent with the view on screen (the drill scope and the month). Ask "How is this
market doing?" while looking at Germany and the answer is about Germany in that month: revenue
against forecast, growth on the year before, the status, the weakest product, and the latest
anomaly, each one cited so it can be checked and clicked. The empty assistant offers "Summarise
Germany, May 2026" as its first suggestion, and each question keeps a small "Asked about" note,
because the conversation stays while you drill elsewhere and an old answer about Germany shouldn't
read as being about Italy.

I want to be clear about what this is: templated text filled with numbers from the same functions
the dashboard uses, not a model. It can describe a view, not reason about it. The canned answers
still win for their own questions, a question about the future still gets "I can't answer that",
and a question nothing matches gets the view summary marked low confidence, saying it didn't
understand rather than pretending it did.

### Alert rules change the dashboard

Markets that match an active rule get a marker in the table, the risk list and the map. That
makes the form part of the product instead of a form for its own sake.

The rules live on their own page (`/alerts`), reached from the header, which also shows how many
markets match right now. The form is React Hook Form with the same Zod schema the API uses, so
the browser and the server refuse the same things: a threshold outside the metric's range, a
rule scoped to "specific markets" with none chosen, and a name that is already taken (checked
against the saved rules). A failed submit lists what needs fixing at the top, each item a link
to its field. Before saving, the form previews which markets the rule would catch today, from
the same matching code the dashboard uses.

Saving is optimistic: the rule appears at once, marked "Saving", and its markers show on the
dashboard straight away. If the save fails, the list goes back to exactly what it was and a
toast says so, with Retry. A "make the next save fail" switch on the page (and `?fail=1` on the
API) shows that path on demand. The API stores rules in server memory, seeded with two examples;
they reset when the server restarts, which on Vercel can happen between visits. For a demo
that's acceptable, and a real product would put them in a database.

### The backend stays a mock

The assignment is explicit that the AI is meant to be faked. Alert rules are kept in memory, and
a switch forces a save to fail so the rollback can be seen working.

## Accessibility

The target is WCAG 2.1 AA, and it's part of "done" for every component, not a later pass.
Three layers check it. Every story runs axe through the Storybook a11y addon, and a violation
fails the run. A Playwright spec runs axe (WCAG 2.1 AA) on whole pages: both dashboard views, a
drilled region, market and product, the alerts page with and without errors, and the chat after
an answer. A keyboard spec drives the important journeys without a mouse: the skip link, the
heat map's arrow keys, sorting the markets table, writing and saving an alert rule, the error
summary taking focus, and the toast's Retry.

What the pass changed:

- a "Skip to main content" link;
- a visible focus outline on map countries;
- solid focus rings everywhere;
- form control borders darkened to 3:1, a new `--control-border` token;
- a spoken "Showing Germany, May 2026" after each drill, Back or period change;
- per-panel error boundaries, so one broken panel doesn't take down the page;
- error and loading states for both pages.

Status is never shown by colour alone: it always has a shape and a word. `prefers-reduced-motion`
turns off the remaining animations. Every chart has a table alternative, and the map and the heat
map are keyboard-reachable data points with full spoken labels.

A pass with VoiceOver found five problems no automated check had caught, all fixed with a test
first: focus was lost after a suggested question (the button disappears), the finished answer
wasn't announced, the form's error summary was read three times and without its problems, and
the evidence chips didn't say what they were. Automated checks are the floor, not the proof.

What I'd add: testing with NVDA and JAWS, not only VoiceOver; checks of what is actually
announced, not just the markup; a Windows high-contrast (forced colours) pass; and a 400% zoom
reflow check on the dashboard.

## Testing

| Layer      | Tool                           | What it covers                                                                                                                                                                                            |
| ---------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit       | Vitest                         | Domain functions (KPIs, aggregation, alert matching, citations, formatting), the Zod contracts, the mock chat server, the alert store                                                                     |
| Component  | Vitest + Testing Library       | Every component's states; the chat panel through its real reducer with a scripted stream (streaming, stop, abstain, low confidence, error, retry); the alert form (validation, optimistic save, rollback) |
| Stories    | Storybook + Vitest in Chromium | Every component state as a story; each story runs as a test with axe, and an accessibility violation fails it                                                                                             |
| End to end | Playwright, production build   | Drilling and the URL, the analyst view, the assistant, creating and rolling back an alert, axe on whole pages, keyboard-only journeys                                                                     |

At the time of writing: 462 unit and component tests, 312 story tests and 42 end-to-end tests,
all run by `pnpm verify` before every push and again in CI.

How: tests go through what the user sees (roles and accessible names), not implementation
details, so they double as accessibility checks. The network is only faked through MSW or a
scripted transport, never by mocking modules. Bug fixes start with a failing test.

What I skipped, on purpose:

- Visual regression (screenshots in CI). Worth it for a design system with a team; for one
  person, reviewing the stories was enough.
- Cross-browser end-to-end runs. Only Chromium runs in CI.
- Automated screen reader output. The semantics are tested, and I did a VoiceOver pass by hand,
  which found five issues that no automated check caught (they're fixed).
- Load or performance tests: there's no real backend to load.

## Key technical decisions

The reasoning for each is in [Front-end approach and decisions](#front-end-approach-and-decisions);
these are the ones that shaped the most code.

1. **Every number comes from the monthly rows.** The source data's own totals disagreed with
   each other, so the app recomputes everything from one fact table. The map, the tiles, the
   assistant's evidence and the alert markers can't contradict each other.
2. **The view lives in the URL**, validated by Zod, with defaults stripped. Sharing, reload and
   Back come for free, and a bad link degrades to a sensible view instead of crashing.
3. **Citations are links.** An answer's evidence drills the dashboard through the same routing
   as a click on the map, so checking a claim is one click and uses no special code path.
4. **Streaming with `fetch` and a reader, not `EventSource`**, so the question can be POSTed and
   Stop can abort the request.
5. **One Zod contract per boundary**, shared by the client and the server: the alert form and
   the alerts API refuse exactly the same input.
6. **A custom SVG map and heat map, Recharts for the rest.** The map needed keyboard-reachable
   countries, an inset for Europe and full control of the labels; the standard charts didn't.
7. **Optimistic alert saves with exact rollback**, and a switch to make the next save fail, so
   the failure path can be seen, not just claimed.

## Engineering standards

Followed (written down in [`CLAUDE.md`](CLAUDE.md), so they apply to me and to the AI alike):

- Strict TypeScript with `noUncheckedIndexedAccess`; no `any`, no `@ts-ignore`, no unexplained
  non-null assertions.
- Zod at every boundary, types inferred from schemas.
- Domain logic as pure functions; derived data computed, never stored.
- One component per file, each with its own test and story; a TSDoc comment on every export and
  a header comment on every module, explaining why rather than what.
- Conventional Commits, small commits that each pass the gate.
- Nothing is pushed unless every check passes, locally and in CI.
- WCAG 2.1 AA as part of "done", not a later pass.

Skipped, and why:

- Pull requests and code review: I push straight to `main` (see below).
- Coverage thresholds: I'd rather test the behaviour that matters than chase a number.
- A changelog and versioning: nothing consumes this as a package.
- Translating the interface text: numbers, currencies and dates follow the chosen locale
  (`Intl`), but the copy is English only.

### Pushing straight to `main`

Commits go straight to `main` here. I'm doing that because this is an MVP built by one person on
a two-day deadline, with no one else to review a pull request. On a real project with a real team
I wouldn't allow it: I'd use the workflow I have on Path Trader and Tavi, where `main` is
protected and developers must create a branch and open a pull request to the right target branch,
with CI and review required before merging.

What doesn't change is the quality gate: nothing is pushed until type checking, ESLint, Prettier,
unit and component tests, Playwright end-to-end tests and the builds all pass. The rules are in
[`CLAUDE.md`](CLAUDE.md).

## How I used AI tools

Most of the code was written by AI. The decisions were not. I decided between Next.js and
TanStack Start, chose to rebuild every number from one source of truth when the data disagreed
with itself, chose a replay of real months over a fake live feed, and decided what was in and out
of scope.

**How I worked**

- I used AI to help me think through the assignment requirements and to build a plan that meets
  them: milestones, plus a decision log. I reviewed the plan and the roadmap carefully before
  any code was written.
- Then I designed the pages on a canvas in Claude Design, with real numbers from the data, to
  see how each screen would look based on the requirements.
- I built milestone by milestone with Claude Code. After every iteration I tested the app end to
  end myself, in the browser, to make sure everything was in place and working.
- I reviewed the most important pieces of code myself, to make sure they are well designed and
  can be understood by any engineer seeing them for the first time.
- For bigger milestones the work was split across parallel agents with clear file boundaries
  (for example, the alerts page and the dashboard markers), and I reviewed the results before
  integrating them.

**Guardrails, so AI can't ship something broken**

- The code is well tested on purpose: if the AI changes something in the wrong place, a test
  fails.
- A pre-push hook runs `pnpm verify`: type check, lint, formatting, unit and component tests,
  story tests with accessibility checks, end-to-end tests on a production build, and the
  Storybook build. Nothing gets pushed with broken tests, lint errors or TypeScript errors, so
  the quality bar holds even with heavy use of AI.
- CI runs the same checks on every push. Even after everything passes locally, the agent makes
  sure CI is green.
- `CLAUDE.md` holds the project rules (checks before every push, naming, comments, state, tests,
  accessibility, scope), so they apply to every session the same way. Project skills in
  `.claude/skills` hold this Storybook version's rules for writing and testing stories. A hook
  makes the agent search for an existing file and say who will use a new one before creating
  it, which stops it from scattering near-duplicates.

**Where I rejected or corrected its output**

- Early components were built inline in big files, with no shadcn/ui primitives and no stories,
  against the plan. I had them redone: every component in its own file with its own test and
  story.
- It marked work as done that wasn't: Sentry was "wired" with no project and no DSN, and the
  screen reader pass was ticked without anyone listening. Both went back to open until they
  were really done.
- Its automated accessibility checks all passed, but when I tested with VoiceOver I found five
  real problems: focus lost after a suggested question, the answer not announced, the form's
  error summary read three times and without its problems, and evidence chips without context.
  Automated checks are a floor, not proof.
- Stories named "Off" or "Empty" showed the opposite state, because their play functions
  clicked or typed on load. Green in the test results, wrong to a human.
- The figures in the source data disagreed with each other. Instead of patching, we rebuilt
  every number from the monthly rows, so there's one source of truth.

**Do's and don'ts**

- Do: give it the rules in writing; make it prove things with tests; review in the browser, not
  only in the diff; keep decisions in a log it can read.
- Don't: accept "done" without evidence; let it loosen a check to get green; let it make the
  calls that need my judgement.

That's how I work with AI day to day: I decide what needs to be decided, and I make sure the AI
follows the guidelines and applies the right solution to the app.

## What I'd do differently with more time

- **A better experience on every device.** The app works best on a desktop today. I'd make sure
  it renders properly, and looks good, on phones, tablets and smaller laptops. That includes a
  more compact top bar for 1280px screens, which wraps to two rows when drilled into a market.
- **Alert rules in a real store with users,** so they survive restarts, plus role-based access
  at the UI layer (who can create rules) behind a stub login.
- **Virtualising the markets table when it grows.** It has 13 rows today (65 with products), so
  virtualising now would only add risk. With thousands of rows I'd use TanStack Virtual and keep
  the table's semantics (row counts via `aria-rowcount` and `aria-rowindex`).
