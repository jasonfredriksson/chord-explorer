import * as Tone from "tone";
import { midiToNoteName } from "./theory";

let synth = null;
let playbackId = 0;
let timeouts = [];

export function chordStepSeconds(bpm) {
  return (60 / bpm) * 2;
}

export function chordHoldSeconds(bpm) {
  return (60 / bpm) * 1.9;
}

function clearTimeouts() {
  timeouts.forEach(clearTimeout);
  timeouts = [];
}

function disposeSynth() {
  if (!synth) return;
  try {
    synth.releaseAll();
    synth.disconnect();
    synth.dispose();
  } catch {
    // A previous stop may already have disposed this synth.
  }
  synth = null;
}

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

/** Immediately silences current and already-scheduled notes. */
export function stopAudio() {
  playbackId += 1;
  clearTimeouts();
  disposeSynth();
}

export async function playChord(midiNotes, duration = 0.8) {
  const id = playbackId;
  const s = await getSynth();
  if (id !== playbackId || !synth) return;
  s.triggerAttackRelease(midiNotes.map(midiToNoteName), duration);
}

/**
 * Plays chords sequentially. Calls onStep(index) as each chord starts
 * and onStep(-1) when finished. Returns a cancel function.
 */
export async function playProgression(chords, bpm, onStep) {
  const id = ++playbackId;
  clearTimeouts();
  disposeSynth();

  const s = await getSynth();
  if (id !== playbackId) {
    return () => {};
  }

  const step = chordStepSeconds(bpm);
  const dur = chordHoldSeconds(bpm);
  const now = Tone.now() + 0.05;

  chords.forEach((chord, i) => {
    const t = now + i * step;
    s.triggerAttackRelease(chord.midi.map(midiToNoteName), dur, t);
    timeouts.push(
      setTimeout(() => {
        if (id === playbackId) onStep(i);
      }, Math.max(0, (t - Tone.now()) * 1000))
    );
  });
  timeouts.push(
    setTimeout(() => {
      if (id === playbackId) onStep(-1);
    }, Math.max(0, (now + chords.length * step - Tone.now()) * 1000))
  );

  return () => {
    if (id !== playbackId) return;
    stopAudio();
    onStep(-1);
  };
}
