# Home Page Sprites Implementation Plan

> **For executors:** execute with soltero-skills:lean-sdd. The Task Dependency
> Table below is the scheduling and review-depth contract.

**Goal:** Show six sprites the owner drew on the 8-bit home page: a self-portrait in the hero,
one on the featured card and four on grid cards.

**Architecture:** The home page is one static file, `public/index.html`: an HTML template with
inline styles, then a logic script whose `quests` array feeds the grid cards. Grid cards
already render a sprite when an entry has `sprite` and `spriteBg` (Multiplayer AI does), so
four entries gain those two fields. The hero slot and the featured card are fixed template
markup, so each gets one `<img>` in place of its placeholder label.

**Tech stack / test runner:** vitest (`npx vitest run lib/home-quests.test.ts`; whole suite
`npm run test`); Playwright (`npx playwright test e2e/home.spec.ts`, which builds and serves
the site itself, in chromium, firefox and webkit). Full gate: `npm run check`.

**Spec:** `docs/superpowers/specs/2026-12-05-home-sprites-design.md`, approved by the owner on
2026-12-05.

## Global Constraints

- Work on the local branch `home-sprites`. No task pushes, opens a pull request or merges; the
  release follows "Release gate" below.
- Never stage `Multiplayer_AI_Sprite.aseprite`, `attachments.zip` or `HANDOFF.md`. Stage only
  the files a task names, by path.
- `public/support.js` and `public/Style Tile.dc.html` are not edited. The six PNG files in
  `public/sprites/` added in Setup are not edited or re-encoded by any task.
- In `public/index.html`: inline styles only, no CSS class, no `border-radius`, no logic inside
  `{{ }}`. The grid card template (the `<sc-for list="{{ quests }}">` block) and the
  `quests.map(...)` code that computes `noSprite`, `slotBg` and `slotBgImage` are not changed.
- Every string under "Exact values" is copied character for character.
- Nothing committed names a file, folder or constant of a private repository, and nothing
  committed contains an absolute path on the owner's machine.
- Nothing outside this project folder is changed.

## Setup (executor, before Task 1)

The branch `home-sprites` exists, cut from `main`. The executor copies the six converted PNG
files into `public/sprites/` under the names below and checks them:

```sh
shasum -a 256 public/sprites/player.png public/sprites/calendar-assistant.png public/sprites/cmux-work.png public/sprites/room-planner.png public/sprites/drills.png public/sprites/internal-finance-tool.png
```

Expected, in that order:

```text
9dfda9c37214470ca1251980ef6bb416019accc6e866d7fb748ecbefb461797d  public/sprites/player.png
d56815ff479f9e25b27c0d015cf0b3be3620a759e7eaa63bc32568f6a545c797  public/sprites/calendar-assistant.png
741f4ceb7f0b059d1f803c67ef83f406450471cb9ce9d8918fd49a494b6e5ba7  public/sprites/cmux-work.png
ea2dc67faff0834b12426746c0dfc87d35a3994fc0f089c021ab44a97a840c19  public/sprites/room-planner.png
9a658531f3f100d918d9016234c54bbd9abf0fb42bb012753e222fb5f6403628  public/sprites/drills.png
e816235048475bf3e5d13c480d5e200e63dbff15c56492b6db2e213477f89949  public/sprites/internal-finance-tool.png
```

Then two commits:

```sh
git add docs/superpowers/specs/2026-12-05-home-sprites-design.md docs/superpowers/plans/2026-12-05-home-sprites.md docs/superpowers/plan-reviews/2026-12-05-home-sprites-review.md
git commit -m "docs(site): spec, plan and plan review for the home page sprites"
git add public/sprites/player.png public/sprites/calendar-assistant.png public/sprites/cmux-work.png public/sprites/room-planner.png public/sprites/drills.png public/sprites/internal-finance-tool.png
git commit -m "feat(site): add six sprite files drawn by the owner"
```

Expected: `git status --short` prints only `?? Multiplayer_AI_Sprite.aseprite` and
`?? attachments.zip`.

## Task Dependency Table

| Task | Files touched | Depends on | Risk tier |
|------|---------------|------------|-----------|
| 1. Show the sprites on the page | `public/index.html`, `lib/home-quests.test.ts` | — | standard |
| 2. Browser test of the rendered sprites | `e2e/home.spec.ts` | 1 | standard |
| 3. Docs | `STYLE_GUIDE.md`, `docs/fixes-log.md` | 2 | mechanical |
| 4. Final gate | — | 1, 2, 3 | mechanical |

