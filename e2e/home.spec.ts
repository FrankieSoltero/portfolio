// e2e/home.spec.ts
// Browser tests for the quest log on the 8-bit home page `/` (public/index.html, rendered in
// the browser by public/support.js): the order of the quest cards, the quest count in the
// header, the cmux-work card's GitHub link, the LastCall card's App Store link and LIVE
// status, and a page load free of script errors. Every test waits for the Design Component
// to render by waiting for the cmux-work heading to be visible.
//
// Sprite checks: the hero's player sprite and the featured card's sprite are drawn at four
// times their file size, five grid cards draw theirs at twice the file size and four keep the
// `[ sprite ]` placeholder, every sprite uses `image-rendering: pixelated`, and the sprites
// fit a 320px screen without sideways scrolling. An image is measured only once it has
// loaded, and a rendered size counts as N when it is within 0.5px of N.

import { expect, test, type Locator, type Page } from "@playwright/test";

/** The featured card's title, then the grid's nine titles in the order of `quests`. */
const QUEST_TITLES = [
  "Calendar Assistant",
  "Multiplayer AI",
  "cmux-work",
  "Room Planner",
  "React Review Drills",
  "Internal Finance Tool",
  "E-Commerce Platform",
  "Salesforce Migration",
  "LastCall",
  "PDF-Parsing Bot",
];

const QUEST_HEADER = "10 quests · 10 cleared";
const CMUX_WORK_REPO = "https://github.com/FrankieSoltero/cmux-work";
const LASTCALL_APP_STORE = "https://apps.apple.com/app/id6757134128";

/** Hosts whose failed loads are allowed in the console (the machine may be offline). */
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

const PLAYER_ALT = "Pixel self-portrait of Francisco Soltero";
const FEATURED_TITLE = "Calendar Assistant";
const FEATURED_ALT = "Calendar Assistant sprite";

/** Grid cards that show a sprite (alt text `<title> sprite`), in the order of `quests`. */
const SPRITE_TITLES = [
  "Multiplayer AI",
  "cmux-work",
  "Room Planner",
  "React Review Drills",
  "Internal Finance Tool",
];

/** Grid cards that keep the `[ sprite ]` placeholder, in the order of `quests`. */
const PLACEHOLDER_TITLES = [
  "E-Commerce Platform",
  "Salesforce Migration",
  "LastCall",
  "PDF-Parsing Bot",
];

/** Natural (file) and rendered sizes in px; every sprite file and box is square. */
const PLAYER_NATURAL = 60;
const PLAYER_RENDERED = 240;
const FEATURED_NATURAL = 64;
const FEATURED_RENDERED = 256;
const GRID_NATURAL = 64;
const GRID_RENDERED = 128;

/** The narrow viewport the sprites must fit without sideways scrolling. */
const NARROW_VIEWPORT = { width: 320, height: 700 };

/** What `measureImage` reads from an image once it has loaded. */
type ImageMeasure = {
  naturalWidth: number;
  naturalHeight: number;
  width: number;
  height: number;
  left: number;
  right: number;
  parentLeft: number;
  parentRight: number;
  rendering: string;
};

/** Opens `/` and waits until the Design Component has rendered the quest grid. */
async function openHome(page: Page): Promise<void> {
  await page.goto("/");
  await expect(questHeading(page, "cmux-work")).toBeVisible();
}

/** The `h3` inside `#quests` whose text is `title`. */
function questHeading(page: Page, title: string): Locator {
  return page
    .locator("#quests")
    .getByRole("heading", { level: 3, name: title, exact: true });
}

/** The quest card whose `h3` is `title`: its outermost ancestor holding only that `h3`. */
function questCard(page: Page, title: string): Locator {
  return questHeading(page, title).locator("xpath=ancestor::div[count(.//h3)=1][last()]");
}

/** The link inside `scope` whose accessible name is exactly `name`. */
function link(scope: Page | Locator, name: string): Locator {
  return scope.getByRole("link", { name, exact: true });
}

/** Waits until `image` has loaded (`complete` and a natural width), then measures it and its parent. */
async function measureImage(image: Locator): Promise<ImageMeasure> {
  await expect
    .poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
    .toBe(true);
  return image.evaluate((el: HTMLImageElement) => {
    const box = el.getBoundingClientRect();
    const parent = (el.parentElement as HTMLElement).getBoundingClientRect();
    return {
      naturalWidth: el.naturalWidth,
      naturalHeight: el.naturalHeight,
      width: box.width,
      height: box.height,
      left: box.left,
      right: box.right,
      parentLeft: parent.left,
      parentRight: parent.right,
      rendering: getComputedStyle(el).imageRendering,
    };
  });
}

/** Asserts a rendered size of `size` × `size`, within 0.5px (`toBeCloseTo` with 0 digits). */
function expectRenderedSize(measure: ImageMeasure, size: number): void {
  expect(measure.width).toBeCloseTo(size, 0);
  expect(measure.height).toBeCloseTo(size, 0);
}

