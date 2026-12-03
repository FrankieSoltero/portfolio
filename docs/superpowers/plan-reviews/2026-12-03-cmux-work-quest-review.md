# Plan review: cmux-work quest card

Plan: `docs/superpowers/plans/2026-12-03-cmux-work-quest.md`
Spec: `docs/superpowers/specs/2026-12-03-cmux-work-quest-design.md`
Gate: overall at least 85, every dimension at least 80, no blocking violation, no ungradable
dimension.

## Round 1 (2026-12-03): BLOCKED — do not execute

Full council, six graders. Overall **81.2**. Structural pre-pass: no blocking finding (one
file-list warning, fixed before the council ran).

| Dimension | Weight | Grader | Skeptic misses | Final |
|---|---|---|---|---|
| D1 Task decomposition & ordering | 15 | 80 | 0 | 80 |
| D2 Verifiability | 20 | 78 | 0 | **78** (under the floor) |
| D3 Spec fidelity & traceability | 20 | 78 | 0 | **78** (under the floor, 1 blocking) |
| D4 Concreteness | 15 | 91 | 0 | 91 |
| D5 Risk & reversibility | 15 | 82 | 0 | 82 |
| D6 Consistency & completeness | 15 | 80 | 0 | 80 |

### Blocking

- **D3, dropped spec action.** The plan's verify steps ("`npx vitest run
  lib/home-quests.test.ts` → all tests pass … Then `npm run typecheck` → exits 0") left out
  the spec's browser check of the rendered page and the `npm run check` gate.

### Minor

- D1: Task 1 bundled the new card, the count correction and the App Store link under one
  verify and one commit.
- D2: Task 2's verify did not check the docs content it specified. The two rows "checked with
  `git diff main`" had no stated passing output. There were no plan-level done criteria.
- D3: The no-push rule named only the owner's approval, not the repository being public. The
  log sentence "It also records that the card was not pushed until the cmux-work repository
  became public" was not in the spec and described a future event. Tasks did not cite spec
  sections. The "after `q.play`" position was a plan addition not marked as one.
- D4: No exact command for creating the branch. The plan did not say how the test reads the
  quests and the counts from the HTML.
- D5: The repository-public condition was not a checked step. The App Store address was not
  checked. No rollback line.
- D6: `npm run check` was named but never run. The docs lines were described, not given.

### Owner question

- D6 asked whether the "not pushed until public" log sentence is written now or after the push.
  The sentence was removed from the plan instead (D3's own fix: it was not in the spec), so
  nothing is left to decide. The condition it described is the spec's Release rule, which the
  owner approved, and it is now the plan's "Release gate" section.

### Fixes applied to the plan

- Tasks split and added: 1 card and count, 2 LastCall link and status, 3 rendered-page test
  (`e2e/home.spec.ts`), 4 docs, 5 final gate (`npm run check`, the browser test, changed-file
  list, diff size, App Store address check).
- Every verify step now gives a command and its expected output, including fail-before steps.
- Exact text added for the template lines, the LastCall line, the style-guide line and the
  log section. The test's way of reading the page is stated.
- Setup commands, per-task spec citations, done criteria, a release gate with the
  repository-public check, and a rollback section added.

Round 2 re-grades all six dimensions, because the rewrite touched every task.

## Round 2 (2026-12-03): PASS

Full council on the rewritten plan, all six dimensions re-graded, skeptic pass on every score
of 90 or more. Overall **90.6** (round 1: 81.2). No blocking violation, no dimension under the
floor, no owner question.

| Dimension | Weight | Grader | Skeptic misses | Final |
|---|---|---|---|---|
| D1 Task decomposition & ordering | 15 | 91 | 0 | 91 |
| D2 Verifiability | 20 | 91 | 0 | 91 |
| D3 Spec fidelity & traceability | 20 | 92 | 0 | 92 |
| D4 Concreteness | 15 | 90 | 0 | 90 |
| D5 Risk & reversibility | 15 | 91 | 0 | 91 |
| D6 Consistency & completeness | 15 | 88 | 0 | 88 |

### Minor findings, not applied to the plan

The plan is executed as it passed. These are handled as notes for the executor:

- Task 3's fail-proof step overwrites `public/index.html` in the working tree for a moment, so
  Task 3 runs to its end before Task 4 starts, although the table allows them side by side.
- Task 3's fail-proof run must fail on the page's assertions (card order, header, App Store
  link, status), not on a build or setup error.
- The App Store check pins the full redirect address. If only the country or the name part of
  that address differs while the status is 200 and it still ends in `/id6757134128`, that is
  reported to the owner as a note, not treated as a dead listing.
- The App Store check is repeated at the release gate, together with the repository check.
- The browser test runs in the three browsers named in `playwright.config.ts` (chromium,
  firefox, webkit).
- The spec says "local dev server" for the browser check; the plan uses Playwright's own
  production build and server instead, which is the stricter reading.
- A rollback push after release would also need the owner's approval.

## Addendum plan: the old count check

Plan: `docs/superpowers/plans/2026-12-03-cmux-work-quest-addendum.md`. During execution an
implementer found that `room-planner/site/siteIntegration.test.ts` pins the old header count, a
file the main plan missed. The whole-branch review confirmed it as a plan defect. The fix is a
separate two-task plan, both tasks mechanical, so it gets the lite review (one reviewer, all six
dimensions).

### Addendum round 1 (2026-12-03): BLOCKED — do not execute

Overall **83.5**. D1 88, D2 86, D3 **78**, D4 90, D5 88, D6 **72**.

- Blocking, D3 (owner decision): the plan recorded the owner's "yeah push the PR and deploy" as
  a decision to delete the test, but that reply answered the push question and did not choose
  between deleting and updating. Put to the owner as a direct question; the owner chose
  "Delete it (Recommended)". The plan now quotes that answer.
- Blocking, D6: the addendum plan file was expected in the changed-file list and the clean
  status, but no step committed it. A Setup step with the commit was added.
- Minor, applied: the final gate's reliance on the main plan's tasks is stated; the `21` and
  `18` expected numbers say where they come from; the rollback names the pull request's merge
  commit and says that merging is what deploys.

### Addendum round 2 (2026-12-03): PASS

Lite review of the corrected addendum plan. Overall **89.7** (round 1: 83.5). D1 92, D2 90,
D3 90, D4 90, D5 88, D6 88. No blocking violation, no owner question. Four minor notes, not
applied (the plan is executed as it passed): the full-suite step in Task 1 repeats in the final
gate; the Lesson lines go at the end of the 2026-12-03 section, which is the end of the file;
the two `curl` checks change nothing; the `17` in the log's line count comes from the main
plan's Task 4 commit.
