import { useMemo, useRef, useState } from "react";
import CircleOfFifths from "./components/CircleOfFifths";
import ChordPalette from "./components/ChordPalette";
import ProgressionBuilder from "./components/ProgressionBuilder";
import { getDiatonicChords, nextDegrees } from "./theory";
import { playChord, playProgression } from "./audio";

const PRESETS = [
  { label: "Pop (I–V–vi–IV)", degrees: [0, 4, 5, 3], mode: "major" },
  { label: "50s (I–vi–IV–V)", degrees: [0, 5, 3, 4], mode: "major" },
  { label: "Jazz (ii–V–I)", degrees: [1, 4, 0], mode: "major" },
  { label: "Andalusian (i–VII–VI–v)", degrees: [0, 6, 5, 4], mode: "minor" },
];

export default function App() {
  const [tonic, setTonic] = useState("C");
  const [mode, setMode] = useState("major");
  const [progression, setProgression] = useState([]);
  const [playingIndex, setPlayingIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(90);
  const cancelRef = useRef(null);

  const chords = useMemo(() => getDiatonicChords(tonic, mode), [tonic, mode]);

  const lastChord = progression[progression.length - 1];
  // The last chord may have been added from another key; find its role in the
  // current key (same root pitch class + quality) to compute suggestions.
  const suggestedDegrees = useMemo(() => {
    if (!lastChord) return [];
    const match = chords.find(
      (c) =>
        c.midi[0] % 12 === lastChord.midi[0] % 12 && c.quality === lastChord.quality
    );
    return match ? nextDegrees(match.degree, mode) : [];
  }, [lastChord, chords, mode]);

  const selectKey = (newTonic, newMode) => {
    setTonic(newTonic);
    setMode(newMode);
  };

  const addChord = (chord) => {
    playChord(chord.midi);
    setProgression((p) => [...p, chord]);
  };

  const play = async () => {
    setIsPlaying(true);
    cancelRef.current = await playProgression(progression, bpm, (i) => {
      setPlayingIndex(i);
      if (i === -1) setIsPlaying(false);
    });
  };

  const stop = () => {
    cancelRef.current?.();
    setIsPlaying(false);
    setPlayingIndex(-1);
  };

  const loadPreset = (preset) => {
    const presetChords = getDiatonicChords(tonic, preset.mode);
    setMode(preset.mode);
    setProgression(preset.degrees.map((d) => presetChords[d]));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            Chord <span className="text-indigo-400">Explorer</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Pick a key on the circle, then build progressions from the chords that belong to it.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
          <section className="flex flex-col items-center">
            <CircleOfFifths tonic={tonic} mode={mode} onSelect={selectKey} />
            <p className="mt-2 max-w-sm text-center text-xs text-slate-500">
              Each step clockwise adds one sharp; counter-clockwise adds one flat. The inner ring
              shows each key's relative minor — same notes, different home base.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <div>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
                Chords in {tonic} {mode}
              </h2>
              <ChordPalette
                chords={chords}
                mode={mode}
                suggestedDegrees={suggestedDegrees}
                onChordClick={addChord}
              />
              <p className="mt-2 text-xs text-slate-500">
                <span className="text-emerald-400">Tonic</span> = home ·{" "}
                <span className="text-amber-400">Subdominant</span> = moving away ·{" "}
                <span className="text-rose-400">Dominant</span> = tension, wants to resolve home
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => loadPreset(p)}
                  className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 transition hover:border-indigo-400 hover:text-white"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <ProgressionBuilder
              progression={progression}
              playingIndex={playingIndex}
              isPlaying={isPlaying}
              bpm={bpm}
              onBpmChange={setBpm}
              onPlay={play}
              onStop={stop}
              onClear={() => setProgression([])}
              onRemove={(i) => setProgression((p) => p.filter((_, j) => j !== i))}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
