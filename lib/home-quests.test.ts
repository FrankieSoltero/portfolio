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

const CMUX_WORK_ENTRY = `{ title: 'cmux-work', rarity: 'EPIC', color: '#ef7d57', status: 'OPEN SOURCE', statusColor: '#a7f070', diff: 'DIFFICULTY ●●●○', blurb: "One command opens a project as its own terminal workspace with a Claude Code session inside, and a live board shows which sessions are working, waiting on me or idle. A coordinating session takes a goal from me and sends instructions to the project sessions, and a project only closes once its session has written a handoff.", tags: ['Python', 'cmux', 'Claude Code'], reward: 'every project on one board', href: 'https://github.com/FrankieSoltero/cmux-work', sprite: 'sprites/cmux-work.png', spriteBg: '#172038' },`;

const LASTCALL_ENTRY = `{ title: 'LastCall', rarity: 'EPIC', color: '#a7f070', status: 'LIVE', statusColor: '#a7f070', diff: 'DIFFICULTY ●●●○', blurb: "A startup I'm founding — TypeScript REST backend with a UI/UX I designed, shipped through a CI/CD pipeline I own. Early product testing showed +30% customer satisfaction.", tags: ['TypeScript', 'CI/CD', 'UX'], reward: '+30% CSAT', app: 'https://apps.apple.com/app/id6757134128' },`;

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

  it("has the exact cmux-work entry second, with its sprite and no play or app", () => {
    const entry = questEntries()[1];
    expect(entry).toBe(CMUX_WORK_ENTRY);
    expect(entry).not.toMatch(/\b(play|app):/);
  });

  it("marks LastCall live and links it to the App Store", () => {
    const entries = questEntries().filter((entry) => entry.startsWith("{ title: 'LastCall',"));
    expect(entries).toEqual([LASTCALL_ENTRY]);
  });

  it("gives only LastCall an app address", () => {
    expect(questEntries().filter((entry) => entry.includes(" app: '"))).toHaveLength(1);
  });
});

const APP_LINK_LINES = [
  `<sc-if value="{{ q.app }}">`,
  `  <a href="{{ q.app }}" target="_blank" rel="noreferrer" style="font-family:'Press Start 2P', monospace; font-size:9px; text-decoration:none; color:#73eff7; padding:6px 0;" style-hover="color:#ffcd75;" style-focus="color:#ffcd75; outline:3px solid #73eff7; outline-offset:3px;">APP STORE →</a>`,
  `</sc-if>`,
];

/** The `<a>` line of the card's `<sc-if value="{{ q.<field> }}">` link block. */
function linkLine(field: string): string {
  const lines = template().split("\n");
  const open = lines.findIndex((line) => line.trim() === `<sc-if value="{{ q.${field} }}">`);
  if (open === -1) throw new Error(`q.${field} link block not found`);
  return lines[open + 1].trim();
}

