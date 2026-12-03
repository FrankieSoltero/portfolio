# cmux-work Quest Card Addendum Implementation Plan

> **For executors:** execute with soltero-skills:lean-sdd. The Task Dependency
> Table below is the scheduling and review-depth contract.

**Goal:** Remove the one old test that pins the previous quest-log header count, so the full
gate passes on branch `cmux-work-quest`, and run that gate.

**Architecture:** `docs/superpowers/plans/2026-12-03-cmux-work-quest.md` (the main plan) changed
the home page header from `7 quests · 7 cleared` to `10 quests · 10 cleared` and added
`lib/home-quests.test.ts`, which checks the count against the card list. It missed an older
test in `room-planner/site/siteIntegration.test.ts` that pins the literal `7 · 7` and now
fails. This addendum deletes that one test case, records it in the fixes log, and replaces the
main plan's Task 5 (final gate), which could not pass before this change.

**Tech stack / test runner:** vitest (`npx vitest run room-planner/site/siteIntegration.test.ts`;
whole suite `npm run test`); Playwright (`npx playwright test e2e/home.spec.ts`). Full gate:
`npm run check`.

**Spec:** `docs/superpowers/specs/2026-12-03-cmux-work-quest-design.md`, "The header numbers
(settled: choice A)" and "Verification". **Owner decision (2026-12-03, in the session's pane):** asked "which do you
want for this test?" with the choices "Delete it (Recommended)" and "Update to 10 · 10", the
owner chose "Delete it (Recommended)". Separately, the owner approved the release with "yeah
push the PR and deploy".

## Global Constraints

- Work on the local branch `cmux-work-quest`. This plan's tasks never push, open a pull request
  or merge; the release follows the main plan's "Release gate".
- Never stage `Multiplayer_AI_Sprite.aseprite` or `HANDOFF.md`.
- Nothing outside this project folder is changed.
- `public/index.html`, `public/support.js`, `public/Style Tile.dc.html`,
  `lib/home-quests.test.ts` and `e2e/home.spec.ts` are not edited.
- Every string under "Exact values" is copied character for character.

## Setup (executor, before Task 1)

The branch `cmux-work-quest` already holds the main plan's five commits. Commit this plan and
the updated review report, so that Task 2's file list and clean-status rows can hold:

```sh
git add docs/superpowers/plans/2026-12-03-cmux-work-quest-addendum.md docs/superpowers/plan-reviews/2026-12-03-cmux-work-quest-review.md
git commit -m "docs(site): addendum plan for the old quest count check"
```

Expected: `git status --short` prints only `?? Multiplayer_AI_Sprite.aseprite`.

## Task Dependency Table

| Task | Files touched | Depends on | Risk tier |
|------|---------------|------------|-----------|
| 1. Remove the old count check | `room-planner/site/siteIntegration.test.ts`, `docs/fixes-log.md` | — | mechanical |
| 2. Final gate | — | 1 | mechanical |

Task 2 also rests on the main plan's Tasks 1 to 4, which are already committed on this branch
(`e3932f8`, `e68cf90`, `b9868c3`, `8b1d0cb`). Task 1 changes the test and the log in one commit
on purpose: the log line describes that deletion.

---

## Task 1: Remove the old count check

**Spec:** "The header numbers (settled: choice A)"; "Verification", third bullet
(`npm run check` passes).

**Files:**
- Modify: `room-planner/site/siteIntegration.test.ts`
- Modify: `docs/fixes-log.md`

**Interfaces:**
- Consumes: nothing.
- Produces: nothing.

**Behavior:**

| Case | Input / state | Expected |
|------|---------------|----------|
| Old check removed | `room-planner/site/siteIntegration.test.ts` | The `it('counts seven quests, all cleared', …)` case (three lines) and the one blank line after it are deleted. The file's other three tests, its imports and its header comment are unchanged, and one blank line still separates the two tests around the deleted case. |
| Count still guarded | `lib/home-quests.test.ts` | Unchanged; it still checks `questCount` against the card list. |
| Log: change recorded | `docs/fixes-log.md`, section `## 2026-12-03 — cmux-work quest, LastCall App Store link, quest count`, `### Changes` | The two exact "Changes" lines below are inserted directly after the bullet that starts `- New tests:` (after its second line, before the blank line). |
| Log: lesson recorded | same section, `### Lesson` | The two exact "Lesson" lines below are appended at the end of the file. |
| No other change | both files | No other line is added, changed or removed. |

