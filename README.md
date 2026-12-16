# Market Operations Console

> **Status: work in progress.** This README grows with the project. Sections marked
> _(planned)_ describe what is decided but not built yet.

**Live:** https://market-ops-console-pearl.vercel.app (deploys from `main` on every push)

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

## Design

I designed every screen before writing code:
**[design canvas](https://claude.ai/artifact/3mmZMErBP2LkhfKdqNisRd#page-dcb81aee8d83)**.

It has the Executive overview, the Analyst deep-dive (drilled into Germany, March 2026), every
state of the assistant, the alert form, the accessible alternatives and keyboard behaviour, the
design tokens, and the map component. The numbers on it are the real ones from `data.json`, and
the map uses the same world-atlas shapes the code uses.

## Running it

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
| Forms and feedback      | React Hook Form + Zod resolver; sonner for toasts (announced, with an action)       |
| Streaming               | `fetch` + `ReadableStream` + `AbortController` over Server-Sent Events              |
| Component workbench     | Storybook with the a11y addon                                                       |
| Testing                 | Vitest, React Testing Library, Playwright                                           |
| Observability           | Sentry, `web-vitals`                                                                |
| Deploy and CI           | Vercel, GitHub Actions                                                              |

The reasons behind each choice are in [Decisions so far](#decisions-so-far).

## Project structure _(partly built)_

```
src/
  routes/
    __root.tsx           App shell and providers (QueryClient, theme, error tracking)
    index.tsx            The console page; its search params are the view state
    api/data.ts          GET: the dataset, validated with Zod (stands in for a real API)
    api/chat.ts          POST: the mock assistant, streams Server-Sent Events
    api/alerts.ts        GET/PUT: alert rules, kept in memory (can be forced to fail)
  contract/              Zod schemas and the types inferred from them
  server/                Server-only logic behind the API routes (the mock assistant)
  observability/         Error reporting (Sentry, when configured) and Web Vitals
  domain/                Pure functions, no React and no I/O: aggregation, KPIs,
                         scope insights, number/date formatting, citation resolution,
                         checking answers against the data
  state/                 View-state schema (URL), data hooks (TanStack Query)
  chat/                  Stream parser, chat reducer hook, chat components
  dashboard/             Header, breadcrumb, KPI tiles, risk list, map (with its
                         pre-projected shapes), revenue trend, breakdown table, and
                         and, in the analyst view, the radar comparison, growth heat
                         map and sortable markets table
  alerts/                The alert rules page: rule list, rule form, error summary,
                         live preview of matching markets
  ui/                    The design system: shadcn/ui primitives restyled with the tokens
                         (button, toggle group, native select, card, table, textarea,
                         badge, skeleton) and shared pieces built on them (chart frame,
                         error boundary and its fallbacks, status shape and badge)
scripts/                 build-map-geometry.mjs: projects the map shapes once
  data/                  data.json and fixtures.json from the starter pack
tests/e2e/               Playwright tests
.storybook/              Storybook config and decorators
```

Every component lives in its own file, with its own test (`*.test.tsx`) and its own story
(`*.stories.tsx`) next to it. Screens are composed from the primitives in `ui/`, so there are no
hand-built buttons, selects or toggles inside feature code.
Built so far: the app shell and design tokens, the contracts (`contract/`), the domain
layer (`domain/`), the dataset query and URL view state (`state/`), both API routes, the mock
assistant, the assistant panel (`chat/`), the executive dashboard (`dashboard/`: header with
drill path, period and number format, KPI tiles, map with Europe inset, needs-attention list,
revenue trend, breakdown down to products), the analyst view (radar comparison of up to four
markets kept in the URL, a markets-by-month growth heat map you can drive from the keyboard,
and a sortable table of every market), and the full check pipeline (pre-push hook and CI).
Also built: the alert rules page with its form and the alert markers on the dashboard. Still
to come: the extra polish listed in the roadmap.

The split follows one idea: **the further from the screen, the purer the code.** `contract/`
and `domain/` know nothing about React, so the numbers can be tested on their own. Components
read state and render; they don't calculate business rules.

## Decisions so far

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
state, because it's a viewing preference, not what you're looking at.

### Drilling in: real links, with history that follows the drill path

Every drill target (map country, risk row, breakdown row, breadcrumb step) is a real link to
the view's URL, so it can be opened in a new tab, copied or bookmarked, and a plain click is
handled in the app without a reload. Components don't know about the router: the page hands
them a small `DrillActions` object, which keeps them easy to test and story. Drilling and
picking a month add a history entry, so Back walks back up the path; display toggles (mode, map
metric, number format) replace the entry, so Back isn't filled with toggle clicks.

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

### Errors, Web Vitals and bundle size

Every error the app catches and handles (a crashed chart or section, a failed or cut-off chat
answer, a failed alert save) goes through one function, `reportError`, tagged with where it
happened (`section`, `feature: chat`, `feature: alerts`). With a Sentry DSN configured, that is
Sentry; without one, the console. The Sentry SDK is loaded on demand and only when a DSN is set,
and it reports errors only: no tracing or session replay, which would add weight and collect
more than a demo needs. The live deploy has a DSN set in Vercel, and its errors arrive in Sentry
tagged with the environment (production or preview).

Core Web Vitals (LCP, INP, CLS, FCP, TTFB) are measured with the `web-vitals` library and sent
to `POST /api/vitals`, which validates them with a Zod contract and logs one line each (visible
in the Vercel function logs). A real product would forward them to its monitoring.

The map and the two Recharts charts are loaded as separate chunks (`React.lazy`). The server
still renders them into the HTML, so nothing changes on screen; what changes is that the
dashboard's own code no longer carries the charting library and the world geometry, so the rest
of the page becomes interactive without waiting for them. The tables that stand in for the
charts are not lazy. Client JavaScript from `pnpm build` (raw / gzip):

| Chunk                                    | Before          | After           |
| ---------------------------------------- | --------------- | --------------- |
| Shared entry (React, router, Query, Zod) | 518 KB / 159 KB | 519 KB / 159 KB |
| Dashboard route                          | 589 KB / 169 KB | 92 KB / 28 KB   |
| Recharts (lazy)                          | in the route    | 320 KB / 93 KB  |
| Revenue trend chart (lazy)               | in the route    | 96 KB / 25 KB   |
| Map with world geometry (lazy)           | in the route    | 54 KB / 19 KB   |
| Comparison radar (lazy)                  | in the route    | 33 KB / 9 KB    |

### Accessibility is tested, not just intended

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
turns off the remaining animations. I haven't done a session with a real screen reader yet; the
checks cover roles, names and live regions.

### Pushing straight to `main` (an MVP exception)

Commits go straight to `main` here. I'm doing that because this is an MVP built by one person on
a two-day deadline, with no one else to review a pull request. On a real project with a real team
I wouldn't allow it: I'd use the workflow I have on Path Trader and Tavi, where `main` is
protected and developers must create a branch and open a pull request to the right target branch,
with CI and review required before merging.

What doesn't change is the quality gate: nothing is pushed until type checking, ESLint, Prettier,
unit and component tests, Playwright end-to-end tests and the builds all pass. The rules are in
[`CLAUDE.md`](CLAUDE.md).

## Coming next

Setup instructions, architecture overview, productionising, accessibility, testing, engineering
standards, how I used AI tools, and what I'd do with more time.