function attribute(line: string, name: string): string | undefined {
  return line.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

describe("home page quest card links", () => {
  it("has one App Store link block", () => {
    expect(template().split(`<sc-if value="{{ q.app }}">`)).toHaveLength(2);
  });

  it("places the App Store block between the PLAY and GITHUB blocks", () => {
    const lines = template().split("\n");
    const open = lines.findIndex((line) => line.trim() === APP_LINK_LINES[0]);
    expect(open).toBeGreaterThan(0);
    const indent = lines.find((line) => line.trim() === `<sc-if value="{{ q.play }}">`)?.match(/^ */)?.[0];
    expect(indent).toBeDefined();
    expect(lines.slice(open, open + 3)).toEqual(APP_LINK_LINES.map((line) => indent + line));
    expect(lines[open - 1].trim()).toBe("</sc-if>");
    expect(lines[open - 2].trim()).toMatch(/^<a href="\{\{ q\.play \}\}"/);
    expect(lines[open + 3].trim()).toBe(`<sc-if value="{{ q.href }}">`);
  });

  it("styles the App Store link like the GITHUB link", () => {
    const app = linkLine("app");
    const github = linkLine("href");
    for (const name of ["style", "style-hover", "style-focus"]) {
      expect(attribute(app, name)).toBeDefined();
      expect(attribute(app, name)).toBe(attribute(github, name));
    }
    for (const line of [app, github]) {
      expect(attribute(line, "target")).toBe("_blank");
      expect(attribute(line, "rel")).toBe("noreferrer");
    }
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

const HERO_IMG = `<img src="sprites/player.png" alt="Pixel self-portrait of Francisco Soltero" width="240" height="240" style="image-rendering:pixelated; width:240px; height:240px; display:block;">`;

const FEATURED_IMG = `<img src="sprites/calendar-assistant.png" alt="Calendar Assistant sprite" width="256" height="256" style="image-rendering:pixelated; width:256px; max-width:100%; height:auto; display:block;">`;

/** Each entry's `sprite` and `spriteBg` values, in page order; null when absent. */
const SPRITE_FIELDS: Record<string, { sprite: string; spriteBg: string } | null> = {
  "Multiplayer AI": { sprite: "sprites/multiplayer-ai.png", spriteBg: "#406dbd" },
  "cmux-work": { sprite: "sprites/cmux-work.png", spriteBg: "#172038" },
  "Room Planner": { sprite: "sprites/room-planner.png", spriteBg: "#a4dddb" },
  "React Review Drills": { sprite: "sprites/drills.png", spriteBg: "#a53030" },
  "Internal Finance Tool": { sprite: "sprites/internal-finance-tool.png", spriteBg: "#99e550" },
  "E-Commerce Platform": null,
  "Salesforce Migration": null,
  LastCall: null,
  "PDF-Parsing Bot": null,
};

/** Width and height of each sprite file under `public/`. */
const SPRITE_SIZES: Record<string, { width: number; height: number }> = {
  "sprites/player.png": { width: 60, height: 60 },
  "sprites/calendar-assistant.png": { width: 64, height: 64 },
  "sprites/multiplayer-ai.png": { width: 64, height: 64 },
  "sprites/cmux-work.png": { width: 64, height: 64 },
  "sprites/room-planner.png": { width: 64, height: 64 },
  "sprites/drills.png": { width: 64, height: 64 },
  "sprites/internal-finance-tool.png": { width: 64, height: 64 },
};

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** A quest entry's single-quoted value for `field`, or undefined when the entry has none. */
function entryField(entry: string, field: string): string | undefined {
  return entry.match(new RegExp(`\\b${field}: '([^']*)'`))?.[1];
}

function occurrences(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

describe("home page sprites", () => {
  it("gives five quests a sprite and a ground colour, and four none", () => {
    const fields = Object.fromEntries(
      questEntries().map((entry, i) => {
        const sprite = entryField(entry, "sprite");
        const spriteBg = entryField(entry, "spriteBg");
        return [questTitles()[i], sprite === undefined && spriteBg === undefined ? null : { sprite, spriteBg }];
      }),
    );
    expect(fields).toEqual(SPRITE_FIELDS);
  });

  it("has a PNG of the expected size for every sprite on the page", () => {
    const fromEntries = questEntries().flatMap((entry) => entryField(entry, "sprite") ?? []);
    const fromTemplate = [...template().matchAll(/<img src="([^"]*)"/g)].map((match) => match[1]);
    const paths = [...fromEntries, ...fromTemplate];
    expect([...paths].sort()).toEqual(Object.keys(SPRITE_SIZES).sort());
    for (const sprite of paths) {
      const file = path.join(process.cwd(), "public", sprite);
      expect(fs.existsSync(file), sprite).toBe(true);
      const bytes = fs.readFileSync(file);
      expect(bytes.subarray(0, 8).equals(PNG_SIGNATURE), sprite).toBe(true);
      expect({ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }, sprite).toEqual(SPRITE_SIZES[sprite]);
    }
  });

  it("shows the player sprite in the hero at 240px", () => {
    expect(template()).toContain(HERO_IMG);
    expect(template()).not.toContain("DROP YOUR");
    expect(template()).not.toContain("in progress");
  });

  it("has no caption under the player sprite", () => {
    expect(template()).not.toContain("self-portrait pixel sprite");
  });

  it("shows the Calendar Assistant sprite on the featured card at 256px", () => {
    expect(template()).toContain(FEATURED_IMG);
    expect(template()).not.toContain("[ project<br>sprite ]");
  });

  it("keeps one placeholder block for quests without art", () => {
    expect(occurrences(template(), "[ sprite ]")).toBe(1);
  });

  it("has exactly three image elements in the template", () => {
    expect(occurrences(template(), "<img ")).toBe(3);
  });
});
