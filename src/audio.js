import * as Tone from "tone";
import { midiToNoteName } from "./theory";

let synth = null;

async function getSynth() {
  await Tone.start();
  if (!synth) {
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 0.02, decay: 0.15, sustain: 0.4, release: 0.8 },
      volume: -6,
    }).toDestination();
  }
  return synth;
}

export async function playChord(midiNotes, duration = 0.8) {
  const s = await getSynth();
  s.triggerAttackRelease(midiNotes.map(midiToNoteName), duration);
}

/**
 * Plays chords sequentially. Calls onStep(index) as each chord starts
 * and onStep(-1) when finished. Returns a cancel function.
 */
export async function playProgression(chords, bpm, onStep) {
  const s = await getSynth();
  const beat = 60 / bpm;
  const dur = beat * 1.9;
  const now = Tone.now() + 0.05;
  const timeouts = [];

  chords.forEach((chord, i) => {
    const t = now + i * beat * 2;
    s.triggerAttackRelease(chord.midi.map(midiToNoteName), dur, t);
    timeouts.push(setTimeout(() => onStep(i), (t - Tone.now()) * 1000));
  });
  timeouts.push(
    setTimeout(() => onStep(-1), (now + chords.length * beat * 2 - Tone.now()) * 1000)
  );

  return () => {
    timeouts.forEach(clearTimeout);
    s.releaseAll();
    onStep(-1);
  };
}
