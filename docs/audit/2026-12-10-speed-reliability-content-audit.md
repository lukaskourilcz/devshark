# Speed, reliability and content audit, 10 December 2026

Baseline: `main` at `df1f8840` (PR #712). Every review in this audit was done by a model. Nothing here is a human review, and the ledger rows say so (`reviewer.kind: "model"`).

## Summary

| Area | Result |
|---|---|
| Question answer keys | 2,134 served questions answered without the key. No wrong key. |
| Question text | 60 questions corrected (PR #716): 3 high, 25 medium, 32 low. |
| Coding tasks | 586 non-React tasks solved from the description alone; all 586 pass their visible and hidden checks. 21 text corrections: 8 real defects and 13 low ones. |
| Text outside the ledger | 4 level intros corrected. Glossary and concepts clean. |
| Documentation links | 349 links requested; all resolve. 3 pointed at the wrong page and are fixed. |
| Client tests | 2,150 tests, three runs, no flaky test. |
| Speed | Initial load 215,427 of 216,000 gzip bytes. Learn map served from the CDN. Cold function starts cost 1.1 to 1.8 s. |
| Not covered | 183 React tasks (no blind solve), FDE path content, browser and SQL flake runs, authenticated production flows. |

## Content

### Method

Each batch went to a separate model that saw only what a learner sees.

- **Questions (27 batches).** The verifier answered every question from the question and options, wrote its answers to a file, and only then opened the key, explanation and hint. A script compared the blind answers with the keys.
- **Coding tasks (15 batches).** The verifier wrote a solution from the prompt, starter and visible checks, without reading `lib/coding`. A grader built from `runChecks` in `lib/coding/sandbox.ts` ran each solution against the visible and hidden checks. Several verifiers also graded a second solution that follows the hint or approach literally; that is where the real defects appeared.
- **Level intros, glossary, concepts.** One verifier read every statement and checked those it could by running code or reading current documentation.

### What the evidence does and does not show

- The key check is strong: 2,133 of 2,134 blind answers match, and the one mismatch (`rm-db-92`) was the verifier's slip.
- The explanation and hint checks are weaker. Verifiers ran code for git, SQL, CSS, DSA and part of Node.js, and fetched documentation for security, Next.js and DevOps. Most conceptual items were judged from the model's own knowledge. Two early verifiers (`javascript-1`, `javascript-2`, `typescript-1`) reported executing snippets with too few tool calls to have done so; treat their explanation checks as a read-through.
- For coding tasks, a pass proves one reasonable solution passes. A different valid solution can still meet an unstated hidden requirement. The defects below were all found that way.

### Questions: 60 corrected

| Class | Count |
|---|---:|
| Explanation states something false | 26 |
| Wording | 10 |
| Outdated | 8 |
| Hint names or all but names the key | 8 |
| Second defensible answer | 5 |
| Hint points at a wrong option | 3 |

The three that changed what a learner is graded on or taught:

- `rm-node-18`: Node 22.7+ detects module syntax and runs an `import` in a typeless `.js` file, so "Nothing is needed" was defensible. Reproduced on Node 24.
- `rm-node-93`: the explanation said `server.listening` is false on the line after `listen()`. It is already true. Reproduced on Node 24.
- `rm-general-127`: "The module has no branches" was a second correct answer at 100% line coverage.

Answer positions repeat in the source (HTML keys are index 1 in 45 of 48 questions, DSA Advanced cycles 0, 3, 2, 1). This is harmless: `api/quiz/questions.ts` and `lib/roadmap/payload.ts` shuffle options per request.

### Coding tasks: 21 corrections

Defects where a learner who followed the task's own guidance failed:

| Task | Defect | Fix |
|---|---|---|
| `ts-mh-import-rows` | The skeleton called `schema[key](cell)`, passing `schema` as `this`; two hidden checks assert `this === undefined`. | The skeleton reads the parser into a variable first. |
| `js-count-by-key` | Hint and approach said to reduce from an empty object; `{}` fails hidden checks on `__proto__`, `constructor`, `toString`. | Both name `Object.create(null)`. |
| `js-mh-settings-diff` | The approach led to `Object.hasOwn`; a hidden check uses a non-enumerable property. | The approach uses `Object.keys(after)`. |
| `alg-dsa-max-gap` | The 2n read budget failed a one-pass solution that reads `values[i]` three times. | The prompt says every `values[i]` is a read. |
| Full-stack DELETE stages (27 tasks share the sentence) | `{deleted:ID}` had no type; hidden checks need a number. | The prompt says a number and gives an example. |
| `js-evolving-debug-5` | The prompt assumed the first attempt throws; it returns NaN. | The prompt allows for both. |
| `js-easy3-cache-or-load` | The prompt said to store in `cache[key]`; a hidden check uses the key `__proto__`. | The prompt names `Object.defineProperty` for that key. |
| `js-mh2-table-of-contents` | A hidden check has a title containing U+2028, which `.` does not match. | A hint says so and names `[^]*` and the `s` flag. |

The other 13 are missing spaces in three DSA Advanced prompts, three references to an unseen "senior" solution, one to a "filter/map reveal", two hints with wrong values or direction, one miscounted bug list and three wrong reference links.

Left unchanged, for the owner or a later pass:

- Nine difficulty labels the verifiers thought one step off (for example `js-lru-cache` and `alg-dsaa-stable-record-sort` labelled hard, `js-evolving-calculator-3` labelled medium). These are opinions and the difficulty review of 2 December owns the labels.
- `alg-dsa-frequency-index`: the function is named `mostFrequent` but returns one count per query. Renaming it changes the starter and every check.
- `ts-mh-check-a-form`: the receiver rule is stated only in a dense paragraph.
- Boilerplate skeleton comments in several DSA Advanced tasks.

### Text no review covered

`client/src/lib/levelIntros.ts`, `shared/glossary.ts` and `shared/concepts.ts` are not in the ledger. Four intros were wrong or outdated and are fixed: Next.js Middleware (renamed Proxy in Next.js 16), automatic fetch caching (opt-in now), `useCallback` preventing child re-renders (only with `memo`), and the Whitespace language ignoring line breaks. An edit to these files is served at once; nothing withholds it.

## Speed

Measured on the baseline with a production-shaped build.

- **Initial load:** four files, 215,427 gzip bytes against a 216,000 budget (`npm run check:bundle`). 573 bytes of headroom, so the next shared component added to the shell will fail the gate.
- **Largest lazy chunks:** the TypeScript compiler worker (1.09 MB gzip, coding only), the editor (174 kB), PostHog (132 kB, after consent), the email rich-text editor (131 kB, admin only).
- **Production, 19 read-only requests:** warm responses 90 to 230 ms. The first request to a cold function took 1.1 s (`/api/health`) and 1.8 s (`/api/quiz/roadmap`). The public Learn map answered `x-vercel-cache: HIT` on the second request.
- **CI:** `browser` took 19 min 28 s and `coding` 17 min 16 s on PR #716; every other job finished in under 6 minutes. These two set the time from push to merge.

Proposals, in order of effect:

1. Cold starts are the largest delay a learner can meet and are already tracked in #636. The measurement that issue still needs is the hosted per-handler breakdown.
2. Split the `browser` CI job. It runs Playwright, the responsive matrix in both themes, Storybook and Lighthouse in sequence; two parallel jobs would roughly halve the wait.
3. Raise the bundle budget deliberately or move something out of the shell before the next feature lands, not when the gate fails.

Not measured here: Lighthouse and CDP interaction timings, database plans, grading latency. Epic F measured them on 19 to 24 November and little server code has changed since.

## Reliability

- **Server code merged since 24 November:** the diffs of `practice-handlers.ts`, `csp-reports.ts`, `auth.ts`, `referral.ts` and `react-isolated.ts` were read and no defect found; timeouts now answer 503 consistently. Migration 090 was not reviewed.
- **Client suite:** 219 files, 2,150 tests, passed three times in 56 to 60 s.
- **Content gate:** worked as designed during this audit. Each of the 81 edits withheld its item until the new ledger row was written, and `test:launch` confirmed every served item has a current row.
- **Deploys:** a merge to `main` does not reach production. The Ignored Build Step cancels Git production builds, so each release needs `vercel deploy --prod` by hand. This is the main reliability risk found: a fix can be merged and believed live while production still serves the old build. The owner decision is already in `NEEDED.md`.

Not run: the Playwright and SQL suites three times each, the offline and mid-submit failure walk in a browser, idempotency replays against a database, and a check for recurrence of the 503 in #689.

## Follow-ups

1. Blind-solve the 183 React tasks. The grader used here does not run the React suite; it needs `runReactSuite` from `lib/coding/react-runner.ts`.
2. Check the FDE path's 197 check questions and 38 lessons the same way before the path reopens.
3. Put `levelIntros.ts`, `glossary.ts` and `concepts.ts` under a hash check like `audit:native-reviews`, so a later edit to them is noticed.
4. Decide the nine difficulty labels and the `mostFrequent` rename.

## Second pass, 10 December 2026

The first pass left five things unchecked or only partly checked: the 183 React tasks, repeat runs of the browser and SQL suites, Lighthouse and hosted cold starts, the Supabase advisors, and explanation checks that leaned on the model's memory. The second pass covered all five. As before, every review was done by a model and the ledger rows say so (`reviewer.kind: "model"`, passes `independent-evidence-check` and `independent-blind-solve`).

### Content: questions checked against evidence

A verifier went through 1,731 questions in 20 batches (JavaScript, TypeScript, Node.js, React, AI, General, HTML, System Design, Algorithms, Next.js, Security, DevOps, Databases). It listed the factual claims in each item and checked every claim it could by running code or quoting a primary source (MDN, nodejs.org, typescriptlang.org, react.dev, nextjs.org, RFCs, OWASP, NIST, vendor documentation). A claim the verifier merely "knew" did not count. Each item was labelled with its strongest method:

| Method | Items |
|---|---:|
| Executed (Node 24, tsc 5.9, React 19.3, PostgreSQL 17, SQLite, git, npm, a Next.js 16 build) | 741 |
| Executed and a primary source | 308 |
| Primary source only | 476 |
| Reasoned (definitions, arithmetic, trade-offs) | 202 |
| Unchecked | 4 |

No answer key was wrong. 38 fields in 37 questions were corrected (4 medium, 34 low): 27 false explanation sentences, 6 wording, 2 outdated, 2 hints that pointed the wrong way and 1 hint that named the key. Examples:

- `rm-ts-199` said `ReturnType<string>` resolves to `never`; tsc reports TS2344 and the type becomes `any`.
- Six TypeScript explanations said a type error stops the program from existing at runtime. By default `tsc` still emits JavaScript, and the emitted code runs.
- `rm-next-41` and `rm-next-63` said `getServerSideProps` is ignored inside `app/`; a Next.js 16 build stops with `"getServerSideProps" is not supported in app/`.
- `rm-db-44` called `orders.* = users.*` invalid SQL; PostgreSQL 17 runs it as a whole-row comparison.
- `rm-devops-73` said an always-on queue worker needs your own compute; Vercel now documents always-on processes. The key still stands, but option 2 is now partly defensible on Vercel, so an editor may want to replace it.

Not covered by this pass: CSS, Git, DSA and DSA Advanced (343 questions). The first pass already ran their code, SQL and git commands.

### Content: React coding tasks

All 183 React tasks were solved from the prompt, starter and visible suite alone and graded with `runReactSuite` against the visible and hidden cases. A grader built for this audit first passed the reference solutions and failed the untouched starters, which shows it grades correctly. For 88 tasks a second page followed the skeleton, hints or approach literally; 15 of those failed.

31 findings (16 high, 8 medium, 7 low) were fixed in 23 commits:

| Defect | Tasks |
|---|---|
| A hidden case requires something the prompt does not say | Full-stack stage 8 and its checkpoint (No items when the filters match nothing, 9 tasks), `react-evolving-board-3` line (repeated undo), `react-evolving-form-2` line (trimmed values after Back), `react-mh-search-as-you-type` (a non-ok answer is a failure), `react-optimistic-todo` (endpoint), `react-path-state-2` (visible button text) |
| A prompt contradicts a hidden case | `react-path-state-5` (a blank name clears the message) |
| A hidden case is stricter than the prompt | `react-evolving-board-2` read the Delete button's `aria-label`; the case now accepts the label or the text |
| The task's own skeleton or approach leads to a failing page | `react-weather-style-dashboard` (the skeleton could not pass), `react-post-a-new-post`, `react-mh-autosave`, `react-get-one-user`, `react-loading-state`, `react-mh-menu-button`, `react-easy2-cancel-the-reminder`, `react-easy3-send-latest-draft`, `react-easy3-characters-left` |
| Wording | 6 tasks |

### Reliability

- **Browser suite:** 372 Chromium tests passed three times in a row locally (7.5 to 7.6 min each), with no flaky test. Of the last 150 CI runs, 4 failed in the browser job and passed on rerun. Three of those were the same cause: the monitoring SDK samples one page load in ten and posts an envelope to `/api/<id>/envelope/`, and four specs counted that request as a forbidden write. They now leave it out (`isMonitoringEnvelope` in `tests/browser/console-clean.ts`). The fourth (`learning-release.spec.ts`, a `NaN` font size, run 45500797702) did not recur and is not explained.
- **SQL suite:** the CI `sql` job on the merged main commit was rerun three times and passed each time (44 to 50 s). A local run failed in setup because it skipped the Realtime fixture CI loads as `supabase_admin`; that is a fault in the local setup, not in the app.
- **Supabase advisors (production):** no errors or warnings. The informational notes need no change: 40 tables with RLS and no policy are reached only by the service role; `friendships` has no primary key because `blocked_by` is nullable and the unique key treats nulls as equal; 7 indexes unused so far serve low-traffic features. One owner setting: Auth uses a fixed 10 connections rather than a percentage.

### Speed

- **Lighthouse, production, three runs per profile** (medians): performance 100 on `/`, `/learn` and `/coding`, mobile and desktop. LCP 915 to 930 ms on mobile and 258 to 262 ms on desktop, CLS at most 0.003, TBT at most 3 ms. The local machine was running the coding suite at the same time, so these are, if anything, pessimistic.
- **Hosted cold starts:** 60 anonymous requests and 24 with the CDN bypassed, posted on #636. The first request on a fresh instance spends about 1.4 s inside the roadmap handler (warm: 48 ms). Each Upstash call costs about 44 ms from `arn1`, and `enforceClassRateLimit` makes two in a row on every `/api/quiz/questions` and `/api/quiz/daily` request.

### Work packages from this audit

| Id | Work package | Owner | Blocked by |
|---|---|---|---|
| W1 | Take both rate-limit buckets in one Upstash round trip | ai | None |
| W2 | Cut the first-request cost of the roadmap handler | ai | Tracked in #636 |
| W3 | Put level intros, glossary and concepts under a hash check | ai | None |
| W4 | Check the FDE path content before it reopens | ai | None |
| W5 | Decide nine difficulty labels, the `mostFrequent` rename and `rm-devops-73` option 2 | owner | None |
| W6 | Restore headroom under the initial-load budget | ai | None |
| W7 | Split the browser CI job | ai | None |

Issue numbers (created 10 December 2026): W1 #718, W2 #636 (existing, measurements in a comment), W3 #719, W4 #720, W5 #721, W6 #722, W7 #723. All carry the `audit-2026-12-10` label.
