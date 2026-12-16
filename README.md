# Your Financial Journey: Interactive MAP prototype

## Live demo

https://upwork-demo-w1238-consultant-develo.vercel.app


A clickable companion-site prototype for Bill Wheeler’s book *Your Financial Journey*. It walks one full path
through the concept, so discovery calls have something concrete to react to.

## What it demonstrates

- **Journey home (`/`)**: all eight MAPs in two groups, Foundational and Financial. Each card has a summary and a
  “Why this matters” (Appreciation) blurb. Seven of them are overview cards marked “Coming in Phase 2”.
- **Cash Flow Allocation MAP (`/maps/cash-flow`)** has four tabs:
  - **Learn**: four lesson cards with next and previous buttons.
  - **Tool**: the Excel cash-flow allocation sheet rebuilt as a live web calculator. It shows totals, percentages
    and unallocated dollars, with a bar chart against the 25/20/55 guideline.
  - **Assess**: a 5-question self-assessment that gives a 0–100 readiness score and a short interpretation.
  - **Goal & Jobs**: one goal (text, amount, date), 1–3 jobs from a seeded list or typed in, and **Generate Job
    Plans**, which returns steps, a time estimate, resources and help needed.
- **Weekly Plan (`/plan`)**: a Mon–Sun calendar. Drag a job onto a time, or use the Day and Time pickers. Tick off
  steps to fill the progress bar for each job and for the MAP.
- **Reset demo** (in the header) clears everything this browser saved.

### Where data lives

Seed content (MAPs, lessons, questions, job templates, guideline) is `data/seed.json`. Everything the visitor
enters is stored in one compact, httpOnly cookie, `yfj_state`, written by a server action. There is no database
and no server memory, so the demo behaves the same across serverless instances and survives a reload.

### AI Job Plans: bring your own key

- **With your own key** (Settings → Anthropic, OpenAI or Google): the browser calls the provider directly
  through the Vercel AI SDK. The key is kept only in this browser’s `localStorage` under the `byok` key.
- **Without a key**: `POST /api/job-plan` queues the prompt on the author’s shared endpoint (`DEMO_LLM_URL`, set at
  deploy time and never in the repo), and the browser polls it for up to 3 minutes. This path is slow, and the
  UI says so.
- **If neither is available**, you get seeded Job Plans from the book, with a hint pointing to Settings.

The demo holds no API key or credential of its own.

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Without `DEMO_LLM_URL` the shared fallback is off. Job Plans then use your own key, or seeded plans if you have none.

## Tests

Playwright acceptance tests live in `tests/`, one file per acceptance criterion:

```bash
pnpm exec playwright install chromium
pnpm test                 # or PORT=3100 pnpm test if port 3000 is busy
```

The tests never call a real model. They run with the shared fallback off, and use a `mock` provider in
`localStorage.byok` for the AI happy path.

*Educational prototype only, not financial advice.*
