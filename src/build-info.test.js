import { describe, expect, it } from "vitest";
import { createBuildInfo, resolveCommit, shortCommit } from "../scripts/build-info.mjs";

describe("build info", () => {
  it("prefers GITHUB_SHA over a local git lookup", () => {
    expect(resolveCommit({ GITHUB_SHA: "abc1234ffff" })).toBe("abc1234ffff");
  });

  it("shortens a full commit and leaves the dev marker alone", () => {
    expect(shortCommit("866c5e753b8e2a0cd3090ffc0408644c74fe85d3")).toBe("866c5e7");
    expect(shortCommit("dev")).toBe("dev");
  });

  it("includes the package name, version, commit, and timestamp", () => {
    const info = createBuildInfo(
      { GITHUB_SHA: "866c5e753b8e2a0cd3090ffc0408644c74fe85d3" },
      new Date("2026-12-27T10:00:00.000Z")
    );
    expect(info).toEqual({
      name: "chord-explorer",
      version: "0.1.0",
      commit: "866c5e753b8e2a0cd3090ffc0408644c74fe85d3",
      builtAt: "2026-12-27T10:00:00.000Z",
    });
  });
});
