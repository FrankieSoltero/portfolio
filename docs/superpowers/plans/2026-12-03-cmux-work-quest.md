# cmux-work Quest Card Implementation Plan

> **For executors:** execute with soltero-skills:lean-sdd. The Task Dependency
> Table below is the scheduling and review-depth contract.

**Goal:** Add the cmux-work card to the home page's project grid, correct the quest-log header
count, and give the LastCall card an App Store link and a `LIVE` status.

**Architecture:** The home page is one static Design Component, `public/index.html`: an HTML
template with inline styles plus a logic class whose `renderVals()` returns the data. Cards
render from the `quests` array through an `<sc-for>` loop; optional links render through
`<sc-if>` blocks. A vitest file reads that HTML as text and pins the data; a Playwright spec
checks the rendered page.

**Tech stack / test runner:** static HTML + the Design Component runtime (`public/support.js`,
never edited); vitest (`npx vitest run lib/home-quests.test.ts`); Playwright against a
production build (`npx playwright test e2e/home.spec.ts`; it builds and serves the site itself
on `127.0.0.1:4310`). Full gate: `npm run check`.

**Spec:** `docs/superpowers/specs/2026-12-03-cmux-work-quest-design.md`. Each task cites the
spec sections it implements.

## Global Constraints

- Work on the local branch `cmux-work-quest` (see Setup). Never push, never open a pull
  request, never merge. The push is outside this plan: see "Release gate".
- Never stage `Multiplayer_AI_Sprite.aseprite` or `HANDOFF.md`.
- Nothing outside this project folder is changed. The sibling `cmux-work` and `startUp` folders
  are read-only.
- `public/support.js` and `public/Style Tile.dc.html` are not edited.
- `public/index.html` rules (`STYLE_GUIDE.md`): inline styles only; no logic inside `{{ }}`
  holes; colours only from the Sweetie-16 ramp; no `border-radius`, blurred shadows or
  decorative gradients.
- Every string under "Exact values" is copied character for character.
- Exact addresses: the repository is `https://github.com/FrankieSoltero/cmux-work`; the App
  Store listing is `https://apps.apple.com/app/id6757134128`.

## Setup (executor, before Task 1)

```sh
git switch -c cmux-work-quest main
git add docs/superpowers/specs/2026-12-03-cmux-work-quest-design.md docs/superpowers/plans/2026-12-03-cmux-work-quest.md docs/superpowers/plan-reviews/2026-12-03-cmux-work-quest-review.md
git commit -m "docs(site): spec, plan and plan review for the cmux-work quest card"
```

Expected: `git branch --show-current` prints `cmux-work-quest`.

## Task Dependency Table

| Task | Files touched | Depends on | Risk tier |
|------|---------------|------------|-----------|
| 1. cmux-work card and header count | `public/index.html`, `lib/home-quests.test.ts` | — | standard |
| 2. LastCall App Store link and LIVE status | `public/index.html`, `lib/home-quests.test.ts` | 1 | standard |
| 3. Rendered-page test | `e2e/home.spec.ts` | 2 | standard |
| 4. Docs | `STYLE_GUIDE.md`, `docs/fixes-log.md` | 2 | mechanical |
| 5. Final gate | — | 3, 4 | mechanical |

Tasks 3 and 4 touch disjoint files and may execute and be reviewed concurrently. The card and
the header count share Task 1 because the count is a function of the card list: the count test
compares the two, and no commit should leave them disagreeing.

## How the vitest file reads the page (Tasks 1 and 2)

`lib/home-quests.test.ts` reads `public/index.html` as text (path resolved from the project
root, `process.cwd()`), with no evaluation of the page's script:

- **Quest entries:** the lines between the line `    const quests = [` and the next line
  `    ];`. Each line whose trimmed text starts with `{ title:` is one entry, in order.
- **Counts:** the single line of the `renderVals()` return that contains `questCount:`; the
  two numbers are read with a regular expression.
- **Template:** the text before the line `<script type="text/x-dc" data-dc-script>`.

---

## Task 1: cmux-work card and header count

**Spec:** "The change" items 1 and 2; "The header numbers (settled: choice A)"; "Decisions from
the owner" (placement, header).

**Files:**
- Modify: `public/index.html`
- Test: `lib/home-quests.test.ts` (new file)

**Interfaces:**
- Consumes: nothing.
- Produces: `lib/home-quests.test.ts`, with the reading rules above, which Task 2 extends.

