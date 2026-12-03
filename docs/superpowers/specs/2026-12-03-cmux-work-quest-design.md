# cmux-work quest card — design

Date: 2026-12-03
Status: approved by the owner on 2026-12-03, with the header at `10 · 10` and the LastCall
status changed to `LIVE`. Revised twice before approval: after review, the header count was
reopened and the blurb and reward wording corrected against the cmux-work README; then the owner
settled the header and added an App Store link for LastCall.
Plan: `docs/superpowers/plans/2026-12-03-cmux-work-quest.md`

## Goal

Add cmux-work to the home page's project grid, following the existing quest pattern
(`STYLE_GUIDE.md` §9.1): one new entry in the `quests` array in `public/index.html`.

## Decisions from the owner (2026-12-03)

- **Repo link:** wait until the repo is public. Read as: the card carries its GITHUB link, and
  nothing is pushed or deployed until `github.com/FrankieSoltero/cmux-work` is public.
- **Placement:** second in the grid, right after Multiplayer AI, rarity EPIC.
- **Quest-log header:** `10 quests · 10 cleared`. The owner picked this first; the figure was
  reopened because the question described the history wrongly (see below), and the owner then
  answered "Count last call" and confirmed choice A with the approval: LastCall counts as cleared.
- **LastCall App Store link:** the owner asked for the LastCall card to link to the app in the
  App Store (see "LastCall card: App Store link").

## The header numbers (settled: choice A)

The header reads `7 quests · 7 cleared`. The facts, checked against git history:

- The page shows 9 projects today: 8 cards in the grid (the `quests` array) plus the featured
  Calendar Assistant card, which lives in the template. cmux-work makes 9 in the grid, 10 shown.
- Until now the header counted the grid only. It read 6 · 6 with 6 grid cards (`65792e7`) and
  7 · 7 with 7 (`865785a`). It was missed once, when React Review Drills made 8 (`28fbdc8`).
- Both numbers have always been equal, so LastCall, whose card status is BUILDING, is counted
  as cleared.

The choices were:

| Choice | Header | Meaning |
|---|---|---|
| A (recommended) | `10 quests · 10 cleared` | Every card a visitor sees under QUEST LOG, featured card included. |
| B | `9 quests · 9 cleared` | Grid cards only, as the header has counted until now. |
| C | A or B with one fewer cleared (`10 · 9` or `9 · 8`) | LastCall is BUILDING, so it is not counted as cleared. |

Recommendation: A, because a visitor counting the cards under the heading gets 10.

## The change

All in `public/index.html`, inside `renderVals()`.

1. New entry at index 1 of `quests`:

```js
{ title: 'cmux-work', rarity: 'EPIC', color: '#ef7d57', status: 'OPEN SOURCE', statusColor: '#a7f070', diff: 'DIFFICULTY ●●●○', blurb: "One command opens a project as its own terminal workspace with a Claude Code session inside, and a live board shows which sessions are working, waiting on me or idle. A coordinating session takes a goal from me and sends instructions to the project sessions, and a project only closes once its session has written a handoff.", tags: ['Python', 'cmux', 'Claude Code'], reward: 'every project on one board', href: 'https://github.com/FrankieSoltero/cmux-work' },
```

2. `questCount: 7, clearedCount: 7` becomes `questCount: 10, clearedCount: 10`.

Defaults chosen here (each is a decision to approve or change):

| Field | Value | Why |
|---|---|---|
| `title` | `cmux-work` | The repo and command name, kept lower case. |
| `color` | EMBER `#ef7d57` | Differs from its grid neighbours (GOLD beside it, CYAN and SLIME below). |
| `status` | `OPEN SOURCE` | MIT licensed; true at release because release waits for the repo to be public. Same label as Multiplayer AI. |
| `diff` | `●●●○` | One below Multiplayer AI. |
| `tags` | Python, cmux, Claude Code | The README's stack. |
| `reward` | `every project on one board` | The headline result; no number is claimed. "Every agent session" would be wrong: the master session is not on the board. |
| sprite | none | The card shows the striped `[ sprite ]` placeholder like the other cards without art. |

Every claim in the blurb is from the cmux-work README: `cmux-work <project>` opens a workspace
with Claude and a shell; `work-status` prints a board of every project's state, and its
dashboard shows each session as working, waiting on you or idle; the owner gives the Home
master a goal and it sends instructions to project sessions only inside that goal; `stop`
never closes a workspace without a fresh `HANDOFF.md`.

## LastCall card: App Store link

The owner asked for the LastCall card to link to the app in the App Store. Cards have two link
fields today: `href` (renders `GITHUB →`, new tab) and `play` (renders `PLAY →`, same tab).
Neither label fits, so this adds a third optional field.

1. Template, in the card's link row, before the `q.href` block. Same inline style as the GITHUB
   link, per `STYLE_GUIDE.md` §11 (new tab, `rel="noreferrer"`, CYAN text, hover GOLD):

```html
<sc-if value="{{ q.app }}">
  <a href="{{ q.app }}" target="_blank" rel="noreferrer" style="…same as the GITHUB link…" style-hover="color:#ffcd75;" style-focus="color:#ffcd75; outline:3px solid #73eff7; outline-offset:3px;">APP STORE →</a>
</sc-if>
```

2. The LastCall entry gains `app: 'https://apps.apple.com/app/id6757134128'`.
3. `STYLE_GUIDE.md` §9.1 lists the new optional `app` field.

The address is the `APP_STORE_URL` constant in the LastCall backend
(`startUp/lastCall-backend/server/src/lib/credentialEmailTemplate.ts`). A logged-out request
to it returns 200 and lands on "LastCall. Staff Scheduling App" in the App Store. The short
form without a country is used so the App Store picks the visitor's own storefront.

4. The LastCall entry's `status` changes from `BUILDING` to `LIVE` (the owner's choice at
   approval). Its blurb is not touched.

## Not changed

- No new component, so `public/Style Tile.dc.html` stays as it is (it does not show the card
  links). `STYLE_GUIDE.md` changes only in §9.1, for the `app` field.
- `coins`, the skills inventory, the navigation and the sitemap.
- Nothing in the cmux-work folder.

## Verification

The static page had no automated test. Checks:

- A new test, `lib/home-quests.test.ts`, reads `public/index.html`. It fails before the change
  and passes after. It also fails whenever the header count stops matching the number of cards,
  which is how the header went stale before.
- The page is loaded in a browser from the local dev server: the card renders second, its GITHUB
  link points at the repo, the header reads `10 quests · 10 cleared`, the LastCall card shows
  `APP STORE →` pointing at the App Store address and no other card shows it, and the console
  shows no Design Component errors.
- `npm run check` passes.

## Release

- Work is committed on a local branch, `cmux-work-quest`, with a `docs/fixes-log.md` entry.
- Not pushed. A push to `main` deploys the site, so the push waits for two things: the repo
  shows as public (checked with a logged-out request to its URL), and the owner approves the
  push in this session's pane.