Task 3 touches no file of Task 2, but it waits for Task 2 on purpose: Task 2's fail proof puts
an old copy of `public/index.html` in the working tree for a moment, and no other task may
build, test or commit while that copy is there.

---

## Task 1: Show the sprites on the page

**Spec:** "What changes on the page", items 1 to 4; "Tests and docs", first bullet.

**Files:**
- Modify: `public/index.html`
- Test: `lib/home-quests.test.ts`

**Interfaces:**
- Consumes: the six PNG files committed in Setup, and the existing
  `public/sprites/multiplayer-ai.png`.
- Produces, for Task 2: the hero image's alt text `Pixel self-portrait of Francisco Soltero`;
  the featured image's alt text `Calendar Assistant sprite`; grid images keep the existing alt
  text `<quest title> sprite` (for example `cmux-work sprite`).

**Behavior:**

| Case | Input / state | Expected |
|------|---------------|----------|
| Hero frame | template, the three lines under `<!-- Player sprite -->` that open with `<div style="width:240px; height:240px;` | Replaced by the three "Hero" lines below. The surrounding `bob` wrapper and the glow `div` are unchanged. |
| Hero caption | template | `▲ self-portrait pixel sprite — in progress` becomes `▲ self-portrait pixel sprite`; the `<span>` and its style are unchanged. |
| Featured column | template, the three lines of the featured card's sprite column (the `div` holding `[ project<br>sprite ]`) | Replaced by the three "Featured" lines below. |
| Grid entries | `quests` array | The four entries named under "Quest entries" each gain `sprite` and `spriteBg` as their last two fields. No other field of any entry changes; order unchanged. |
| Entries without art | `quests` array | `E-Commerce Platform`, `Salesforce Migration`, `LastCall`, `PDF-Parsing Bot` have no `sprite` and no `spriteBg`. |
| Placeholder kept | template | `[ sprite ]` still occurs exactly once (the grid card's `q.noSprite` block). `DROP YOUR`, `in progress` and `[ project<br>sprite ]` no longer occur anywhere in the file. |
| Image elements | template | Exactly three `<img ` occurrences: the hero image, the featured image and the grid card's existing `sc-camel-src` image. |
| No other change | `public/index.html` | No other line is added, changed or removed. |

Tests in `lib/home-quests.test.ts` (the file's existing helpers `questEntries()`,
`questTitles()` and `template()` are reused; the page's script is still never evaluated):

| Test | Expected |
|------|----------|
| Existing "has the exact cmux-work entry second, with no sprite, play or app" | Renamed "has the exact cmux-work entry second, with its sprite and no play or app". `CMUX_WORK_ENTRY` becomes the new exact line. The entry must not match `/\b(play\|app):/`. |
| New "gives five quests a sprite and a ground colour, and four none" | For all nine entries, the pair (`sprite`, `spriteBg`) read from the entry text equals the "Sprite fields" table below; the four entries without art have neither field. |
| New "has a PNG of the expected size for every sprite on the page" | For each of the seven paths in "Sprite files": the file exists under `public/`, starts with the eight-byte PNG signature, and its IHDR width and height (big-endian 32-bit integers at byte offsets 16 and 20) equal the table. The seven paths are read from the page (five from the entries, two from the template `src` attributes), not listed twice in the test. |
| New "shows the player sprite in the hero at 240px" | `template()` contains the "Hero" lines' `<img …>` line exactly, and contains neither `DROP YOUR` nor `in progress`. |
| New "shows the Calendar Assistant sprite on the featured card at 256px" | `template()` contains the "Featured" lines' `<img …>` line exactly, and does not contain `[ project<br>sprite ]`. |
| New "keeps one placeholder block for quests without art" | `template()` contains `[ sprite ]` exactly once. |
| New "has exactly three image elements in the template" | `template()` contains `<img ` exactly three times. |
| All other existing tests | Unchanged and passing. |

**Exact values:**

Hero (three lines, replacing the frame `div`, its `span` and its closing tag; indentation as
the lines they replace, 10, 12 and 10 spaces):

```html
<div style="width:240px; height:240px; background:#df84a5; box-shadow:0 -6px #000,0 6px #000,-6px 0 #000,6px 0 #000;">
  <img src="sprites/player.png" alt="Pixel self-portrait of Francisco Soltero" width="240" height="240" style="image-rendering:pixelated; width:240px; height:240px; display:block;">
</div>
```

Featured (three lines, replacing the sprite column `div`, its `span` and its closing tag;
indentation 8, 10 and 8 spaces):

```html
<div style="background:#ffffff; display:flex; align-items:center; justify-content:center; min-height:{{ featuredSpriteMinH }}; box-shadow:inset -4px 0 #000;">
  <img src="sprites/calendar-assistant.png" alt="Calendar Assistant sprite" width="256" height="256" style="image-rendering:pixelated; width:256px; max-width:100%; height:auto; display:block;">
</div>
```

Quest entries: each entry's last field today, and the text that follows it after the change.

| Entry | Ends today with | Ends after the change with |
|---|---|---|
| `cmux-work` | `href: 'https://github.com/FrankieSoltero/cmux-work' },` | `href: 'https://github.com/FrankieSoltero/cmux-work', sprite: 'sprites/cmux-work.png', spriteBg: '#172038' },` |
| `Room Planner` | `play: '/room-planner' },` | `play: '/room-planner', sprite: 'sprites/room-planner.png', spriteBg: '#a4dddb' },` |
| `React Review Drills` | `play: '/drills' },` | `play: '/drills', sprite: 'sprites/drills.png', spriteBg: '#a53030' },` |
| `Internal Finance Tool` | `reward: '60-person team in prod' },` | `reward: '60-person team in prod', sprite: 'sprites/internal-finance-tool.png', spriteBg: '#99e550' },` |

Sprite fields (all nine entries, in page order):

| Entry | `sprite` | `spriteBg` |
|---|---|---|
| `Multiplayer AI` | `sprites/multiplayer-ai.png` | `#406dbd` |
| `cmux-work` | `sprites/cmux-work.png` | `#172038` |
| `Room Planner` | `sprites/room-planner.png` | `#a4dddb` |
| `React Review Drills` | `sprites/drills.png` | `#a53030` |
| `Internal Finance Tool` | `sprites/internal-finance-tool.png` | `#99e550` |
| `E-Commerce Platform` | none | none |
| `Salesforce Migration` | none | none |
| `LastCall` | none | none |
| `PDF-Parsing Bot` | none | none |

Sprite files (path under `public/`, width × height):

| Path | Size |
|---|---|
| `sprites/player.png` | 60 × 60 |
| `sprites/calendar-assistant.png` | 64 × 64 |
| `sprites/multiplayer-ai.png` | 64 × 64 |
| `sprites/cmux-work.png` | 64 × 64 |
| `sprites/room-planner.png` | 64 × 64 |
| `sprites/drills.png` | 64 × 64 |
| `sprites/internal-finance-tool.png` | 64 × 64 |

**Verify:**
1. After the test changes and before the page edit: `npx vitest run lib/home-quests.test.ts` →
   exits 1 with `6 failed` and `9 passed`: the renamed test and every new test except "keeps
   one placeholder block for quests without art" fail, each on its own assertion, none on a
   thrown error.
2. After the page edit: `npx vitest run lib/home-quests.test.ts` → exits 0, `15 passed`
   (9 existing, 6 new).
3. `npm run test` → exits 0, no failed test.
4. `git diff --numstat main -- public/index.html` → `11	11	public/index.html`.
5. `grep -c "<img " public/index.html` → `3`.

**Commit:** `feat(site): show the player, featured and four grid sprites on the home page`

---

## Task 2: Browser test of the rendered sprites

**Spec:** "Tests and docs", second bullet; "What changes on the page", items 1 to 4.

**Files:**
- Test: `e2e/home.spec.ts`

**Interfaces:**
- Consumes: the alt texts Task 1 produces, and the helpers already in the file (`openHome`,
  `questHeading`, `questCard`, `link`).
- Produces: nothing.

**Behavior:**

Every test that measures an image first waits until that image has loaded (`complete` is true
and `naturalWidth` is greater than 0); the grid images are filled in by the runtime and can
still be loading when the headings are visible. A rendered size "is N" when it is within 0.5px
of N. The file's header comment is updated to describe the sprite checks.

| Test | Viewport | Expected |
|------|----------|----------|
| Existing "the cmux-work card links to its repository and shows a sprite placeholder" | default | Renamed "the cmux-work card links to its repository and shows its sprite". The `[ sprite ]` assertion is replaced: the card holds exactly one image, with alt text `cmux-work sprite`, and does not contain the text `[ sprite ]`. Its link assertions are unchanged. |
| New "the hero shows the player sprite at four times its size" | default | Exactly one image on the page has the alt text `Pixel self-portrait of Francisco Soltero`. Natural size 60 × 60; rendered size 240 × 240; computed `image-rendering` is `pixelated`. The page text does not contain `DROP YOUR` or `in progress`. |
| New "the featured card shows its sprite at four times its size" | default | The `Calendar Assistant` card holds exactly one image, alt text `Calendar Assistant sprite`. Natural size 64 × 64; rendered size 256 × 256; computed `image-rendering` is `pixelated`. The card does not contain the text `sprite ]`. |
| New "five grid cards show a sprite at twice its size and four keep the placeholder" | default | For each of `Multiplayer AI`, `cmux-work`, `Room Planner`, `React Review Drills`, `Internal Finance Tool`: the card holds exactly one image, alt text `<title> sprite`, natural size 64 × 64, rendered size 128 × 128, computed `image-rendering` `pixelated`. For each of `E-Commerce Platform`, `Salesforce Migration`, `LastCall`, `PDF-Parsing Bot`: the card holds no image and contains the text `[ sprite ]`. |
| New "the sprites fit a 320px screen without sideways scrolling" | 320 × 700 | The document's `scrollWidth` is at most 320. The hero image's rendered size is 240 × 240. The featured image's rendered size is 256 × 256 and its left and right edges lie inside its parent column's box. |
| The other five existing tests | default | Unchanged and passing. |

**Exact values:** the alt texts, titles and sizes in the table above.

**Verify:**
1. Fail proof. Put the old page in the working tree:
   `git show main:public/index.html > public/index.html`. Then
   `npx playwright test e2e/home.spec.ts --project=chromium` → exits 1 with `5 failed` and
   `5 passed`: the renamed cmux-work test and the four new tests fail on their own assertions
   (an image count, an alt text or a size), not on a build or server error. Then restore:
   `git checkout -- public/index.html`, and `git status --short public/index.html` prints
   nothing.
2. `npx playwright test e2e/home.spec.ts` → exits 0, `30 passed` (10 tests in each of
   chromium, firefox and webkit).
3. `npm run lint` → exits 0. `npm run typecheck` → exits 0.

**Commit:** `test(site): browser checks for the home page sprites`

---

## Task 3: Docs

**Spec:** "Tests and docs", third bullet.

**Files:**
- Modify: `STYLE_GUIDE.md`
- Modify: `docs/fixes-log.md`

**Interfaces:**
- Consumes: nothing.
- Produces: nothing.

**Behavior:**

| Case | Input / state | Expected |
|------|---------------|----------|
| Style guide | `STYLE_GUIDE.md` §8, the line that starts `Locations: hero player sprite (240×240)` | The "Style guide" lines below are inserted directly after that line: one blank line, then the lines as given. The `Locations:` line and the blank line that already follows it are unchanged. |
| Fixes log | `docs/fixes-log.md` | The "Fixes log" lines below are appended at the end of the file, after one blank line. |
| No other change | both files | No other line is added, changed or removed. |

**Exact values:**

Style guide (9 lines; with the blank line before them, 10 lines are added):

```markdown
Three kinds of slot hold real art today. Each shows its sprite at a whole-number scale, so every source pixel is a square block:

| Slot | Draw at | Shown at | Scale | How it is wired |
|---|---|---|---|---|
| Hero player sprite | 60×60 | 240×240 | 4× | `<img src="sprites/player.png">` in the template. The art fills the frame: no hatching and no inner ring, only the black outer `box-shadow`. |
| Featured quest | 64×64 | 256×256 | 4× | `<img src="sprites/calendar-assistant.png">` in the template, centred in the 280px column, which is painted the sprite's ground color. |
| Grid quest thumbnail | 64×64 | 128×128 | 2× | `sprite` and `spriteBg` on the quest entry (§9.1). |

An image with a fixed address uses a plain `src`. Give each template `<img>` an `alt` and `width` and `height` attributes, so the layout does not shift while it loads.
```

Fixes log (21 lines; with the blank line before them, 22 lines are added):

```markdown
## 2026-12-05 — six sprites on the home page

### Changes
- Six sprites drawn by the owner are in `public/sprites/`: `player.png` (60×60), and
  `calendar-assistant.png`, `cmux-work.png`, `room-planner.png`, `drills.png` and
  `internal-finance-tool.png` (64×64 each).
- `public/index.html`: the hero shows the player sprite at 4× (240px) and the featured card
  shows the Calendar Assistant sprite at 4× (256px), each as an `<img>` in the template. Four
  grid cards gained `sprite` and `spriteBg`; four cards still show the placeholder.
- The hero caption no longer says "in progress".
- `lib/home-quests.test.ts` and `e2e/home.spec.ts` check the sprite fields, the files and the
  rendered sizes. `STYLE_GUIDE.md` §8 lists the slots that hold real art.

### Lessons
- The Aseprite files were converted to PNG with a small script, because no Aseprite
  command-line tool was at hand. What made the result trustworthy: converting
  `Multiplayer_AI_Sprite.aseprite` the same way gave the committed PNG pixel for pixel.
- Pick the drawing size from the slot before drawing. 60×60 fits the 240px hero slot at 4×;
  64×64 would land at 3.75× and look uneven.
- An image the runtime fills in (`sc-camel-src`) can still be loading when the card's heading
  is visible. A browser test waits for the image to load before it measures it.
```

**Verify:**
1. `git diff --numstat main -- STYLE_GUIDE.md` → `10	0	STYLE_GUIDE.md`.
2. `git diff --numstat main -- docs/fixes-log.md` → `22	0	docs/fixes-log.md`.
3. `grep -c "Three kinds of slot hold real art today" STYLE_GUIDE.md` → `1`, and
   `tail -1 docs/fixes-log.md` prints the line that starts `  is visible. A browser test waits`.

**Commit:** `docs(site): record the home page sprites and the slots that hold real art`

---

## Task 4: Final gate

**Spec:** "Verification"; "What changes on the page", item 4.

**Files:** none. This task changes no file and makes no commit.

**Interfaces:**
- Consumes: the finished branch (Setup and Tasks 1 to 3).
- Produces: nothing.

**Behavior:**

| Case | Command | Expected |
|------|---------|----------|
| Full gate | `npm run check` | Exits 0. |
| Browser test | `npx playwright test e2e/home.spec.ts` | Exits 0; `30 passed`. |
| Only the planned files changed | `git diff --name-only main` | Exactly these 14: `STYLE_GUIDE.md`, `docs/fixes-log.md`, `docs/superpowers/plan-reviews/2026-12-05-home-sprites-review.md`, `docs/superpowers/plans/2026-12-05-home-sprites.md`, `docs/superpowers/specs/2026-12-05-home-sprites-design.md`, `e2e/home.spec.ts`, `lib/home-quests.test.ts`, `public/index.html`, `public/sprites/calendar-assistant.png`, `public/sprites/cmux-work.png`, `public/sprites/drills.png`, `public/sprites/internal-finance-tool.png`, `public/sprites/player.png`, `public/sprites/room-planner.png`. |
| Page change is the planned size | `git diff --numstat main -- public/index.html` | `11	11	public/index.html`. |
| Sprite files are the Setup files | the `shasum -a 256` command in Setup | The six lines in Setup, unchanged. |
| Nothing left uncommitted | `git status --short` | Only `?? Multiplayer_AI_Sprite.aseprite` and `?? attachments.zip`. |
| No machine path in the change | the command under this table | Prints `0`. |

The command for the "No machine path" row (it counts added lines that hold an absolute path
in a home folder):

```sh
git diff main | grep "^+" | grep -c "/Users/[a-z]"
```

**Verify:** every row above gives its expected result.
**Commit:** none.

---

## Done criteria

Every Task 4 row gives its expected result on branch `home-sprites`.

## Release gate

The owner approved the release in the session's pane on 2026-12-05 by choosing "Ship when
green". After the done criteria hold, the executor pushes `home-sprites`, opens a pull request
into `main`, waits for the pull request's checks, and merges it with a merge commit (the
repository's convention). Merging is what deploys the site. After the deploy, the live page is
loaded once in a browser: the hero image, the featured image and the five grid images must
have loaded at their natural sizes (60 and 64), with no script error.

## Rollback

The change is static content, image files and tests. Rollback after the merge is a
`git revert -m 1` of the pull request's merge commit on `main`, pushed with the owner's
approval; that restores the placeholders.