**Behavior** (every row is a vitest assertion):

| Case | Input / state | Expected |
|------|---------------|----------|
| Card order | titles of the quest entries, in order | Exactly `Multiplayer AI`, `cmux-work`, `Room Planner`, `React Review Drills`, `Internal Finance Tool`, `E-Commerce Platform`, `Salesforce Migration`, `LastCall`, `PDF-Parsing Bot` (9 entries). |
| cmux-work entry | the second entry's line, trimmed | Equals the exact entry under "Exact values", character for character. So it has no `sprite`, `spriteBg`, `play` or `app`. |
| Header count | the counts line | `questCount` equals the number of quest entries plus 1 (the featured Calendar Assistant card lives in the template), which is 10. |
| Cleared count | the counts line | `clearedCount` equals `questCount`. |

**Exact values:**

The new entry, inserted as the second element of `quests`, on one line, indented like its
neighbours:

```js
{ title: 'cmux-work', rarity: 'EPIC', color: '#ef7d57', status: 'OPEN SOURCE', statusColor: '#a7f070', diff: 'DIFFICULTY ●●●○', blurb: "One command opens a project as its own terminal workspace with a Claude Code session inside, and a live board shows which sessions are working, waiting on me or idle. A coordinating session takes a goal from me and sends instructions to the project sessions, and a project only closes once its session has written a handoff.", tags: ['Python', 'cmux', 'Claude Code'], reward: 'every project on one board', href: 'https://github.com/FrankieSoltero/cmux-work' },
```

The counts line changes from `coins: 9, questCount: 7, clearedCount: 7` to
`coins: 9, questCount: 10, clearedCount: 10`.

**Verify:**
1. With the test written and `public/index.html` not yet edited:
   `npx vitest run lib/home-quests.test.ts` → fails (the title list has no `cmux-work`; the
   count is 7, not 9).
2. After the edit: `npx vitest run lib/home-quests.test.ts` → exits 0, all tests pass.
3. `git diff --numstat main -- public/index.html` → `2	1	public/index.html` (one line added
   for the card; the counts line replaced).
4. `npm run typecheck` → exits 0.

**Commit:** `feat(site): add the cmux-work quest card and correct the quest count`

---

## Task 2: LastCall App Store link and LIVE status

**Spec:** "LastCall card: App Store link" items 1, 2 and 4.

**Files:**
- Modify: `public/index.html`
- Test: `lib/home-quests.test.ts`

**Interfaces:**
- Consumes: `lib/home-quests.test.ts` and its reading rules from Task 1.
- Produces: an optional quest field `app` (string, an `https` address). When set, the card
  shows an `APP STORE →` link. Tasks 3 and 4 rely on the field name and the link text.

**Behavior** (every row is a vitest assertion added to the existing file):

| Case | Input / state | Expected |
|------|---------------|----------|
| LastCall entry | the entry line whose title is `LastCall`, trimmed | Equals the exact LastCall line under "Exact values". Only `status` changed and `app` was added; the blurb, tags, reward, rarity and colours are as on `main`. |
| Only LastCall has `app` | all quest entry lines | Exactly one line contains ` app: '`. |
| One link block | template text | `<sc-if value="{{ q.app }}">` occurs exactly once. |
| Link block text and place | template text | The three exact template lines under "Exact values" appear consecutively. The line before them, trimmed, is `</sc-if>` (the end of the `q.play` block), and the line after them, trimmed, is `<sc-if value="{{ q.href }}">`. |
| Same look as GITHUB link | the `<a>` lines of the `q.app` and `q.href` blocks | Their `style`, `style-hover` and `style-focus` attribute values are equal, and both have `target="_blank"` and `rel="noreferrer"`. |
| Task 1 still holds | — | Every Task 1 assertion still passes. |

**Exact values:**

The LastCall entry line after the change:

```js
{ title: 'LastCall', rarity: 'EPIC', color: '#a7f070', status: 'LIVE', statusColor: '#a7f070', diff: 'DIFFICULTY ●●●○', blurb: "A startup I'm founding — TypeScript REST backend with a UI/UX I designed, shipped through a CI/CD pipeline I own. Early product testing showed +30% customer satisfaction.", tags: ['TypeScript', 'CI/CD', 'UX'], reward: '+30% CSAT', app: 'https://apps.apple.com/app/id6757134128' },
```

