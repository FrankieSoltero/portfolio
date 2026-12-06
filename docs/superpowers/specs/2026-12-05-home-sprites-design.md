# Home page sprites — design

**Date:** 2026-12-05. **Status:** approved by the owner on 2026-12-05 (placement "Yes, as
listed", hero frame "Art fills the frame", release "Ship when green").

## Goal

Show six pixel sprites the owner drew on the 8-bit home page (`public/index.html`): one
self-portrait in the hero, one on the featured card, four on grid cards.

## Source art

The owner supplied six single-frame, single-layer RGBA Aseprite files. Each was converted to a
PNG with no change to its pixels. The same conversion of `Multiplayer_AI_Sprite.aseprite`
matches the committed `public/sprites/multiplayer-ai.png` pixel for pixel, which is the check
that the conversion is faithful.

| PNG in `public/sprites/` | Size | Ground colour (all four corners) | Goes to |
|---|---|---|---|
| `player.png` | 60×60 | `#df84a5` | Hero player slot |
| `calendar-assistant.png` | 64×64 | `#ffffff` | Featured card (Calendar Assistant) |
| `cmux-work.png` | 64×64 | `#172038` | Grid card `cmux-work` |
| `room-planner.png` | 64×64 | `#a4dddb` | Grid card `Room Planner` |
| `drills.png` | 64×64 | `#a53030` | Grid card `React Review Drills` |
| `internal-finance-tool.png` | 64×64 | `#99e550` | Grid card `Internal Finance Tool` |

No PNG has a transparent pixel. The Aseprite source files are not committed.

## What changes on the page

1. **Hero player slot.** The 240×240 frame shows `player.png` at exactly 4× (each source pixel
   is a 4×4 block). The art fills the frame: the hatched placeholder, its label and the inner
   blue ring go; the black outer border stays. The caption under it drops "— in progress" and
   reads `▲ self-portrait pixel sprite`. Alt text: `Pixel self-portrait of Francisco Soltero`.
2. **Featured card.** The sprite column shows `calendar-assistant.png` at exactly 4× (256px),
   centred, in place of the `[ project sprite ]` label. The column is painted `#ffffff`, the
   sprite's own ground, instead of the hatching; its black divider stays. On a narrow screen
   the image may shrink to the column width (`max-width:100%`), and the page never scrolls
   sideways. Alt text: `Calendar Assistant sprite`.
3. **Four grid cards.** `cmux-work`, `Room Planner`, `React Review Drills` and `Internal
   Finance Tool` gain `sprite` and `spriteBg` (the ground colour above), the same two fields
   Multiplayer AI already uses. They render at exactly 2× (128px) through the existing card
   template, which is not changed.
4. **Unchanged.** The four grid cards without art (E-Commerce Platform, Salesforce Migration,
   LastCall, PDF-Parsing Bot) keep the hatched `[ sprite ]` placeholder. Card order, text,
   links and the header count do not change. `public/support.js` and
   `public/Style Tile.dc.html` are not edited: no component is added, and the placeholder
   component the Style Tile shows still exists.

Both new `<img>` elements use a plain `src` (the address is fixed, so the `sc-camel-src` rule
for data-driven addresses does not apply), `image-rendering:pixelated`, and `width` and
`height` attributes so the layout does not shift while they load.

Ground colours are the art's own colours, not Sweetie-16 values. That follows the existing
`spriteBg` rule in `STYLE_GUIDE.md` §8 ("the sprite's own ground color").

## Tests and docs

- `lib/home-quests.test.ts` pins the new quest fields, the two template images, the removed
  placeholders, and that every sprite file named on the page exists with its expected size.
- `e2e/home.spec.ts` checks the rendered sizes in the browser: hero 240×240 from a 60×60
  file, featured 256×256 from 64×64, five grid sprites 128×128 from 64×64, four placeholders
  left, hard pixel edges, no sideways scroll at 320px wide.
- `STYLE_GUIDE.md` §8 documents the three slots with real art; `docs/fixes-log.md` gets an
  entry.

## Verification

- `npm run check` passes.
- `npx playwright test e2e/home.spec.ts` passes in chromium, firefox and webkit.

## Release

The owner chose "Ship when green": a pull request into `main`, merged as soon as the checks
above and the pull request's own checks pass. Merging deploys the site. After the deploy the
live page is loaded once in a browser to confirm the six sprites show.