/** Asserts a loaded pixel-art sprite: `natural` × `natural` file drawn at `rendered` × `rendered`. */
async function expectSprite(image: Locator, natural: number, rendered: number): Promise<void> {
  const measure = await measureImage(image);
  expect(measure.naturalWidth).toBe(natural);
  expect(measure.naturalHeight).toBe(natural);
  expectRenderedSize(measure, rendered);
  expect(measure.rendering).toBe("pixelated");
}

/** The single `img` inside the quest card `title`, after asserting there is exactly one. */
async function cardImage(page: Page, title: string): Promise<Locator> {
  const card = questCard(page, title);
  await expect(card).toHaveCount(1);
  const image = card.locator("img");
  await expect(image).toHaveCount(1);
  return image;
}

test("lists Calendar Assistant, then the nine grid cards in order", async ({ page }) => {
  await openHome(page);
  await expect(page.locator("#quests h3")).toHaveText(QUEST_TITLES);
});

test("the quest log header counts ten quests, all cleared", async ({ page }) => {
  await openHome(page);
  await expect(page.locator("#quests")).toContainText(QUEST_HEADER);
});

test("the cmux-work card links to its repository and shows its sprite", async ({ page }) => {
  await openHome(page);
  const card = questCard(page, "cmux-work");
  await expect(card).toHaveCount(1);

  const github = link(card, "GITHUB →");
  await expect(github).toHaveCount(1);
  await expect(github).toHaveAttribute("href", CMUX_WORK_REPO);
  await expect(github).toHaveAttribute("target", "_blank");
  await expect(github).toHaveAttribute("rel", "noreferrer");

  await expect(link(card, "PLAY →")).toHaveCount(0);
  await expect(link(card, "APP STORE →")).toHaveCount(0);
  const image = card.locator("img");
  await expect(image).toHaveCount(1);
  await expect(image).toHaveAttribute("alt", "cmux-work sprite");
  await expect(card).not.toContainText("[ sprite ]");
});

test("the hero shows the player sprite at four times its size", async ({ page }) => {
  await openHome(page);
  const player = page.getByAltText(PLAYER_ALT, { exact: true });
  await expect(player).toHaveCount(1);
  await expectSprite(player, PLAYER_NATURAL, PLAYER_RENDERED);

  const body = page.locator("body");
  await expect(body).not.toContainText("DROP YOUR");
  await expect(body).not.toContainText("in progress");
});

test("the featured card shows its sprite at four times its size", async ({ page }) => {
  await openHome(page);
  const image = await cardImage(page, FEATURED_TITLE);
  await expect(image).toHaveAttribute("alt", FEATURED_ALT);
  await expectSprite(image, FEATURED_NATURAL, FEATURED_RENDERED);
  await expect(questCard(page, FEATURED_TITLE)).not.toContainText("sprite ]");
});

test("five grid cards show a sprite at twice its size and four keep the placeholder", async ({ page }) => {
  await openHome(page);
  for (const title of SPRITE_TITLES) {
    const image = await cardImage(page, title);
    await expect(image).toHaveAttribute("alt", `${title} sprite`);
    await expectSprite(image, GRID_NATURAL, GRID_RENDERED);
  }
  for (const title of PLACEHOLDER_TITLES) {
    const card = questCard(page, title);
    await expect(card).toHaveCount(1);
    await expect(card.locator("img")).toHaveCount(0);
    await expect(card).toContainText("[ sprite ]");
  }
});

test("the sprites fit a 320px screen without sideways scrolling", async ({ page }) => {
  await page.setViewportSize(NARROW_VIEWPORT);
  await openHome(page);

  const player = page.getByAltText(PLAYER_ALT, { exact: true });
  await expect(player).toHaveCount(1);
  expectRenderedSize(await measureImage(player), PLAYER_RENDERED);

  const featured = await cardImage(page, FEATURED_TITLE);
  const measure = await measureImage(featured);
  expectRenderedSize(measure, FEATURED_RENDERED);
  expect(measure.left).toBeGreaterThanOrEqual(measure.parentLeft);
  expect(measure.right).toBeLessThanOrEqual(measure.parentRight);

  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(NARROW_VIEWPORT.width);
});

test("the only APP STORE link is on the LastCall card", async ({ page }) => {
  await openHome(page);
  const appStore = link(page, "APP STORE →");
  await expect(appStore).toHaveCount(1);

  const card = questCard(page, "LastCall");
  await expect(card).toHaveCount(1);
  const cardLink = link(card, "APP STORE →");
  await expect(cardLink).toHaveCount(1);
  await expect(cardLink).toHaveAttribute("href", LASTCALL_APP_STORE);
  await expect(cardLink).toHaveAttribute("target", "_blank");
  await expect(cardLink).toHaveAttribute("rel", "noreferrer");
});

test("the LastCall card is LIVE, not BUILDING", async ({ page }) => {
  await openHome(page);
  const card = questCard(page, "LastCall");
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("● LIVE");
  await expect(card).not.toContainText("BUILDING");
});

test("the page loads without script errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const where = `${message.location().url} ${message.text()}`;
    const failedLoad = message.text().includes("Failed to load resource");
    if (failedLoad && FONT_HOSTS.some((host) => where.includes(host))) return;
    errors.push(`console: ${message.text()} (${message.location().url})`);
  });

  await openHome(page);
  expect(errors).toEqual([]);
});