The three template lines, inserted between the `q.play` block and the `q.href` block and
indented like the `q.play` block. The spec says "before the `q.href` block"; placing it directly
after `q.play` is this plan's reading of that, so the row reads PLAY, APP STORE, GITHUB:

```html
<sc-if value="{{ q.app }}">
  <a href="{{ q.app }}" target="_blank" rel="noreferrer" style="font-family:'Press Start 2P', monospace; font-size:9px; text-decoration:none; color:#73eff7; padding:6px 0;" style-hover="color:#ffcd75;" style-focus="color:#ffcd75; outline:3px solid #73eff7; outline-offset:3px;">APP STORE →</a>
</sc-if>
```

**Verify:**
1. With the new assertions written and `public/index.html` not yet edited for this task:
   `npx vitest run lib/home-quests.test.ts` → the new assertions fail, Task 1's pass.
2. After the edit: `npx vitest run lib/home-quests.test.ts` → exits 0, all tests pass.
3. `git diff --numstat main -- public/index.html` → `6	2	public/index.html` (Task 1's lines,
   plus three template lines added and the LastCall line replaced). This is the check that no
   other card, the featured card, `coins`, `skillGroups` or `navItems` changed.
4. `npm run typecheck` → exits 0.

**Commit:** `feat(site): link the LastCall card to the App Store and mark it live`

---

## Task 3: Rendered-page test

**Spec:** "Verification", second bullet (the page loaded in a browser).

**Files:**
- Create: `e2e/home.spec.ts`

**Interfaces:**
- Consumes: the rendered home page at `/` with Task 1's card and Task 2's `APP STORE →` link.
  It does not import `e2e/helpers.ts`, which is for the drill pages.
- Produces: nothing.

**Behavior** (every row is a Playwright assertion on `/`, after the Design Component has
rendered, which the spec waits for by waiting for the `cmux-work` heading to be visible):

| Case | Input / state | Expected |
|------|---------------|----------|
| Cards in order | text of every `h3` inside `#quests` | `Calendar Assistant`, then the nine titles in Task 1's order (10 headings). |
| Header | `#quests` | Contains the text `10 quests · 10 cleared`. |
| cmux-work link | the card whose `h3` is `cmux-work` | Has a link with the text `GITHUB →`, `href` `https://github.com/FrankieSoltero/cmux-work`, `target` `_blank`, `rel` `noreferrer`. Has no link with the text `PLAY →` or `APP STORE →`. Shows the placeholder text `[ sprite ]`. |
| App Store link | whole page | Exactly one link has the text `APP STORE →`. It is inside the card whose `h3` is `LastCall`, with `href` `https://apps.apple.com/app/id6757134128`, `target` `_blank`, `rel` `noreferrer`. |
| LastCall status | the LastCall card | Contains the text `● LIVE` and not `BUILDING`. |
| No script errors | page load | No `pageerror` event. No console message of type `error`, except failed loads of `fonts.googleapis.com` or `fonts.gstatic.com` resources (the machine may be offline). |

**Verify:**
1. Prove the spec can fail. Put `main`'s page in place without committing:
   `git show main:public/index.html > public/index.html`, then
   `npx playwright test e2e/home.spec.ts --project=chromium` → fails. Restore with
   `git restore public/index.html`; `git status --short public/index.html` → prints nothing.
2. `npx playwright test e2e/home.spec.ts` → exits 0; every test passes in chromium, firefox
   and webkit.
3. `npm run lint` → exits 0 (the lint script covers `e2e`).

**Commit:** `test(site): browser test for the home page's quest cards`

---

## Task 4: Docs

**Spec:** "LastCall card: App Store link" item 3; "Release", first bullet (the
`docs/fixes-log.md` entry).

**Files:**
- Modify: `STYLE_GUIDE.md` (§9.1 only)
- Modify: `docs/fixes-log.md`

**Interfaces:**
- Consumes: the optional quest field `app` and the link text `APP STORE →` from Task 2.
- Produces: nothing.

**Behavior:**

| Case | Input / state | Expected |
|------|---------------|----------|
| Field documented | `STYLE_GUIDE.md` §9.1 entry example | The exact `app` line below is the line directly after the `href:` line. No other line of the file changes. |
| Log entry | `docs/fixes-log.md` | The exact section below is appended at the end of the file, after one blank line. No existing line changes. |

**Exact values:**

The `STYLE_GUIDE.md` line (two leading spaces, like the `href` line above it):

