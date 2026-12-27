import { describe, expect, it } from "vitest";
import { chordHoldSeconds, chordStepSeconds } from "./audio.js";

describe("progression timing", () => {
  it("spaces chords two beats apart", () => {
    expect(chordStepSeconds(60)).toBe(2);
    expect(chordStepSeconds(120)).toBe(1);
    expect(chordStepSeconds(90)).toBeCloseTo(1.333, 3);
  });

  it("holds each chord slightly shorter than the step so releases do not collide", () => {
    expect(chordHoldSeconds(60)).toBeCloseTo(1.9, 5);
    expect(chordHoldSeconds(120)).toBeCloseTo(0.95, 5);
    expect(chordHoldSeconds(90)).toBeLessThan(chordStepSeconds(90));
  });
});