**Exact values:**

The lines removed from `room-planner/site/siteIntegration.test.ts` (and the blank line that
follows them):

```ts
  it('counts seven quests, all cleared', () => {
    expect(indexHtml).toContain('questCount: 7, clearedCount: 7');
  });
```

The "Changes" lines added to `docs/fixes-log.md`:

```markdown
- Removed the old count check from `room-planner/site/siteIntegration.test.ts` ("counts seven
  quests, all cleared"). It pinned `7 · 7`; `lib/home-quests.test.ts` now owns the count.
```

The "Lesson" lines added to `docs/fixes-log.md`:

```markdown
- Before changing a value, search every test for it. The plan's search covered `e2e` and
  `scripts` only, so it missed the Room Planner test that pinned the old count.
```

**Verify:**
1. Before the edit: `npx vitest run room-planner/site/siteIntegration.test.ts` → 1 failed, 3
   passed (the failing test is "counts seven quests, all cleared").
2. After the edit: `npx vitest run room-planner/site/siteIntegration.test.ts` → exits 0,
   3 passed.
3. `npm run test` → exits 0, no failed test.
4. `git diff --numstat main -- room-planner/site/siteIntegration.test.ts` →
   `0	4	room-planner/site/siteIntegration.test.ts`.
5. `git diff --numstat main -- docs/fixes-log.md` → `21	0	docs/fixes-log.md` (17 lines from the
   main plan's Task 4, plus the 4 lines added here).

**Commit:** `test(site): drop the old quest count check from the Room Planner site test`

---

## Task 2: Final gate

**Spec:** "Verification", third bullet; "Not changed"; "Release". This task replaces Task 5 of
the main plan.

**Files:** none. This task changes no file and makes no commit.

**Interfaces:**
- Consumes: the finished branch (main plan Tasks 1 to 4, and Task 1 above).
- Produces: nothing.

**Behavior:**

| Case | Command | Expected |
|------|---------|----------|
| Full gate | `npm run check` | Exits 0. |
| Browser test | `npx playwright test e2e/home.spec.ts` | Exits 0; `18 passed` (the spec's 6 tests in each of chromium, firefox and webkit). |
| Only the planned files changed | `git diff --name-only main` | Exactly: `STYLE_GUIDE.md`, `docs/fixes-log.md`, `docs/superpowers/plan-reviews/2026-12-03-cmux-work-quest-review.md`, `docs/superpowers/plans/2026-12-03-cmux-work-quest-addendum.md`, `docs/superpowers/plans/2026-12-03-cmux-work-quest.md`, `docs/superpowers/specs/2026-12-03-cmux-work-quest-design.md`, `e2e/home.spec.ts`, `lib/home-quests.test.ts`, `public/index.html`, `room-planner/site/siteIntegration.test.ts`. |
| Page change is the planned size | `git diff --numstat main -- public/index.html` | `6	2	public/index.html`. |
| Nothing left uncommitted | `git status --short` | Only `?? Multiplayer_AI_Sprite.aseprite`. |
| App Store address is live | `curl -sL -o /dev/null -w '%{http_code} %{url_effective}\n' https://apps.apple.com/app/id6757134128` | Status `200` and an address ending in `/id6757134128`. If not, stop and tell the owner. |
| Repository is public | `curl -s -o /dev/null -w '%{http_code}\n' https://github.com/FrankieSoltero/cmux-work` | `200`. If not, stop: the release gate is not met. |

**Verify:** every row above gives its expected result.
**Commit:** none.

---

## Done criteria

Every Task 2 row gives its expected result on branch `cmux-work-quest`.

## Release and rollback

As in the main plan: the push happens only when the repository check above prints `200` and the
owner has approved it in the session's pane (given on 2026-12-03: "yeah push the PR and
deploy"). The release is a pull request from `cmux-work-quest` into `main`; merging it is what
deploys the site. Rollback after the merge is a `git revert -m 1` of the pull request's merge
commit on `main`, pushed with the owner's approval; the change is static content and test files,
so the revert restores the previous site.
