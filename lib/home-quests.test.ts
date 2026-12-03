import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Reads the home page as text; the page's script is never evaluated.
const PAGE = fs.readFileSync(path.join(process.cwd(), "public", "index.html"), "utf8");
const LINES = PAGE.split("\n");

/** Lines of the `quests` array, one per entry, trimmed, in order. */
function questEntries(): string[] {
  const start = LINES.indexOf("    const quests = [");
  if (start === -1) throw new Error("`const quests = [` line not found");
  const end = LINES.indexOf("    ];", start + 1);
  if (end === -1) throw new Error("end of `quests` array not found");
  return LINES.slice(start + 1, end)
    .map((line) => line.trim())
    .filter((line) => line.startsWith("{ title:"));
}

function questTitles(): string[] {
  return questEntries().map((entry) => {
    const match = entry.match(/^\{ title: '([^']*)'/);
    if (!match) throw new Error(`no title in entry: ${entry}`);
    return match[1];
  });
}

/** The page's template: everything before the logic script. */
function template(): string {
  const end = LINES.indexOf('<script type="text/x-dc" data-dc-script>');
  if (end === -1) throw new Error("logic script line not found");
  return LINES.slice(0, end).join("\n");
}

/** The two numbers on the `renderVals()` counts line. */
function counts(): { questCount: number; clearedCount: number } {
  const matches = LINES.filter((line) => line.includes("questCount:"));
  expect(matches).toHaveLength(1);
  const match = matches[0].match(/questCount: (\d+), clearedCount: (\d+)/);
  if (!match) throw new Error(`counts line not parsed: ${matches[0]}`);
  return { questCount: Number(match[1]), clearedCount: Number(match[2]) };
}

const CMUX_WORK_ENTRY = `{ title: 'cmux-work', rarity: 'EPIC', color: '#ef7d57', status: 'OPEN SOURCE', statusColor: '#a7f070', diff: 'DIFFICULTY ●●●○', blurb: "One command opens a project as its own terminal workspace with a Claude Code session inside, and a live board shows which sessions are working, waiting on me or idle. A coordinating session takes a goal from me and sends instructions to the project sessions, and a project only closes once its session has written a handoff.", tags: ['Python', 'cmux', 'Claude Code'], reward: 'every project on one board', href: 'https://github.com/FrankieSoltero/cmux-work' },`;

describe("home page quests", () => {
  it("lists the quest cards in order", () => {
    expect(questTitles()).toEqual([
      "Multiplayer AI",
      "cmux-work",
      "Room Planner",
      "React Review Drills",
      "Internal Finance Tool",
      "E-Commerce Platform",
      "Salesforce Migration",
      "LastCall",
      "PDF-Parsing Bot",
    ]);
  });

  it("has the exact cmux-work entry second, with no sprite, play or app", () => {
    const entry = questEntries()[1];
    expect(entry).toBe(CMUX_WORK_ENTRY);
    expect(entry).not.toMatch(/\b(sprite|spriteBg|play|app):/);
  });
});

describe("home page header counts", () => {
  it("counts every quest entry plus the featured card in the template", () => {
    expect(template()).toContain(">Calendar Assistant</h3>");
    expect(counts().questCount).toBe(questEntries().length + 1);
    expect(counts().questCount).toBe(10);
  });

  it("marks every quest cleared", () => {
    const { questCount, clearedCount } = counts();
    expect(clearedCount).toBe(questCount);
  });
});