```js
  app: 'https://apps.apple.com/…', // optional — renders an APP STORE → link beside the reward (new tab)
```

The `docs/fixes-log.md` section:

```markdown
## 2026-12-03 — cmux-work quest, LastCall App Store link, quest count

### Changes
- `public/index.html`: new `cmux-work` quest card, second in the grid, with a `GITHUB →` link to
  `https://github.com/FrankieSoltero/cmux-work`.
- The LastCall card links to its App Store listing (`APP STORE →`) through a new optional quest
  field, `app`, and its status reads `LIVE`. `STYLE_GUIDE.md` §9.1 lists the field.
- The quest-log header reads `10 quests · 10 cleared`. It said `7 · 7` while the page showed 9
  projects. The count now includes the featured card.
- New tests: `lib/home-quests.test.ts` reads `public/index.html` and pins the cards, the links
  and the header count; `e2e/home.spec.ts` checks the rendered page.

### Lesson
- The header count is a hard-coded number, and it went stale when React Review Drills was added.
  A number that must match a list needs a test that compares the two: `lib/home-quests.test.ts`
  now fails when they disagree.
```

**Verify:**
1. `git diff --numstat main -- STYLE_GUIDE.md` → `1	0	STYLE_GUIDE.md`.
2. `grep -n -A1 "^  href: 'https://github.com/…'" STYLE_GUIDE.md` → the second line printed is
   the `app` line.
3. `grep -c '^## 2026-12-03 — cmux-work quest, LastCall App Store link, quest count$' docs/fixes-log.md`
   → `1`.
4. `git diff --numstat main -- docs/fixes-log.md` → `17	0	docs/fixes-log.md` (the blank line
   plus the 16-line section; no deletions).

**Commit:** `docs(site): record the cmux-work card and the app link field`

---

## Task 5: Final gate

**Spec:** "Verification", third bullet (`npm run check`); "Not changed"; "Release".

**Files:** none. This task changes no file and makes no commit.

**Interfaces:**
- Consumes: the finished branch from Tasks 1 to 4.
- Produces: nothing.

**Behavior:**

| Case | Command | Expected |
|------|---------|----------|
| Full gate | `npm run check` | Exits 0. |
| Browser test | `npx playwright test e2e/home.spec.ts` | Exits 0 in all three browsers. |
| Only the planned files changed | `git diff --name-only main` | Exactly: `STYLE_GUIDE.md`, `docs/fixes-log.md`, `docs/superpowers/plan-reviews/2026-12-03-cmux-work-quest-review.md`, `docs/superpowers/plans/2026-12-03-cmux-work-quest.md`, `docs/superpowers/specs/2026-12-03-cmux-work-quest-design.md`, `e2e/home.spec.ts`, `lib/home-quests.test.ts`, `public/index.html`. |
| Page change is the planned size | `git diff --numstat main -- public/index.html` | `6	2	public/index.html`. |
| Nothing left uncommitted | `git status --short` | Only `?? Multiplayer_AI_Sprite.aseprite`. |
| Nothing pushed | `git branch -r --list 'origin/cmux-work-quest'` | Prints nothing. |
| App Store address is live | `curl -sL -o /dev/null -w '%{http_code} %{url_effective}\n' https://apps.apple.com/app/id6757134128` | `200 https://apps.apple.com/us/app/lastcall-staff-scheduling/id6757134128`. If it is not, stop and tell the owner: the card would claim `LIVE` for a listing that does not open. |

**Verify:** every row above gives its expected result.
**Commit:** none.

---

## Done criteria

The plan is done when every Task 5 row gives its expected result on branch `cmux-work-quest`,
and `git log --oneline main..cmux-work-quest` shows five commits (Setup and Tasks 1 to 4).

## Release gate (outside this plan's tasks)

A push to `main` deploys the site, and the cmux-work card links to a repository that is private
today. So nothing is pushed by this plan. The push happens later, only when both hold:

1. The repository is public: `curl -s -o /dev/null -w '%{http_code}\n' https://github.com/FrankieSoltero/cmux-work`
   prints `200`. It prints `404` while the repository is private.
2. The owner approves the push by typing in this session's pane.

## Rollback

- Before the push: nothing is live. `git switch main` leaves the work parked on the branch.
- After the push: `git revert` the four task commits, newest first, and push. The change is
  static content and two test files, so the revert restores the previous site exactly.
