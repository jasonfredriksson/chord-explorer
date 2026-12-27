import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MODES } from "./theory.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readme = readFileSync(resolve(repoRoot, "README.md"), "utf8");
const readmeText = readme.replace(/\s+/g, " ");

const SCREENSHOTS = [
  "docs/screenshots/home.png",
  "docs/screenshots/progression.png",
  "docs/screenshots/dorian.png",
  "docs/screenshots/sevenths.png",
];

describe("README", () => {
  it("documents the live demo and local setup", () => {
    expect(readmeText).toContain("https://chord-explorer.jasonautomates.com");
    expect(readmeText).toContain("npm install");
    expect(readmeText).toContain("npm run dev");
  });

  it("documents the seven modes and the 7th-chord toggle", () => {
    for (const mode of Object.values(MODES)) {
      expect(readmeText).toContain(mode.label);
    }
    expect(readmeText).toMatch(/7th chords?/i);
    expect(readmeText).toContain("rewrites chords already in the progression");
  });

  it("documents circle selection, progression playback, and presets", () => {
    expect(readmeText).toMatch(/outer wedges are major/i);
    expect(readmeText).toMatch(/inner wedges are the relative minor/i);
    expect(readmeText).toContain("Highlighted cards");
    expect(readmeText).toContain("Andalusian");
    expect(readmeText).toContain("Funk (i–IV, Dorian)");
    expect(readmeText).toContain("50 to 180 BPM");
  });

  it("embeds current screenshots that exist on disk", () => {
    for (const screenshot of SCREENSHOTS) {
      expect(readme).toContain(`](${screenshot})`);
      expect(existsSync(resolve(repoRoot, screenshot))).toBe(true);
    }
  });
});
