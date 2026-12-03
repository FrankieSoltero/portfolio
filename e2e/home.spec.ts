// e2e/home.spec.ts
// Browser tests for the quest log on the 8-bit home page `/` (public/index.html, rendered in
// the browser by public/support.js): the order of the quest cards, the quest count in the
// header, the cmux-work card's GitHub link and sprite placeholder, the LastCall card's App
// Store link and LIVE status, and a page load free of script errors. Every test waits for
// the Design Component to render by waiting for the cmux-work heading to be visible.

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

test("lists Calendar Assistant, then the nine grid cards in order", async ({ page }) => {
  await openHome(page);
  await expect(page.locator("#quests h3")).toHaveText(QUEST_TITLES);
});

test("the quest log header counts ten quests, all cleared", async ({ page }) => {
  await openHome(page);
  await expect(page.locator("#quests")).toContainText(QUEST_HEADER);
});

test("the cmux-work card links to its repository and shows a sprite placeholder", async ({ page }) => {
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
  await expect(card).toContainText("[ sprite ]");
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
